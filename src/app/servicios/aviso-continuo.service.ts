import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Escenario } from '../modelos/configuracion';
import { MotivoAviso } from '../modelos/evento-auditoria';
import { AuditoriaService } from './auditoria.service';
import { ConfiguracionService } from './configuracion.service';
import { SonidoService } from './sonido.service';

export const MINUTO_ENTRADA_TARDIA = 75;
export const SEGUNDOS_AVISO_INICIAL = 60;
const TIC_MS = 250;
const DURACION_RECORDATORIO_MS = 8000;
const DURACION_PAUSA_MS = 6000;

@Injectable({ providedIn: 'root' })
export class AvisoContinuoService {
  private readonly config = inject(ConfiguracionService);
  private readonly auditoria = inject(AuditoriaService);
  private readonly sonido = inject(SonidoService);
  private readonly documento = inject(DOCUMENT);

  private readonly _segundos = signal(0);
  readonly segundos = this._segundos.asReadonly();
  readonly inicioEmision = signal(new Date());

  readonly etiquetaActiva = computed(() => {
    const escenario = this.config.escenario();
    if (escenario === 'continuo') return true;
    return escenario === 'solo-inicial' && this._segundos() < SEGUNDOS_AVISO_INICIAL;
  });

  readonly recordatorio = signal<{ id: number; motivo: MotivoAviso } | null>(null);
  readonly avisoIncorporacion = signal<{ id: number } | null>(null);
  readonly enPausa = signal(false);
  readonly infoAbierta = signal(false);
  readonly entradasTardias = signal(0);

  readonly segundosHastaRecordatorio = computed(() =>
    Math.max(0, this.ultimoRecordatorio() + this.config.intervaloSegundos() - this._segundos()),
  );

  private readonly ultimoRecordatorio = signal(0);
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

  iniciar(): void {
    if (this.temporizador) return;
    this.auditoria.registrar('emision-iniciada', 'info', 0);
    this.ultimaMarca = performance.now();
    this.temporizador = setInterval(() => {
      const ahora = performance.now();
      const delta = ahora - this.ultimaMarca;
      this.ultimaMarca = ahora;
      if (!this.documento.hidden) this.avanzar(Math.min(delta, 2000));
    }, TIC_MS);
  }

  detener(): void {
    clearInterval(this.temporizador);
    this.temporizador = undefined;
  }

  avanzar(milisegundosReales: number): void {
    this._segundos.update((s) => s + (milisegundosReales / 1000) * this.config.factorTiempo());
    this.avanzarPausa(milisegundosReales);
    this.avanzarRecordatorioVisible(milisegundosReales);
    this.comprobarRecordatorio();
    this.verificarEtiquetaPorMinuto();
  }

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

  simularEntradaTardia(): void {
    const objetivo = MINUTO_ENTRADA_TARDIA * 60;
    if (this._segundos() < objetivo) {
      this._segundos.set(objetivo);
      this.ultimoMinutoVerificado = MINUTO_ENTRADA_TARDIA;
      this.ultimoRecordatorio.set(objetivo);
    }
    this.entradasTardias.update((n) => n + 1);

    if (this.config.escenario() === 'continuo') {
      this.mostrarIncorporacion('entrada');
    } else if (this.etiquetaActiva()) {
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

  private comprobarRecordatorio(): void {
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
    const { recordatorioAlDia, espectadoresSinAviso } = this.auditoria.estado();
    if (espectadoresSinAviso > 0) this.mostrarIncorporacion('recuperacion');
    if (!recordatorioAlDia && !this.enPausa()) this.motivoPendiente = 'recuperacion';
  }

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

    const visible = this.auditoria.estado().etiquetaVisible;
    if (visible !== null && visible === this.etiquetaActiva())
      this.registrarEstadoEtiqueta(visible);
  }
}
