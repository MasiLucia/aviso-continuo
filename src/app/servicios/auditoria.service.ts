import { Injectable, computed, inject, signal } from '@angular/core';
import { REFERENCIAS } from '../datos/referencias-normativas';
import {
  EstadoAviso,
  EventoAuditoria,
  MotivoAviso,
  ResultadoEvento,
  TipoEvento,
} from '../modelos/evento-auditoria';
import { IdReferencia } from '../modelos/referencia';
import { ConfiguracionService } from './configuracion.service';

const REFERENCIAS_ETIQUETA: readonly IdReferencia[] = [
  'ria-50-5',
  'codigo-1-2-2-b',
  'tfe-aviso-continuo',
];
const REFERENCIAS_INCORPORACION: readonly IdReferencia[] = [
  'ria-50-5',
  'directrices-143',
  'tfe-aviso-continuo',
];
const REFERENCIAS_RECORDATORIO: readonly IdReferencia[] = [
  'codigo-1-2-2-b',
  'kftc-2020',
  'tfe-aviso-continuo',
];

function referenciasDe(tipo: TipoEvento): readonly IdReferencia[] {
  if (tipo.startsWith('etiqueta')) return REFERENCIAS_ETIQUETA;
  if (tipo.startsWith('incorporacion')) return REFERENCIAS_INCORPORACION;
  if (tipo.startsWith('recordatorio')) return REFERENCIAS_RECORDATORIO;
  return [];
}

/** Guarda el registro, calcula el cumplimiento y prepara la exportación. */
@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private readonly config = inject(ConfiguracionService);
  private siguienteId = 1;

  private readonly _eventos = signal<readonly EventoAuditoria[]>([]);
  readonly eventos = this._eventos.asReadonly();

  /** Estado actual de las tres condiciones; lo actualiza AvisoContinuoService. */
  readonly estado = signal<EstadoAviso>({
    etiquetaVisible: null,
    recordatorioAlDia: true,
    espectadoresSinAviso: 0,
  });

  /** El estándar del TFE exige las tres condiciones a la vez. */
  readonly cumple = computed(() => {
    const e = this.estado();
    return e.etiquetaVisible === true && e.recordatorioAlDia && e.espectadoresSinAviso === 0;
  });

  /** Las verificaciones por minuto no se cuentan: repiten un fallo ya registrado. */
  readonly fallos = computed(
    () =>
      this._eventos().filter((e) => e.resultado === 'fallo' && e.tipo !== 'etiqueta-verificada')
        .length,
  );

  registrar(
    tipo: TipoEvento,
    resultado: ResultadoEvento,
    segundoEmision: number,
    motivo?: MotivoAviso,
  ): void {
    const evento: EventoAuditoria = {
      id: this.siguienteId++,
      tipo,
      resultado,
      hora: new Date().toISOString(),
      segundoEmision: Math.floor(segundoEmision),
      escenario: this.config.escenario(),
      ...(motivo ? { motivo } : {}),
      referencias: referenciasDe(tipo),
    };
    this._eventos.update((lista) => [...lista, evento]);
  }

  actualizarEstado(cambio: Partial<EstadoAviso>): void {
    this.estado.update((e) => ({ ...e, ...cambio }));
  }

  vaciar(): void {
    this._eventos.set([]);
    this.siguienteId = 1;
  }

  /** Contenido exportable: incluye la configuración para poder interpretar los minutos. */
  exportar(): string {
    const eventos = this._eventos();
    const usadas = new Set(eventos.flatMap((e) => e.referencias));
    return JSON.stringify(
      {
        prototipo: 'Aviso Continuo',
        advertencia:
          'Datos simulados. El resultado se mide con el estándar propuesto en el TFE, no con el RIA.',
        exportadoEn: new Date().toISOString(),
        configuracion: {
          escenario: this.config.escenario(),
          intervaloMinutos: this.config.intervaloMinutos(),
          modoDemostracion: this.config.modoDemo(),
          factorTiempo: this.config.factorTiempo(),
        },
        avisoContinuo: this.cumple() ? 'CUMPLE' : 'NO CUMPLE',
        condiciones: this.estado(),
        totalFallos: this.fallos(),
        eventos,
        referencias: [...usadas].map((id) => ({
          id,
          fuente: REFERENCIAS[id].fuente,
          cita: REFERENCIAS[id].cita.es,
          alcance: REFERENCIAS[id].alcance.es,
        })),
      },
      null,
      2,
    );
  }
}
