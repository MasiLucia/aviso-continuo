import { Escenario } from './configuracion';
import { IdReferencia } from './referencia';

export type TipoEvento =
  | 'emision-iniciada'
  | 'escenario-cambiado'
  | 'interrupcion'
  | 'etiqueta-visible'
  | 'etiqueta-no-visible'
  | 'etiqueta-verificada'
  | 'incorporacion-mostrada'
  | 'incorporacion-confirmada'
  | 'incorporacion-omitida'
  | 'recordatorio-mostrado'
  | 'recordatorio-omitido';

export type ResultadoEvento = 'ok' | 'fallo' | 'info';

/** Por qué aparece (o se omite) un recordatorio o un aviso de incorporación. */
export type MotivoAviso = 'periodico' | 'tras-interrupcion' | 'recuperacion' | 'entrada';

/**
 * Los eventos guardan códigos, no textos: así el registro se muestra en
 * español o en inglés sin perder información.
 */
export interface EventoAuditoria {
  readonly id: number;
  readonly tipo: TipoEvento;
  readonly resultado: ResultadoEvento;
  /** Hora real, en ISO 8601. */
  readonly hora: string;
  /** Segundo de la transmisión simulada. */
  readonly segundoEmision: number;
  readonly escenario: Escenario;
  readonly motivo?: MotivoAviso;
  readonly referencias: readonly IdReferencia[];
}

/** Las tres condiciones del estándar propuesto en el TFE. */
export interface EstadoAviso {
  /** null: todavía no se ha medido. */
  readonly etiquetaVisible: boolean | null;
  readonly recordatorioAlDia: boolean;
  readonly espectadoresSinAviso: number;
}
