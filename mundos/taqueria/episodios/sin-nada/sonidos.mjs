// Sonidos de «El que pide sin nada». El ambiente (la calle de día, con la vaporera y la plancha) sale de la escena:
// mundo.json → lugares.esquina. Los tiempos (la charola, los tacos que desaparecen y las charolas del remate) son los de la
// coreografía. Sin pasos.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const tacos = [0, 1, 2, 3, 4].map(i => ({ tipo: 'blip', t: TI.quita + i * TI.cadaTaco + 0.05, notas: [990 - i * 90], d: 0.06, onda: 'sine', gain: 0.05 }));
  return {
    efectos: [
      { tipo: 'charola', t: TI.charola, gain: 0.18 },                       // «¡Sale! Así, solitos.»
      ...tacos,                                                             // los tacos desaparecen uno por uno
      { tipo: 'charola', t: TI.sirve, gain: 0.2 },                          // «una orden de nada»
      { tipo: 'charola', t: TI.aparta + 0.4, gain: 0.12 },                  // la vacía, a un lado
      { tipo: 'charola', t: TI.llena1, gain: 0.18 },                        // dos órdenes con todo
      { tipo: 'charola', t: TI.llena2, gain: 0.18 },
    ],
    // el remate en silencio: el radio casi desaparece
    bajarMusica: [[TI.REM, DUR + 1]],
  };
}
