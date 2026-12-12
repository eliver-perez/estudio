// Plan de sonido de «¿Dónde dejé las llaves?». Sala de día (ambiente 'casa'). Los tiempos son los de la coreografía (tiempos()).
// Las llaves tintinean cada vez que el papá mueve la mano: al caminar, al sacudirlas («¡Ahorita!»), al señalar a Alexia,
// al llevarse las manos a la cabeza y al bajarlas. Sin pasos. En el remate, la música casi desaparece: la puerta que se abre
// y el portazo.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const efectos = [
    { tipo: 'llaves', t: 0.6, d: 0.3, gain: 0.05 },                                                  // buscando en el sillón
    { tipo: 'llaves', t: 1.7, d: 0.25, gain: 0.045 },
    { tipo: 'llaves', t: TI.CAMINA_1 + 0.15, d: TI.LLEGA_1 - TI.CAMINA_1 - 0.2, gain: 0.05 },
    { tipo: 'alexiaEscucha', t: T('01').aud + 0.05, gain: 0.08 },                                     // «Alexia…»
    { tipo: 'llaves', t: T('03').aud, d: T('03').end - T('03').aud + 0.15, gain: 0.09 },               // «¡Ahorita!»: las sacude
    { tipo: 'llaves', t: T('05').aud, d: 0.3, gain: 0.07 },                                            // la señala con ellas
    { tipo: 'llaves', t: TI.MANOS_CABEZA + 0.05, d: 0.35, gain: 0.08 },                                // «¡No!»: manos a la cabeza
    { tipo: 'llaves', t: TI.BAJA + 0.05, d: 0.4, gain: 0.07 },                                         // baja la mano y las ve
    { tipo: 'llaves', t: TI.VE_LLAVES + 0.25, d: 0.2, gain: 0.05 },                                    // close-up: un tintineo chiquito
    { tipo: 'llaves', t: TI.CAMINA_2 + 0.1, d: TI.LLEGA_PUERTA - TI.CAMINA_2 - 0.1, gain: 0.04 },
    { tipo: 'puerta', t: TI.ABRE, d: 0.4, gain: 0.12 },                                                // abre la puerta…
    { tipo: 'portazo', t: TI.CIERRA + 0.28, gain: 0.3 },                                               // …y la cierra
  ];
  return {
    ambiente: 'casa',
    efectos,
    bajarMusica: [[TI.REM, DUR]],     // remate en silencio
  };
}
