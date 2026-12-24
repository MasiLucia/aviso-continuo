import { IdReferencia, Referencia } from '../modelos/referencia';

/**
 * Cada evento del auditor remite a estas referencias. El campo «alcance» dice
 * si se trata de derecho vinculante, orientación o propuesta del TFE.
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
  'directrices-143': {
    id: 'directrices-143',
    fuente: 'Directrices',
    cita: {
      es: 'Directrices de la Comisión sobre el art. 50 (C/2026/6005), punto 143',
      en: 'Commission Guidelines on Art. 50 (C/2026/6005), point 143',
    },
    alcance: {
      es: 'No vinculante. La primera exposición se valora también respecto de cada persona que llega después.',
      en: 'Non-binding. First exposure is also assessed for any other person exposed later.',
    },
  },
  'codigo-1-2-2-b': {
    id: 'codigo-1-2-2-b',
    fuente: 'Código',
    cita: {
      es: 'Código de buenas prácticas sobre transparencia de contenidos generados por IA, submedida 1.2.2.b',
      en: 'Code of Practice on Transparency of AI-Generated Content, Sub-measure 1.2.2(b)',
    },
    alcance: {
      es: 'Voluntario; ultrafalsificaciones en video. Etiqueta al inicio, a intervalos regulares cuando sea posible y tras interrupciones; alienta la permanente.',
      en: 'Voluntary; deep fake video. Label at the start, at regular intervals where possible and after interruptions; encourages a permanent one.',
    },
  },
  'kftc-2020': {
    id: 'kftc-2020',
    fuente: 'Analogía',
    cita: {
      es: 'KFTC (Corea del Sur), pauta de 2020 para directos',
      en: 'KFTC (South Korea), 2020 rule for live streams',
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
