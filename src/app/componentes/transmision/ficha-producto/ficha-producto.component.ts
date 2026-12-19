import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { PRODUCTO } from '../../../datos/comercio.mock';
import { IdiomaService } from '../../../servicios/idioma.service';

/** Ficha del producto. El botón «Comprar» solo muestra un mensaje. */
@Component({
  selector: 'app-ficha-producto',
  templateUrl: './ficha-producto.component.html',
  styleUrl: './ficha-producto.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FichaProductoComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly t = this.idioma.t;
  protected readonly producto = PRODUCTO;
  protected readonly mensaje = signal(false);
  private temporizador?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.temporizador));
  }

  protected comprar(): void {
    clearTimeout(this.temporizador);
    this.mensaje.set(true);
    this.temporizador = setTimeout(() => this.mensaje.set(false), 4000);
  }
}
