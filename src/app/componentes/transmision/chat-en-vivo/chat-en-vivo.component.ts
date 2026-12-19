import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IdiomaService } from '../../../servicios/idioma.service';
import { TransmisionMockService } from '../../../servicios/transmision-mock.service';

/** Chat simulado. No se anuncia en voz alta para no competir con los avisos. */
@Component({
  selector: 'app-chat-en-vivo',
  template: `
    <div role="log" aria-live="off" [attr.aria-label]="idioma.t().emision.chat">
      <ul>
        @for (c of mock.comentarios(); track c.id) {
          <li [class.sistema]="c.sistema">
            <strong>{{ c.autor }}</strong> {{ c.texto[idioma.idioma()] }}
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      overflow: hidden;
      mask-image: linear-gradient(transparent, #000 1.6em);
    }
    ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.3em;
    }
    li {
      padding: 0.2em 0.65em;
      border-radius: 10px;
      background: rgb(20 10 36 / 80%);
      font-size: 0.9em;
    }
    strong {
      color: #ffcdb3;
    }
    .sistema {
      background: #fff;
      color: var(--tinta);
    }
    .sistema strong {
      color: var(--acento);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatEnVivoComponent {
  protected readonly mock = inject(TransmisionMockService);
  protected readonly idioma = inject(IdiomaService);
}
