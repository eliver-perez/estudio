// Sonidos de «Sin prisa». El ambiente (calle de día, con la vaporera y la plancha) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (la tapa, las botellas, la charola, el dinero, el camión y el remate) son los de la coreografía.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  return {
    efectos: [
      { tipo: 'pasos', desde: TI.saleOfi + 0.5, hasta: TI.llega, cada: 0.27, gain: 0.5 },        // llega casi corriendo
      { tipo: 'tapaVaporera', t: TI.abre + 0.1, gain: 0.08 },                                     // la tapa… y casi nada de vapor
      { tipo: 'womp', t: TI.gota + 0.4, gain: 0.12 },                                             // la última gotita de salsa verde
      { tipo: 'charola', t: TI.sirve + 0.85, gain: 0.2 },                                         // «ahí le van… tibiecitos»
      { tipo: 'whoosh', t: TI.quita - 0.05, d: 0.22, gain: 0.1 },                                 // Chago le quita el cambio de un jalón
      { tipo: 'camionPasa', t: TI.paso - 3.5, d: 7, gain: 0.55 },                                 // el camión pasa sin detenerse
      { tipo: 'trombonTriste', t: T('13').end + 0.15, gain: 0.12 },                               // «…Ya se fue»
      { tipo: 'pasos', desde: TI.levanta + 0.2, hasta: TI.enMesa, cada: 0.5, gain: 0.35 },        // a la mesa, resignado
      { tipo: 'vapor', t: TI.vapor - 0.1, d: 3.2, gain: 0.35 },                                   // remate: ¡ahora sí, a todo vapor!
      { tipo: 'tapaVaporera', t: TI.vapor - 0.12, gain: 0.12 },
    ],
    // el camión que pasa y el remate: el radio casi desaparece
    bajarMusica: [[T('12').t1, T('13').t1], [TI.vapor - 0.3, DUR + 1]],
  };
}
