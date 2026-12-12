// Coreografía de «Uno de lengua» (mundo taquería). Escena única: la esquina de tarde. Chago, Brayan, la vecina y el indeciso.
// La vecina llega y se recarga en el mostrador, en el hueco libre donde se sirve; el indeciso se forma detrás de ella, a la
// derecha, viendo el menú. Brayan acomoda charolas junto a la plancha. Cuando Chago dice que no manejan lengua, Brayan grita
// «¡yo sí le doy!» y, en la pausa después de la 04, sale del carrito por la entrada lateral, rodea por la banqueta (por fuera
// del garrafón, del banquito y de la sombrilla) y llega frente a la vecina, que voltea extrañada: ella no se lo espera y no se
// inclina; él baja la cabeza y le da un beso de trompita (plano de perfil desde la calle) y corte al indeciso con la quijada
// caída. Dónde se para Brayan y cuánto se inclina sale de medir los cuerpos reales (las bocas se juntan). Brayan se queda ahí
// afuera junto a ella. En la pausa después de la 07, ella cierra los ojos y alza la barbilla (sin trompita) y el segundo beso se
// ve de espaldas, en primer plano, mientras el indeciso traga saliva. En la 09 el indeciso da media vuelta y se va caminando
// rápido (sin trotar), volteando hacia atrás. Remate: la vecina le pellizca el cachete a Brayan y Chago se tapa la cara.
import { caminar, mirarA, continuo } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [0.95, -1.35];                 // detrás de la vaporera
export const VECINA = [-0.32, 0.3];                // recargada en el mostrador, en el hueco de servir (SERVIR = [-0.32, 0])
export const BRAYAN0 = [-0.95, -1.25];             // junto a la plancha, acomodando charolas
export const IND = [0.15, 1.7];                    // el indeciso, formado detrás de la vecina, a la derecha
export const LLEGA_V = [[-3.0, 4.2], [-1.2, 1.9], VECINA];
export const LLEGA_I = [[-4.6, 4.4], [-1.2, 3.1], IND];
export const SE_VA = [IND, [1.4, 2.45], [3.4, 2.8], [8.5, 3.0]];   // el indeciso se va por la banqueta, hacia la derecha
// Brayan sale por la entrada lateral y rodea por fuera (el último punto, frente a la vecina, lo calcula la coreografía)
export const SALIDA = [BRAYAN0, [-1.2, -1.5], [-1.78, -1.5], [-2.38, -1.25], [-2.42, -0.2], [-1.6, 0.42]];
export const VEL = 1.2, VEL_VA = 1.75;
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  const llega = T('01').t0 + 0.3;                  // llegan durante el plano general (el indeciso un poco después)
  return {
    llegaV: llega - largo(LLEGA_V) / VEL, llegaI: llega + 1.6 - largo(LLEGA_I) / VEL, llega,
    sale: T('04').end + 0.1,                       // Brayan sale del carrito…
    llegaB: T('04').end + 2.65,                    // …y llega frente a la vecina
    beso1: T('04').end + 3.1,                      // primer «¡muac!» (las bocas se juntan)
    suelta1: T('04').end + 3.85,
    beso2: T('07').end + 0.75,                     // segundo «¡muac!» (de espaldas, con el indeciso al fondo)
    suelta2: T('07').end + 1.45,
    voltea: T('09').aud + 1.25,                    // el indeciso da media vuelta y se va
    REM: T('09').end,
    pellizco: T('09').end + 1.0,                   // la vecina le pellizca el cachete a Brayan
    tapa: T('09').end + 2.75,                      // Chago se tapa la cara
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, brayan, vecina, indeciso: ind } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['trailero', 'oficinista', 'albanil', 'senora', 'hijo', 'corredor', 'estudiante', 'repartidor1', 'repartidor2', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador;
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const entre = (t, a, b) => t >= a && t < b;
  const rampa = (t, a, d) => ease(Math.min(1, Math.max(0, (t - a) / d)));
  const cAVecina = mirarA(CHAGO, VECINA), cAInd = mirarA(CHAGO, IND);
  const vAChago = mirarA(VECINA, CHAGO), vAFuera = mirarA(VECINA, [-2.5, 0.3]);   // vAFuera: volteada hacia Brayan, ya afuera
  const iAPuesto = mirarA(IND, [0.0, -0.4]);

  // ---------- el beso, en la banqueta: ella derecha (no se lo espera), él baja la cabeza ----------
  // Se mide con el cuerpo real (la boca está en la cara de la cabeza, a 0.14 sobre su base y 0.3 al frente): Brayan se inclina
  // lo justo para que su boca quede a la altura de la de ella (la cabeza compensa con nod), y se para a la distancia en que las
  // bocas quedan a 7 cm. «beso» le suma 0.06 de nod y el encorvado de Brayan, el suyo.
  const BESO = (() => {
    const enc = brayan.o.encorvado ?? 0, _v = new THREE.Vector3();
    const boca = (R, pos, yaw, lean, nod) => {
      R.root.position.set(pos[0], 0, pos[1]); R.root.rotation.set(0, yaw, 0);
      R.spine.rotation.set(lean, 0, 0); R.neck.rotation.set(nod, 0, 0); R.root.updateMatrixWorld(true);
      return R.head.localToWorld(_v.set(0, 0.14, 0.3)).clone();
    };
    const LV = -0.04, mv = boca(vecina, VECINA, vAFuera, LV, -0.08);   // ella, apenas echada hacia atrás y la barbilla arriba
    const yawB = vAFuera + Math.PI;                                       // él la mira de frente (hacia +x)
    const bocaB = (L) => boca(brayan, [0, mv.z], yawB, L + enc, -0.7 * L + 0.06 - enc * 0.75);
    let a = -0.2, b = 1.2;
    for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (bocaB(m).y > mv.y) a = m; else b = m; }
    const LB = (a + b) / 2, adelante = bocaB(LB).x;                       // cuánto queda su boca delante de sus pies
    return { LV, LB, pos: [mv.x - 0.07 - adelante, mv.z], yawB };
  })();
  const BRAYAN = BESO.pos;                                               // donde queda Brayan, afuera, frente a ella
  const RUTA = [...SALIDA, BRAYAN];
  const VEL_B = largo(RUTA) / (TI.llegaB - TI.sale);
  const bAVecina = BESO.yawB, bAChago = mirarA(BRAYAN, CHAGO), cABrayan = mirarA(CHAGO, BRAYAN);

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = {
    chago: nuevo(CHAGO, cAVecina), brayan: nuevo(BRAYAN0, mirarA(BRAYAN0, [-0.95, 0])),
    vecina: nuevo(LLEGA_V[0], mirarA(LLEGA_V[0], LLEGA_V[1])), ind: nuevo(LLEGA_I[0], mirarA(LLEGA_I[0], LLEGA_I[1])),
  };
  const limpiar = (p) => { p.reposo = undefined; p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sudor = undefined; p.rojo = undefined; p.taparseCara = undefined; };
  // qué tanto está inclinado Brayan en el beso (0–1): baja en 0.42 s hasta juntar las bocas, se queda y se suelta
  const kBeso = (t) => {
    const uno = (b, s) => rampa(t, b - 0.42, 0.42) * (1 - rampa(t, s, 0.45));
    return Math.max(uno(TI.beso1, TI.suelta1), uno(TI.beso2, TI.suelta2));
  };
  const posBrayan = (t) => {
    if (t < TI.sale) return { pos: BRAYAN0, rumbo: null, caminando: false };
    const w = caminar(RUTA, TI.sale, VEL_B, t);
    return { pos: w.pos, rumbo: w.caminando ? w.rumbo : null, caminando: w.caminando };
  };
  const posInd = (t) => {
    if (t < TI.llega + 1.6) { const w = caminar(LLEGA_I, TI.llegaI, VEL, t); return { pos: w.pos, rumbo: w.caminando ? w.rumbo : iAPuesto, caminando: w.caminando }; }
    if (t < TI.voltea) return { pos: IND, rumbo: iAPuesto, caminando: false };
    const w = caminar(SE_VA, TI.voltea, VEL_VA, t);
    return { pos: w.pos, rumbo: w.rumbo, caminando: w.caminando };
  };
  let frameNo = 0;

  function simulate(t, dt) {
    const kb = kBeso(t);
    const wb = posBrayan(t), pB = wb.pos;

    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = cAVecina; pc.look = cAVecina; pc.smile = 0.7;
    if (entre(t, T('03').t0, T('04').t0)) {                                                                     // «de lengua no manejamos»
      pc.smile = 0.3; pc.browTilt = 0.2; pc.gesto = false;
      if (t > T('03').aud + 0.5) {                                                                              // se rasca la cabeza
        const c = cabeza(chago);
        pc.mano = { 1: { punto: [c.x + 0.16, c.y + 0.24 + 0.025 * Math.sin(t * 22), c.z - 0.02] } };
        pc.look = cAVecina + 0.35; pc.tilt = -0.1;
      }
    }
    if (entre(t, T('04').t0, T('05').t0)) {                                                                     // Brayan se avienta
      pc.look = mirarA(CHAGO, pB); pc.smile = 0.15; pc.browY = 0.06;
      if (t > TI.sale + 0.4) { pc.browY = 0.1; pc.smile = 0; }
      if (t > TI.beso1 - 0.1) { pc.cara = 'sorprendido'; pc.gesto = false; pc.arms = { 1: [-0.6, 0.15, -1.5], [-1]: [-0.6, -0.15, -1.5] }; pc.lean = -0.08; pc.look = mirarA(CHAGO, VECINA); }   // congelado
    }
    if (entre(t, T('05').t0, T('06').t0)) { pc.look = cABrayan; pc.yaw = lerp(cAVecina, cABrayan, 0.3); pc.smile = -0.4; pc.browY = 0.08; pc.browTilt = -0.15; }   // «¡Brayan! ¿Qué hiciste?»
    if (entre(t, T('06').t0, T('07').t0)) { pc.look = cABrayan; pc.yaw = lerp(cAVecina, cABrayan, 0.3); pc.smile = -0.3; pc.lid = 0.3; pc.reposo = 'cintura'; }
    if (entre(t, T('07').t0, T('08').t0)) {                                                                     // «…otro más de lengua»
      pc.look = cAVecina; pc.smile = -0.2; pc.browY = 0.06; pc.reposo = 'cintura';
      if (t > T('07').end) { pc.cara = 'harto'; pc.look = cAInd; }
    }
    if (entre(t, T('08').t0, T('09').t0)) { pc.look = cAInd; pc.yaw = lerp(cAVecina, cAInd, 0.5); pc.cara = 'harto'; pc.smile = 0.1; pc.lid = 0.4; }   // «¿y usted, joven?»
    if (t >= T('09').t0) {
      const pi = posInd(t).pos;
      pc.look = mirarA(CHAGO, pi); pc.yaw = cAInd; pc.smile = 0; pc.browY = 0.06;
      if (t > T('09').aud + 0.6) { pc.browY = 0.1; pc.smile = -0.1; }
      if (t >= TI.tapa) { pc.taparseCara = true; pc.look = cAVecina; }                                           // remate
    }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- BRAYAN ----------------
    const pb = P.brayan; limpiar(pb);
    pb.pos = pB; pb.yaw = wb.rumbo ?? (t < TI.sale ? mirarA(BRAYAN0, [-0.95, 0]) : bAVecina); pb.look = pb.yaw;
    if (t < T('02').t0 + 0.4) {                                                                                 // acomoda charolas
      pb.cara = 'concentrado'; pb.gesto = false;
      const s = Math.sin(t * 3.1);
      pb.mano = { 1: { punto: [-0.82, H + 0.14 + 0.03 * Math.max(0, s), -0.62] }, [-1]: { punto: [-1.1, H + 0.14 + 0.03 * Math.max(0, -s), -0.62] } };
    }
    if (entre(t, T('02').t0 + 0.4, T('04').t0)) {                                                               // oye «lengua» y voltea
      pb.yaw = mirarA(BRAYAN0, VECINA); pb.look = pb.yaw; pb.smile = 0.6; pb.browY = 0.06;
      if (t > T('03').aud + 1.0) { pb.smile = 0.9; pb.browY = 0.1; }
    }
    if (entre(t, T('04').t0, TI.sale)) {                                                                        // «¡yo sí le doy, jefe!»
      pb.yaw = mirarA(BRAYAN0, VECINA); pb.look = t < T('04').aud + 0.5 ? mirarA(BRAYAN0, CHAGO) : pb.yaw; pb.smile = 0.9; pb.browY = 0.08; pb.gesto = false;
      pb.arms = { 1: kf(t, [[0, [0, 0, 0]], [T('04').aud + 0.2, [-1.2, 0.2, -1.4]], [T('04').end - 0.2, [0, 0, 0]]]) };   // se señala a sí mismo
    }
    if (wb.caminando) { pb.smile = 0.9; pb.browY = 0.08; pb.lean = 0.12; }                                     // va decidido
    if (kb > 0) {                                                                                               // ¡muac!
      pb.lean = BESO.LB * kb; pb.nod = (-0.7 * BESO.LB) * kb; pb.look = bAVecina; pb.yaw = bAVecina; pb.gesto = false;
      pb.arms = { 1: [-0.35 * kb, 0.12, -0.3 * kb], [-1]: [-0.35 * kb, -0.12, -0.3 * kb] };
      if (kb > 0.55) pb.cara = 'beso';
    }
    if (entre(t, T('05').t0, T('06').t0)) { pb.look = bAChago; pb.smile = 0.5; pb.browY = 0.05; }
    if (entre(t, T('06').t0, T('07').t0)) { pb.look = bAChago; pb.cara = 'yonofui'; pb.gesto = 'curioso'; }    // «pues lo que pidió, jefe»
    if (entre(t, T('07').t0, T('08').t0) && kb === 0) { pb.look = bAVecina; pb.smile = 0.95; pb.browY = 0.08; pb.rojo = 0.25; }
    if (t >= T('08').t0 && kb === 0) {
      pb.look = bAVecina; pb.smile = 1; pb.rojo = 0.35; pb.lid = 0.25; pb.browY = 0.04;                           // enamorado
      if (t > TI.pellizco - 0.6) { pb.cara = 'contento'; pb.tilt = -0.12 * rampa(t, TI.pellizco, 0.3); }
    }
    continuo(pb); animHuman(brayan, 'brayan', t, dt, frameNo, pb);

    // ---------------- VECINA ----------------
    const pv = P.vecina; limpiar(pv);
    pv.pos = VECINA; pv.yaw = vAChago; pv.look = vAChago; pv.smile = 0.6;
    if (t < TI.llega) { const w = caminar(LLEGA_V, TI.llegaV, VEL, t); pv.pos = w.pos; if (w.caminando) { pv.yaw = w.rumbo; pv.look = w.rumbo; } }
    const recargada = () => { pv.lean = 0.1; pv.gesto = false; pv.mano = { [-1]: { punto: [VECINA[0] + 0.16, H + 0.12, 0.02] } }; };   // el codo en el mostrador
    if (entre(t, T('01').end, TI.sale + 0.6)) { recargada(); pv.smile = 0.55; pv.browY = 0.03; }               // pide su taco, normal
    if (entre(t, T('03').t0, T('04').t0)) { pv.smile = 0.25; pv.browTilt = 0.18; }                              // ¿no hay?
    if (entre(t, T('04').t0, T('05').t0)) {                                                                     // ¿y este muchacho?
      pv.look = t < T('04').aud + 0.4 ? vAChago : mirarA(VECINA, pB); pv.browY = 0.08; pv.smile = 0.2; pv.browTilt = 0.15;
      if (t > TI.sale + 0.6) { pv.yaw = t > TI.llegaB - 0.6 ? vAFuera : lerp(vAChago, vAFuera, 0.5); pv.look = mirarA(VECINA, pB); }   // lo sigue con la mirada
      if (t > TI.llegaB - 0.3) { pv.yaw = vAFuera; pv.look = vAFuera; pv.browY = 0.1; pv.smile = 0.1; pv.lean = BESO.LV; pv.nod = -0.08; }
      if (kb > 0.5) { pv.lid = 0; pv.browY = 0.14; pv.smile = 0; pv.gesto = false; pv.arms = { 1: [-0.3, 0.25, -0.2], [-1]: [-0.3, -0.25, -0.2] }; }   // ¡ojos de plato!
      if (t > TI.beso1 + 0.25 && kb > 0.3) pv.lid = 2;                                                          // y se deja
      if (t > TI.suelta1 + 0.15 && kb < 0.6) { pv.lid = 0.6; pv.smile = 1; pv.rojo = 0.5 * rampa(t, TI.suelta1, 0.5); pv.browY = 0.06; pv.arms = undefined; }   // derretida
    }
    if (t >= T('05').t0) { pv.yaw = vAFuera; pv.look = mirarA(VECINA, pB); }
    if (entre(t, T('05').t0, T('07').t0)) {                                                                     // se abanica con la mano
      pv.lid = 0.45; pv.smile = 1; pv.rojo = 0.5; pv.browY = 0.06; pv.tilt = 0.08; pv.gesto = false;
      pv.arms = { 1: [-2.0, 0.55 + 0.2 * Math.sin(t * 15), -1.75] };
    }
    if (entre(t, T('07').t0, T('08').t0)) {                                                                     // «ay, muchacho… otro más de lengua»
      pv.smile = 0.9; pv.rojo = 0.45; pv.lid = 0.3; pv.tilt = 0.1;
      if (t < T('07').aud + 1.4) { pv.gesto = false; pv.arms = { 1: [-2.0, 0.55 + 0.2 * Math.sin(t * 15), -1.75] }; }
      if (t > T('07').end - 0.1) { pv.lid = 2; pv.nod = -0.1; pv.smile = 0.6; pv.gesto = false; pv.reposo = 'entrelazadas'; }   // cierra los ojos y alza la barbilla
      if (kb > 0) { pv.lean = BESO.LV; pv.nod = -0.08; }
    }
    if (t >= T('08').t0) {                                                                                      // derretida
      pv.cara = 'contento'; pv.rojo = 0.5; pv.lid = 0.45; pv.tilt = 0.1; pv.reposo = 'entrelazadas';
      if (entre(t, T('09').aud + 0.3, TI.REM)) pv.look = mirarA(VECINA, posInd(t).pos);                         // voltea a ver al que se va
      if (t >= TI.pellizco - 0.5) {                                                                             // le pellizca el cachete
        brayan.root.updateMatrixWorld(true);
        const c = brayan.head.localToWorld(V3([-0.27, 0.2, 0.18]));
        const k = rampa(t, TI.pellizco - 0.5, 0.45);
        pv.gesto = false; pv.reposo = 'cintura';
        pv.mano = { 1: { punto: [lerp(VECINA[0] - 0.1, c.x, k), lerp(H - 0.05, c.y, k) + 0.02 * Math.sin(t * 18) * k, lerp(VECINA[1] + 0.2, c.z + 0.08, k)] } };
        pv.look = mirarA(VECINA, pB); pv.smile = 1;
      }
    }
    continuo(pv); animHuman(vecina, 'vecina', t, dt, frameNo, pv);

    // ---------------- INDECISO ----------------
    const pi = P.ind; limpiar(pi);
    const wi = posInd(t);
    pi.pos = wi.pos; pi.yaw = wi.rumbo; pi.look = wi.rumbo; pi.smile = 0.15;
    const aBeso = lerp(iAPuesto, mirarA(IND, [(VECINA[0] + BRAYAN[0]) / 2, 0.3]), 0.55);   // de reojo: la cara sigue viendo hacia la cámara de adentro
    if (!wi.caminando && t < TI.voltea) {
      pi.yaw = iAPuesto; pi.look = iAPuesto;
      if (t < T('04').t0) { pi.cara = 'pensando'; pi.gesto = 'barbilla'; }                                         // viendo el menú
      if (entre(t, TI.sale + 0.5, TI.beso1 - 0.2)) pi.look = lerp(iAPuesto, mirarA(IND, pB), 0.7);                                    // ¿a dónde va?
      if (entre(t, TI.beso1 - 0.2, T('08').t0)) { pi.look = aBeso; pi.cara = 'sorprendido'; pi.browY = 0.14; pi.lean = -0.08; pi.gesto = false; pi.reposo = 'sueltos'; }   // ¡quijada al piso!
      if (entre(t, TI.beso2 - 0.15, TI.beso2 + 0.9)) { pi.cara = 'ups'; pi.nod = 0.12 * Math.sin(Math.min(1, (t - TI.beso2 + 0.15) / 0.5) * Math.PI); }   // traga saliva
      if (entre(t, T('08').t0, TI.voltea)) {                                                                    // «¿y usted, joven?»
        pi.browTilt = 0.35; pi.smile = -0.25; pi.reposo = 'entrelazadas';
        if (t > T('09').aud) { pi.browY = 0.1; pi.smile = -0.4; pi.lean = -0.06; pi.gesto = false; pi.arms = { 1: [-1.1, 0.35, -1.2], [-1]: [-1.1, -0.35, -1.2] }; }   // las manos al frente: «¡no, no!»
      }
    }
    if (t >= TI.voltea) {                                                                                       // se va caminando rápido
      pi.browTilt = 0.35; pi.smile = -0.3; pi.gesto = false;
      const vuelta = Math.sin((t - TI.voltea) * 1.9);
      if (wi.caminando && t > TI.voltea + 0.7 && vuelta > 0.35) pi.look = wi.rumbo - 1.5;                        // voltea hacia atrás
    }
    continuo(pi); animHuman(ind, 'indeciso', t, dt, frameNo, pi);

    // ---------------- utilería ----------------
    for (let i = 0; i < 6; i++) E.charolas.ocultar(i);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    E.vaporera.vapor(1);
    E.plancha.tostado(0.5);
    E.luzComida(0.4);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  const MEDIO = [(VECINA[0] + BRAYAN[0]) / 2, 0.3];                                                                     // donde se besan
  const general = (p) => [V3([0.5 - 0.3 * p, 1.75, 7.8 - 0.5 * p]), V3([0.1, 1.15, 0.4])];
  const chagoCam = (p) => [V3([1.25, 2.2, 2.85 - 0.12 * p]), cabeza(chago).add(V3([-0.1, -0.3, 0]))];                 // desde afuera, a la derecha del indeciso
  const chagoCam2 = (p) => [V3([0.35, 2.65, 2.75 - 0.1 * p]), cabeza(chago).add(V3([-0.15, -0.3, 0]))];               // más de frente: Chago voltea hacia Brayan
  const vecinaCam = (p) => [V3([0.2, 1.9, -1.95 + 0.05 * p]), cabeza(vecina).add(V3([0, -0.25, 0]))];                 // desde dentro: solo ella
  const vecinaCam2 = (p) => [V3([-2.6, 1.65, 2.4 - 0.1 * p]), cabeza(vecina).add(V3([0, -0.25, 0]))];               // desde la calle: ella de tres cuartos, Brayan de espaldas
  const brayanCam = () => [V3([-1.3, 2.0, 2.6]), cabeza(brayan).add(V3([0.05, -0.3, 0]))];                            // desde afuera, a la izquierda de la vecina
  const brayanCam2 = () => [V3([0.3, 1.9, -1.9]), cabeza(brayan).add(V3([0.15, -0.3, 0]))];                           // desde dentro: Brayan afuera, junto a ella
  const salidaCam = (p, t) => { const b = posBrayan(t).pos; return [V3([-5.2, 1.8, 1.2]), V3([lerp(-2.0, b[0], 0.7), 1.15, lerp(-0.5, b[1], 0.7)])]; };   // sale y rodea (desde la izquierda: sin la mesa ni la sombrilla enfrente)
  const besoCam = (p) => [V3([MEDIO[0], 1.45, 3.5 - 0.06 * p]), V3([MEDIO[0], 1.38, MEDIO[1]])];                       // de perfil, desde la calle
  const indCam = (p) => [V3([0.45, 1.86, -1.7]), cabeza(ind).add(V3([-0.1, -0.22 + 0.03 * p, 0]))];                     // desde dentro, por encima del mostrador
  const vaCam = (p, t) => { const q = posInd(t).pos; return [V3([0.4, 1.7, 7.6]), V3([lerp(0.4, q[0], 0.7), 1.1, 1.8])]; };   // se va por la banqueta
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, chagoCam, 36);
  SH_(T('02').t0, T('02').t1, vecinaCam, 48);
  SH_(T('03').t0, T('03').t1, chagoCam, 36);
  SH_(T('04').t0, TI.sale + 0.15, brayanCam, 40);
  SH_(TI.sale + 0.15, TI.llegaB - 0.25, salidaCam, 50);                  // sale del carrito y rodea por la banqueta
  SH_(TI.llegaB - 0.25, TI.suelta1 + 0.3, besoCam, 50);                  // ¡muac!
  SH_(TI.suelta1 + 0.3, T('05').t0, indCam, 40);                          // al indeciso se le cae la quijada
  SH_(T('05').t0, T('05').t1, chagoCam2, 36);
  SH_(T('06').t0, T('06').t1, brayanCam2, 40);
  SH_(T('07').t0, T('07').t1, vecinaCam2, 44);
  SH_(T('07').t1, T('08').t0, indCam, 40);                                // el segundo beso de espaldas; el indeciso traga saliva
  SH_(T('08').t0, T('08').t1, chagoCam, 36);
  SH_(T('09').t0, TI.voltea + 0.9, indCam, 40);
  SH_(TI.voltea + 0.9, TI.REM + 0.3, vaCam, 46);                          // se va caminando rápido, volteando hacia atrás
  SH_(TI.REM + 0.3, TI.tapa - 0.4, besoCam, 50);                          // el pellizco
  SH_(TI.tapa - 0.4, DUR + 1, chagoCam, 36);                              // Chago con la mano en la cara
  return { simulate, shots: SHOTS, beso: BESO };
}
