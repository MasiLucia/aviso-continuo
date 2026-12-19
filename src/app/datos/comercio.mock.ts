import { Producto, Subtitulo } from '../modelos/producto';

/** Todos los datos son ficticios. El dominio .example está reservado (RFC 2606). */
export const COMERCIANTE = {
  nombre: 'Tienda Aurora',
  razonSocial: 'Tienda Aurora S.L.',
  contacto: 'atencion@tienda-aurora.example',
} as const;

export const PROVEEDOR_IA = { nombre: 'Proveedor Ejemplo S.L.' } as const;

/** El avatar de la demostración es abstracto y no reproduce a nadie. */
export const AVATAR = { imitaPersonaReal: false, ultrasuplantacion: false } as const;

export const PRODUCTO: Producto = {
  nombre: { es: 'Sérum Alba · 30 ml', en: 'Alba Serum · 30 ml' },
  precio: 24.9,
  precioAnterior: 39.9,
};

export const SUBTITULOS: readonly Subtitulo[] = [
  {
    urgencia: false,
    texto: {
      es: '¡Bienvenidos a Tienda Aurora! Hoy les presento el Sérum Alba.',
      en: 'Welcome to Tienda Aurora! Today I am presenting Alba Serum.',
    },
  },
  { urgencia: true, texto: { es: '¡Quedan pocas unidades!', en: 'Only a few units left!' } },
  {
    urgencia: false,
    texto: {
      es: 'Textura ligera, pensada para usar por la mañana y por la noche.',
      en: 'A light texture, designed for morning and evening use.',
    },
  },
  {
    urgencia: true,
    texto: { es: 'La oferta termina en 10 minutos.', en: 'The offer ends in 10 minutes.' },
  },
  {
    urgencia: false,
    texto: {
      es: 'Leo sus preguntas en el chat, ¡escríbanme!',
      en: 'I am reading your questions in the chat, write to me!',
    },
  },
  {
    urgencia: true,
    texto: {
      es: '¡Este precio es solo durante el directo!',
      en: 'This price is for the live show only!',
    },
  },
];
