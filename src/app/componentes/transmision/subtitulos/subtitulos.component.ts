import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IdiomaService } from '../../../servicios/idioma.service';
import { TransmisionMockService } from '../../../servicios/transmision-mock.service';

/** Subtítulos rotativos, con frases de urgencia propias del live shopping. */
@Component({
  selector: 'app-subtitulos',
  template: `
    <p [class.urgencia]="mock.subtitulo().urgencia">
      <span class="solo-lector">{{ idioma.t().emision.subtitulos }}: </span
      >{{ mock.subtitulo().texto[idioma.idioma()] }}
    </p>
  `,
  styles: `
    p {
      min-height: 3.2em;
      display: grid;
      align-content: center;
      padding: 0.35em 0.8em;
      border-radius: 10px;
      background: rgb(20 10 36 / 84%);
      text-align: center;
      font-weight: 600;
      line-height: 1.25;
      text-wrap: balance;
    }
    .urgencia {
      color: #ffd9a0;
      font-weight: 800;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubtitulosComponent {
  protected readonly mock = inject(TransmisionMockService);
  protected readonly idioma = inject(IdiomaService);
}
