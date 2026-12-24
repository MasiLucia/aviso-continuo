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

export type MotivoAviso = 'periodico' | 'tras-interrupcion' | 'recuperacion' | 'entrada';

export interface EventoAuditoria {
  readonly id: number;
  readonly tipo: TipoEvento;
  readonly resultado: ResultadoEvento;
  readonly hora: string;
  readonly segundoEmision: number;
  readonly escenario: Escenario;
  readonly motivo?: MotivoAviso;
  readonly referencias: readonly IdReferencia[];
}

export interface EstadoAviso {
  readonly etiquetaVisible: boolean | null;
  readonly recordatorioAlDia: boolean;
  readonly espectadoresSinAviso: number;
}
