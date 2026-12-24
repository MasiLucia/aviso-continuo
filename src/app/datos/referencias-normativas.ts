import { IdReferencia, Referencia } from '../modelos/referencia';

/**
 * Cada evento del auditor remite a estas referencias. El campo «alcance» dice
 * si se trata de derecho vinculante, derecho comparado o propuesta del TFE.
 */
export const REFERENCIAS: Record<IdReferencia, Referencia> = {
  'ria-50-5': {
    id: 'ria-50-5',
    fuente: 'RIA',
    cita: {
      es: 'Art. 50.5, Reglamento (UE) 2024/1689',
      en: 'Art. 50(5), Regulation (EU) 2024/1689',
    },
    alcance: {
      es: 'Vinculante. Información clara y distinguible, a más tardar en la primera interacción o exposición, y accesible.',
      en: 'Binding. Clear and distinguishable information, at the latest at the first interaction or exposure, and accessible.',
    },
  },
  'kftc-2020': {
    id: 'kftc-2020',
    fuente: 'Analogía',
    cita: {
      es: 'KFTC (Corea del Sur), Directrices sobre recomendaciones y avales (2026), p. 7',
      en: 'KFTC (South Korea), Guidelines on Recommendations and Endorsements (2026), p. 7',
    },
    alcance: {
      es: 'Derecho comparado, por analogía: cada 5 minutos, pero referida a revelar publicidad, no a presentadores de IA.',
      en: 'Comparative law, by analogy: every 5 minutes, but about disclosing advertising, not AI presenters.',
    },
  },
  'tfe-aviso-continuo': {
    id: 'tfe-aviso-continuo',
    fuente: 'TFE',
    cita: {
      es: 'Propuesta del TFE: aviso continuo',
      en: "Master's thesis proposal: continuous notice",
    },
    alcance: {
      es: 'Propuesta académica: etiqueta permanente, aviso de incorporación y recordatorio periódico, con registro auditable.',
      en: 'Academic proposal: permanent label, joining notice and periodic reminder, with an auditable log.',
    },
  },
};
