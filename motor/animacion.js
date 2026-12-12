// Kit de animación: resortes (movimiento con inercia), fotogramas clave, boca según la voz, parpadeo y animHuman().
// Los brazos de los humanos (reposo, gestos según el tono, asimetría) están en motor/brazos.js.
import { crearBrazos } from './brazos.js';
export function crearKitAnimacion({ THREE, LINES, EPI, drawHumanFace, drawBocina }) {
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

// Acostado (opcional): P.acostado = una cama del set ({ altura, alturaAlmohada, almohada: [x, z], yaw }). El personaje queda
// boca arriba con la cabeza en la almohada y el torso un poco levantado (P.lean, 0.35 por defecto); se ignoran P.pos y P.yaw.
// P.look - cama.yaw voltea la cabeza sobre la almohada (positivo = hacia su derecha, +x con yaw 0). Brazos, cara y boca
// funcionan igual. Al quitar P.acostado vuelve a estar de pie al instante (pensado para cortes de escena).
function posAcostado(R, cama, lean) {
  const esc = R.escala ?? 1, cab = R.o.cabeza ?? 1, cadera = (R.cadera != null ? R.cadera + 0.02 : 0.74) * esc, cuello = R.alturaCabeza - cadera;
  const largo = cadera + cuello * Math.cos(lean), yaw = cama.yaw ?? 0;   // de los pies al centro de la cabeza, en el piso
  const x = cama.almohada[0] + Math.sin(yaw) * largo, z = cama.almohada[1] + Math.cos(yaw) * largo;
  const y = Math.max(cama.altura + (cama.alturaAlmohada ?? 0.1) + 0.3 * cab * esc - cuello * Math.sin(lean),   // la nuca sobre la almohada
    cama.altura + (R.o.torsoD ?? 0.36) / 2 * esc);                                                          // la espalda sobre el colchón
  return [x, y, z];
}
// Expresiones (opcional): P.cara = 'sueno' | 'dormido' | 'aturdido'. Se suman a lo que ponga la coreografía (lid, cejas, sonrisa).
//   sueno: párpados a media asta, cejas caídas y un bostezo de vez en cuando (nunca cerca de sus líneas); habla igual.
//   dormido: ojos cerrados, boca relajada y una respiración lenta con la cabeza.
//   aturdido: párpados pesados, cejas arriba, la mirada y la cabeza se le van de lado.
function bostezo(R, who, t) {
  const CADA = 6.5, DURA = 1.8, desfase = ((R.o.parpadeo ?? 1) * 1.7) % CADA;
  const n = Math.floor((t - desfase) / CADA), t0 = desfase + n * CADA, u = (t - t0) / DURA;
  if (n < 0 || u < 0 || u > 1) return 0;
  if (LINES.some(l => l.who === who && l.aud < t0 + DURA + 0.3 && l.end > t0 - 0.3)) return 0;
  return Math.pow(Math.sin(u * Math.PI), 1.5);
}
function expresion(nombre, R, who, t) {
  if (nombre === 'dormido') return { lid: 2, browY: -0.02, browTilt: 0.06, smile: 0.12, mouth: speaking(who, t) ? null : 0, blink: 0, nod: Math.sin(t * 1.5) * 0.015, tilt: 0, lookX: 0 };
  if (nombre === 'aturdido') return { lid: 0.7, browY: 0.07, browTilt: 0.22, smile: -0.15, mouth: null, blink: 1, nod: 0.05 + Math.sin(t * 1.7) * 0.04, tilt: Math.sin(t * 2.3) * 0.1, lookX: Math.sin(t * 3.1) * 0.6 };
  if (nombre === 'sueno') {
    const b = bostezo(R, who, t);
    return { lid: 1.0 + b * 0.8, browY: -0.03 + b * 0.06, browTilt: 0.2, smile: 0.08, mouth: b > 0.35 ? 5 : b > 0.12 ? 4 : null, blink: 1 - b, nod: -b * 0.14, tilt: b * 0.05, lookX: 0 };
  }
  const habla = !!speaking(who, t), boca = (m) => habla ? null : m;
  const E = {   // expresiones para la comedia (mundo taquería y los que vengan); mientras habla, la boca sale de la voz
    distraido: { lid: 0.25, browY: 0.035, browTilt: 0.06, smile: 0.12, mouth: boca(1), blink: 1, nod: -0.07, tilt: 0.09, lookX: 0.55, lookY: -0.85 },   // «me distraje»: mira arriba, a otro lado
    yonofui: { lid: 0.05, browY: 0.05, browTilt: 0.26, smile: 0.25, mouth: boca(7), blink: 1, nod: 0.02, tilt: -0.07 + Math.sin(t * 2.4) * 0.03, lookX: Math.sin(t * 1.9) > 0 ? 0.9 : -0.9, lookY: 0 },
    ups: { lid: 0, browY: 0.1, browTilt: 0.3, smile: -0.2, mouth: boca(6), blink: 0.4, nod: 0.06, tilt: 0.05, lookX: 0, lookY: 0.15 },
    harto: { lid: 0.85, browY: -0.035, browTilt: -0.12, smile: -0.35, mouth: boca(0), blink: 0.6, nod: 0.02, tilt: 0, lookX: 0, lookY: 0 },   // mirada plana, sin paciencia
    ojosEnBlanco: { lid: 0.45, browY: 0.02, browTilt: -0.05, smile: -0.3, mouth: boca(0), blink: 0, nod: -0.06, tilt: 0.06, lookX: 0.3, lookY: -1 },
    concentrado: { lid: 0.4, browY: -0.02, browTilt: -0.1, smile: 0.05, mouth: null, blink: 1, nod: 0.12, tilt: 0, lookX: 0, lookY: 0.7 },        // mirando la plancha
    enojado: { lid: 0.3, browY: -0.05, browTilt: -0.32, smile: -0.6, mouth: null, blink: 1, nod: 0.03, tilt: 0, lookX: 0, lookY: 0 },
    contento: { lid: 0.15, browY: 0.03, browTilt: 0.02, smile: 0.85, mouth: null, blink: 1, nod: -0.02, tilt: 0.04, lookX: 0, lookY: 0 },
    sorprendido: { lid: 0, browY: 0.11, browTilt: 0.12, smile: 0, mouth: boca(4), blink: 0.3, nod: -0.05, tilt: 0, lookX: 0, lookY: 0 },
    pensando: { lid: 0.2, browY: 0.04, browTilt: 0.18, smile: 0, mouth: null, blink: 1, nod: -0.05, tilt: 0.1, lookX: 0.7, lookY: -0.8 },
    // «hipnotizado» (viendo la tele): ojos bien abiertos y fijos al frente, sin parpadear, cejas un poco arriba, la boca
    // entreabierta y la cabeza quieta, apenas adelantada
    hipnotizado: { lid: 0, browY: 0.06, browTilt: 0.1, smile: 0, mouth: boca(2), blink: 0, nod: 0.03, tilt: 0.04, lookX: 0, lookY: -0.15 },
    // «beso»: ojos cerrados, cejas un poco arriba, la boca de trompita y la cabeza ladeada hacia adelante
    beso: { lid: 2, browY: 0.07, browTilt: 0.14, smile: 0, mouth: boca(8), blink: 0, nod: 0.06, tilt: 0.12, lookX: 0, lookY: 0 },
  };
  if (E[nombre]) return E[nombre];
  throw new Error(`Expresión desconocida «${nombre}» (usa sueno, dormido, aturdido, ${Object.keys(E).join(', ')})`);
}
// Gesto taparseCara (opcional): P.taparseCara = true sube la mano derecha hasta cubrir la cara con la palma; la cabeza baja un poco,
// los hombros caen y se queda así mientras siga en true (la otra mano, en reposo). Con false (o al quitarlo) vuelve a lo que
// digan P.arms, con resortes.
const brazos = crearBrazos({ THREE, LINES, EPI, sp, SP, envAt, clamp, lerp });
const CUERPO_GESTO = {};   // lo que los gestos le hacen al cuerpo (inclinar la cabeza, exhalar), por personaje
// Sentado (opcional): P.sentado = altura del asiento en metros; P.pos es donde queda la cadera. Si el asiento es bajo para
// sus piernas, los muslos bajan un poco hacia las rodillas y los pies quedan planos en el piso; si es alto, las piernas
// cuelgan (los niños en el sillón). En un asiento (no en el piso) se recarga y se hunde un poco: P.hundido (0–1, 1 por
// defecto) le suma esa inclinación hacia atrás a P.lean, con la cabeza compensando para seguir viendo al frente.
// P.sentar (0–1, opcional) lo sienta o lo levanta poco a poco: 0 de pie, 1 sentado (sin P.sentar, sentado de una vez).
// P.rodilla (opcional) fija el ángulo de las rodillas (0: piernas estiradas, sentado en el piso).
function piernasSentado(R, P) {
  if (P.rodilla != null) return [-Math.PI / 2, P.rodilla];
  const esc = R.escala ?? 1, cadera = P.sentado / esc + (R.o.legW + 0.02) / 2;   // altura de la cadera, en unidades del personaje
  const muslo = R.muslo ?? 0.36, caida = (cadera - muslo) / muslo;                                            // muslo y pierna miden 0.36 cada uno
  if (P.sentado < 0.05 || caida > 0.55) return [-Math.PI / 2, Math.PI / 2];        // asiento alto: las piernas cuelgan
  const a = Math.asin(clamp(caida, -0.6, 0.55));                                   // el muslo baja (o sube) lo justo
  return [-(Math.PI / 2 - a), Math.PI / 2 - a];                                    // y la pierna queda vertical: pie plano en el piso
}
// Hincado (opcional): P.hincado (0–1, o true) lo pone de rodillas en P.pos: los muslos verticales, las rodillas en el piso y
// las espinillas hacia atrás, apoyado en las puntas de los zapatos. Con valores intermedios baja poco a poco: la rodilla baja
// derecho y el pie gira sobre la punta (tómalo con un kf o una rampa de ~0.5 s). Sin P.hincado, nada cambia.
// Devuelve [ángulo de la rodilla, altura de la rodilla sobre el piso], en unidades del personaje.
function piernasHincado(R, k) {
  const c = R._hinca ??= (() => {
    const L = (R.muslo ?? 0.36) / 0.36, pierna = 0.36 * L, punta = 0.21 + (R.o.botas ? 0.008 : 0), w = (R.o.legW + 0.01) / 2;
    const pie = (a) => pierna * Math.cos(a) + punta * Math.sin(a);   // cuánto baja la punta del zapato desde la rodilla
    const rod = (a) => w * Math.sin(a) - 0.02 * Math.cos(a);           // cuánto baja la rodilla misma (el frente de la espinilla)
    let a = 1.0, b = 2.4;
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (pie(m) > rod(m)) a = m; else b = m; }
    return { L, pierna, pie, fin: (a + b) / 2, hFin: rod((a + b) / 2) };
  })();
  const h = lerp(c.pierna, c.hFin, k);                                   // la rodilla baja derecho
  let a = 0.53, b = c.fin;                                               // el pie gira sobre la punta: que la punta quede en el piso
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (c.pie(m) > h) a = m; else b = m; }
  return [lerp(0, (a + b) / 2, Math.min(1, k / 0.15)), h];
}
const _qc = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _ec = new THREE.Euler();
// Desplome (opcional): P.desplome = true deja caer la cabeza sobre una superficie enfrente (un mostrador, una mesa) a la
// altura P.superficie (metros): se dobla de la cintura hasta que la frente la toca, la cara hacia abajo, con un rebote chico
// al pegar, y los brazos quedan a los lados de la cabeza (ver brazos.js). Con false (o al quitarlo) se levanta con resortes.
const _vd = new THREE.Vector3(), NOD_DESPLOME = 1.25;
function inclinacionHasta(R, alto) {   // cuánto inclinar la espalda para que la frente quede a esa altura (bisección)
  const s0 = R.spine.rotation.clone(), n0 = R.neck.rotation.clone();
  let a = 0, b = 1.45;
  for (let i = 0; i < 14; i++) {
    const m = (a + b) / 2; R.spine.rotation.set(m, 0, 0); R.neck.rotation.set(NOD_DESPLOME, 0, 0); R.root.updateMatrixWorld(true);
    const y = Math.min(R.head.localToWorld(_vd.set(0, 0.5, 0.31)).y, R.head.localToWorld(_vd.set(0, 0.62, 0.24)).y);
    if (y > alto) a = m; else b = m;
  }
  R.spine.rotation.copy(s0); R.neck.rotation.copy(n0); return (a + b) / 2;
}
function animHuman(R, who, t, dt, frame, P) {
  const r = R;
  const cara = P.cara ? expresion(P.cara, R, who, t) : null;
  if (P.taparseCara != null) R.tapaUsada = true;
  const tapa = R.tapaUsada ? sp(who + 'tapa', 1.6, 0.75).step(P.taparseCara ? 1 : 0, dt) : 0;
  if (P.desplome != null) R.desplomeUsado = true;
  const desp = R.desplomeUsado ? clamp(sp(who + 'despl', 2.3, 0.4).step(P.desplome ? 1 : 0, dt), 0, 1.08) : 0;   // pasa de 1: rebote al pegar
  const cama = P.acostado;
  let alto = 0;
  if (cama) {
    const [x, y, z] = posAcostado(R, cama, P.lean ?? 0.35);
    P.pos = [x, z]; P.prev = P.pos; alto = y; P.yaw = cama.yaw ?? 0;
    const s = sp(who + 'yaw', P.yawF ?? 1.1, 0.62, P.yaw0); s.x = P.yaw; s.v = 0;
  } else if (R.acostadoAntes) P.prev = P.pos;   // se acaba de levantar: que no parezca que dio un paso enorme
  // root position + walking
  const pos = P.pos, prev = P.prev ?? pos; const dist = Math.hypot(pos[0] - prev[0], pos[1] - prev[1]);
  const esc = R.escala ?? 1;  // los personajes chicos dan pasos más cortos
  P.phase += dist / (0.95 * esc) * Math.PI * 2;
  const speed = dist / dt;
  const amp = sp(who + 'amp', 3, 0.9).step(clamp(speed / (1.3 * esc), 0, 1), dt);
  r.root.position.set(pos[0], 0, pos[1]);
  const yaw = sp(who + 'yaw', P.yawF ?? 1.1, 0.62, P.yaw0).step(P.yaw, dt);
  r.root.rotation.y = yaw;
  if (cama) { r.root.rotation.order = 'YXZ'; r.root.rotation.x = -Math.PI / 2; r.root.position.y = alto; R.acostadoAntes = true; }
  else if (R.acostadoAntes) { r.root.rotation.order = 'XYZ'; r.root.rotation.x = 0; R.acostadoAntes = false; }
  const ks = P.sentado != null && !cama ? (P.sentar ?? 1) : 0;
  if (ks === 1) r.root.position.y = P.sentado + ((r.o.legW + 0.02) / 2 - (r.cadera ?? 0.72)) * esc;   // la parte de abajo de los muslos sobre el asiento
  else if (ks > 0) r.root.position.y = ks * (P.sentado + ((r.o.legW + 0.02) / 2 - (r.cadera ?? 0.72)) * esc);
  const kh = P.hincado && !cama && !ks ? clamp(P.hincado === true ? 1 : +P.hincado, 0, 1) : 0;
  const hinca = kh > 0 ? piernasHincado(R, kh) : null;
  if (hinca) r.root.position.y = (hinca[1] + (R.muslo ?? 0.36) - (r.cadera ?? 0.72)) * esc;   // las rodillas en el piso
  const ph = P.phase;
  // legs
  for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? Math.PI : 0));
    r.legs[s].hj.rotation.x = -sw * 0.5 * amp;
    r.legs[s].kj.rotation.x = Math.max(0, Math.cos(ph + (s > 0 ? Math.PI : 0) + 0.4)) * 0.85 * amp;
  }
  r.hips.position.y = (r.cadera ?? 0.72) + (Math.abs(Math.cos(ph)) * 0.035 - 0.025) * amp + Math.sin(t * 2.2) * 0.004;
  // trotar en su lugar (opcional, P.trotar de 0 a 1): sube las rodillas por turnos y rebota un poco, sin avanzar
  const trota = P.trotar && !cama && !ks && !kh ? clamp(+P.trotar, 0, 1) : 0;
  if (trota > 0) {
    const fT = t * Math.PI * 2 * 1.35;   // ~2.7 pasos por segundo
    for (const s of [-1, 1]) {
      // la pierna pasa poco tiempo con los dos pies abajo: sube rápido, se queda arriba y baja rápido
      const u = Math.max(0, Math.sin(fT + (s > 0 ? Math.PI : 0))) ** 0.6, L = r.legs[s];
      // el muslo sube al frente y la espinilla cuelga casi vertical (rodilla arriba, no patada hacia atrás)
      L.hj.rotation.x = lerp(L.hj.rotation.x, -0.95 * u, trota); L.kj.rotation.x = lerp(L.kj.rotation.x, 1.25 * u, trota);
    }
    r.hips.position.y += Math.abs(Math.sin(fT)) ** 0.6 * 0.04 * trota;   // con una rodilla arriba, el cuerpo sube (los pies nunca se hunden)
  }
  if (cama) for (const s of [-1, 1]) r.legs[s].hj.rotation.x += 0.25;   // acostado: las piernas descansan en el colchón (los pies no levantan la cobija)
  else if (hinca) for (const s of [-1, 1]) { const L = r.legs[s]; L.hj.rotation.x *= 1 - kh; L.kj.rotation.x = hinca[0]; }
  else if (ks > 0) { const [muslo, rodilla] = piernasSentado(R, P); for (const s of [-1, 1]) { const L = r.legs[s]; L.hj.rotation.x += (muslo - L.hj.rotation.x) * ks; L.kj.rotation.x += (rodilla - L.kj.rotation.x) * ks; } }
  if (r.faldones) for (const f of r.faldones) {   // mandil y falda: siguen a los muslos (de pie casi no se mueven; sentado, quedan sobre el regazo)
    const m0 = r.legs[-1].hj.rotation.x, m1 = r.legs[1].hj.rotation.x;
    f.j.rotation.x = f.modo === 'min' ? Math.min(0, m0, m1) : Math.min(0, (m0 + m1) / 2);
    if (f.doblez) f.doblez.rotation.x = -f.j.rotation.x * 0.92;   // abajo de la rodilla, el faldón cuelga derecho
  }
  // torso: lean into walk, twist, follow-through of turns
  const yawVel = SP[who + 'yaw'].v;
  const cg = CUERPO_GESTO[who] ?? { tilt: 0, lean: 0, nod: 0 };
  const hundido = ks > 0 && P.sentado >= 0.15 ? ks * (P.hundido ?? 1) : 0;   // en un asiento: recargado y un poco hundido
  let lean = 0.06 * amp + (P.lean ?? (cama ? 0.35 : 0)) - 0.12 * hundido + cg.lean;
  if (tapa) lean += tapa * 0.14;   // se encorva un poco
  if (r.o.encorvado) lean += r.o.encorvado;   // encorvado (elenco): la espalda hacia adelante y la cabeza compensa
  let dk = 0;
  if (desp > 0.001) {   // desplome: la inclinación justa para que la frente toque la superficie (si pasa de 1, rebota hacia arriba)
    dk = Math.min(desp, 1); r.spine.rotation.set(lean, 0, 0);
    const meta = inclinacionHasta(R, (P.superficie ?? 0.95) + 0.01);
    lean = lerp(lean, meta, dk) - Math.max(0, desp - 1) * 0.5;
  }
  r.spine.rotation.set(lean, Math.sin(ph) * 0.08 * amp, -yawVel * 0.04);
  // head look (leads the body)
  const headYaw = sp(who + 'hy', 2.2, 0.55).step(clamp(P.look - yaw, -0.9, 0.9) * (1 - 0.85 * tapa), dt);   // al taparse la cara, la cabeza va hacia la mano
  const env = envAt(who, t);
  let nodT = env * 0.12 + (P.nod ?? 0) + 0.09 * hundido + cg.nod, tiltT = (P.tilt ?? 0) + cg.tilt;
  if (cara) { nodT += cara.nod; tiltT += cara.tilt; }
  if (tapa) nodT += tapa * 0.26;   // agacha la cabeza contra la mano
  if (r.o.encorvado) nodT -= r.o.encorvado * 0.75;
  const nod = sp(who + 'nod', 4, 0.35).step(nodT, dt);
  r.neck.rotation.set(dk ? lerp(nod, NOD_DESPLOME, dk) : nod - Math.sin(ph * 2) * 0.03 * amp, dk ? headYaw * (1 - dk) : headYaw, sp(who + 'tilt', 1.5, 0.5).step(tiltT, dt));
  r.hat.rotation.x = -sp(who + 'hat', 5, 0.25).step(nod, dt) * 0.15 + (nod * 0.15);
  // arms: reposo natural, gestos de la coreografía o según el tono de la voz (motor/brazos.js)
  CUERPO_GESTO[who] = brazos.animarBrazos(R, who, t, dt, P, dk ? { amp, ph, ks, acostado: !!cama, tapa, desplome: dk } : { amp, ph, ks, acostado: !!cama, tapa });
  if (r.colgantes) {   // lo que cuelga de la mano (una bolsa) queda derecho, con un balanceo chico al caminar
    r.root.updateMatrixWorld(true);
    for (const c of r.colgantes) {
      c.parent.getWorldQuaternion(_qc).invert();
      _ec.set(Math.sin(ph) * 0.12 * amp, yaw, 0, 'YXZ'); c.quaternion.copy(_qc).multiply(_qd.setFromEuler(_ec));
    }
  }
  // face
  const lookX = clamp((P.look - yaw - headYaw) * 1.6, -1, 1);
  if (!cara) drawHumanFace(r, { blink: blinkAt(t, r.o.parpadeo ?? (who === 'jefe' ? 0.4 : 1.9)), lid: P.lid ?? 0, lookX, lookY: 0,
    browY: sp(who + 'by', 3, 0.5).step((P.browY ?? 0) + env * 0.04, dt), browTilt: sp(who + 'bt', 3, 0.5).step(P.browTilt ?? 0, dt),
    mouth: mouthShape(who, t, frame), smile: P.smile ?? r.o.sonrisa ?? 0.3, rojo: P.rojo, sudor: P.sudor, t });
  else {
    const boca = mouthShape(who, t, frame);
    drawHumanFace(r, { blink: blinkAt(t, r.o.parpadeo ?? 1.9) * cara.blink, lid: Math.max(P.lid ?? 0, cara.lid), lookX: clamp(lookX + cara.lookX, -1, 1), lookY: cara.lookY ?? 0,
      browY: sp(who + 'by', 3, 0.5).step((P.browY ?? 0) + cara.browY + env * 0.04, dt), browTilt: sp(who + 'bt', 3, 0.5).step((P.browTilt ?? 0) + cara.browTilt, dt),
      mouth: cara.mouth ?? boca, smile: cara.smile, rojo: P.rojo, sudor: P.sudor, t });
  }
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
  // P.tenue (opcional, 0–1): toda la luz más apagada, por ejemplo para hablar en susurros
  drawBocina(B, P.tenue != null ? { estado, env, t, brillo: brillo * P.tenue, tenue: P.tenue } : { estado, env, t, brillo });
  return estado;
}
  return { ease, clamp, lerp, Spring, SP, sp, brazos, speaking, envAt, MS, mouthShape, blinkAt, kf, animHuman, animBocina };
}
