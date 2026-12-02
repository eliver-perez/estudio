// Ayudantes para coreografías con gente que llega caminando y se forma (cualquier mundo). JavaScript puro: no dependen de THREE.
// Uso: import { crearFila, caminar, mirarA, continuo, quienHabla } from '../../../../motor/fila.js';
//
// crearFila({ frente, direccion, separacion, desorden, semilla }): una fila «natural»: uno detrás de otro desde `frente`
// ([x, z] del primero) hacia `direccion` ([dx, dz], hacia dónde crece la fila), con pequeñas diferencias de lugar y de rumbo
// (no en línea perfecta) y una postura que cambia poco a poco. Todo sale de la semilla: es determinista.
//   fila.lugar(i, { lateral, atras })  → [x, z] del lugar i (lateral y atras, en metros, corren el lugar a un lado o hacia atrás)
//   fila.rumbo(i)                       → hacia dónde mira quien está en el lugar i (hacia el frente de la fila, con variación)
//   fila.postura(i, t)                  → { lean, tilt, nod }: balanceo chico para sumar a P.lean, P.tilt y P.nod
export function crearFila({ frente, direccion = [0, 1], separacion = 0.8, desorden = 1, semilla = 1 }) {
  const n = Math.hypot(direccion[0], direccion[1]) || 1, d = [direccion[0] / n, direccion[1] / n], lat = [d[1], -d[0]];
  const azar = (k) => { const x = Math.sin(k * 12.9898 + semilla * 78.233) * 43758.5453; return x - Math.floor(x); };
  const hacia = Math.atan2(-d[0], -d[1]);   // los de la fila miran hacia el frente
  return {
    lugar(i, { lateral = 0, atras = 0 } = {}) {
      const a = i * separacion + (i ? (azar(i * 3 + 1) - 0.5) * 0.16 * desorden : 0) + atras;
      const b = (azar(i * 3 + 2) - 0.5) * 0.26 * desorden + lateral;
      return [frente[0] + d[0] * a + lat[0] * b, frente[1] + d[1] * a + lat[1] * b];
    },
    rumbo(i) { return hacia + (azar(i * 3 + 3) - 0.5) * 0.4 * desorden; },
    postura(i, t) {
      const f = 0.25 + azar(i * 7 + 4) * 0.2, ph = azar(i * 7 + 5) * 6.28;
      return { lean: 0.02 * Math.sin(t * f * 2 + ph) * desorden, tilt: 0.05 * Math.sin(t * f + ph) * desorden, nod: 0.03 * Math.sin(t * f * 1.3 + ph * 2) * desorden };
    },
  };
}

// caminar(pts, t0, vel, t): recorre la línea quebrada pts ([[x, z], …]) a velocidad constante desde t0.
// → { pos, rumbo, caminando, llega } (llega: segundo en que termina)
export function caminar(pts, t0, vel, t) {
  const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  let total = 0; for (let i = 1; i < pts.length; i++) total += largo(pts[i - 1], pts[i]);
  let dist = Math.max(0, (t - t0) * vel);
  const llega = t0 + total / vel;
  for (let i = 0; i < pts.length - 1; i++) {
    const L = largo(pts[i], pts[i + 1]);
    if (dist <= L) { const k = L ? dist / L : 1; return { pos: [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k], rumbo: mirarA(pts[i], pts[i + 1]), caminando: t > t0, llega }; }
    dist -= L;
  }
  const m = pts.length;
  return { pos: pts[m - 1].slice(), rumbo: mirarA(pts[m - 2] ?? pts[m - 1], pts[m - 1]), caminando: false, llega };
}

// El ángulo (P.yaw / P.look) para que alguien en p mire hacia q ([x, z]).
export const mirarA = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]);

// continuo(P): deja P.yaw continuo cuadro a cuadro (sin saltos de ±π, que harían girar de más al resorte) y P.look a menos
// de media vuelta del rumbo.
const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
export function continuo(P) { P.yaw = cerca(P.yaw, P._yawPrev ?? P.yaw); P._yawPrev = P.yaw; P.look = cerca(P.look, P.yaw); }

// quienHabla(LINES, t, margen): la llave de quien está hablando en t (con un margen antes y después de su voz), o null.
export function quienHabla(LINES, t, margen = 0.25) {
  const l = LINES.find(l => t >= l.aud - margen && t < l.end + margen);
  return l ? l.who : null;
}
