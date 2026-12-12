// Sonidos de «Lo de siempre». El ambiente (calle de tarde, con la vaporera y la plancha) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (la charola, la vaporera, la caminata a la mesa y el gis en el pizarrón) son los de la coreografía.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  return {
    efectos: [
      { tipo: 'pasos', desde: Math.max(0, TI.llegaIni), hasta: TI.llega, cada: 0.45 },          // llega el albañil
      { tipo: 'charola', t: TI.charola, gain: 0.18 },                                           // cuatro de deshebrada
      { tipo: 'tapaVaporera', t: TI.tapa, gain: 0.2 },                                          // cinco de chicharrón
      { tipo: 'boing', t: TI.harina + 0.05, gain: 0.05 },                                       // «todos de harina»: se inflan
      { tipo: 'charola', t: TI.sirve, gain: 0.2 },                                              // se la pone enfrente
      { tipo: 'pasos', desde: TI.sale, hasta: TI.enMesa, cada: 0.42 },                          // se va a la mesa
      { tipo: 'charola', t: TI.sienta, gain: 0.15 },                                            // la deja en la mesa
      { tipo: 'pasos', desde: TI.camina, hasta: TI.junto, cada: 0.48 },                         // Chago va al pizarrón
      { tipo: 'gis', t: TI.escribe, d: TI.termina - TI.escribe, gain: 0.32 },                   // LO DE SIEMPRE: $85
    ],
    // el remate en silencio: el radio casi desaparece
    bajarMusica: [[T('11').end + 0.3, DUR + 1]],
  };
}
