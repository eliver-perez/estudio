// Sonidos de «Uno de todo». El ambiente (calle de día, con la vaporera y la plancha) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (llegadas, tapas, charola y el cabezazo) son los mismos de la coreografía: se toman de su función tiempos().
import { tiempos, CAMINO, VEL } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const pasos = (quien, gain, cada) => ({ tipo: 'pasos', desde: Math.max(0, TI.sale[quien]), hasta: TI.sale[quien] + largo(CAMINO[quien]) / VEL[quien], cada, gain });
  return {
    efectos: [
      pasos('indeciso', 0.22, 0.46), pasos('trailero', 0.32, 0.5), pasos('senora', 0.2, 0.36), pasos('hijo', 0.13, 0.27), pasos('oficinista', 0.24, 0.29),
      { tipo: 'charola', t: TI.charola + 0.2, gain: 0.25 },
      ...TI.tapas.flatMap(([a, b]) => [{ tipo: 'tapaVaporera', t: a, gain: 0.16 }, { tipo: 'charola', t: b, gain: 0.12 }]),
      { tipo: 'charola', t: TI.quitaFrijol, gain: 0.1 }, { tipo: 'charola', t: TI.ponFrijol + 0.15, gain: 0.12 },
      { tipo: 'blip', t: TI.harina + 0.05, notas: [660, 990], d: 0.06, onda: 'sine', gain: 0.05 },   // las tortillas cambian
      { tipo: 'cabezazo', t: TI.golpe, gain: 0.45 },
    ],
  };
}
