import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { ESCENARIOS } from '../../modelos/configuracion';
import { AvisoContinuoService } from '../../servicios/aviso-continuo.service';
import {
  ConfiguracionService,
  INTERVALO_MAX,
  INTERVALO_MIN,
} from '../../servicios/configuracion.service';
import { IdiomaService } from '../../servicios/idioma.service';
import { SonidoService } from '../../servicios/sonido.service';

/** Controles de quien presenta la demo. */
@Component({
  selector: 'app-configuracion',
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfiguracionComponent {
  /** Avisa de que se lanzó una acción visible en la emisión. */
  readonly accion = output<void>();

  protected readonly config = inject(ConfiguracionService);
  protected readonly aviso = inject(AvisoContinuoService);
  private readonly sonido = inject(SonidoService);
  protected readonly t = inject(IdiomaService).t;
  protected readonly escenarios = ESCENARIOS;
  protected readonly minimo = INTERVALO_MIN;
  protected readonly maximo = INTERVALO_MAX;

  protected entrarTarde(): void {
    this.accion.emit();
    this.aviso.simularEntradaTardia();
  }

  protected pausar(): void {
    this.accion.emit();
    this.aviso.simularPausa();
  }

  protected fijarIntervalo(campo: HTMLInputElement): void {
    if (campo.value !== '') this.config.fijarIntervalo(campo.valueAsNumber);
    campo.value = String(this.config.intervaloMinutos());
  }

  protected alternarSonido(): void {
    this.config.sonido.update((v) => !v);
    // Se oye al activarlo: sirve de prueba de volumen antes de presentar.
    if (this.config.sonido()) this.sonido.tono();
  }
}
