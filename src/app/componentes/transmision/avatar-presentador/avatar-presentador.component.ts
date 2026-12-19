import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ConfiguracionService } from '../../../servicios/configuracion.service';
import { IdiomaService } from '../../../servicios/idioma.service';

/** Silueta abstracta, sin rasgos: la «boca» son barras de voz. No representa a nadie. */
@Component({
  selector: 'app-avatar-presentador',
  templateUrl: './avatar-presentador.component.html',
  styleUrl: './avatar-presentador.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.quieto]': '!config.movimiento()' },
})
export class AvatarPresentadorComponent {
  protected readonly config = inject(ConfiguracionService);
  protected readonly t = inject(IdiomaService).t;
  protected readonly barras = [0, 1, 2, 3, 4];
}
