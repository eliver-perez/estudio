// Coreografía de «Doraditos» (mundo taquería). Escena única: la esquina de mañana.
// Chago le encarga la plancha a Brayan («nomás doraditos») y se va por tortillas por la entrada lateral (a la izquierda, junto a
// la plancha). En la tele chica del fondo empieza una telenovela y Brayan se queda hipnotizado mientras los tacos se queman.
// Llega el trailero al mostrador, frente a la vaporera (por fuera: nunca entra al puesto), huele a quemado… y también se queda
// viendo la tele. Chago regresa a la entrada lateral con las tortillas (adentro nunca hay más de dos), ve la humareda y, con las
// tortillas todavía en la izquierda, levanta con la derecha un taco carbonizado que cruje y se le desmorona en la mano, y el trailero lo calla.
// Remate: Chago también se queda viendo la tele. Los tres hipnotizados; el humo sube por la izquierda, lejos de la tele.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const TELE = [0.55, -1.99];                 // la tele chica, en la pared del fondo (centro-derecha)
export const BRAYAN = [-0.32, -1.22];              // junto a la plancha (a su derecha), de cara a la tele: la plancha le queda atrás, de lado
export const CHAGO_01 = [-1.3, -1.5];              // Chago, en la entrada lateral, a la izquierda de Brayan
export const CHAGO_REGRESA = [-1.3, -1.5];         // de regreso: en la entrada lateral (el umbral); de ahí no pasa
export const CHAGO_ALCANZA = [-1.18, -1.2];        // medio paso para alcanzar la plancha y el mostrador
export const TRAILERO = [0.62, 0.84];              // afuera, frente a la vaporera
export const TACO = 2;                             // el taco de la plancha que levanta Chago (fila de atrás, el tercero desde la pared)
export const CAMINO = {
  chagoSale: [CHAGO_01, [-1.75, -1.5], [-2.5, -1.3], [-3.5, -1.1], [-6.5, -1.1]],   // sale por la entrada lateral y se va por la banqueta
  chagoRegresa: [[-6.5, -1.1], [-3.5, -1.1], [-2.5, -1.3], [-1.75, -1.5], CHAGO_REGRESA],
  trailero: [[9.0, 2.7], [2.0, 1.7], [1.0, 1.1], TRAILERO],
};
export const VEL = { chago: 1.3, trailero: 1.25 };
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  const R = {
    saleChago: T('02').end + 0.15,                         // Chago se va en cuanto Brayan contesta
    novela: T('02').end + 0.55,                            // empieza la telenovela
    llegaTrailero: T('03').aud - 0.2,
    llegaChago: T('07').aud - 0.35,                        // regresa justo para gritar
    alcanza: T('08').end + 0.1, toma: T('08').end + 0.55,  // levanta el taco carbonizado…
    cruje: T('08').end + 1.4,                              // …lo aprieta tantito y cruje
    volteaChago: T('09').end + 0.45,                       // remate: Chago voltea a la tele
  };
  R.desapareceChago = R.saleChago + largo(CAMINO.chagoSale) / VEL.chago;
  R.vuelveChago = R.llegaChago - largo(CAMINO.chagoRegresa) / VEL.chago;
  R.saleTrailero = R.llegaTrailero - largo(CAMINO.trailero) / VEL.trailero;
  // qué tan quemados están los tacos (0.5 dorados, 0.75 tostados con humo, 1 carbonizados) y la humareda
  R.tostado = [[0, 0.5], [T('02').t1, 0.5], [T('03').t0, 0.77], [T('05').t1, 0.86], [T('06').t0, 0.93], [T('07').t0, 1]];
  R.humareda = [[0, 0], [T('05').end, 0], [T('06').t0, 0.45], [T('06').t1, 0.65], [T('07').t0, 0.95], [T('09').end, 1.1], [T('09').end + 6, 1.4]];
  return R;
}
// interpola linealmente una curva [[t, valor], …]
export const curva = (pts, t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); }
  return pts.at(-1)[1];
};

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, brayan, trailero } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  // los que no salen en este episodio
  for (const k of ['oficinista', 'albanil', 'senora', 'hijo', 'estudiante', 'corredor', 'indeciso', 'repartidor1', 'repartidor2', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('telenovela', { desde: TI.novela });
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const xz = (R) => [R.root.position.x, R.root.position.z];
  const entre = (t, a, b) => t >= a && t < b;
  const VE_TELE = { brayan: mirarA(BRAYAN, TELE), trailero: mirarA(TRAILERO, TELE) };
  const MOSTR = E.puntos.alturaMostrador, PT = E.plancha.posTaco(TACO);

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = { chago: nuevo(CHAGO_01, 0.4), brayan: nuevo(BRAYAN, -0.45), trailero: nuevo(CAMINO.trailero[0], -1.9) };
  let frameNo = 0;

  function simulate(t, dt) {
    // ---------------- BRAYAN: le contesta a Chago y se queda hipnotizado con la telenovela ----------------
    const pb = P.brayan;
    pb.pos = BRAYAN; pb.lean = 0; pb.nod = 0; pb.tilt = 0; pb.cara = undefined; pb.gesto = undefined; pb.arms = undefined;
    pb.lid = undefined; pb.browY = undefined; pb.browTilt = undefined; pb.smile = undefined;
    // escucha el encargo y le contesta a Chago de frente, mirándolo (abierto hacia el frente, la cabeza hacia él); cuando Chago se
    // da la vuelta para salir, voltea a la tele y se queda hipnotizado
    const voltea = TI.saleChago + 0.1;
    if (t < voltea) { pb.yaw = -0.45; pb.look = -1.25; pb.smile = t < T('02').t0 ? 0.55 : 0.4; }
    else { pb.yaw = VE_TELE.brayan; pb.look = VE_TELE.brayan; }
    const hipno = t >= voltea + 0.55;
    if (entre(t, voltea, voltea + 0.55)) pb.cara = 'distraido';
    else if (entre(t, T('08').aud - 0.15, T('08').end + 0.3)) { pb.lid = 0; pb.browY = 0.06; pb.browTilt = 0.28; pb.smile = 0.45; pb.gesto = false; }   // «como dijo»: cara de inocente, sin despegar la vista
    else if (hipno) { pb.cara = 'hipnotizado'; pb.gesto = false; }
    if (entre(t, T('06').aud - 0.3, T('06').aud + 1.3)) pb.gesto = 'shh';   // «Shhh…» sin voltear
    if (hipno) pb.nod += 0.02 * Math.sin(t * 0.9);
    continuo(pb); animHuman(brayan, 'brayan', t, dt, frameNo, pb);

    // ---------------- CHAGO: encarga la plancha, se va, regresa con las tortillas, el taco y el remate ----------------
    const pc = P.chago;
    pc.lean = 0; pc.nod = 0; pc.tilt = 0; pc.cara = undefined; pc.gesto = undefined; pc.arms = undefined; pc.mano = undefined; pc.smile = undefined; pc.browY = undefined; pc.browTilt = undefined; pc.lid = undefined;
    const fuera = t >= TI.desapareceChago && t < TI.vuelveChago;
    chago.root.visible = !fuera;
    if (chago.tortillas) chago.tortillas.visible = t >= TI.desapareceChago;
    if (t < TI.saleChago) {
      pc.pos = CHAGO_01; pc.yaw = 0.4; pc.look = 1.05; pc.smile = 0.6;   // abierto hacia el frente, volteando hacia Brayan
      // «nomás doraditos, ¿eh?»: el dedo en alto, con la izquierda (la derecha queda del lado de Brayan)
      if (entre(t, T('01').aud + 2.2, T('01').end + 0.2)) { pc.gesto = 'dedo'; pc.arms = { 1: [-0.12, 0.22, -0.3] }; }
      if (entre(t, T('02').aud, T('02').end)) pc.nod = 0.08;   // asiente
    } else if (t < TI.vuelveChago) {
      const c = caminar(CAMINO.chagoSale, TI.saleChago, VEL.chago, t); pc.pos = c.pos; pc.yaw = c.rumbo; pc.look = c.rumbo;
    } else {
      const c = caminar(CAMINO.chagoRegresa, TI.vuelveChago, VEL.chago, t);
      pc.pos = c.pos; pc.yaw = c.rumbo; pc.look = c.rumbo;
      const aPlancha = mirarA(CHAGO_ALCANZA, [-0.75, -0.5]), aTele = mirarA(CHAGO_ALCANZA, TELE);
      if (!c.caminando) {
        // en el umbral, abierto hacia la calle (se ven las tortillas) y viendo la humareda; luego, hacia la plancha
        pc.yaw = t < TI.alcanza - 0.2 ? -0.15 : aPlancha; pc.look = aPlancha;
        pc.arms = { [-1]: [-0.75, -0.15, -1.35] };   // el paquete al frente, a la altura del pecho: se ve por encima del mostrador
        if (t < TI.alcanza) { pc.browY = 0.1; pc.browTilt = -0.15; pc.lid = 0; }   // ve la humareda
        if (entre(t, T('07').aud - 0.1, T('07').end)) pc.lean = 0.06;
        const k = ease((t - TI.alcanza + 0.3) / 0.5);
        if (t >= TI.alcanza - 0.3) pc.pos = [lerp(CHAGO_REGRESA[0], CHAGO_ALCANZA[0], k), lerp(CHAGO_REGRESA[1], CHAGO_ALCANZA[1], k)];
        // el taco, con la derecha (las tortillas siguen en la izquierda): lo toma de la plancha (la palma arriba del taco, nunca
        // adentro), lo levanta al frente, cruje y se desmorona
        if (t >= TI.alcanza) {
          if (t >= TI.toma) pc.yaw = -0.1;   // se gira hacia el frente para verlo (y la cámara lo ve con la plancha al lado)
          const arriba = [PT[0], PT[1] + 0.14, PT[2]], frente = [CHAGO_ALCANZA[0] + 0.12, 1.12, CHAGO_ALCANZA[1] + 0.4];
          const u = ease((t - TI.toma) / 0.45), punto = t < TI.toma ? arriba : arriba.map((v, i) => lerp(v, frente[i], u));
          pc.mano = { 1: { punto } };
          pc.look = t < TI.toma ? mirarA(CHAGO_ALCANZA, [PT[0], PT[2]]) : mirarA(CHAGO_ALCANZA, [frente[0], frente[2]]) ; pc.nod = t < TI.toma ? 0.4 : 0.22; pc.lean = t < TI.toma ? 0.07 : 0.02;
          pc.cara = t >= TI.toma && t < TI.cruje + 0.1 ? 'concentrado' : undefined;
          if (t >= TI.cruje + 0.1) { pc.browY = 0.08; pc.browTilt = 0.3; pc.smile = -0.45; }   // se le hizo polvo
        }
        if (entre(t, T('09').aud, TI.volteaChago)) { pc.look = mirarA(CHAGO_ALCANZA, xz(trailero)); pc.nod = 0.05; }   // voltea a ver al trailero, que lo calla
        if (t >= TI.volteaChago) { pc.yaw = aTele - 0.3; pc.look = aTele; pc.cara = 'hipnotizado'; pc.gesto = false; pc.nod = 0; pc.lean = 0; pc.mano = undefined; pc.arms = { [-1]: [-0.75, -0.15, -1.35], 1: [-0.7, 0.1, -1.35] }; }   // remate: voltea con todo y mano (el polvo, al frente)
      }
    }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- TRAILERO: llega al mostrador (por fuera, frente a la vaporera), huele a quemado y se queda viendo la tele ----------------
    const pt = P.trailero, c = caminar(CAMINO.trailero, TI.saleTrailero, VEL.trailero, t);
    pt.lean = 0; pt.nod = 0; pt.tilt = 0; pt.cara = undefined; pt.gesto = undefined; pt.arms = undefined; pt.browY = undefined; pt.browTilt = undefined; pt.lid = undefined;
    trailero.root.visible = t >= TI.saleTrailero;
    pt.pos = c.pos;
    if (c.caminando) { pt.yaw = c.rumbo; pt.look = c.rumbo; }
    else {
      pt.yaw = Math.PI - 0.15; pt.look = mirarA(TRAILERO, xz(brayan));
      const huele = entre(t, T('05').aud - 0.6, T('05').end + 0.2);
      if (huele) { pt.nod = kf(t, [[0, -0.22], [T('05').aud + 0.5, 0.05]]); pt.lid = 0.45; pt.browTilt = -0.15; pt.look = mirarA(TRAILERO, [-0.75, -0.5]) + 0.25 * Math.sin((t - T('05').aud) * 3); }   // olfatea hacia la plancha, desconfiado
      const vio = t >= T('06').end + 0.35;
      if (vio) {
        pt.yaw = VE_TELE.trailero; pt.look = VE_TELE.trailero; pt.nod = 0.1;
        pt.cara = t >= T('06').end + 0.9 ? 'hipnotizado' : 'sorprendido'; pt.gesto = false;
      }
      if (entre(t, T('09').aud - 0.3, T('09').aud + 1.3)) pt.gesto = 'shh';   // «Shhh…» sin quitar la vista de la tele
    }
    continuo(pt); animHuman(trailero, 'trailero', t, dt, frameNo, pt);

    // ---------------- la plancha, el humo, la tele y el taco ----------------
    E.plancha.tostado(curva(TI.tostado, t));
    E.plancha.humareda(curva(TI.humareda, t));
    E.plancha.quitar(TACO, t >= TI.toma);
    E.tacoQuemado.actualizar(t, { Q: chago, s: 1, toma: TI.toma, cruje: TI.cruje });
    E.tele.luz(t >= TI.novela ? 1 : 0);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.3);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const PL = E.puntos.plancha, PY = E.puntos.alturaMostrador;
  const general = (p) => [V3([0.5 - 0.3 * p, 1.75, 7.0 - 0.5 * p]), V3([-0.05, 1.35, -0.9])];
  const encargo = () => [V3([-0.82, 1.78, 2.85]), V3([-0.81, 1.52, -1.33])];   // desde afuera: Chago (izquierda) y Brayan (derecha), cada uno de tres cuartos
  // desde la pared del fondo, a la derecha de la tele: Brayan la ve, así que sale de frente (a 1.9 m), con el humo detrás
  const brayanTele = (dz = 0) => () => { const h = cabeza(brayan); return [V3([1.2, 1.72, -1.9]), h.clone().add(V3([0, -0.32, dz]))]; };
  const brayanContesta = () => { const h = cabeza(brayan); return [V3([-2.1, 1.72, 1.45]), h.clone().add(V3([0, -0.3, 0]))]; };   // desde enfrente a la izquierda (hacia donde ve a Chago): de pecho para arriba
  const sale = () => [V3([-3.9, 1.75, 2.2]), V3([-2.3, 1.3, -1.35])];                                      // Chago se va por la entrada lateral
  const teleCerca = (p) => [V3([0.42, 1.58, -0.98 + 0.12 * p]), V3([TELE[0], 1.6, TELE[1]])];              // la telenovela
  const planchaCerca = (p) => [V3([PL[0] + 0.1, PY + 0.85, PL[1] + 0.72 - 0.08 * p]), V3([PL[0] + 0.05, PY + 0.06, PL[1] - 0.06])];
  // el trailero desde dentro del puesto (a la derecha, junto a la vaporera): él, el mostrador y algo del puesto
  const trailCam = (dy = -0.45) => () => [V3([1.22, 1.95, -1.95]), cabeza(trailero).add(V3([-0.1, dy, 0]))];
  const clave = (p) => [V3([-0.4, 2.25, lerp(3.2, 3.0, p)]), V3([0.05, 1.5, -1.45])];   // EL PLANO CLAVE: a la espalda del trailero (sobre su hombro derecho): la tele al fondo, Brayan y el humo a la izquierda
  const chagoCam = () => [V3([-1.4, 1.75, 1.9]), cabeza(chago).add(V3([0.15, -0.45, 0]))];   // desde enfrente, a la izquierda del humo: Chago en el umbral
  const tacoCam = () => [V3([-1.4, 1.65, 1.9]), V3([CHAGO_ALCANZA[0] + 0.2, 1.3, CHAGO_ALCANZA[1]])];   // plano medio por la entrada lateral: Chago, el taco, las migajas y la plancha humeando al lado
  const chagoVoltea = () => [V3([-0.15, 1.5, -2.04]), cabeza(chago).add(V3([0, -0.12, 0]))];   // desde la pared del fondo, a la izquierda de la tele: Chago hipnotizado, de frente
  const remate = (p) => { const e = ease(p); return [V3([lerp(-1.3, -1.2, e), lerp(2.3, 2.12, e), lerp(3.9, 3.3, e)]), V3([-0.15, 1.5, -1.3])]; };   // los tres, la tele entre Brayan y el trailero, el humo entre Chago y Brayan
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, encargo, 42);
  SH_(T('02').t0, TI.saleChago + 0.95, brayanContesta, 36);                                       // le contesta a Chago… y voltea a la tele
  SH_(TI.saleChago + 0.95, TI.saleChago + 1.9, sale, 52);
  SH_(TI.saleChago + 1.9, TI.novela + 2.3, teleCerca, 40);
  SH_(TI.novela + 2.3, T('03').t0, planchaCerca, 40, { comida: true });
  SH_(T('03').t0, T('03').t1, trailCam(), 58);
  SH_(T('04').t0, T('04').t1, clave, 46);                                                        // contesta sin voltear
  SH_(T('05').t0, T('05').t1, trailCam(), 58);
  SH_(T('05').t1, T('05').t1 + 0.9, planchaCerca, 40, { comida: true });
  SH_(T('05').t1 + 0.9, T('06').t0, clave, 46);                                                    // el humo crece
  SH_(T('06').t0, T('06').t1, brayanTele(), 50);
  SH_(T('06').t1, T('07').t0, clave, 46);
  SH_(T('07').t0, T('07').t1, chagoCam, 40);
  SH_(T('08').t0, T('08').t1, brayanTele(), 50);
  SH_(T('08').t1, TI.toma, chagoCam, 40);
  SH_(TI.toma, T('09').t0, tacoCam, 40);
  SH_(T('09').t0, T('09').t1, trailCam(), 58);
  SH_(T('09').t1, TI.volteaChago + 0.35, tacoCam, 40);                                           // Chago voltea a la tele con el polvo en la mano…
  SH_(TI.volteaChago + 0.35, TI.volteaChago + 1.9, chagoVoltea, 64);                              // …y se queda hipnotizado
  SH_(TI.volteaChago + 1.9, DUR + 1, remate, 60);
  return { simulate, shots: SHOTS };
}
