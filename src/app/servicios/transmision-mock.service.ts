import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { COMENTARIOS } from '../datos/chat.mock';
import { SUBTITULOS } from '../datos/comercio.mock';
import { ES } from '../i18n/es';
import { EN } from '../i18n/en';
import { ComentarioChat } from '../modelos/producto';
import { AvisoContinuoService } from './aviso-continuo.service';
import { ConfiguracionService } from './configuracion.service';

const CADA_SUBTITULO_MS = 5000;
const CADA_COMENTARIO_MS = 3500;
const MAX_COMENTARIOS = 12;

/**
 * Elementos simulados de la venta. Van siempre a velocidad normal: el modo
 * demostración solo acelera el reloj de la emisión, para que se puedan leer.
 */
@Injectable({ providedIn: 'root' })
export class TransmisionMockService {
  private readonly aviso = inject(AvisoContinuoService);
  private readonly config = inject(ConfiguracionService);

  private readonly indiceSubtitulo = signal(0);
  readonly subtitulo = computed(() => SUBTITULOS[this.indiceSubtitulo() % SUBTITULOS.length]);
  readonly comentarios = signal<readonly ComentarioChat[]>([]);
  readonly espectadores = signal(1248);

  private indiceComentario = 0;
  private siguienteId = 1;

  constructor() {
    this.agregarComentario();
    const subtitulos = setInterval(() => {
      if (this.config.movimiento()) this.indiceSubtitulo.update((i) => i + 1);
    }, CADA_SUBTITULO_MS);
    const comentarios = setInterval(() => {
      if (!this.config.movimiento()) return;
      this.agregarComentario();
      this.espectadores.update((n) => Math.max(900, n + Math.round(Math.random() * 24 - 10)));
    }, CADA_COMENTARIO_MS);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(subtitulos);
      clearInterval(comentarios);
    });

    // El espectador tardío aparece en el chat en todos los escenarios.
    effect(() => {
      const n = this.aviso.entradasTardias();
      if (n > 0) untracked(() => this.anunciarEntrada(n));
    });
  }

  private agregarComentario(): void {
    const plantilla = COMENTARIOS[this.indiceComentario++ % COMENTARIOS.length];
    this.publicar({ ...plantilla, id: this.siguienteId++ });
  }

  private anunciarEntrada(n: number): void {
    this.espectadores.update((v) => v + 1);
    this.publicar({
      id: this.siguienteId++,
      autor: `visitante_${n}`,
      texto: { es: ES.emision.seUnio, en: EN.emision.seUnio },
      sistema: true,
    });
  }

  private publicar(comentario: ComentarioChat): void {
    this.comentarios.update((lista) => [...lista, comentario].slice(-MAX_COMENTARIOS));
  }
}
