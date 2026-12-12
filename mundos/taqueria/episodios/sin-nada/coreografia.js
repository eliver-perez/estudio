// Coreografía de «El que pide sin nada» (mundo taquería). Escena única: la esquina de día. Chago, el corredor y el albañil.
// El albañil come en la mesa roja desde el principio (con un taco en la mano). El corredor llega trotando desde la calle,
// se para frente a la vaporera y sigue trotando en su lugar (P.trotar) mientras ve su reloj. Chago pone la charola de
// deshebrada sobre la tapa de la vaporera; con «sin tortilla» se queda congelado con la mano en el aire. Después de la 08,
// suspira y quita los tacos de la charola uno por uno (close-up) y le pone enfrente «una orden de nada» (la charola vacía).
// Remate en silencio: Chago hace a un lado la charola vacía y le sirve dos llenas; el corredor come feliz, el albañil brinda
// con su taco desde la mesa y Chago pone los ojos en blanco.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [0.7, -1.25];                 // detrás de la vaporera
export const CORREDOR = [0.8, 0.62];               // afuera, frente a la vaporera
export const LLEGA = [[-2.4, 4.4], [-0.35, 1.7], CORREDOR];   // llega trotando desde la calle
export const TAPA = [0.72, -0.5];                  // la charola, sobre la tapa de la vaporera
export const SERVIDA = [0.72, -0.32];              // la empuja hacia el corredor (sobre las tapas: en la orilla están las cubetas)
export const A_UN_LADO = [0.3, -0.5];              // la charola vacía, hecha a un lado (sobre otra tapa)
export const LLENAS = [[0.72, -0.42], [1.12, -0.42]];   // las dos órdenes con todo, sobre las tapas
export const VEL_LLEGA = 2.0;
export function tiempos(T) {
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const llega = T('01').t0 + 0.35, llegaIni = llega - largo(LLEGA) / VEL_LLEGA;
  const quita = T('08').t1 + 0.75;                  // empieza a quitar los tacos (después del suspiro)
  const REM = T('12').t1;
  return {
    llegaIni, llega,
    reloj: llega + 0.1,                             // ve su reloj, trotando
    paraTrote: T('02').end + 0.1,                   // deja de trotar
    charola: T('04').aud + 0.35,                    // pone la charola de deshebrada
    congela: T('05').end + 0.25,                    // «¿sin tortilla?»: la mano en el aire
    suspira: T('08').t1 + 0.05,
    quita, cadaTaco: 0.27,                          // los cinco tacos, uno por uno
    sirve: T('09').aud + 0.75,                      // «una orden de nada»
    REM,
    aparta: REM + 0.15,                             // hace a un lado la vacía…
    llena1: REM + 0.85, llena2: REM + 1.35,         // …y sirve dos llenas
    come: REM + 1.9,                                // el corredor come
    brinda: REM + 3.45,                             // el albañil brinda con su taco
    ojos: REM + 4.85,                               // Chago pone los ojos en blanco
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, corredor, albanil } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['brayan', 'trailero', 'oficinista', 'senora', 'hijo', 'estudiante', 'indeciso', 'repartidor1', 'repartidor2', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador, TAPA_Y = H + 0.02;
  const MESA = E.puntos.mesas[0];
  const SILLA = E.sillas.find(s => s.mesa === 0 && s.pos[0] < MESA[0] - 0.3);   // la silla de la mesa 1 que mira al puesto
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const entre = (t, a, b) => t >= a && t < b;
  const rampa = (t, a, d) => ease(Math.min(1, Math.max(0, (t - a) / d)));
  const aCorredor = mirarA(CHAGO, CORREDOR), aChago = mirarA(CORREDOR, CHAGO), aCharola = mirarA(CHAGO, TAPA);
  const aAlbanil = mirarA(CORREDOR, SILLA.pos);

  // ---------- tacos en la mano (uno por personaje; la coreografía se vuelve a crear cuando el tiempo regresa) ----------
  // Tortilla doblada (maíz dorado) con guiso, cebolla y cilantro encima: «con todo».
  function hacerTaco(R) {
    return R._taco ??= (() => {
      const g = new THREE.Group(), M = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide });
      const tortilla = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 18, 1, true, Math.PI / 2, Math.PI), M(0xe2a64e, 0.7));
      tortilla.rotation.z = Math.PI / 2; g.add(tortilla);                                           // media tortilla, abierta hacia arriba
      const guiso = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.07), M(0x7a3f22, 0.8)); guiso.position.y = -0.012; g.add(guiso);
      const verdura = [[0xf4f1e6, -0.03, 0.012], [0x3f9d3a, 0.0, -0.014], [0xf4f1e6, 0.03, -0.008], [0x3f9d3a, 0.035, 0.016], [0x3f9d3a, -0.035, -0.01]];
      for (const [c, x, z] of verdura) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, 0.016), M(c)); v.position.set(x, 0.006, z); g.add(v); }
      g.traverse(m => { if (m.isMesh) m.castShadow = true; });
      E.raiz.add(g); g.visible = false;
      return g;
    })();
  }
  const tacoAlb = hacerTaco(albanil), tacoCor = hacerTaco(corredor);
  function tacoEnMano(taco, R, s, rumbo, visible) {   // derecho (abierto hacia arriba), arriba del puño, cruzado frente a él
    taco.visible = visible; if (!visible) return;
    R.root.updateMatrixWorld(true);
    const p = R.arms[s].wr.localToWorld(new THREE.Vector3(0, -0.06, 0.005)); p.y += 0.1;
    taco.position.copy(p); taco.rotation.set(0, rumbo, 0.15 * s);
  }

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = { chago: nuevo(CHAGO, aCorredor), corredor: nuevo(LLEGA[0], mirarA(LLEGA[0], LLEGA[1])), albanil: nuevo(SILLA.pos, SILLA.giro) };
  const limpiar = (p) => { p.reposo = undefined; p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.trotar = undefined; };
  let frameNo = 0;

  function simulate(t, dt) {
    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = aCorredor; pc.look = aCorredor;
    if (t < T('02').t0) { pc.smile = 0.6; pc.browY = 0.03; }
    if (entre(t, T('02').t0, T('03').t0)) { pc.smile = 0.85; pc.browY = 0.05; }                                   // «¡Eso, campeón!»
    if (entre(t, T('03').t0, T('05').t0)) { pc.smile = 0.7; pc.look = t >= TI.charola - 0.7 && t < TI.charola + 0.4 ? aCharola : aCorredor; }
    if (entre(t, TI.charola - 0.6, TI.charola + 0.35)) pc.mano = { 1: { punto: [TAPA[0] - 0.05, TAPA_Y + 0.14, TAPA[1] - 0.12] } };   // pone la charola
    if (entre(t, T('05').t0, TI.congela)) { pc.smile = 0.6; }
    if (entre(t, TI.congela, T('06').end)) {                                                                    // congelado, con la mano en el aire
      pc.mano = { 1: { punto: [TAPA[0] + 0.05, TAPA_Y + 0.42, TAPA[1] - 0.12] } }; pc.gesto = false;
      pc.smile = 0; pc.browY = 0.12; pc.lid = 0; pc.tilt = t > T('06').aud ? 0.1 : 0;
    }
    if (entre(t, T('06').end, T('08').t0)) { pc.smile = -0.05; pc.browY = 0.08; pc.browTilt = 0.2; }
    if (entre(t, T('08').t0, TI.suspira)) { pc.smile = -0.1; pc.lid = 0.35; pc.browTilt = 0.25; pc.look = mirarA(CHAGO, SILLA.pos) * 0.4 + aCorredor * 0.6; }
    if (entre(t, TI.suspira, TI.quita)) { pc.gesto = 'alivio'; pc.lid = 0.55; pc.smile = -0.1; }                  // suspira
    const fin5 = TI.quita + 5 * TI.cadaTaco;
    if (entre(t, TI.quita - 0.15, fin5 + 0.2)) {                                                               // quita los tacos uno por uno
      const i = Math.min(4, Math.max(0, Math.floor((t - TI.quita) / TI.cadaTaco)));
      pc.mano = { [-1]: { punto: [TAPA[0] - 0.12 + 0.06 * i, TAPA_Y + 0.16 + 0.05 * Math.max(0, Math.sin(((t - TI.quita) / TI.cadaTaco) * Math.PI)), TAPA[1] - 0.1] } };
      pc.look = aCharola; pc.nod = 0.3; pc.lid = 0.5; pc.smile = -0.05; pc.gesto = false;
    }
    if (entre(t, T('09').t0, T('10').t0)) {                                                                    // «una orden de nada»
      pc.lid = 0.45; pc.smile = 0.1; pc.browY = 0.02;
      const u = rampa(t, TI.sirve - 0.5, 0.6);
      if (entre(t, TI.sirve - 0.7, TI.sirve + 0.3)) pc.mano = { [-1]: { punto: [lerp(TAPA[0] + 0.05, SERVIDA[0] + 0.02, u), TAPA_Y + 0.14, lerp(TAPA[1] - 0.1, SERVIDA[1] - 0.12, u)] } };
    }
    if (entre(t, T('10').t0, T('11').t0)) { pc.smile = 0.2; pc.lid = 0.3; pc.look = t > T('10').aud + 1.3 ? mirarA(CHAGO, SILLA.pos) * 0.5 + aCorredor * 0.5 : aCorredor; }
    if (entre(t, T('11').t0, TI.REM)) { pc.lid = 0.55; pc.smile = 0.05; pc.browY = -0.01; }                     // «con todo, joven»
    if (t >= TI.REM) {                                                                                          // remate
      pc.smile = 0.2; pc.lid = 0.4; pc.gesto = false;
      const ua = rampa(t, TI.aparta, 0.5);
      if (entre(t, TI.aparta - 0.3, TI.aparta + 0.6)) pc.mano = { 1: { punto: [lerp(SERVIDA[0], A_UN_LADO[0], ua), TAPA_Y + 0.14, lerp(SERVIDA[1] - 0.12, A_UN_LADO[1] - 0.1, ua)] } };
      const sirveLlena = (tt, q) => { const u = rampa(t, tt - 0.45, 0.45); return [lerp(TAPA[0] + 0.2, q[0], u) - 0.02, TAPA_Y + 0.14, lerp(-0.62, q[1], u) - 0.12]; };
      if (entre(t, TI.llena1 - 0.55, TI.llena1 + 0.2)) pc.mano = { 1: { punto: sirveLlena(TI.llena1, LLENAS[0]) } };
      if (entre(t, TI.llena2 - 0.55, TI.llena2 + 0.2)) pc.mano = { 1: { punto: sirveLlena(TI.llena2, LLENAS[1]) } };
      if (t >= TI.llena2 + 0.3) { pc.reposo = 'cintura'; pc.look = aCorredor; }
      if (t >= TI.ojos) { pc.cara = 'ojosEnBlanco'; }
    }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- CORREDOR ----------------
    const pr = P.corredor; limpiar(pr);
    pr.pos = CORREDOR; pr.yaw = aChago; pr.look = aChago; pr.smile = 0.9; pr.browY = 0.04;
    if (t < TI.llega) { const w = caminar(LLEGA, TI.llegaIni, VEL_LLEGA, t); pr.pos = w.pos; pr.yaw = w.rumbo; pr.look = w.rumbo; }
    const trotando = t >= TI.llega - 0.1 && t < TI.paraTrote + 0.3;
    if (trotando) {                                                                                             // trota en su lugar, los brazos doblados
      pr.trotar = t < TI.paraTrote ? rampa(t, TI.llega - 0.1, 0.25) : 1 - rampa(t, TI.paraTrote, 0.3);
      const w = Math.sin(t * Math.PI * 2 * 1.35);
      pr.arms = { 1: [-0.35 - 0.4 * w * pr.trotar, 0.1, -1.45], [-1]: [-0.35 + 0.4 * w * pr.trotar, -0.1, -1.45] };
      if (entre(t, TI.reloj, T('01').aud - 0.05)) { delete pr.arms[-1]; pr.gesto = 'reloj'; }                // ve su reloj
      pr.smile = 1; pr.browY = 0.06; pr.lean = 0.07 * pr.trotar;   // un poco inclinado al frente, como al correr
    }
    if (entre(t, TI.paraTrote + 0.3, T('05').t0)) { pr.reposo = 'cintura'; pr.smile = 0.8; }                      // respira, con las manos en la cintura
    if (entre(t, T('03').t0, T('04').t0)) pr.lean = -0.04;
    if (entre(t, T('04').t0, T('05').t0)) pr.look = t > TI.charola - 0.4 ? mirarA(CORREDOR, TAPA) : aChago;
    if (entre(t, T('05').t0, T('07').t0)) { pr.smile = 0.95; pr.browY = 0.05; }
    if (entre(t, T('07').t0, T('08').t0)) { pr.smile = 0.75; pr.tilt = 0.1; }
    if (entre(t, T('08').t0, TI.suspira)) pr.look = aAlbanil;                                                    // voltea a ver al albañil
    if (entre(t, TI.quita - 0.2, T('09').t0)) pr.look = mirarA(CORREDOR, TAPA);                                   // ve cómo desaparecen
    if (entre(t, T('09').t0, T('10').t0)) { pr.look = t > TI.sirve - 0.3 ? mirarA(CORREDOR, SERVIDA) : aChago; pr.smile = 1; }
    if (entre(t, T('10').t0, T('11').t0)) {                                                                     // «¡Perfecto!… ¿y los del señor?»
      pr.smile = 1; pr.look = t > T('10').aud + 1.25 ? aAlbanil : mirarA(CORREDOR, SERVIDA);
      if (t > T('10').aud + 1.25) { pr.yaw = aChago + (aAlbanil - aChago) * 0.35; pr.gesto = false; pr.arms = { [-1]: kf(t, [[0, [0.25, -0.1, 0]], [T('10').aud + 1.45, [-1.35, -0.35, 0.02]]]) }; }   // señala la mesa
    }
    if (entre(t, T('11').t0, T('12').t0)) { pr.look = aChago; pr.smile = 0.8; }
    if (entre(t, T('12').t0, TI.REM)) { pr.smile = 0.9; pr.gesto = t < T('12').aud + 0.9 ? 'barbilla' : undefined; }
    let comiendo = false;
    if (t >= TI.REM) {
      pr.look = t < TI.come ? mirarA(CORREDOR, [0.8, -0.1]) : aChago; pr.smile = 1; pr.browY = 0.06;
      if (t >= TI.come) {                                                                                       // come feliz: taco a la boca y de vuelta
        comiendo = true;
        const c = cabeza(corredor), ciclo = ((t - TI.come) % 1.5) / 1.5, k = Math.sin(Math.min(1, ciclo / 0.6) * Math.PI);
        const f = [Math.sin(aChago), Math.cos(aChago)];
        pr.mano = { [-1]: { punto: [lerp(LLENAS[0][0] + 0.05, c.x + f[0] * 0.2, k), lerp(H + 0.28, c.y - 0.2, k), lerp(LLENAS[0][1] + 0.1, c.z + f[1] * 0.2, k)] } };
        pr.nod = 0.12 * k; pr.lid = 0.35 * k;
      }
    }
    continuo(pr); animHuman(corredor, 'corredor', t, dt, frameNo, pr);
    tacoEnMano(tacoCor, corredor, -1, aChago + Math.PI / 2, comiendo);

    // ---------------- ALBAÑIL: sentado en la mesa, comiendo ----------------
    const pa = P.albanil; limpiar(pa);
    pa.pos = SILLA.pos; pa.sentado = SILLA.alto; pa.yaw = SILLA.giro; pa.look = mirarA(SILLA.pos, CORREDOR);
    pa.smile = 0.6; pa.reposo = 'muslos';
    const bocado = (t % 4.2) / 4.2, kb = t < T('08').t0 - 0.5 || t > T('08').end + 0.5 ? Math.sin(Math.min(1, bocado / 0.35) * Math.PI) : 0;
    const cA = cabeza(albanil), fA = [Math.sin(SILLA.giro), Math.cos(SILLA.giro)];
    const enMesa = [MESA[0] - 0.12, E.puntos.alturaMesa + 0.2, MESA[1] - 0.05];
    pa.mano = { 1: { punto: [lerp(enMesa[0], cA.x + fA[0] * 0.2, kb), lerp(enMesa[1], cA.y - 0.22, kb), lerp(enMesa[2], cA.z + fA[1] * 0.2, kb)] } };   // da mordidas
    pa.nod = 0.1 * kb;
    if (entre(t, T('08').t0, T('09').t0)) { pa.smile = 1; pa.lid = 0.25; pa.browY = 0.05; }                     // «un taco sin taco, mi chavo»
    if (t >= TI.brinda) {                                                                                       // ¡salud!
      pa.mano = undefined; pa.arms = { 1: kf(t, [[0, [0.2, 0.1, -0.3]], [TI.brinda + 0.15, [-1.55, 0.25, -1.2]]]) };
      pa.smile = 1; pa.lid = 0.25; pa.browY = 0.05; pa.nod = 0.04 * Math.sin((t - TI.brinda) * 6);
    }
    continuo(pa); animHuman(albanil, 'albanil', t, dt, frameNo, pa);
    tacoEnMano(tacoAlb, albanil, 1, SILLA.giro + Math.PI / 2, true);

    // ---------------- utilería ----------------
    // charola 0: la de deshebrada (se vacía y se va a un lado); 1: la del albañil, en la mesa; 2 y 3: las dos llenas del remate
    if (t < TI.charola) E.charolas.ocultar(0);
    else if (t < TI.sirve - 0.5) E.charolas.colocar(0, TAPA[0], TAPA_Y, TAPA[1], 0);
    else if (t < TI.aparta) { const u = rampa(t, TI.sirve - 0.5, 0.6); E.charolas.colocar(0, lerp(TAPA[0], SERVIDA[0], u), TAPA_Y, lerp(TAPA[1], SERVIDA[1], u), 0); }
    else { const u = rampa(t, TI.aparta, 0.5); E.charolas.colocar(0, lerp(SERVIDA[0], A_UN_LADO[0], u), TAPA_Y, lerp(SERVIDA[1], A_UN_LADO[1], u), 0); }
    const fuera = [0, 1, 2, 3, 4].map(i => rampa(t, TI.quita + i * TI.cadaTaco, TI.cadaTaco * 0.9));
    E.charolas.tacos(0, { fuera, harina: 0 });
    E.charolas.colocar(1, MESA[0] - 0.18, E.puntos.alturaMesa, MESA[1], Math.PI / 2);
    E.charolas.tacos(1, { fuera: [1, 1, 0, 0, 0], harina: 0 });
    LLENAS.forEach((q, j) => {
      const tt = j ? TI.llena2 : TI.llena1;
      if (t < tt - 0.5) E.charolas.ocultar(2 + j);
      else { const u = rampa(t, tt - 0.45, 0.45); E.charolas.colocar(2 + j, lerp(TAPA[0] + 0.2, q[0], u), TAPA_Y, lerp(-0.62, q[1], u), 0); }
      E.charolas.tacos(2 + j, { fuera: [j === 0 && t > TI.come + 0.3 ? 1 : 0, 0, 0, 0, 0], harina: 0 });   // el primer taco ya está en su mano
    });
    for (let i = 4; i < 6; i++) E.charolas.ocultar(i);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    E.plancha.tostado(0.5);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.4);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const general = (p) => [V3([0.4 - 0.3 * p, 1.75, 7.8 - 0.5 * p]), V3([-0.4, 1.2, 0.3])];
  // el corredor desde dentro del puesto (a la izquierda de la tele): de frente, por encima del mostrador
  const corCam = (dy = -0.25) => () => [V3([-0.25, 1.85, -1.85]), cabeza(corredor).add(V3([0, dy, 0]))];
  const chagoCam = (lejos = 1) => (p) => [V3([lerp(-1.1, -0.75, 1 - lejos), 1.55, lerp(1.45, 2.3, lejos) - 0.15 * p]), cabeza(chago).add(V3([0, -0.35, 0]))];   // desde afuera, a la izquierda del corredor
  const charolaCam = (p) => [V3([0.3 + 0.04 * p, TAPA_Y + 0.78, 0.12 - 0.05 * p]), V3([TAPA[0], TAPA_Y + 0.04, TAPA[1]])];   // la charola, por encima del mostrador
  const albCam = () => [V3([-0.6, 1.62, 1.25]), cabeza(albanil).add(V3([0, -0.3, 0]))];                               // el albañil en la mesa, desde el lado del puesto
  const remate = (p) => [V3([0.05 + 0.04 * p, TAPA_Y + 1.05, 0.2 - 0.06 * p]), V3([0.82, TAPA_Y, -0.45])];                  // el mostrador desde arriba: la vacía a un lado y las dos llenas
  SH_(0, TI.llega + 0.3, general, 46);
  SH_(TI.llega + 0.3, T('01').t1, corCam(), 50);
  SH_(T('02').t0, T('02').t1, chagoCam(1), 38);
  SH_(T('03').t0, T('03').t1, corCam(), 50);
  SH_(T('04').t0, T('04').t1, chagoCam(1), 40);
  SH_(T('05').t0, T('05').t1, corCam(), 50);
  SH_(T('06').t0, T('06').t1, chagoCam(0.4), 40);
  SH_(T('07').t0, T('07').t1, corCam(), 50);
  SH_(T('08').t0, T('08').t1, albCam, 44);
  SH_(T('08').t1, TI.quita - 0.2, chagoCam(0.4), 40);
  SH_(TI.quita - 0.2, T('09').t0, charolaCam, 44, { comida: true });
  SH_(T('09').t0, T('09').t1, chagoCam(1), 40);
  SH_(T('10').t0, T('10').t1, corCam(), 50);
  SH_(T('11').t0, T('11').t1, chagoCam(0.4), 40);
  SH_(T('12').t0, T('12').t1, corCam(), 50);
  SH_(TI.REM, TI.come + 0.4, remate, 50, { comida: true });                                                    // hace a un lado la vacía y sirve dos llenas
  SH_(TI.come + 0.4, TI.brinda - 0.2, corCam(), 50);                                            // el corredor come feliz
  SH_(TI.brinda - 0.2, TI.ojos - 0.3, albCam, 44);                                              // el albañil brinda
  SH_(TI.ojos - 0.3, DUR + 1, chagoCam(0.4), 40);                                               // Chago, los ojos en blanco
  return { simulate, shots: SHOTS };
}
