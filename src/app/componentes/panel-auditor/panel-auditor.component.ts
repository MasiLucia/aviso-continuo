import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { REFERENCIAS } from '../../datos/referencias-normativas';
import { EventoAuditoria } from '../../modelos/evento-auditoria';
import { AuditoriaService } from '../../servicios/auditoria.service';
import { AvisoContinuoService } from '../../servicios/aviso-continuo.service';
import { IdiomaService } from '../../servicios/idioma.service';
import { formatoEmision } from '../../servicios/tiempo';

/** Vista para una autoridad o para el propio comerciante. */
@Component({
  selector: 'app-panel-auditor',
  templateUrl: './panel-auditor.component.html',
  styleUrl: './panel-auditor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelAuditorComponent {
  protected readonly auditoria = inject(AuditoriaService);
  protected readonly aviso = inject(AvisoContinuoService);
  protected readonly idioma = inject(IdiomaService);
  private readonly documento = inject(DOCUMENT);

  protected readonly t = this.idioma.t;
  protected readonly estado = this.auditoria.estado;
  protected readonly referencias = REFERENCIAS;
  protected readonly leyenda = Object.values(REFERENCIAS);

  protected readonly verVerificaciones = signal(false);
  protected readonly proximo = computed(() =>
    formatoEmision(Math.ceil(this.aviso.segundosHastaRecordatorio())),
  );
  protected readonly verificaciones = computed(
    () => this.auditoria.eventos().filter((e) => e.tipo === 'etiqueta-verificada').length,
  );

  /** Lo más reciente arriba; las verificaciones por minuto son opcionales. */
  protected readonly filas = computed(() => {
    const todas = this.verVerificaciones();
    return this.auditoria
      .eventos()
      .filter((e) => todas || e.tipo !== 'etiqueta-verificada')
      .reverse();
  });

  protected hora(e: EventoAuditoria): string {
    return new Date(e.hora).toLocaleTimeString(this.idioma.region(), { hour12: false });
  }

  protected minuto(e: EventoAuditoria): string {
    return formatoEmision(e.segundoEmision);
  }

  protected detalle(e: EventoAuditoria): string {
    if (e.tipo === 'escenario-cambiado') return this.t().config.escenarios[e.escenario].nombre;
    return e.motivo ? this.t().auditor.motivos[e.motivo] : '';
  }

  protected exportar(): void {
    const blob = new Blob([this.auditoria.exportar()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const enlace = this.documento.createElement('a');
    enlace.href = url;
    enlace.download = `auditoria-aviso-continuo-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    enlace.click();
    URL.revokeObjectURL(url);
  }
}
