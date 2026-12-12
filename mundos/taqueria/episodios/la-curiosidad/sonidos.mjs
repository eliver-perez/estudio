// Sonidos de «La curiosidad». Sin escenas: la esquina de día (ambiente «calle», con la vaporera y la plancha). Los tiempos
// (la tapa de la vaporera, las charolas, la escapada del oficinista y el remate) son los de la coreografía. Sin pasos.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  return {
    ambiente: 'calle',
    efectos: [
      { tipo: 'tapaVaporera', t: TI.abre, gain: 0.3 },                      // «es el vapor, joven»
      { tipo: 'vapor', t: TI.abre + 0.05, d: 1.4, gain: 0.12 },
      { tipo: 'tapaVaporera', t: TI.cierra, gain: 0.18 },
      { tipo: 'charola', t: TI.charola, gain: 0.18 },                       // la charola sobre la tapa
      { tipo: 'charola', t: TI.sirve, gain: 0.16 },                         // se la empuja a la señora
      { tipo: 'womp', t: TI.congela, gain: 0.16 },                          // el oficinista se congela
      { tipo: 'blip', t: TI.masTaco + 0.3, notas: [880, 1320], d: 0.08, onda: 'sine', gain: 0.06 },   // un taco más
      { tipo: 'destello', t: TI.pulgar + 0.15, gain: 0.12 },                // pulgar arriba
    ],
    // la escapada y el remate: el radio casi desaparece
    bajarMusica: [[TI.sale, T('11').end], [TI.REM, DUR + 1]],
  };
}
