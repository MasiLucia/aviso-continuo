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

@Component({
  selector: 'app-configuracion',
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfiguracionComponent {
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
    if (this.config.sonido()) this.sonido.tono();
  }
}
