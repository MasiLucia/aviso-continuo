import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AvisoContinuoService } from '../../servicios/aviso-continuo.service';
import { IdiomaService } from '../../servicios/idioma.service';

/**
 * Elemento 3. Banner breve sobre el chat. La región aria-live existe siempre en
 * la página para que los lectores de pantalla detecten cada aparición.
 */
@Component({
  selector: 'app-recordatorio-periodico',
  template: `
    <div aria-live="polite" aria-atomic="true">
      @if (aviso.recordatorio(); as r) {
        @for (id of [r.id]; track id) {
          <p class="banner">
            <img src="iconos/icono-ue-ai.svg" alt="" /><span>{{ t().recordatorio.texto }}</span>
          </p>
        }
      }
    </div>
  `,
  styles: `
    .banner {
      display: flex;
      align-items: center;
      gap: 0.5em;
      padding: 0.35em 0.8em 0.35em 0.3em;
      border-radius: 12px;
      background: #fff3c9;
      color: #000;
      font-weight: 600;
      line-height: 1.25;
      animation: entrar 0.35s ease-out;
    }
    img {
      width: 2.8em;
      height: 2.8em;
      flex: none;
    }
    @keyframes entrar {
      from {
        opacity: 0;
        transform: translateY(0.6em);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordatorioPeriodicoComponent {
  protected readonly aviso = inject(AvisoContinuoService);
  protected readonly t = inject(IdiomaService).t;
}
