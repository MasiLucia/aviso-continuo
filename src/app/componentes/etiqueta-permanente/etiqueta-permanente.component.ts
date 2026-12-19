import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { AvisoContinuoService } from '../../servicios/aviso-continuo.service';
import { IdiomaService } from '../../servicios/idioma.service';

const CADA_MEDICION_MS = 500;

/**
 * Elemento 1. Distintivo fijo, sin cierre. No declara que está visible: lo mide
 * en la página (tamaño, posición, opacidad y que nada lo tape) y lo comunica.
 */
@Component({
  selector: 'app-etiqueta-permanente',
  templateUrl: './etiqueta-permanente.component.html',
  styleUrl: './etiqueta-permanente.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EtiquetaPermanenteComponent {
  readonly infoAbierta = input.required<boolean>();
  readonly alternarInfo = output<void>();

  protected readonly t = inject(IdiomaService).t;
  private readonly aviso = inject(AvisoContinuoService);
  private readonly documento = inject(DOCUMENT);
  private readonly distintivo = viewChild.required<ElementRef<HTMLElement>>('distintivo');

  constructor() {
    let temporizador: ReturnType<typeof setInterval> | undefined;
    afterNextRender(() => {
      this.medir();
      temporizador = setInterval(() => this.medir(), CADA_MEDICION_MS);
    });
    inject(DestroyRef).onDestroy(() => {
      clearInterval(temporizador);
      this.aviso.informarVisibilidadEtiqueta(false);
    });
  }

  private medir(): void {
    if (this.documento.hidden) return;
    this.aviso.informarVisibilidadEtiqueta(this.estaVisible());
  }

  private estaVisible(): boolean {
    const el = this.distintivo().nativeElement;
    const ventana = this.documento.defaultView;
    const r = el.getBoundingClientRect();
    if (!ventana || r.width === 0 || r.height === 0) return false;
    const dentro =
      r.top >= 0 && r.left >= 0 && r.bottom <= ventana.innerHeight && r.right <= ventana.innerWidth;
    if (!dentro) return false;
    if (
      el.checkVisibility &&
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      return false;
    // Nada debe taparla: se comprueba en tres puntos de la etiqueta.
    const y = r.top + r.height / 2;
    return [0.1, 0.5, 0.9].every((f) => {
      const encima = this.documento.elementFromPoint(r.left + r.width * f, y);
      return encima !== null && el.contains(encima);
    });
  }
}
