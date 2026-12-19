import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { COMERCIANTE } from '../../datos/comercio.mock';
import { AvisoContinuoService } from '../../servicios/aviso-continuo.service';
import { IdiomaService } from '../../servicios/idioma.service';
import { formatoEmision } from '../../servicios/tiempo';
import { TransmisionMockService } from '../../servicios/transmision-mock.service';
import { AvisoIncorporacionComponent } from '../aviso-incorporacion/aviso-incorporacion.component';
import { EtiquetaPermanenteComponent } from '../etiqueta-permanente/etiqueta-permanente.component';
import { PanelInformacionComponent } from '../panel-informacion/panel-informacion.component';
import { RecordatorioPeriodicoComponent } from '../recordatorio-periodico/recordatorio-periodico.component';
import { AvatarPresentadorComponent } from './avatar-presentador/avatar-presentador.component';
import { ChatEnVivoComponent } from './chat-en-vivo/chat-en-vivo.component';
import { FichaProductoComponent } from './ficha-producto/ficha-producto.component';
import { SubtitulosComponent } from './subtitulos/subtitulos.component';

/** Pantalla de la transmisión: compone la venta simulada y los tres avisos. */
@Component({
  selector: 'app-transmision',
  imports: [
    AvatarPresentadorComponent,
    AvisoIncorporacionComponent,
    ChatEnVivoComponent,
    EtiquetaPermanenteComponent,
    FichaProductoComponent,
    PanelInformacionComponent,
    RecordatorioPeriodicoComponent,
    SubtitulosComponent,
  ],
  templateUrl: './transmision.component.html',
  styleUrl: './transmision.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransmisionComponent {
  protected readonly aviso = inject(AvisoContinuoService);
  protected readonly mock = inject(TransmisionMockService);
  protected readonly idioma = inject(IdiomaService);
  protected readonly t = this.idioma.t;
  protected readonly tienda = COMERCIANTE.nombre;

  protected readonly tiempo = computed(() => formatoEmision(this.aviso.segundos()));
  /** Con el diálogo abierto, el resto de la emisión no recibe foco; la etiqueta sí. */
  protected readonly bloqueada = computed(() => this.aviso.avisoIncorporacion() !== null);
}
