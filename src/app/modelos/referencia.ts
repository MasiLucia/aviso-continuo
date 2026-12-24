import { Idioma } from './configuracion';

/** Distingue derecho vinculante, derecho comparado y propuesta propia. */
export type FuenteReferencia = 'RIA' | 'Analogía' | 'TFE';

export type IdReferencia = 'ria-50-5' | 'kftc-2020' | 'tfe-aviso-continuo';

export interface Referencia {
  readonly id: IdReferencia;
  readonly fuente: FuenteReferencia;
  readonly cita: Record<Idioma, string>;
  readonly alcance: Record<Idioma, string>;
}
