import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AVATAR, COMERCIANTE, PROVEEDOR_IA } from '../../../datos/comercio.mock';
import { MetadatosContenido } from '../../../modelos/metadatos';
import { AvisoContinuoService } from '../../../servicios/aviso-continuo.service';
import { IdiomaService } from '../../../servicios/idioma.service';

/** Metadatos de origen que llevaría el flujo de video (ejemplo, sin validez técnica). */
@Component({
  selector: 'app-panel-tecnico',
  template: `
    <p>{{ t().info.tecnicoNota }}</p>
    <pre tabindex="0" role="region" [attr.aria-label]="t().info.tecnico">{{ json() }}</pre>
  `,
  styles: `
    p {
      font-size: 0.88em;
      margin-bottom: 0.5em;
    }
    pre {
      margin: 0;
      padding: 0.8em;
      border-radius: 10px;
      background: var(--tinta);
      color: #f2edff;
      font-family: var(--fuente-datos);
      font-size: 0.78em;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelTecnicoComponent {
  protected readonly t = inject(IdiomaService).t;
  private readonly aviso = inject(AvisoContinuoService);

  protected readonly json = computed(() => {
    const fecha = this.aviso.inicioEmision().toISOString();
    const metadatos: MetadatosContenido = {
      generadoPorIA: true,
      tipoContenido: 'avatar sintético en directo',
      proveedor: PROVEEDOR_IA.nombre,
      responsableDespliegue: COMERCIANTE.razonSocial,
      fechaGeneracion: fecha,
      imitaPersonaReal: AVATAR.imitaPersonaReal,
      firma: { algoritmo: 'SIMULADO', valor: 'firma-simulada-sin-validez', selloTiempo: fecha },
      aviso: 'Ejemplo académico: no implementa C2PA.',
    };
    return JSON.stringify(metadatos, null, 2);
  });
}
