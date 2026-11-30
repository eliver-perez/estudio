// Kit de animación: resortes (movimiento con inercia), fotogramas clave, boca según la voz, parpadeo y animHuman().
export function crearKitAnimacion({ LINES, drawHumanFace, drawBocina }) {
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
// ---------- springs ----------
class Spring { constructor(f, z, x = 0) { this.f = f; this.z = z; this.x = x; this.v = 0; }
  step(target, dt) { const w = 2 * Math.PI * this.f; const n = 4; const h = dt / n; for (let i = 0; i < n; i++) { const a = w * w * (target - this.x) - 2 * this.z * w * this.v; this.v += a * h; this.x += this.v * h; } return this.x; } }
const SP = {};
const sp = (key, f, z, x0 = 0) => (SP[key] ??= new Spring(f, z, x0));

// ---------- timeline helpers ----------
const speaking = (who, t) => LINES.find(l => l.who === who && t >= l.aud - 0.05 && t < l.end + 0.1);
function envAt(who, t) { const l = LINES.find(l => l.who === who && t >= l.aud && t < l.end); if (!l) return 0; return l.env[Math.floor((t - l.aud) * 30)] ?? 0; }
const MS = {};
function mouthShape(who, t, frame) {
  const m = (MS[who] ??= { shape: 0, hold: 0 });
  const e = envAt(who, t);
  let want = e < 0.12 ? 0 : e < 0.35 ? 1 : e < 0.62 ? 2 : 3;
  if (want >= 2 && (frame * 7 + who.length) % 11 === 0) want = 4;
  if (m.hold > 0 && want !== 0) { m.hold--; return m.shape; }
  if (want !== m.shape) { m.shape = want; m.hold = 2; }
  return m.shape;
}
const blinkAt = (t, off) => { const p = (t + off) % 3.3; return p < 0.14 ? Math.sin(p / 0.14 * Math.PI) : 0; };
const kf = (t, keys) => { // piecewise-constant keyframes -> target (springs smooth it)
  let v = keys[0][1]; for (const [k, val] of keys) if (t >= k) v = val; return v; };

function animHuman(R, who, t, dt, frame, P) {
  const r = R;
  // root position + walking
  const pos = P.pos, prev = P.prev ?? pos; const dist = Math.hypot(pos[0] - prev[0], pos[1] - prev[1]);
  const esc = R.escala ?? 1;  // los personajes chicos dan pasos más cortos
  P.phase += dist / (0.95 * esc) * Math.PI * 2;
  const speed = dist / dt;
  const amp = sp(who + 'amp', 3, 0.9).step(clamp(speed / (1.3 * esc), 0, 1), dt);
  r.root.position.set(pos[0], 0, pos[1]);
  const yaw = sp(who + 'yaw', P.yawF ?? 1.1, 0.62, P.yaw0).step(P.yaw, dt);
  r.root.rotation.y = yaw;
  const ph = P.phase;
  // legs
  for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? Math.PI : 0));
    r.legs[s].hj.rotation.x = -sw * 0.5 * amp;
    r.legs[s].kj.rotation.x = Math.max(0, Math.cos(ph + (s > 0 ? Math.PI : 0) + 0.4)) * 0.85 * amp;
  }
  r.hips.position.y = 0.72 + (Math.abs(Math.cos(ph)) * 0.035 - 0.025) * amp + Math.sin(t * 2.2) * 0.004;
  // torso: lean into walk, twist, follow-through of turns
  const yawVel = SP[who + 'yaw'].v;
  r.spine.rotation.set(0.06 * amp + (P.lean ?? 0), Math.sin(ph) * 0.08 * amp, -yawVel * 0.04);
  // head look (leads the body)
  const headYaw = sp(who + 'hy', 2.2, 0.55).step(clamp(P.look - yaw, -0.9, 0.9), dt);
  const env = envAt(who, t);
  const nod = sp(who + 'nod', 4, 0.35).step(env * 0.12 + (P.nod ?? 0), dt);
  r.neck.rotation.set(nod - Math.sin(ph * 2) * 0.03 * amp, headYaw, sp(who + 'tilt', 1.5, 0.5).step(P.tilt ?? 0, dt));
  r.hat.rotation.x = -sp(who + 'hat', 5, 0.25).step(nod, dt) * 0.15 + (nod * 0.15);
  // arms: walk swing + gesture targets (springs give overshoot & settle)
  for (const s of [-1, 1]) {
    const G = (P.arms && P.arms[s]) || [0, 0, 0];
    const swing = Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 0.45 * amp;
    const shx = sp(who + 'shx' + s, 1.9, 0.5).step(G[0], dt), shz = sp(who + 'shz' + s, 1.9, 0.5).step(G[1], dt), elx = sp(who + 'el' + s, 2.4, 0.45).step(G[2], dt);
    r.arms[s].sh.rotation.set(swing + shx, 0, s * (0.08 + 0.02 * Math.sin(t * 2.2)) + shz);
    r.arms[s].el.rotation.x = -0.25 * amp - 0.12 + elx;
    r.arms[s].wr.rotation.x = sp(who + 'wr' + s, 3, 0.4).step(G[2] * 0.3, dt);
  }
  // face
  const lookX = clamp((P.look - yaw - headYaw) * 1.6, -1, 1);
  drawHumanFace(r, { blink: blinkAt(t, r.o.parpadeo ?? (who === 'jefe' ? 0.4 : 1.9)), lid: P.lid ?? 0, lookX, lookY: 0,
    browY: sp(who + 'by', 3, 0.5).step((P.browY ?? 0) + env * 0.04, dt), browTilt: sp(who + 'bt', 3, 0.5).step(P.browTilt ?? 0, dt),
    mouth: mouthShape(who, t, frame), smile: P.smile ?? r.o.sonrisa ?? 0.3 });
  P.prev = pos;
}

// Bocina: P.estado viene de kf() en la coreografía; mientras su voz suena se pone sola en 'hablando'.
// El resplandor sube al escuchar o hablar (con resorte, para que no parpadee).
const BRILLO_BOCINA = { apagada: 0.04, escuchando: 0.8, procesando: 0.55, hablando: 0.65, feliz: 0.55, confundida: 0.45, pedido: 0.75 };
function animBocina(B, who, t, dt, P = {}) {
  const env = envAt(who, t);
  const estado = speaking(who, t) ? 'hablando' : (P.estado ?? 'apagada');
  const brillo = sp(who + 'brillo', 2.5, 0.8).step((BRILLO_BOCINA[estado] ?? 0.4) + (estado === 'hablando' ? env * 0.5 : 0), dt);
  if (P.pos) B.root.position.set(P.pos[0], P.y ?? B.root.position.y, P.pos[1]);
  if (P.yaw != null) B.root.rotation.y = P.yaw;
  drawBocina(B, { estado, env, t, brillo });
  return estado;
}
  return { ease, clamp, lerp, Spring, SP, sp, speaking, envAt, MS, mouthShape, blinkAt, kf, animHuman, animBocina };
}
