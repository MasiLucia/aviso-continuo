import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ConfiguracionComponent } from './componentes/configuracion/configuracion.component';
import { PanelAuditorComponent } from './componentes/panel-auditor/panel-auditor.component';
import { TransmisionComponent } from './componentes/transmision/transmision.component';
import { Idioma } from './modelos/configuracion';
import { AvisoContinuoService } from './servicios/aviso-continuo.service';
import { IdiomaService } from './servicios/idioma.service';

type Panel = 'auditor' | 'configuracion';

/** Organiza la pantalla: emisión, auditor y demostración según el ancho disponible. */
@Component({
  selector: 'app-root',
  imports: [TransmisionComponent, PanelAuditorComponent, ConfiguracionComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-panel]': 'panel()', '(document:keydown.escape)': 'cerrarSiMovil()' },
})
export class AppComponent {
  private readonly ventana = inject(DOCUMENT).defaultView;
  protected readonly idioma = inject(IdiomaService);
  protected readonly t = this.idioma.t;

  /** Móvil: el panel se abre como hoja inferior y la emisión sigue visible arriba. */
  protected readonly esMovil = signal(false);
  /** Proyector: auditor y demostración se ven a la vez. */
  protected readonly esAncho = signal(true);
  private readonly elegido = signal<Panel | null>(null);

  protected readonly panel = computed<Panel | null>(
    () => this.elegido() ?? (this.esMovil() ? null : 'auditor'),
  );
  protected readonly verAuditor = computed(() => this.esAncho() || this.panel() === 'auditor');
  protected readonly verConfiguracion = computed(
    () => this.esAncho() || this.panel() === 'configuracion',
  );

  constructor() {
    const destruir = inject(DestroyRef);
    this.observar('(max-width: 759px)', (v) => this.esMovil.set(v), destruir);
    this.observar('(min-width: 1180px)', (v) => this.esAncho.set(v), destruir);
    inject(AvisoContinuoService).iniciar();
  }

  protected alternar(panel: Panel): void {
    this.elegido.set(this.esMovil() && this.elegido() === panel ? null : panel);
  }

  /** Tras una acción de la demo, en móvil se cierra la hoja para ver el efecto. */
  protected cerrarSiMovil(): void {
    if (this.esMovil()) this.elegido.set(null);
  }

  protected cambiarIdioma(valor: string): void {
    this.idioma.idioma.set(valor as Idioma);
  }

  private observar(consulta: string, aplicar: (v: boolean) => void, destruir: DestroyRef): void {
    const mq = this.ventana?.matchMedia?.(consulta);
    if (!mq) return;
    aplicar(mq.matches);
    const alCambiar = (e: MediaQueryListEvent) => aplicar(e.matches);
    mq.addEventListener('change', alCambiar);
    destruir.onDestroy(() => mq.removeEventListener('change', alCambiar));
  }
}
