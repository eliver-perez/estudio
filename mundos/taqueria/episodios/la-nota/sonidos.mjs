// Sonidos de «La nota». El ambiente (la calle de día, con la vaporera y la plancha) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (tablets, cebolla, moto, repartidor y remate) son los de la coreografía: se toman de su función tiempos().
import { tiempos, MOTO, A_MESA, VEL } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const efectos = [
    // la tablet morada: el pedido (dos avisos) y luego el mensaje nuevo
    { tipo: 'tablet', i: 1, t: TI.suena, gain: 0.26 },
    { tipo: 'tablet', i: 1, t: TI.suena + 1.6, gain: 0.16 },
    { tipo: 'tablet', i: 1, t: TI.mensaje, gain: 0.22 },
    // la tapa de la vaporera al empezar a servir
    { tipo: 'tapaVaporera', t: TI.tacos[0] - 0.65, gain: 0.25 },
    // la moto que llega y el repartidor que camina al mostrador y luego a la mesa
    { tipo: 'motoLlega', t: TI.arranca + 0.2, d: TI.estaciona - TI.arranca + 0.6, gain: 0.3 },
    { tipo: 'pasos', desde: TI.camina, hasta: TI.camina + largo(MOTO.camino) / VEL, cada: 0.45, gain: 0.28 },
    { tipo: 'pasos', desde: TI.lleva, hasta: TI.lleva + largo(A_MESA) / VEL, cada: 0.45, gain: 0.28 },
    // las charolas: al frente del mostrador y en la mesa
    { tipo: 'charola', t: TI.acerca + 0.7, gain: 0.25 },
    { tipo: 'charola', t: TI.deja + 0.3, gain: 0.3 },
    // remate: la tablet naranja y Chago con las manos en la cabeza
    { tipo: 'tablet', i: 2, t: TI.naranja, gain: 0.26 },
    { tipo: 'tablet', i: 2, t: TI.naranja + 1.6, gain: 0.18 },
    { tipo: 'trombonTriste', t: TI.cabeza + 0.1, gain: 0.3 },
  ];
  return {
    efectos,
    // la revelación y el remate respiran: el radio del puesto casi desaparece
    bajarMusica: [[T('10').end, T('11').t1], [TI.naranja, DUR + 1]],
  };
}
