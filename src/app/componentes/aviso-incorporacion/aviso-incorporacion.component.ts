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

@Component({
  selector: 'app-aviso-incorporacion',
  templateUrl: './aviso-incorporacion.component.html',
  styleUrl: './aviso-incorporacion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvisoIncorporacionComponent {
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
      if (focoPrevio?.isConnected) focoPrevio.focus();
      if (documento.activeElement !== focoPrevio || focoPrevio === documento.body) {
        documento.querySelector<HTMLElement>('app-etiqueta-permanente button')?.focus();
      }
    });
  }
}
