import { Idioma } from './configuracion';

export interface Producto {
  readonly nombre: Record<Idioma, string>;
  readonly precio: number;
  readonly precioAnterior: number;
}

export interface ComentarioChat {
  readonly id: number;
  readonly autor: string;
  readonly texto: Record<Idioma, string>;
  readonly sistema?: boolean;
}

export interface Subtitulo {
  readonly texto: Record<Idioma, string>;
  readonly urgencia: boolean;
}
