// Plan de sonido de «Dos más dos». El ambiente sale de las escenas (sala de día → sala al anochecer). Los tiempos son los
// mismos de la coreografía: se toman de su función tiempos(). Sin pasos.
// Alexia escucha la pregunta y «procesa» antes de cada respuesta; la mamá abre la puerta de entrada y se cierra detrás de
// ella. Remate: los cuatro abren los ojos de golpe (boing) y la música casi desaparece.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const PROCESANDO = [660, 880, 990, 880, 990];
  return {
    efectos: [
      { tipo: 'alexiaEscucha', t: T('01').aud + 0.3, gain: 0.08 },                                     // «Alexia,…»
      { tipo: 'blip', t: T('01').end + 0.1, notas: PROCESANDO, d: 0.06, onda: 'sine', gain: 0.03 },     // procesando la pregunta
      { tipo: 'blip', t: T('07').end + 0.1, notas: PROCESANDO, d: 0.06, onda: 'sine', gain: 0.03 },
      { tipo: 'puerta', t: TI.ABRE, d: 0.4, gain: 0.12 },                                               // entra la mamá…
      { tipo: 'portazo', t: TI.CIERRA + 0.35, gain: 0.12 },                                             // …y la puerta se cierra
      { tipo: 'boing', t: TI.ABREN, gain: 0.14 },                                                       // ¡los ojos bien abiertos!
    ],
    bajarMusica: [[TI.ABREN - 0.3, DUR]],
  };
}
