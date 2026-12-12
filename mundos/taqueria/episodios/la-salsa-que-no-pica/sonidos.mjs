// Sonidos de «La salsa que no pica». El ambiente (calle de día, con la vaporera y la plancha) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (el molcajete, la cucharada, la cara roja, la llamarada y el remate) son los de la coreografía.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const efectos = [
    { tipo: 'clank', t: TI.pone - 0.12, gain: 0.12 },                                       // el molcajete de piedra sobre la tapa de acero
    { tipo: 'whoosh', t: TI.come - 0.15, d: 0.25, gain: 0.12 },                             // ¡la cucharada!
    { tipo: 'womp', t: TI.traga + 0.35, gain: 0.22 },                                       // se queda tieso…
    { tipo: 'llamarada', t: TI.fuego[0] - 0.05, d: TI.fuego[1] - TI.fuego[0] + 0.3, gain: 0.5 },   // ¡fuego!
    ...TI.bocanadas.map(t => ({ tipo: 'llamarada', t, d: 0.45, gain: 0.2 })),                // «¡agua! ¡agua!»
    { tipo: 'charola', t: TI.sirve + 0.8, gain: 0.2 },                                      // remate: otra orden
  ];
  // remate: una bocanadita con cada mordida (las mismas de la coreografía)
  for (let m = 1; TI.sirve + 0.9 + m * 0.75 < DUR - 0.3; m += 2) efectos.push({ tipo: 'llamarada', t: TI.sirve + 0.9 + m * 0.75 + 0.15, d: 0.4, gain: 0.14 });
  return {
    efectos,
    // la pausa de la cara roja y la llamarada: el radio casi desaparece; y en el remate
    bajarMusica: [[TI.traga + 0.2, T('05').t0], [T('08').t1, DUR + 1]],
  };
}
