import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Escenario } from '../modelos/configuracion';
import { MotivoAviso } from '../modelos/evento-auditoria';
import { AuditoriaService } from './auditoria.service';
import { ConfiguracionService } from './configuracion.service';
import { SonidoService } from './sonido.service';

/** Minuto al que salta la emisión cuando entra el espectador tardío. */
export const MINUTO_ENTRADA_TARDIA = 75;
/** Duración del aviso inicial en el escenario «solo aviso inicial» (segundos de emisión). */
export const SEGUNDOS_AVISO_INICIAL = 60;
const TIC_MS = 250;
const DURACION_RECORDATORIO_MS = 8000;
const DURACION_PAUSA_MS = 6000;

/**
 * Núcleo del prototipo. Lleva el reloj único de la emisión, decide cuándo se
 * muestra cada aviso y comunica cada hecho al registro de auditoría.
 */
@Injectable({ providedIn: 'root' })
export class AvisoContinuoService {
  private readonly config = inject(ConfiguracionService);
  private readonly auditoria = inject(AuditoriaService);
  private readonly sonido = inject(SonidoService);
  private readonly documento = inject(DOCUMENT);

  // --- Estado público -------------------------------------------------------
  private readonly _segundos = signal(0);
  readonly segundos = this._segundos.asReadonly();
  readonly inicioEmision = signal(new Date());

  /** La etiqueta debería estar en pantalla según el escenario elegido. */
  readonly etiquetaActiva = computed(() => {
    const escenario = this.config.escenario();
    if (escenario === 'continuo') return true;
    return escenario === 'solo-inicial' && this._segundos() < SEGUNDOS_AVISO_INICIAL;
  });

  readonly recordatorio = signal<{ id: number; motivo: MotivoAviso } | null>(null);
  readonly avisoIncorporacion = signal<{ id: number } | null>(null);
  readonly enPausa = signal(false);
  /** Panel «i» abierto por el espectador. */
  readonly infoAbierta = signal(false);
  /** Aumenta con cada espectador tardío; lo usa el chat simulado. */
  readonly entradasTardias = signal(0);

  readonly segundosHastaRecordatorio = computed(() =>
    Math.max(0, this.ultimoRecordatorio() + this.config.intervaloSegundos() - this._segundos()),
  );

  // --- Estado interno -------------------------------------------------------
  private readonly ultimoRecordatorio = signal(0);
  /** Recordatorio debido por un motivo distinto del intervalo, a la espera de poder verse. */
  private motivoPendiente: MotivoAviso | null = null;
  private ultimoMinutoVerificado = 0;
  private restanteRecordatorioMs = 0;
  private restantePausaMs = 0;
  private temporizador?: ReturnType<typeof setInterval>;
  private ultimaMarca = 0;
  private siguienteId = 1;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.detener());
  }

  // --- Reloj ----------------------------------------------------------------
  iniciar(): void {
    if (this.temporizador) return;
    this.auditoria.registrar('emision-iniciada', 'info', 0);
    this.ultimaMarca = performance.now();
    this.temporizador = setInterval(() => {
      const ahora = performance.now();
      const delta = ahora - this.ultimaMarca;
      this.ultimaMarca = ahora;
      // Con la pestaña oculta nadie está expuesto: la simulación se detiene.
      if (!this.documento.hidden) this.avanzar(Math.min(delta, 2000));
    }, TIC_MS);
  }

  detener(): void {
    clearInterval(this.temporizador);
    this.temporizador = undefined;
  }

  /** Avanza la simulación. Público para poder probarla sin temporizadores reales. */
  avanzar(milisegundosReales: number): void {
    this._segundos.update((s) => s + (milisegundosReales / 1000) * this.config.factorTiempo());
    this.avanzarPausa(milisegundosReales);
    this.avanzarRecordatorioVisible(milisegundosReales);
    this.comprobarRecordatorio();
    this.verificarEtiquetaPorMinuto();
  }

  // --- 1. Etiqueta permanente -----------------------------------------------
  /** Lo llama EtiquetaPermanenteComponent con el resultado medido en el DOM. */
  informarVisibilidadEtiqueta(visible: boolean): void {
    if (this.auditoria.estado().etiquetaVisible === visible) return;
    this.auditoria.actualizarEstado({ etiquetaVisible: visible });
    this.registrarEstadoEtiqueta(visible);
  }

  private registrarEstadoEtiqueta(visible: boolean): void {
    this.auditoria.registrar(
      visible ? 'etiqueta-visible' : 'etiqueta-no-visible',
      visible ? 'ok' : 'fallo',
      this._segundos(),
    );
  }

  private verificarEtiquetaPorMinuto(): void {
    const minuto = Math.floor(this._segundos() / 60);
    const visible = this.auditoria.estado().etiquetaVisible;
    if (minuto === this.ultimoMinutoVerificado || visible === null) return;
    this.ultimoMinutoVerificado = minuto;
    this.auditoria.registrar('etiqueta-verificada', visible ? 'ok' : 'fallo', this._segundos());
  }

  // --- 2. Aviso de incorporación ----------------------------------------------
  /** Simula que alguien entra a mitad de la emisión. */
  simularEntradaTardia(): void {
    const objetivo = MINUTO_ENTRADA_TARDIA * 60;
    if (this._segundos() < objetivo) {
      this._segundos.set(objetivo);
      this.ultimoMinutoVerificado = MINUTO_ENTRADA_TARDIA;
      // El salto no debe generar de golpe los recordatorios intermedios.
      this.ultimoRecordatorio.set(objetivo);
    }
    this.entradasTardias.update((n) => n + 1);

    if (this.config.escenario() === 'continuo') {
      this.mostrarIncorporacion('entrada');
    } else if (this.etiquetaActiva()) {
      // Entró mientras el aviso inicial seguía en pantalla: no hay omisión.
      return;
    } else {
      this.auditoria.actualizarEstado({
        espectadoresSinAviso: this.auditoria.estado().espectadoresSinAviso + 1,
      });
      this.auditoria.registrar('incorporacion-omitida', 'fallo', this._segundos(), 'entrada');
    }
  }

  confirmarIncorporacion(): void {
    if (!this.avisoIncorporacion()) return;
    this.avisoIncorporacion.set(null);
    this.auditoria.registrar('incorporacion-confirmada', 'info', this._segundos());
  }

  private mostrarIncorporacion(motivo: MotivoAviso): void {
    this.avisoIncorporacion.set({ id: this.siguienteId++ });
    this.auditoria.actualizarEstado({ espectadoresSinAviso: 0 });
    this.auditoria.registrar('incorporacion-mostrada', 'ok', this._segundos(), motivo);
  }

  // --- 3. Recordatorio periódico ----------------------------------------------
  private comprobarRecordatorio(): void {
    // Solo se anota «mostrado» si puede verse. Se pospone durante una pausa (no hay
    // presentador) y mientras el espectador lee el aviso de incorporación o el panel «i».
    const tapado =
      this.avisoIncorporacion() !== null || (this.infoAbierta() && this.etiquetaActiva());
    if (this.enPausa() || tapado) return;
    if (this.motivoPendiente) this.emitirRecordatorio(this.motivoPendiente);
    else if (this.segundosHastaRecordatorio() <= 0) this.emitirRecordatorio('periodico');
  }

  private emitirRecordatorio(motivo: MotivoAviso): void {
    this.ultimoRecordatorio.set(this._segundos());
    this.motivoPendiente = null;
    if (this.config.escenario() !== 'continuo') {
      this.auditoria.actualizarEstado({ recordatorioAlDia: false });
      this.auditoria.registrar('recordatorio-omitido', 'fallo', this._segundos(), motivo);
      return;
    }
    // Con intervalos muy cortos el banner dura menos, para que se note que reaparece.
    const intervaloRealMs = (this.config.intervaloSegundos() / this.config.factorTiempo()) * 1000;
    this.restanteRecordatorioMs = Math.min(DURACION_RECORDATORIO_MS, intervaloRealMs * 0.6);
    this.recordatorio.set({ id: this.siguienteId++, motivo });
    this.auditoria.actualizarEstado({ recordatorioAlDia: true });
    this.auditoria.registrar('recordatorio-mostrado', 'ok', this._segundos(), motivo);
    if (this.config.sonido()) this.sonido.tono();
  }

  private avanzarRecordatorioVisible(ms: number): void {
    if (!this.recordatorio()) return;
    this.restanteRecordatorioMs -= ms;
    if (this.restanteRecordatorioMs <= 0) this.recordatorio.set(null);
  }

  // --- Interrupciones -----------------------------------------------------------
  simularPausa(): void {
    if (this.enPausa()) return;
    this.enPausa.set(true);
    this.restantePausaMs = DURACION_PAUSA_MS;
    this.recordatorio.set(null);
    this.auditoria.registrar('interrupcion', 'info', this._segundos());
  }

  private avanzarPausa(ms: number): void {
    if (!this.enPausa()) return;
    this.restantePausaMs -= ms;
    if (this.restantePausaMs > 0) return;
    this.enPausa.set(false);
    this.motivoPendiente = 'tras-interrupcion';
  }

  // --- Escenarios y reinicio -------------------------------------------------------
  cambiarEscenario(escenario: Escenario): void {
    if (this.config.escenario() === escenario) return;
    this.config.escenario.set(escenario);
    this.auditoria.registrar('escenario-cambiado', 'info', this._segundos());

    if (escenario !== 'continuo') {
      this.recordatorio.set(null);
      this.avisoIncorporacion.set(null);
      this.infoAbierta.set(false);
      return;
    }
    // Al restablecer el aviso se corrige lo pendiente; los fallos quedan registrados.
    const { recordatorioAlDia, espectadoresSinAviso } = this.auditoria.estado();
    if (espectadoresSinAviso > 0) this.mostrarIncorporacion('recuperacion');
    if (!recordatorioAlDia && !this.enPausa()) this.motivoPendiente = 'recuperacion';
  }

  /** Vuelve al minuto 0 y vacía el registro, conservando la configuración. */
  reiniciar(): void {
    this._segundos.set(0);
    this.inicioEmision.set(new Date());
    this.ultimoRecordatorio.set(0);
    this.ultimoMinutoVerificado = 0;
    this.recordatorio.set(null);
    this.avisoIncorporacion.set(null);
    this.enPausa.set(false);
    this.infoAbierta.set(false);
    this.motivoPendiente = null;
    this.entradasTardias.set(0);
    this.auditoria.vaciar();
    this.auditoria.actualizarEstado({ recordatorioAlDia: true, espectadoresSinAviso: 0 });
    this.auditoria.registrar('emision-iniciada', 'info', 0);

    // Si la etiqueta no cambia con el reinicio, se anota su estado actual.
    const visible = this.auditoria.estado().etiquetaVisible;
    if (visible !== null && visible === this.etiquetaActiva())
      this.registrarEstadoEtiqueta(visible);
  }
}
