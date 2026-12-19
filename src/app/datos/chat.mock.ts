import { ComentarioChat } from '../modelos/producto';

type Plantilla = Omit<ComentarioChat, 'id'>;

/** Comentarios simulados. Algunos reflejan la duda sobre quién presenta. */
export const COMENTARIOS: readonly Plantilla[] = [
  { autor: 'nube_22', texto: { es: '¡Hola! Recién llego', en: 'Hi! Just got here' } },
  {
    autor: 'marea',
    texto: { es: '¿Sirve para piel sensible?', en: 'Is it OK for sensitive skin?' },
  },
  { autor: 'ines.k', texto: { es: 'Qué buen precio', en: 'Great price' } },
  {
    autor: 'olmo_7',
    texto: { es: '¿Quien presenta es una persona real?', en: 'Is the presenter a real person?' },
  },
  { autor: 'ruta40', texto: { es: 'Ya lo compré la semana pasada', en: 'I bought it last week' } },
  { autor: 'faro', texto: { es: '¿Cuánto tarda el envío?', en: 'How long does shipping take?' } },
  { autor: 'lila_m', texto: { es: '¿Tiene perfume?', en: 'Is it scented?' } },
  {
    autor: 'trigo',
    texto: {
      es: 'Ah, es un avatar, gracias por aclararlo',
      en: 'Oh, it is an avatar. Good to know',
    },
  },
  { autor: 'norte9', texto: { es: '¿Se puede devolver?', en: 'Can I return it?' } },
  { autor: 'salvia', texto: { es: 'Me lo llevo', en: 'I will take it' } },
];
