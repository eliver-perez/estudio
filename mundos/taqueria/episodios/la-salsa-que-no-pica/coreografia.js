// Coreografía de «La salsa que no pica» (mundo taquería). Escena única: la esquina de día.
// El trailero come en el mostrador, frente a la vaporera, y dice que la salsa no pica. Chago, ofendido, saca de debajo del
// mostrador el molcajete «de la casa» (salsa roja) y lo pone sobre la tapa de la vaporera, enfrente de él. El trailero presume,
// se sirve una cucharada enorme y se la come: se queda tieso, se pone rojo, suda (P.rojo, P.sudor) y echa una
// llamarada (motor/fuego.js). Pide agua entre bocanaditas de fuego… y pide otra orden «con esa». Remate: rojo y sudando, comiendo, con una bocanadita en cada mordida.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { mirarA, continuo } from '../../../../motor/fila.js';
import { llamarada } from '../../../../motor/fuego.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [0.62, -1.1];                 // detrás de la vaporera
export const TRAILERO = [0.95, 0.55];              // afuera, frente a la vaporera
export const MOLCAJETE = [0.95, -0.3];             // sobre la tapa de la vaporera, entre los dos
export const CHAROLA = [0.62, 0.0];                // su orden, en la orilla del mostrador
export function tiempos(T) {
  return {
    agacha: T('02').end - 0.1, saca: T('02').end + 0.5,          // Chago se agacha por el molcajete y lo saca
    pone: T('03').aud + 0.5,                                      // lo deja enfrente del trailero
    cuchara: T('04').end + 0.1, moja: T('04').end + 0.55,         // el trailero toma la cuchara y la mete al molcajete…
    come: T('04').end + 1.15, traga: T('04').end + 1.5,           // …se la come de un bocado
    rojo: [T('04').end + 1.8, T('04').end + 3.0],                 // se pone rojo poco a poco
    sudor: T('04').end + 2.4,
    fuego: [T('04').end + 3.2, T('04').end + 4.7],                // ¡la llamarada!
    bocanadas: [T('06').aud + 0.95, T('06').aud + 1.9],           // «¡agua! ¡agua!»: bocanaditas de fuego
    sirve: T('08').end + 0.3,                                     // remate: Chago le sirve otra orden
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, trailero } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['brayan', 'oficinista', 'albanil', 'senora', 'hijo', 'estudiante', 'corredor', 'indeciso', 'repartidor1', 'repartidor2', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador, TAPA = H + 0.02;
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const entre = (t, a, b) => t >= a && t < b;
  const boca = (R) => { const c = cabeza(R); const y = R.root.rotation.y; return [c.x + Math.sin(y) * 0.32, c.y - 0.12, c.z + Math.cos(y) * 0.32]; };
  const aTrailero = mirarA(CHAGO, TRAILERO), aChago = mirarA(TRAILERO, CHAGO), aMolcajete = mirarA(TRAILERO, MOLCAJETE);

  const fuego = llamarada(THREE, trailero);
  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = { chago: nuevo(CHAGO, aTrailero), trailero: nuevo(TRAILERO, aChago) };
  const limpiar = (p) => { p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.rojo = undefined; p.sudor = undefined; };
  let frameNo = 0;

  function simulate(t, dt) {
    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = aTrailero; pc.look = aTrailero;
    if (entre(t, T('02').t0, T('03').t0)) { pc.browTilt = -0.3; pc.browY = -0.02; pc.smile = -0.1; }           // ofendido
    if (entre(t, TI.agacha, TI.saca + 0.3)) { pc.lean = 0.55; pc.nod = 0.5; pc.gesto = false; }               // se agacha por el molcajete
    const conMolcajete = entre(t, TI.saca, TI.pone);
    if (conMolcajete) pc.mano = { 1: { punto: t < TI.pone - 0.5 ? [CHAGO[0] + 0.25, H + 0.35, CHAGO[1] + 0.35] : [MOLCAJETE[0], TAPA + 0.3, MOLCAJETE[1]] } };
    if (entre(t, TI.pone, T('03').end)) { pc.gesto = 'dedo'; pc.smile = 0.5; pc.lid = 0.25; pc.browY = 0.03; }   // «nomás tantita, ¿eh?»
    if (entre(t, T('04').end, T('05').t0)) { pc.look = mirarA(CHAGO, TRAILERO); pc.smile = 0.55; pc.browY = 0.06; pc.gesto = false; }   // lo ve comer, aguantándose la risa
    if (entre(t, T('05').t0, T('05').t1)) { pc.smile = 0.75; pc.lean = 0.08; pc.lid = 0.2; }
    if (entre(t, T('06').t0, T('07').t0)) { pc.smile = 0.6; pc.browY = 0.05; }
    if (entre(t, T('07').t0, T('08').t0)) { pc.gesto = 'cruzados'; pc.smile = 0.8; }
    if (t >= T('08').aud + 1.2) { pc.cara = 'sorprendido'; pc.gesto = false; }                                    // «dame otra… con esa»
    if (t >= TI.sirve) {   // le sirve otra orden: la charola 1, de la vaporera a la orilla del mostrador
      pc.cara = t > DUR - 1.8 ? 'sorprendido' : undefined; pc.browY = 0.08; pc.browTilt = 0.15; pc.smile = 0.35; if (t > DUR - 1.8) pc.nod = 0.05 * Math.sin(t * 9);
      const u = ease((t - TI.sirve) / 0.8);
      if (t < TI.sirve + 1.0) pc.mano = { [-1]: { punto: [lerp(0.6, 0.62, u), H + 0.16, lerp(-0.6, -0.12, u)] } };
    }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- TRAILERO ----------------
    const pt = P.trailero; limpiar(pt);
    pt.pos = TRAILERO; pt.yaw = aChago; pt.look = aChago;
    // 01: le da una mordida a su taco y se decepciona
    if (t < T('01').aud) pt.arms = { 1: kf(t, [[0, [0, 0, 0]], [0.9, [-1.7, 0.15, -1.9]], [1.7, [-0.6, 0.1, -0.6]]]) };
    if (entre(t, T('01').t0, T('02').t0)) { pt.browTilt = 0.2; pt.smile = -0.2; pt.lid = 0.3; }
    if (entre(t, TI.saca - 0.2, T('04').t0)) pt.look = mirarA(TRAILERO, MOLCAJETE);                             // ve llegar el molcajete
    if (entre(t, T('04').t0, T('04').end)) { pt.smile = 0.5; pt.lid = 0.3; pt.browY = 0.03; }                   // «¡bah!»
    // la cucharada: toma la cuchara, la mete al molcajete, se la come
    const cuch = t >= TI.cuchara && t < TI.traga + 0.6;
    if (cuch) {
      pt.lean = t < TI.come ? 0.18 : 0.02; pt.look = t < TI.come ? aMolcajete : aChago; pt.nod = t < TI.come ? 0.35 : -0.05;
      const enMol = [MOLCAJETE[0], TAPA + 0.32, MOLCAJETE[1] + 0.12];
      pt.mano = { 1: { punto: t < TI.come - 0.3 ? enMol : boca(trailero) } };
      if (t >= TI.come) pt.smile = 0.2;
    }
    // tieso: se pone rojo y suda
    const kRojo = ease((t - TI.rojo[0]) / (TI.rojo[1] - TI.rojo[0]));
    if (t >= TI.rojo[0]) { pt.rojo = kRojo; pt.sudor = ease((t - TI.sudor) / 2.0); }
    if (entre(t, TI.traga + 0.3, T('05').t1)) { pt.cara = 'ups'; pt.gesto = false; pt.look = aChago; pt.nod = -0.05 + 0.02 * Math.sin(t * 17); }   // tieso, temblando tantito
    if (entre(t, TI.fuego[0] - 0.25, TI.fuego[1] + 0.2)) { pt.cara = 'sorprendido'; pt.nod = -0.12; pt.look = aChago + 1.35; pt.yaw = aChago + 0.6; pt.lean = -0.05; pt.gesto = false; pt.arms = { 1: [0.15, 0.1, -0.3], [-1]: [0.15, -0.1, -0.3] }; }   // voltea de lado… ¡fuego! (la llamarada cruza el cuadro)
    if (entre(t, T('06').aud - 0.1, T('06').end + 0.2)) { pt.browTilt = 0.45; pt.browY = 0.06; pt.lid = 0.1; }
    if (entre(t, T('07').t0, T('08').t0)) { pt.browTilt = 0.4; pt.smile = -0.1; }
    if (entre(t, T('08').aud + 0.9, T('08').end + 0.3)) { pt.arms = { ...pt.arms, [-1]: kf(t, [[0, [0.2, 0, 0]], [T('08').aud + 1.05, [-1.0, -0.05, -0.25]]]) }; pt.look = aMolcajete; }   // «con esa»: señala el molcajete
    const mordida = t >= TI.sirve + 0.9 ? Math.floor((t - TI.sirve - 0.9) / 0.75) : -1;
    if (t >= TI.sirve + 0.9) {   // remate: sigue comiendo (con la derecha), y en cada mordida una bocanadita de fuego
      const c = mordida % 2;
      pt.arms = { ...pt.arms, 1: c ? [-1.75, 0.12, -1.95] : [-0.95, 0.1, -0.7] }; pt.look = aChago - 0.2; pt.smile = 0.35; pt.browTilt = 0.3; pt.lid = 0.15;
    }
    continuo(pt); animHuman(trailero, 'trailero', t, dt, frameNo, pt);
    // la llamarada y las bocanaditas (en el remate, una con cada mordida)
    const bump = (a, d) => (t >= a && t < a + d) ? Math.sin(Math.PI * (t - a) / d) : 0;
    let kFuego = 0;
    if (entre(t, TI.fuego[0], TI.fuego[1])) kFuego = Math.min(1, (t - TI.fuego[0]) / 0.15) * Math.min(1, (TI.fuego[1] - t) / 0.35);
    for (const b of TI.bocanadas) kFuego = Math.max(kFuego, 0.38 * bump(b, 0.45));
    if (mordida >= 1 && mordida % 2 === 1) kFuego = Math.max(kFuego, 0.32 * bump(TI.sirve + 0.9 + mordida * 0.75 + 0.15, 0.4));
    fuego.actualizar(t, kFuego);

    // ---------------- utilería ----------------
    // su orden (charola 0) en la orilla; la charola 1 es la que le sirve Chago en el remate
    E.charolas.colocar(0, CHAROLA[0], H, CHAROLA[1], 0.1);
    E.charolas.tacos(0, { fuera: [1, 1, 0, 0, 0] });
    if (t >= TI.sirve) {
      const u = ease((t - TI.sirve) / 0.8);
      E.charolas.colocar(1, lerp(0.6, 0.62, u), H + 0.005, lerp(-0.6, -0.12, u) + 0.08, 0); E.charolas.tacos(1, { fuera: [0, 0, 0, 0, 0] });
    } else E.charolas.ocultar(1);
    E.charolas.ocultar(2);
    if (t < TI.saca) E.molcajeteCasa.ocultar();
    else if (conMolcajete && t < TI.pone - 0.15) E.molcajeteCasa.enMano(chago, 1);
    else E.molcajeteCasa.colocar(MOLCAJETE[0], TAPA, MOLCAJETE[1], 0.4);
    if (cuch) E.cuchara.enMano(trailero, 1, { salsa: t < TI.moja ? 0 : t < TI.traga ? 1.6 : 0, alMolcajete: t < TI.come - 0.3 });
    else E.cuchara.ocultar();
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
  const general = (p) => [V3([0.9 - 0.2 * p, 1.75, 7.2 - 0.5 * p]), V3([0.4, 1.35, -0.5])];
  // el trailero desde dentro del puesto (a la izquierda de la tele): de frente, por encima del mostrador
  const trailCam = (dy = -0.42) => () => [V3([-1.0, 1.95, -1.9]), cabeza(trailero).add(V3([0, dy, 0]))];
  const chagoCam = () => [V3([-1.1, 1.55, 2.3]), cabeza(chago).add(V3([0, -0.35, 0]))];   // desde afuera, a la izquierda del trailero
  const molCam = (p) => [V3([MOLCAJETE[0] - 0.1, TAPA + 0.55, MOLCAJETE[1] + 0.75 - 0.08 * p]), V3([MOLCAJETE[0], TAPA + 0.1, MOLCAJETE[1]])];   // el molcajete llega
  const caraRoja = (p) => { const c = cabeza(trailero), e = ease(p); return [V3([lerp(-0.35, -0.25, e), lerp(1.9, 1.88, e), lerp(-1.5, -1.2, e)]), c.add(V3([0, -0.15, 0]))]; };   // acercamiento lento a la cara
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, trailCam(), 52);
  SH_(T('02').t0, TI.pone + 0.1, chagoCam, 40);
  SH_(TI.pone + 0.1, T('03').t1, molCam, 44, { comida: true });
  SH_(T('04').t0, T('04').t1, trailCam(), 52);
  SH_(T('04').t1, TI.traga + 0.4, trailCam(-0.55), 54);             // la cucharada
  SH_(TI.traga + 0.4, TI.fuego[0] - 0.35, caraRoja, 46);              // se pone rojo…
  SH_(TI.fuego[0] - 0.35, T('05').t0, () => [V3([-0.7, 1.85, -1.9]), cabeza(trailero).add(V3([-0.3, -0.4, 0]))], 60);   // …¡y echa fuego! (con espacio hacia donde sale la llamarada)
  SH_(T('05').t0, T('05').t1, chagoCam, 40);
  SH_(T('06').t0, T('06').t1, trailCam(), 52);
  SH_(T('07').t0, T('07').t1, chagoCam, 40);
  SH_(T('08').t0, T('08').t1, trailCam(), 52);
  SH_(T('08').t1, DUR - 1.7, trailCam(-0.5), 54);                    // remate: rojo, abanicándose y comiendo
  SH_(DUR - 1.7, DUR + 1, chagoCam, 40);                              // …y Chago, sorprendido
  return { simulate, shots: SHOTS };
}
