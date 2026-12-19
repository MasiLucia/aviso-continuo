import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { EN } from '../i18n/en';
import { ES } from '../i18n/es';
import { Idioma } from '../modelos/configuracion';

/** Cambia el idioma de toda la interfaz sin recargar ni reiniciar la emisión. */
@Injectable({ providedIn: 'root' })
export class IdiomaService {
  private readonly documento = inject(DOCUMENT);

  readonly idioma = signal<Idioma>('es');
  readonly t = computed(() => (this.idioma() === 'es' ? ES : EN));
  readonly region = computed(() => (this.idioma() === 'es' ? 'es-ES' : 'en-IE'));

  constructor() {
    // El atributo lang permite al lector de pantalla pronunciar bien los avisos.
    effect(() => (this.documento.documentElement.lang = this.idioma()));
  }

  precio(valor: number): string {
    return new Intl.NumberFormat(this.region(), { style: 'currency', currency: 'EUR' }).format(
      valor,
    );
  }

  numero(valor: number): string {
    return new Intl.NumberFormat(this.region()).format(valor);
  }
}
