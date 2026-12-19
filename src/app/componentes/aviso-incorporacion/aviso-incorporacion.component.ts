import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { IdiomaService } from '../../servicios/idioma.service';

/**
 * Elemento 2. Aviso para quien entra con la emisión empezada. Deja a la vista la
 * etiqueta permanente y solo se retira al pulsar «Entendido».
 */
@Component({
  selector: 'app-aviso-incorporacion',
  templateUrl: './aviso-incorporacion.component.html',
  styleUrl: './aviso-incorporacion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvisoIncorporacionComponent {
  /** Cambia con cada espectador: vuelve a llevar el foco al aviso. */
  readonly clave = input.required<number>();
  readonly confirmar = output<void>();

  protected readonly t = inject(IdiomaService).t;
  private readonly boton = viewChild.required<ElementRef<HTMLButtonElement>>('boton');

  constructor() {
    const documento = inject(DOCUMENT);
    const focoPrevio = documento.activeElement as HTMLElement | null;
    effect(() => {
      this.clave();
      this.boton().nativeElement.focus();
    });
    inject(DestroyRef).onDestroy(() => {
      // Devuelve el foco a donde estaba; si ese control ya no se ve (hoja cerrada
      // en móvil), lo lleva a la «i» de la etiqueta permanente.
      if (focoPrevio?.isConnected) focoPrevio.focus();
      if (documento.activeElement !== focoPrevio || focoPrevio === documento.body) {
        documento.querySelector<HTMLElement>('app-etiqueta-permanente button')?.focus();
      }
    });
  }
}
