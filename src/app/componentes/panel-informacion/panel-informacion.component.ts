import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { AVATAR, COMERCIANTE, PROVEEDOR_IA } from '../../datos/comercio.mock';
import { IdiomaService } from '../../servicios/idioma.service';
import { PanelTecnicoComponent } from './panel-tecnico/panel-tecnico.component';

/** Segunda capa de información, abierta desde la «i» de la etiqueta. */
@Component({
  selector: 'app-panel-informacion',
  imports: [PanelTecnicoComponent],
  templateUrl: './panel-informacion.component.html',
  styleUrl: './panel-informacion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'cerrar.emit(); $event.stopPropagation()' },
})
export class PanelInformacionComponent {
  readonly cerrar = output<void>();

  protected readonly t = inject(IdiomaService).t;
  protected readonly comerciante = COMERCIANTE;
  protected readonly proveedor = PROVEEDOR_IA;
  protected readonly avatar = AVATAR;
  protected readonly mostrarReclamo = signal(false);
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');

  constructor() {
    const focoPrevio = inject(DOCUMENT).activeElement as HTMLElement | null;
    afterNextRender(() => this.titulo().nativeElement.focus());
    inject(DestroyRef).onDestroy(() => {
      if (focoPrevio?.isConnected) focoPrevio.focus();
    });
  }
}
