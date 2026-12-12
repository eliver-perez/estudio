// Sonidos de «Uno de lengua». El ambiente (calle de tarde, con la vaporera y la plancha) sale de la escena: mundo.json →
// lugares.esquina. Los tiempos de los dos besos y del remate son los de la coreografía. Sin pasos.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  return {
    efectos: [
      { tipo: 'beso', t: TI.beso1 - 0.12, gain: 0.5 },                      // ¡muac!
      { tipo: 'womp', t: TI.suelta1 + 0.35, gain: 0.1 },                    // al indeciso se le cae la quijada
      { tipo: 'beso', t: TI.beso2 - 0.12, gain: 0.42 },                     // el segundo, de espaldas
      { tipo: 'whoosh', t: TI.sale, d: 0.35, gain: 0.07 },                  // Brayan sale disparado del carrito
      { tipo: 'whoosh', t: TI.voltea - 0.05, d: 0.4, gain: 0.08 },          // da media vuelta
      { tipo: 'trombonTriste', t: TI.REM + 0.5, gain: 0.07 },               // se va por la banqueta
    ],
    // la voz de la vecina (suave) sale 13 a 18 dB abajo de las demás: se sube para que quede pareja
    volumenVoces: { '02': 4.5, '07': 7.0 },
    // los besos y el remate: el radio casi desaparece
    bajarMusica: [[T('04').end, T('05').t0], [TI.REM, DUR + 1]],
  };
}
