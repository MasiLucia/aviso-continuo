import { TestBed } from '@angular/core/testing';
import { TipoEvento } from '../modelos/evento-auditoria';
import { AuditoriaService } from './auditoria.service';
import { AvisoContinuoService } from './aviso-continuo.service';
import { ConfiguracionService } from './configuracion.service';
import { SonidoService } from './sonido.service';

describe('AvisoContinuoService', () => {
  let aviso: AvisoContinuoService;
  let auditoria: AuditoriaService;
  let config: ConfiguracionService;

  const contar = (tipo: TipoEvento) => auditoria.eventos().filter((e) => e.tipo === tipo).length;
  /** Avanza en pasos de un segundo real, como haría el temporizador. */
  const avanzar = (segundos: number) => {
    for (let i = 0; i < segundos; i++) aviso.avanzar(1000);
  };

  beforeEach(() => {
    aviso = TestBed.inject(AvisoContinuoService);
    auditoria = TestBed.inject(AuditoriaService);
    config = TestBed.inject(ConfiguracionService);
    aviso.informarVisibilidadEtiqueta(true);
  });

  it('emite el primer recordatorio a los 5 minutos y no antes', () => {
    avanzar(299);
    expect(contar('recordatorio-mostrado')).toBe(0);
    avanzar(1);
    expect(contar('recordatorio-mostrado')).toBe(1);
    expect(aviso.recordatorio()?.motivo).toBe('periodico');
  });

  it('en modo demostración, 5 minutos de emisión son 20 segundos reales', () => {
    config.modoDemo.set(true);
    avanzar(19);
    expect(contar('recordatorio-mostrado')).toBe(0);
    avanzar(1);
    expect(contar('recordatorio-mostrado')).toBe(1);
    expect(auditoria.eventos().at(-1)?.segundoEmision).toBeGreaterThanOrEqual(300);
  });

  it('el banner se retira solo y reaparece en el siguiente intervalo', () => {
    config.modoDemo.set(true);
    avanzar(20);
    expect(aviso.recordatorio()).not.toBeNull();
    avanzar(9);
    expect(aviso.recordatorio()).toBeNull();
    avanzar(11);
    expect(aviso.recordatorio()).not.toBeNull();
  });

  it('respeta un intervalo distinto y limita valores no válidos', () => {
    config.fijarIntervalo(2);
    avanzar(120);
    expect(contar('recordatorio-mostrado')).toBe(1);
    config.fijarIntervalo(0);
    expect(config.intervaloMinutos()).toBe(1);
    config.fijarIntervalo(NaN);
    expect(config.intervaloMinutos()).toBe(1);
  });

  it('avisa al espectador que entra en el minuto 75 sin acumular recordatorios', () => {
    aviso.simularEntradaTardia();
    avanzar(1);
    expect(Math.floor(aviso.segundos() / 60)).toBe(75);
    expect(aviso.avisoIncorporacion()).not.toBeNull();
    expect(contar('incorporacion-mostrada')).toBe(1);
    expect(contar('recordatorio-mostrado')).toBe(0);

    aviso.confirmarIncorporacion();
    expect(aviso.avisoIncorporacion()).toBeNull();
    expect(contar('incorporacion-confirmada')).toBe(1);
    expect(auditoria.cumple()).toBe(true);
  });

  it('«solo aviso inicial» deja sin aviso a quien entra tarde', () => {
    aviso.cambiarEscenario('solo-inicial');
    expect(aviso.etiquetaActiva()).toBe(true);
    aviso.simularEntradaTardia();
    expect(aviso.etiquetaActiva()).toBe(false);
    expect(aviso.avisoIncorporacion()).toBeNull();
    expect(contar('incorporacion-omitida')).toBe(1);
    expect(auditoria.cumple()).toBe(false);
  });

  it('el modo incumplimiento suprime los tres avisos y registra los fallos', () => {
    aviso.cambiarEscenario('sin-aviso');
    expect(aviso.etiquetaActiva()).toBe(false);
    aviso.informarVisibilidadEtiqueta(false);
    avanzar(300);
    aviso.simularEntradaTardia();
    expect(contar('etiqueta-no-visible')).toBe(1);
    expect(contar('recordatorio-omitido')).toBe(1);
    expect(contar('incorporacion-omitida')).toBe(1);
    expect(auditoria.fallos()).toBe(3);
    expect(auditoria.cumple()).toBe(false);
  });

  it('al restablecer el aviso vuelve a CUMPLE y conserva los fallos', () => {
    aviso.cambiarEscenario('sin-aviso');
    aviso.informarVisibilidadEtiqueta(false);
    avanzar(300);
    aviso.simularEntradaTardia();
    aviso.cambiarEscenario('continuo');
    aviso.informarVisibilidadEtiqueta(true);
    expect(aviso.avisoIncorporacion()).not.toBeNull();
    // El recordatorio espera a que se cierre el aviso de incorporación.
    avanzar(1);
    expect(aviso.recordatorio()).toBeNull();
    expect(auditoria.cumple()).toBe(false);
    aviso.confirmarIncorporacion();
    avanzar(1);
    expect(aviso.recordatorio()?.motivo).toBe('recuperacion');
    expect(auditoria.cumple()).toBe(true);
    expect(auditoria.fallos()).toBe(3);
  });

  it('el recordatorio reaparece tras una interrupción', () => {
    aviso.simularPausa();
    avanzar(6);
    expect(aviso.enPausa()).toBe(false);
    expect(aviso.recordatorio()?.motivo).toBe('tras-interrupcion');
  });

  it('no anota como mostrado un recordatorio que taparía el panel «i»', () => {
    aviso.infoAbierta.set(true);
    avanzar(310);
    expect(contar('recordatorio-mostrado')).toBe(0);
    aviso.infoAbierta.set(false);
    avanzar(1);
    expect(contar('recordatorio-mostrado')).toBe(1);
  });

  it('una etiqueta tapada o retirada basta para NO CUMPLE', () => {
    expect(auditoria.cumple()).toBe(true);
    aviso.informarVisibilidadEtiqueta(false);
    expect(auditoria.cumple()).toBe(false);
  });

  it('verifica la etiqueta una vez por minuto de emisión', () => {
    avanzar(180);
    expect(contar('etiqueta-verificada')).toBe(3);
  });

  it('el sonido acompaña al recordatorio solo si está activado', () => {
    const tono = vi
      .spyOn(TestBed.inject(SonidoService), 'tono')
      .mockImplementation(() => undefined);
    avanzar(300);
    expect(tono).not.toHaveBeenCalled();
    config.sonido.set(true);
    avanzar(300);
    expect(tono).toHaveBeenCalledTimes(1);
  });

  it('exporta un JSON válido con el resultado, los eventos y sus referencias', () => {
    avanzar(300);
    const datos = JSON.parse(auditoria.exportar());
    expect(datos.avisoContinuo).toBe('CUMPLE');
    expect(datos.eventos.length).toBe(auditoria.eventos().length);
    expect(datos.referencias.map((r: { id: string }) => r.id)).toContain('codigo-1-2-2-b');
  });

  it('reiniciar vuelve al minuto 0 y vacía el registro', () => {
    aviso.simularEntradaTardia();
    aviso.reiniciar();
    expect(aviso.segundos()).toBe(0);
    expect(aviso.avisoIncorporacion()).toBeNull();
    expect(auditoria.eventos().map((e) => e.tipo)).toEqual([
      'emision-iniciada',
      'etiqueta-visible',
    ]);
  });
});
