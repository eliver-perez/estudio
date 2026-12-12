// Sonidos de «Promoción de gol». El ambiente (calle de tarde, con la vaporera y la plancha) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (goles, tablets, motos y repartidores) son los de la coreografía: se toman de su función tiempos().
import { tiempos, MOTO, VEL } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const efectos = [];
  // las tres tablets, una tras otra, cada vez que suenan (las que duran más, repiten la notificación)
  for (const [a, d] of TI.tablets) for (let i = 0; i < 3; i++) for (let k = 0; k * 1.6 < d - 0.4; k++) efectos.push({ tipo: 'tablet', i, t: a + i * 0.13 + k * 1.6, gain: k ? 0.16 : 0.24 });
  // motos que llegan y repartidores que caminan
  for (let k = 0; k < 3; k++) {
    efectos.push({ tipo: 'motoLlega', t: TI.arranca[k] + 0.2, d: TI.estaciona[k] - TI.arranca[k] + 0.6, gain: 0.3 });
    efectos.push({ tipo: 'pasos', desde: TI.camina[k], hasta: TI.camina[k] + largo(MOTO[k].camino) / VEL, cada: 0.45, gain: 0.28 });
  }
  // remate: el cuarto gol y Chago derrotado
  efectos.push({ tipo: 'trombonTriste', t: TI.entra[3] + 1.6, gain: 0.32 });
  return {
    efectos,
    // el partido en la tele: murmullo bajo y una ovación con cada gol
    estadio: {
      desde: 0, volumen: 0.05, bajoVoz: 0.6,
      curva: [[0, 1], ...TI.goles.flatMap(g => [[g - 0.8, 1.3], [g + 0.45, 3], [g + 2.6, 2.4], [g + 4.5, 1]])],
    },
    // en el remate, el radio del puesto casi desaparece
    bajarMusica: [[TI.entra[3] - 0.3, DUR + 1]],
  };
}
