import { Injectable } from '@angular/core';

/** Tono breve generado con Web Audio: no necesita archivos ni conexión. */
@Injectable({ providedIn: 'root' })
export class SonidoService {
  private contexto?: AudioContext;

  tono(): void {
    if (typeof AudioContext === 'undefined') return;
    this.contexto ??= new AudioContext();
    const ctx = this.contexto;
    void ctx.resume();
    [660, 880].forEach((frecuencia, i) => {
      const inicio = ctx.currentTime + i * 0.16;
      const oscilador = ctx.createOscillator();
      const volumen = ctx.createGain();
      oscilador.frequency.value = frecuencia;
      volumen.gain.setValueAtTime(0.0001, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.18, inicio + 0.02);
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.15);
      oscilador.connect(volumen).connect(ctx.destination);
      oscilador.start(inicio);
      oscilador.stop(inicio + 0.16);
    });
  }
}
