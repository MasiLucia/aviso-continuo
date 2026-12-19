import { Idioma } from './configuracion';

/** Distingue derecho vinculante, orientación no vinculante y propuesta propia. */
export type FuenteReferencia = 'RIA' | 'Directrices' | 'Código' | 'Analogía' | 'TFE';

export type IdReferencia =
  'ria-50-5' | 'directrices-143' | 'codigo-1-2-2-b' | 'kftc-2020' | 'tfe-aviso-continuo';

export interface Referencia {
  readonly id: IdReferencia;
  readonly fuente: FuenteReferencia;
  readonly cita: Record<Idioma, string>;
  readonly alcance: Record<Idioma, string>;
}
