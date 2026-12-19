import { Injectable, computed, signal } from '@angular/core';
import { Escenario } from '../modelos/configuracion';

/** Factor del modo demostración: 5 minutos de emisión equivalen a 20 segundos reales. */
export const FACTOR_DEMO = 15;
export const INTERVALO_MIN = 1;
export const INTERVALO_MAX = 60;

/** Ajustes de la demostración. No contiene lógica de avisos. */
@Injectable({ providedIn: 'root' })
export class ConfiguracionService {
  readonly intervaloMinutos = signal(5);
  readonly modoDemo = signal(false);
  readonly sonido = signal(false);
  readonly movimiento = signal(true);
  /** Se modifica desde AvisoContinuoService.cambiarEscenario, que además lo registra. */
  readonly escenario = signal<Escenario>('continuo');

  readonly factorTiempo = computed(() => (this.modoDemo() ? FACTOR_DEMO : 1));
  readonly intervaloSegundos = computed(() => this.intervaloMinutos() * 60);

  fijarIntervalo(valor: number): void {
    if (!Number.isFinite(valor)) return;
    this.intervaloMinutos.set(Math.min(INTERVALO_MAX, Math.max(INTERVALO_MIN, Math.round(valor))));
  }
}
