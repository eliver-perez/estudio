// Coreografía de «Promoción de gol» (mundo taquería). Escena única: la esquina de tarde, con el partido en la tele chica.
// Chago (camisa de rayas, atuendo «rayas») lanza «por cada gol de mi equipo, un taco gratis», seguro de que no anotan. Su equipo
// (rayas azul marino y blanco en la tele) mete gol tras gol: con cada uno suenan las tres tablets y llega otro repartidor en su
// moto (el 1 al mostrador, el 2 a la barra del costado y el 3, sin voz, formado detrás del 1). Brayan está junto a las tablets;
// el trailero, afuera, frente al mostrador. Remate: el 4-0 en la tele, las tablets sonando, los repartidores formados y Chago con
// las dos manos en la cabeza.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo, quienHabla } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const TELE = [0.55, -1.99];
export const CHAGO = [0.0, -1.2];                  // detrás del mostrador, al centro (la tele le queda atrás, a la derecha)
export const BRAYAN = [-0.85, -1.25];              // a la izquierda, junto a la plancha (las tablets quedan al fondo a la derecha)
export const TRAILERO = [0.6, 0.85];             // afuera, frente al mostrador (del lado de la plancha)
export const R1 = [1.55, 0.9];                     // repartidor 1: en el mostrador, junto al trailero
export const R2 = [2.16, -0.3];                    // repartidor 2: recargado en la barra del costado derecho
export const R3 = [1.75, 1.8];                     // repartidor 3: formado detrás del 1
// motos: dónde se estacionan (en la banqueta), de dónde se baja cada quien y por dónde camina (lejos del poste de la sombrilla)
export const MOTO = [
  { park: [3.3, 2.75], baja: [3.1, 2.25], camino: [[3.1, 2.25], [2.1, 1.6], R1] },
  { park: [4.45, 2.95], baja: [4.25, 2.45], camino: [[4.25, 2.45], [3.5, 0.2], R2] },
  { park: [5.55, 3.15], baja: [5.35, 2.65], camino: [[5.35, 2.65], [2.3, 2.5], R3] },
];
export const VEL = 1.3, RODADA = 2.6, BAJARSE = 0.6;   // velocidad al caminar, segundos de moto y para bajarse
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  // goles: el segundo del disparo (el balón entra 0.45 s después); la jugada empieza 3 s antes
  const goles = [T('03').t1 + 1.45, T('06').t1 + 1.5, T('09').t1 + 1.5, T('14').t1 + 1.4];
  const R = {
    goles, entra: goles.map(g => g + 0.45),
    // cada repartidor llega en su moto y camina a su lugar justo antes de hablar (el 3, durante la 12)
    llega: [T('06').aud - 0.2, T('09').aud - 0.1, T('13').t0 - 0.4],
  };
  R.camina = R.llega.map((l, k) => l - largo(MOTO[k].camino) / VEL);   // empieza a caminar
  R.estaciona = R.camina.map(c => c - BAJARSE);                          // la moto se detiene
  R.arranca = R.estaciona.map(e => e - RODADA);                          // la moto aparece a lo lejos
  // las tablets: con cada gol; otra vez en la 07 («llegaron veinte pedidos más»); y sin parar en el remate
  R.tablets = [...R.entra.map(e => [e + 0.15, 3.4]), [T('07').aud - 0.3, 4.6], [R.entra[3] + 3.6, 3.4], [R.entra[3] + 7.0, 3.4]];
  return R;
}
export const curva = (pts, t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); }
  return pts.at(-1)[1];
};

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, brayan, trailero, repartidor1, repartidor2, repartidor3 } = cast;
  const REP = [repartidor1, repartidor2, repartidor3], REPK = ['repartidor1', 'repartidor2', 'repartidor3'];
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['oficinista', 'albanil', 'senora', 'hijo', 'estudiante', 'corredor', 'indeciso', 'claude']) if (cast[k]) cast[k].root.visible = false;
  E.tele.programa('futbol', {
    jugadas: TI.goles.map(t => ({ t, gol: true })), marcador: true, festejo: true, repeticiones: true,
    colores: { ataque: { rayas: ['#f4f4f0', '#1b2a4a'] }, defensa: '#d8333a' },
  });
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const xz = (R) => [R.root.position.x, R.root.position.z];
  const entre = (t, a, b) => t >= a && t < b;
  const GIRO_MOTO = -Math.PI / 2 + 0.3;   // estacionada, un poco de frente hacia la calle
  // ¿hay un gol en la tele? (desde el disparo hasta que termina el festejo)
  const enGol = (t) => TI.goles.some(g => entre(t, g - 1.2, g + 2.6));
  const golN = (t) => TI.entra.filter(e => t >= e).length;   // goles que lleva

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = {
    chago: nuevo(CHAGO, 0.15), brayan: nuevo(BRAYAN, -0.3), trailero: nuevo(TRAILERO, Math.PI),
    repartidor1: nuevo(MOTO[0].baja, -1.6), repartidor2: nuevo(MOTO[1].baja, -1.6), repartidor3: nuevo(MOTO[2].baja, -1.6),
  };
  const limpiar = (p) => { p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sentado = undefined; p.sentar = undefined; p.reposo = undefined; };
  // a quién ve cada quien: a quien habla; durante un gol, a la tele
  const verA = (yo, pos, t, porDefecto) => {
    if (enGol(t)) return mirarA(pos, TELE);
    const h = quienHabla(LINES, t, 0.35);
    if (h && h !== yo && cast[h]?.root.visible) return mirarA(pos, xz(cast[h]));
    return porDefecto;
  };
  let frameNo = 0;

  function simulate(t, dt) {
    const habla = quienHabla(LINES, t, 0.3);

    // ---------------- CHAGO: de presumido a desesperado ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = 0.15;
    const aTele = mirarA(CHAGO, TELE), aBrayan = mirarA(CHAGO, BRAYAN);
    pc.look = verA('chago', CHAGO, t, mirarA(CHAGO, TRAILERO));
    if (t < T('04').t0) pc.look = enGol(t) ? aTele : aBrayan;                         // 01–03: le habla a Brayan
    if (t < T('04').t0 && !enGol(t)) { pc.reposo = 'cintura'; pc.smile = 0.7; pc.lean = -0.06; }   // sacando pecho
    if (entre(t, T('03').aud + 1.2, T('03').aud + 2.4)) pc.look = aTele + 0.2;        // «¿mi equipo?»: voltea a la tele de reojo
    if (enGol(t)) { pc.yaw = aTele * 0.6; pc.cara = 'sorprendido'; pc.gesto = false; }
    // 05: sonrisa forzada, viendo de reojo las tablets
    if (entre(t, T('05').t0, T('05').t1)) { pc.look = mirarA(CHAGO, [1.15, -1.85]); pc.smile = 0.95; pc.browTilt = 0.32; pc.browY = 0.05; pc.lid = 0.15; }
    if (entre(t, T('06').t0, T('07').t0) && !enGol(t)) { pc.smile = 0.9; pc.browTilt = 0.3; }
    // 08: le suplica a la tele
    if (entre(t, T('08').aud - 0.3, T('08').end + 0.2)) { pc.yaw = aTele - 0.5; pc.look = aTele; pc.gesto = 'suplicar'; pc.browTilt = 0.4; }
    // 11: las manos a la cabeza, suplicándole a la tele
    if (entre(t, T('11').aud - 0.2, T('11').end + 0.3)) { pc.yaw = aTele - 0.5; pc.look = aTele; pc.gesto = 'cabeza'; pc.cara = undefined; pc.browTilt = 0.45; pc.smile = -0.5; }
    if (t >= T('09').t0 && !enGol(t) && !entre(t, T('11').aud - 0.2, T('11').end + 0.3)) { pc.smile = -0.3; pc.browTilt = 0.3; }
    // 14: sin ánimo, se ve las rayas de la camisa
    if (entre(t, T('14').aud - 0.2, T('14').end + 0.4)) { pc.nod = kf(t, [[0, 0.05], [T('14').aud + 0.9, 0.5]]); pc.look = 0.1; pc.lid = 0.6; pc.browTilt = 0.35; pc.smile = -0.45; pc.gesto = 'caidos'; }
    // remate: después del 4-0, de frente a la calle con las dos manos en la cabeza
    if (t >= TI.entra[3] + 1.0) { pc.yaw = 0.1; pc.look = 0.1; pc.gesto = 'cabeza'; pc.cara = 'harto'; pc.smile = -0.6; }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- BRAYAN: junto a las tablets ----------------
    const pb = P.brayan; limpiar(pb);
    pb.pos = BRAYAN; pb.yaw = 0.3;
    const aTablets = mirarA(BRAYAN, [1.15, -1.85]);
    pb.look = verA('brayan', BRAYAN, t, mirarA(BRAYAN, xz(chago)));
    if (TI.tablets.some(([a, d]) => entre(t, a, a + 1.2)) && !entre(t, T('07').aud - 0.3, T('07').end)) pb.look = aTablets;   // voltea cuando suenan
    if (entre(t, T('07').aud - 0.2, T('07').end)) {   // «ya van dos… y llegaron veinte pedidos más»: señala las tablets con el pulgar
      pb.look = kf(t, [[0, aTablets], [T('07').aud + 1.6, mirarA(BRAYAN, CHAGO)]]);
      pb.arms = { 1: kf(t, [[0, [0.25, -0.1, 0]], [T('07').aud + 0.15, [-0.6, 0.9, -1.4]]]) };
      pb.browTilt = 0.35;
    }
    if (entre(t, T('13').aud - 0.2, T('13').end + 0.3)) { pb.look = mirarA(BRAYAN, CHAGO); pb.browTilt = 0.3; pb.smile = 0.3; pb.gesto = 'entrelazadas'; }
    if (enGol(t)) pb.cara = 'sorprendido';
    continuo(pb); animHuman(brayan, 'brayan', t, dt, frameNo, pb);

    // ---------------- TRAILERO: afuera, ve el partido y le echa porras a Chago ----------------
    const pt = P.trailero; limpiar(pt);
    pt.pos = TRAILERO; pt.yaw = Math.PI;
    pt.look = verA('trailero', TRAILERO, t, mirarA(TRAILERO, TELE));
    if (enGol(t) || entre(t, T('04').aud - 0.2, T('04').end)) { pt.cara = 'contento'; pt.gesto = 'brazosArriba'; }
    if (entre(t, T('04').aud - 0.2, T('04').end)) pt.look = mirarA(TRAILERO, CHAGO);
    if (entre(t, T('10').aud - 0.2, T('10').end + 0.2)) { pt.gesto = 'aplauso'; pt.look = mirarA(TRAILERO, CHAGO); pt.cara = 'contento'; }
    if (entre(t, T('12').aud - 0.3, T('12').end + 0.2)) {   // «¿le está gritando a su propio equipo?»: voltea a ver a los repartidores
      pt.look = kf(t, [[0, mirarA(TRAILERO, CHAGO)], [T('12').aud + 0.6, mirarA(TRAILERO, R1)]]); pt.cara = undefined; pt.gesto = undefined; pt.browY = 0.06; pt.browTilt = 0.25;
    }
    if (t >= TI.entra[3]) { pt.look = mirarA(TRAILERO, TELE); pt.cara = 'contento'; pt.gesto = t < TI.goles[3] + 2.0 ? 'brazosArriba' : 'aplauso'; }   // remate: festeja el cuarto (y aplaude, para no tapar a Chago)
    continuo(pt); animHuman(trailero, 'trailero', t, dt, frameNo, pt);

    // ---------------- REPARTIDORES: llegan en moto, se bajan y caminan a su lugar ----------------
    for (let k = 0; k < 3; k++) {
      const R = REP[k], p = P[REPK[k]], M = E.motos[k], m = MOTO[k]; limpiar(p);
      const visible = t >= TI.arranca[k];
      M.root.visible = visible; R.root.visible = visible;
      if (!visible) { p.pos = m.baja; animHuman(R, REPK[k], t, dt, frameNo, p); continue; }
      M.recorrido(t, [[TI.arranca[k], 12, m.park[1] + 0.3, -Math.PI / 2], [TI.estaciona[k], m.park[0], m.park[1], GIRO_MOTO]]);
      const lugar = m.camino.at(-1);
      if (t < TI.camina[k]) {   // en la moto (las manos en el manubrio) y luego se baja
        const as = M.asiento(), baja = ease((t - TI.estaciona[k]) / BAJARSE);
        p.sentado = as.alto; p.sentar = 1 - baja; p.pos = [lerp(as.pos[0], m.baja[0], baja), lerp(as.pos[1], m.baja[1], baja)];
        p.yaw = as.giro; p.look = as.giro;
        if (baja < 0.5) { M.root.updateWorldMatrix(true, false); const puno = (sx) => M.root.localToWorld(new THREE.Vector3(sx * 0.3, 1.07, 0.5)).toArray(); p.mano = { 1: { punto: puno(1) }, [-1]: { punto: puno(-1) } }; }   // las manos en los puños del manubrio
        if (baja >= 1) p.sentado = undefined;
      } else {
        const c = caminar(m.camino, TI.camina[k], VEL, t);
        p.pos = c.pos;
        if (c.caminando) { p.yaw = c.rumbo; p.look = c.rumbo; }
        else {
          p.yaw = k === 1 ? mirarA(lugar, [0.6, -0.4]) : mirarA(lugar, [lugar[0] - 0.15, -1]);   // el 2, recargado de lado en la barra, hacia el puesto
          p.look = verA(REPK[k], lugar, t, mirarA(lugar, TELE));
          if (k === 1) p.mano = { [-1]: { punto: [1.92, E.puntos.alturaBarra + 0.12, -0.55] } };   // el codo en la barra
          if (k === 0 && entre(t, T('06').aud - 0.2, T('06').end + 0.3)) { p.look = mirarA(lugar, CHAGO); p.arms = { 1: kf(t, [[0, [0.2, 0, 0]], [T('06').aud + 0.2, [-1.3, 0.12, -0.25]]]) }; }   // la mano estirada
          if (k === 1 && entre(t, T('09').aud - 0.2, T('09').end + 0.2)) { p.look = mirarA(lugar, CHAGO); p.smile = 0.8; }
          if (k === 2) { p.gesto = 'celular'; p.look = mirarA(lugar, [lugar[0], lugar[1] - 3]); p.nod = 0.35; }   // el 3 espera viendo el celular
        }
      }
      continuo(p); animHuman(R, REPK[k], t, dt, frameNo, p);
    }

    // ---------------- tablets, tele y vaporera ----------------
    for (const [a, d] of TI.tablets) for (let i = 0; i < 3; i++) E.tablets.sonar(i, a + i * 0.13, d);
    E.tele.luz(0.7);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    E.plancha.tostado(0.5);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.3);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const general = (p) => [V3([0.6 - 0.3 * p, 1.75, 7.6 - 0.5 * p]), V3([0.3, 1.3, -0.6])];
  const chagoCam = () => [V3([-0.65, 1.55, 2.3]), cabeza(chago).add(V3([0, -0.35, 0]))];   // de frente, entre el trailero y el repartidor 1
  const chagoTele = () => [V3([1.38, 1.62, -1.85]), cabeza(chago).add(V3([0, -0.45, 0]))];    // desde junto a la tele: Chago le habla a la tele, de frente
  const brayanCam = () => [V3([-1.3, 1.5, 2.3]), cabeza(brayan).add(V3([0, -0.32, 0]))];
  // desde arriba de la tele (pared del fondo): los de afuera de frente, por encima del mostrador
  const desdeTele = (Q, x = 0.9, dy = -0.38) => () => [V3([x, 2.25, -1.98]), cabeza(Q).add(V3([0, dy, 0]))];
  const r2Cam = () => [V3([1.15, 1.6, -1.55]), cabeza(repartidor2).add(V3([0, -0.2, 0]))];   // desde dentro del puesto, por el costado abierto
  const teleCerca = (p) => [V3([TELE[0], 1.62, -1.5 + 0.06 * p]), V3([TELE[0], 1.62, TELE[1]])];   // la pantalla casi completa (gran angular)
  const tabletsCam = () => [V3([1.3, 1.55, -0.95]), V3([1.15, 1.18, -1.82])];
  const motoCam = (k) => () => { const x = E.motos[k].root.position.x; return [V3([Math.max(1.8, x - 1.2), 1.7, 8.4]), V3([Math.max(1.6, x - 0.6), 1.0, 2.0])]; };
  const remate = (p) => { const e = ease(p); return [V3([lerp(-1.0, -0.85, e), lerp(2.7, 2.6, e), lerp(6.6, 5.9, e)]), V3([0.45, 1.25, -0.4])]; };   // desde la izquierda y arriba: Chago por encima del mostrador y la fila a la derecha
  const G = TI.goles;
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, chagoCam, 38);
  SH_(T('02').t0, T('02').t1, brayanCam, 36);
  SH_(T('03').t0, T('03').t1, chagoCam, 38);
  // gol 1: la tele, las tablets
  SH_(T('03').t1, G[0] + 0.92, teleCerca, 68);
  SH_(G[0] + 0.92, T('04').t0, tabletsCam, 44);
  SH_(T('04').t0, T('04').t1, desdeTele(trailero), 50);
  SH_(T('05').t0, T('05').end - 0.6, chagoCam, 38);
  SH_(T('05').end - 0.6, T('06').t0, motoCam(0), 46);                 // llega el primer repartidor
  SH_(T('06').t0, T('06').t1, desdeTele(repartidor1, 0.75), 50);
  // gol 2
  SH_(T('06').t1, G[1] + 0.87, teleCerca, 68);
  SH_(G[1] + 0.87, T('07').t0, tabletsCam, 44);
  SH_(T('07').t0, T('07').t1, brayanCam, 36);
  SH_(T('08').t0, T('08').end - 0.5, chagoTele, 66);
  SH_(T('08').end - 0.5, T('09').t0, motoCam(1), 46);                 // llega el segundo
  SH_(T('09').t0, T('09').t1, r2Cam, 60);
  // gol 3
  SH_(T('09').t1, G[2] + 0.95, teleCerca, 68);
  SH_(G[2] + 0.95, T('10').t0, chagoCam, 38);                        // la cara de Chago
  SH_(T('10').t0, T('10').t1, desdeTele(trailero), 50);
  SH_(T('11').t0, T('11').t1, chagoTele, 66);
  SH_(T('12').t0, T('12').t1, desdeTele(trailero), 52);
  SH_(T('13').t0, T('13').t1, brayanCam, 36);
  SH_(T('14').t0, T('14').t1, chagoCam, 38);
  // remate: el cuarto gol en la tele y el plano general
  SH_(T('14').t1, G[3] + 2.0, teleCerca, 68);
  SH_(G[3] + 2.0, DUR + 1, remate, 54);
  return { simulate, shots: SHOTS };
}
