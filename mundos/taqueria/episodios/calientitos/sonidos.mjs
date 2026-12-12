// Sonidos de «Calientitos». El ambiente (la calle de día y luego de tarde, con la vaporera y la plancha) sale de las escenas:
// mundo.json → lugares.esquina. Los tiempos (tablets, vaporera, envoltura, moto y remate) son los de la coreografía. Sin pasos.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const tacos = TI.tacos.map((t, i) => ({ tipo: 'blip', t: t + 0.1, notas: [620 + i * 70], d: 0.05, onda: 'sine', gain: 0.035 }));
  return {
    efectos: [
      // la primera reseña (dos avisos), el pedido nuevo y la segunda reseña
      { tipo: 'tablet', i: 1, t: TI.suena1, gain: 0.26 },
      { tipo: 'tablet', i: 1, t: TI.suena1 + 1.5, gain: 0.15 },
      { tipo: 'tablet', i: 1, t: TI.suena2, gain: 0.24 },
      { tipo: 'tablet', i: 1, t: TI.suena3, gain: 0.26 },
      // la vaporera: abre el inserto, los tacos a la charola y lo cierra
      { tipo: 'charola', t: TI.charola + 0.05, gain: 0.14 },
      { tipo: 'tapaVaporera', t: TI.abre + 0.1, gain: 0.25 },
      ...tacos,
      { tipo: 'tapaVaporera', t: TI.tacos[4] + 0.6, gain: 0.14 },
      // doble servilleta, doble bolsa y el nudo
      { tipo: 'cobija', t: TI.serv1 - 0.15, d: 0.3, gain: 0.08 },
      { tipo: 'cobija', t: TI.serv2 - 0.15, d: 0.3, gain: 0.08 },
      { tipo: 'cobija', t: TI.bolsa1 - 0.2, d: 0.45, gain: 0.12 },
      { tipo: 'cobija', t: TI.bolsa2 - 0.2, d: 0.45, gain: 0.12 },
      { tipo: 'cobija', t: TI.nudo - 0.1, d: 0.3, gain: 0.1 },
      // la moto morada que llega
      { tipo: 'motoLlega', t: TI.arranca + 0.2, d: TI.estaciona - TI.arranca + 0.6, gain: 0.3 },
      // el paquete en la mesa y la bolsa que se abre
      { tipo: 'charola', t: TI.enMesa, gain: 0.16 },
      { tipo: 'cobija', t: TI.abre2, d: 0.55, gain: 0.12 },
      // remate: el albañil esconde el taco
      { tipo: 'womp', t: TI.esconde + 0.15, gain: 0.22 },
    ],
    // la segunda reseña y el remate respiran: el radio del puesto casi desaparece
    bajarMusica: [[T('13').t0, DUR + 1]],
  };
}
