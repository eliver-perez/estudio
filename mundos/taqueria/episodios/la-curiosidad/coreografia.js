// Coreografía de «La curiosidad» (mundo taquería). Escena única: la esquina de día. Chago, la señora, su hijo y el oficinista.
// El oficinista come parado en la barra del costado derecho desde el principio (con el celular en la derecha y un taco en la
// izquierda); nadie lo menciona, pero se ve al fondo del plano general y detrás del niño. La señora y el niño llegan desde
// la calle: ella frente a la vaporera, el niño a su derecha (del lado de la barra). Cada pregunta del niño es un plano desde
// la calle a la altura de su cabeza (voltea a ver a su mamá, y hacia la cámara). Chago suda cada vez más (P.sudor), se seca la
// frente, abre la vaporera, sirve la charola y la empuja hacia la señora. Pausa antes de la 11: el oficinista deja el taco y
// se va de puntitas hacia la calle; con la pregunta del niño se congela a medio paso (12, sin voltear). Remate: Chago le
// pone un taco más en la charola (close-up), el niño levanta el pulgar y el oficinista, ya de regreso, deja un billete en el
// mostrador y ve su reloj.
import { caminar, mirarA, continuo } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [0.7, -1.25];                 // detrás de la vaporera
export const SENORA = [0.3, 0.95];                 // frente al mostrador, un paso atrás
export const HIJO = [1.35, 0.45];                  // a la derecha de su mamá, pegado al mostrador
export const LLEGA_S = [[-2.6, 4.2], [-0.5, 2.0], SENORA];
export const LLEGA_H = [[-2.0, 4.6], [0.4, 2.2], HIJO];
export const TAPA = [0.72, -0.5];                  // la charola, sobre la tapa de la vaporera
export const SERVIDA = [0.72, -0.3];               // la empuja hacia la señora
export const INSERTO = 4;                          // la tapa que abre (la de la orilla: el vapor no le tapa la cara)
export const PAGA = [2.18, 0.34];                  // donde regresa a pagar el oficinista (la esquina de la barra)
export const BILLETE = [1.32, -0.22];              // donde deja el billete
export const VEL = 1.25, VEL_PUNTAS = 0.55, VEL_REGRESA = 0.75;
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  const llega = T('01').aud + 0.25, REM = T('13').t1;
  return {
    llegaS: llega - largo(LLEGA_S) / VEL, llegaH: llega + 0.15 - largo(LLEGA_H) / VEL, llega,
    seca: T('05').t0 + 0.05,                        // se seca la frente con el antebrazo
    abre: T('05').aud + 1.0, cierra: T('05').end + 0.5,   // la tapa de la vaporera
    charola: T('08').aud + 1.2,                     // pone la charola sobre la tapa
    sirve: T('10').aud + 1.4,                       // la empuja hacia la señora
    sale: T('10').t1 + 0.15,                        // el oficinista deja el taco y se va de puntitas
    congela: T('11').aud + 0.12,                    // «¿y por qué ese señor se va sin pagar?»
    regresa: T('12').end + 0.25,                    // regresa despacio
    masTaco: T('13').end - 0.15,                    // un taco más en la charola del niño
    REM,
    pulgar: REM + 1.05,                             // el niño levanta el pulgar
    billete: REM + 2.45,                            // el oficinista deja el billete…
    reloj: REM + 3.35,                              // …y ve su reloj
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, senora, hijo, oficinista: ofi } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['brayan', 'trailero', 'albanil', 'corredor', 'estudiante', 'indeciso', 'repartidor1', 'repartidor2', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador, TAPA_Y = H + 0.02;
  const BARRA = E.puntos.barra[0], BARRA_Y = E.puntos.alturaBarra;
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const entre = (t, a, b) => t >= a && t < b;
  const rampa = (t, a, d) => ease(Math.min(1, Math.max(0, (t - a) / d)));
  const aSenora = mirarA(CHAGO, SENORA), aHijo = mirarA(CHAGO, HIJO), aCharola = mirarA(CHAGO, TAPA);
  const sAChago = mirarA(SENORA, CHAGO), sAHijo = mirarA(SENORA, HIJO);
  const hAChago = mirarA(HIJO, CHAGO), hASenora = mirarA(HIJO, SENORA);
  const HABLA_YAW = -0.45;                          // el niño, volteado hacia su mamá y hacia la calle (la cámara)
  const H_CAM = [-1.2, 2.5];                        // dónde va la cámara del niño, respecto a él
  const hACam = Math.atan2(H_CAM[0], H_CAM[1]);

  // ---------- utilería hecha aquí (una sola vez por personaje; la coreografía se vuelve a crear cuando el tiempo regresa) ----------
  function hacerTaco(R) {
    return R._tacoCur ??= (() => {
      const g = new THREE.Group(), M = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide });
      const tortilla = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 18, 1, true, Math.PI / 2, Math.PI), M(0xe2a64e, 0.7));
      tortilla.rotation.z = Math.PI / 2; g.add(tortilla);
      const guiso = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.07), M(0x7a3f22, 0.8)); guiso.position.y = -0.012; g.add(guiso);
      for (const [c, x, z] of [[0xf4f1e6, -0.03, 0.012], [0x3f9d3a, 0.0, -0.014], [0xf4f1e6, 0.03, -0.008], [0x3f9d3a, 0.035, 0.016]]) {
        const v = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, 0.016), M(c)); v.position.set(x, 0.006, z); g.add(v);
      }
      g.traverse(m => { if (m.isMesh) m.castShadow = true; });
      E.raiz.add(g); g.visible = false;
      return g;
    })();
  }
  const billete = E.__billeteCur ??= (() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.003, 0.075), new THREE.MeshStandardMaterial({ color: 0x6fae7a, roughness: 0.8 }));
    m.castShadow = true; E.raiz.add(m); m.visible = false; return m;
  })();
  const tacoOfi = hacerTaco(ofi);
  function enMano(obj, R, s, rumbo, dy = 0.1) {
    R.root.updateMatrixWorld(true);
    const p = R.arms[s].wr.localToWorld(new THREE.Vector3(0, -0.06, 0.005)); p.y += dy;
    obj.position.copy(p); obj.rotation.set(0, rumbo, 0.15 * s);
  }

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = {
    chago: nuevo(CHAGO, aSenora), senora: nuevo(LLEGA_S[0], mirarA(LLEGA_S[0], LLEGA_S[1])),
    hijo: nuevo(LLEGA_H[0], mirarA(LLEGA_H[0], LLEGA_H[1])), ofi: nuevo(BARRA.pos, BARRA.giro),
  };
  const limpiar = (p) => { p.reposo = undefined; p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sudor = undefined; p.rojo = undefined; };
  // el sudor de Chago sube con cada pregunta y baja un poco en el remate
  const SUDOR = [[0, 0], [T('03').aud + 0.8, 0.2], [T('05').t0, 0.3], [T('06').end, 0.5], [T('08').aud + 1.0, 0.75], [T('10').t0, 0.9], [T('13').aud, 0.55]];
  const curva = (t, pts) => { let v = pts[0][1]; for (let i = 1; i < pts.length; i++) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; if (t >= b) v = vb; else if (t > a) { v = lerp(va, vb, ease((t - a) / (b - a))); break; } } return v; };
  // dónde va el oficinista: barra → de puntitas hacia la calle → congelado → de regreso a pagar
  const PUNTAS = [BARRA.pos, [2.48, 0.55], [3.15, 1.75]];
  const posOfi = (t) => {
    if (t < TI.sale) return { pos: BARRA.pos, rumbo: BARRA.giro, caminando: false };
    const tc = Math.min(t, TI.congela), w = caminar(PUNTAS, TI.sale, VEL_PUNTAS, tc);
    if (t < TI.regresa) return { pos: w.pos, rumbo: w.rumbo, caminando: t < TI.congela && w.caminando };
    const w0 = caminar(PUNTAS, TI.sale, VEL_PUNTAS, TI.congela);
    const r = caminar([w0.pos, PAGA], TI.regresa, VEL_REGRESA, t);
    return { pos: r.pos, rumbo: r.caminando ? r.rumbo : mirarA(PAGA, CHAGO), caminando: r.caminando };
  };
  const ofiCongelado = () => caminar(PUNTAS, TI.sale, VEL_PUNTAS, TI.congela);
  let frameNo = 0;

  function simulate(t, dt) {
    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = aSenora; pc.look = aSenora; pc.sudor = curva(t, SUDOR);
    if (t < T('03').t0) { pc.smile = 0.75; pc.browY = 0.04; }
    if (entre(t, T('03').t0, T('05').t0)) { pc.look = aHijo; pc.smile = 0.35; pc.browY = 0.06; pc.gesto = false; }   // «¿por qué el señor suda tanto?»
    if (entre(t, T('04').t0, T('05').t0)) { pc.smile = 0.3; pc.look = aSenora; }
    if (entre(t, T('05').t0, T('06').t0)) {                                                                     // «es el vapor, joven»
      pc.look = aHijo; pc.smile = 0.5;
      if (entre(t, TI.seca, TI.seca + 0.85)) {                                                                  // se seca la frente
        const c = cabeza(chago), f = [Math.sin(pc.yaw), Math.cos(pc.yaw)];
        pc.mano = { 1: { punto: [c.x + f[0] * 0.15 - 0.06, c.y + 0.08, c.z + f[1] * 0.15] } }; pc.gesto = false;
      }
      if (entre(t, TI.abre - 0.5, TI.cierra + 0.3)) {                                                           // abre la tapa: ¡vapor!
        pc.look = t < TI.abre + 0.3 ? mirarA(CHAGO, [1.2, -0.5]) : aHijo; pc.gesto = false;
        pc.mano = { [-1]: { punto: [1.2, H + 0.24 + 0.22 * rampa(t, TI.abre - 0.2, 0.35) * (1 - rampa(t, TI.cierra - 0.2, 0.3)), -0.68] } };
      }
    }
    if (entre(t, T('06').t0, T('07').t0)) { pc.look = aHijo; pc.smile = 0.35; pc.browY = 0.1; if (t > T('06').aud + 1.6) { pc.look = aSenora; pc.smile = 0.1; pc.browTilt = 0.25; } }
    if (entre(t, T('07').t0, T('08').t0)) { pc.look = aSenora; pc.smile = 0.45; pc.browTilt = 0.35; pc.rojo = 0.25 * rampa(t, T('07').t0, 0.6); pc.nod = 0.08; }   // «…señorita, pues»
    if (entre(t, T('08').t0, T('09').t0)) {                                                                     // «¿por qué se llama Tacos Nene…?»
      pc.look = t < TI.charola - 0.8 ? aHijo : aCharola; pc.smile = 0.55; pc.lid = 0.15; pc.browY = 0.08; pc.gesto = false;
      if (entre(t, TI.charola - 0.6, TI.charola + 0.4)) pc.mano = { 1: { punto: [TAPA[0] - 0.05, TAPA_Y + 0.14, TAPA[1] - 0.12] } };
    }
    if (entre(t, T('09').t0, T('10').t0)) { pc.look = aSenora; pc.smile = 0.6; pc.lid = 0.2; pc.browTilt = 0.2; }   // sonrisa tiesa
    if (entre(t, T('10').t0, T('11').t0)) {                                                                     // «ahí le van sus tacos»
      pc.look = aSenora; pc.smile = 0.7; pc.lid = 0.2; pc.browTilt = 0.15;
      const u = rampa(t, TI.sirve - 0.5, 0.6);
      if (entre(t, TI.sirve - 0.7, TI.sirve + 0.3)) { pc.gesto = false; pc.mano = { 1: { punto: [lerp(TAPA[0] - 0.05, SERVIDA[0] - 0.03, u), TAPA_Y + 0.14, lerp(TAPA[1] - 0.12, SERVIDA[1] - 0.12, u)] } }; }
      if (t > T('10').t1 - 0.05) { pc.reposo = 'entrelazadas'; pc.smile = 0.5; }
    }
    if (entre(t, T('11').t0, T('13').t0)) {                                                                     // voltea al oficinista
      const o = ofiCongelado().pos;
      pc.look = t < T('11').aud + 0.6 ? aHijo : mirarA(CHAGO, o); pc.smile = t < T('11').aud + 0.6 ? 0.4 : 0.1; pc.browY = t > T('11').aud + 0.6 ? 0.1 : 0.03;
      pc.lid = t > T('12').t0 ? 0.35 : 0; pc.reposo = t > T('12').t0 ? 'cruzados' : 'entrelazadas';
    }
    if (t >= T('13').t0) {                                                                                      // «¡ese niño vale oro!»
      pc.look = aSenora; pc.smile = 1; pc.browY = 0.06; pc.lid = 0.1;
      if (t > T('13').aud + 1.2) pc.look = aHijo;
      if (entre(t, TI.masTaco - 0.6, TI.masTaco + 0.3)) {                                                       // un taco más
        pc.gesto = false; const k = rampa(t, TI.masTaco - 0.6, 0.45);
        pc.mano = { [-1]: { punto: [SERVIDA[0] - 0.12, TAPA_Y + 0.17 + 0.08 * (1 - k), lerp(-0.62, SERVIDA[1] - 0.12, k)] } }; pc.look = mirarA(CHAGO, SERVIDA);
      }
      if (t > TI.masTaco + 0.3) pc.reposo = 'cintura';
      if (t > TI.billete - 0.3) pc.look = mirarA(CHAGO, PAGA);
    }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- SEÑORA ----------------
    const ps = P.senora; limpiar(ps);
    ps.pos = SENORA; ps.yaw = sAChago; ps.look = sAChago; ps.smile = 0.5;
    if (t < TI.llega) { const w = caminar(LLEGA_S, TI.llegaS, VEL, t); ps.pos = w.pos; if (w.caminando) { ps.yaw = w.rumbo; ps.look = w.rumbo; } }
    const verHijo = () => { ps.look = sAHijo; ps.nod = 0.28; };
    if (entre(t, T('03').aud + 0.6, T('04').end)) { verHijo(); ps.smile = 0.1; ps.rojo = 0.15; }               // apenada
    if (entre(t, T('04').t0, T('04').end)) { ps.smile = -0.1; ps.browY = 0.06; ps.smile = -0.1; }              // «¡mijo! eso no se dice»
    if (entre(t, T('04').end, T('06').aud + 1.0)) { ps.smile = 0.2; }
    if (entre(t, T('06').aud + 0.4, T('06').aud + 1.6)) { verHijo(); ps.smile = 0.3; }
    if (entre(t, T('06').aud + 1.6, T('07').t0)) { ps.look = sAChago; ps.browY = 0.12; ps.smile = 0.15; ps.lid = 0; }   // ¿«doñita»?
    if (entre(t, T('07').t0, T('08').t0)) {                                                                     // halagada
      ps.browY = t < T('07').aud + 1.2 ? 0.12 : 0.04; ps.smile = t < T('07').aud + 1.2 ? 0.2 : 1; ps.lid = t < T('07').aud + 1.2 ? 0 : 0.2;
      if (t >= T('07').aud + 1.2) { ps.gesto = 'entrelazadas'; ps.tilt = 0.12; ps.rojo = 0.2; }
    }
    if (entre(t, T('08').aud + 0.5, T('09').t0)) { verHijo(); ps.smile = 0.1; ps.rojo = 0.3; ps.browTilt = 0.25; }
    if (entre(t, T('09').t0, T('10').t0)) { ps.look = sAChago; ps.smile = 0.35; ps.rojo = 0.25; ps.browTilt = 0.25; }   // «es muy curioso»
    if (entre(t, T('10').t0, T('11').aud)) { ps.look = t > TI.sirve - 0.4 ? mirarA(SENORA, SERVIDA) : sAChago; ps.smile = 0.6; }
    if (entre(t, T('11').aud + 0.4, T('13').t0)) {                                                              // voltea al oficinista
      ps.look = mirarA(SENORA, ofiCongelado().pos); ps.browY = 0.1; ps.smile = 0; ps.lid = 0;
      if (t > T('12').end) ps.look = sAHijo, ps.nod = 0.2, ps.smile = 0.3;
    }
    if (t >= T('13').t0) { ps.look = t < T('13').aud + 1.0 ? sAChago : sAHijo; ps.nod = t < T('13').aud + 1.0 ? 0 : 0.25; ps.smile = 0.9; }
    continuo(ps); animHuman(senora, 'senora', t, dt, frameNo, ps);

    // ---------------- HIJO ----------------
    const ph = P.hijo; limpiar(ph);
    ph.pos = HIJO; ph.yaw = hAChago; ph.look = hAChago; ph.smile = 0.6;
    if (t < TI.llega + 0.15) { const w = caminar(LLEGA_H, TI.llegaH, VEL, t); ph.pos = w.pos; if (w.caminando) { ph.yaw = w.rumbo; ph.look = w.rumbo; } }
    const habla = (id, extra = 0) => entre(t, T(id).t0 - 0.7, T(id).end + 0.25 + extra);   // gira antes del corte
    if (habla('03') || habla('06') || habla('08') || habla('11', 0.3)) {                                        // «Mamá, ¿por qué…?»
      ph.yaw = HABLA_YAW; ph.look = hASenora * 0.6 + hACam * 0.4; ph.nod = -0.2; ph.smile = 0.7; ph.browY = 0.06;
    }
    if (entre(t, T('04').t0, T('05').t0)) { ph.look = hASenora; ph.nod = -0.25; ph.smile = 0.3; ph.browY = 0.04; }
    if (habla('08')) { ph.look = t < T('08').aud + 0.9 ? mirarA(HIJO, [0.6, 1.2]) : hASenora; ph.nod = t < T('08').aud + 0.9 ? -0.55 : -0.2; }   // ve hacia el letrero
    if (entre(t, T('10').end, T('11').t0 + 0.6)) { ph.look = mirarA(HIJO, posOfi(t).pos); ph.smile = 0.4; ph.browY = 0.04; }   // lo ve irse
    if (habla('11', 0.3)) {                                                                                     // ¡lo señala!
      const o = posOfi(t).pos, aO = mirarA(HIJO, o);
      ph.yaw = HABLA_YAW * 0.4 + aO * 0.6;
      ph.look = t < T('11').aud + 0.5 ? hASenora : aO; ph.gesto = false;
      ph.arms = { 1: kf(t, [[0, [0.25, 0.1, 0]], [T('11').aud + 0.35, [-1.45, 0.3, 0.05]]]) };
    }
    if (entre(t, T('12').t0, T('13').t0)) { ph.look = mirarA(HIJO, ofiCongelado().pos); ph.smile = 0.5; }
    if (t >= T('13').t0) { ph.look = hAChago; ph.nod = -0.15; ph.smile = 0.9; ph.browY = 0.05; }
    if (t >= TI.pulgar - 0.8) { ph.yaw = hACam; ph.look = hACam; ph.nod = -0.05; ph.smile = 1; }                 // voltea a la cámara (antes del corte)…
    if (t >= TI.pulgar) {                                                                                       // …¡pulgar arriba!
      ph.gesto = false;
      ph.arms = { 1: kf(t, [[0, [0.2, 0.1, 0]], [TI.pulgar + 0.15, [-1.3, 0.25, -1.75]]]) };
    }
    continuo(ph); animHuman(hijo, 'hijo', t, dt, frameNo, ph);

    // ---------------- OFICINISTA ----------------
    const po = P.ofi; limpiar(po);
    const wo = posOfi(t);
    po.pos = wo.pos; po.yaw = wo.rumbo; po.look = wo.rumbo; po.smile = -0.05;
    let tacoVisible = false;
    if (t < TI.sale - 0.3) {                                                                                    // come en la barra viendo el celular
      po.gesto = 'celular'; tacoVisible = true;
      const bocado = ((t + 1.3) % 4.6) / 4.6, kb = Math.sin(Math.min(1, bocado / 0.32) * Math.PI);
      const c = cabeza(ofi), f = [Math.sin(BARRA.giro), Math.cos(BARRA.giro)];
      const mesa = [BARRA.charola[0] + 0.08, BARRA_Y + 0.2, BARRA.charola[1] + 0.12];
      po.mano = { [-1]: { punto: [lerp(mesa[0], c.x + f[0] * 0.2, kb), lerp(mesa[1], c.y - 0.22, kb), lerp(mesa[2], c.z + f[1] * 0.2, kb)] } };
      po.nod = 0.12 + 0.08 * kb;
      if (entre(t, T('03').aud, T('11').t0) && Math.sin(t * 0.9) > 0.6) { po.look = BARRA.giro + 0.6; po.gesto = undefined; }   // se asoma a lo que pasa
    } else if (t < TI.congela) {                                                                                // de puntitas
      po.lean = 0.2; po.nod = 0.15; po.gesto = false; po.lid = 0.1; po.browY = 0.08; po.smile = -0.15;
      po.arms = { 1: [-0.75, 0.22, -1.25], [-1]: [-0.75, -0.22, -1.25] };
      if (t > TI.sale + 0.4) po.look = po.yaw + (Math.sin((t - TI.sale) * 2.2) > 0.2 ? 1.6 : 0.4);            // voltea por encima del hombro
    } else if (t < TI.regresa) {                                                                                // congelado a medio paso
      po.lean = 0.16; po.nod = 0.1; po.gesto = false; po.cara = 'ups'; po.browY = 0.12;
      po.arms = { 1: [-0.75, 0.22, -1.25], [-1]: [-0.75, -0.22, -1.25] };
      po.look = po.yaw;
    } else {                                                                                                    // de regreso, a pagar
      po.smile = -0.2; po.browTilt = 0.3; po.lid = 0.25; po.nod = 0.15;
      if (!wo.caminando) {
        po.look = mirarA(PAGA, CHAGO);
        if (entre(t, TI.billete - 0.5, TI.billete + 0.35)) { po.gesto = false; po.mano = { [-1]: { punto: [BILLETE[0] + 0.05, H + 0.15, BILLETE[1] + 0.12] } }; }
        if (t >= TI.reloj) { po.gesto = 'reloj'; po.browY = 0.1; po.smile = -0.3; }
      }
    }
    continuo(po); animHuman(ofi, 'oficinista', t, dt, frameNo, po);
    tacoOfi.visible = tacoVisible; if (tacoVisible) enMano(tacoOfi, ofi, -1, BARRA.giro + Math.PI / 2);
    // el billete: en la mano izquierda mientras lo deja, luego sobre el mostrador
    if (t < TI.billete - 0.5) billete.visible = false;
    else if (t < TI.billete) { billete.visible = true; enMano(billete, ofi, -1, mirarA(PAGA, CHAGO), 0.04); }
    else { billete.visible = true; billete.position.set(BILLETE[0], H + 0.005, BILLETE[1]); billete.rotation.set(0, 0.3, 0); }

    // ---------------- utilería ----------------
    // charola 0: la de la señora (sobre la tapa → servida; en el remate le cae un taco más); 1: la del oficinista, en la barra
    if (t < TI.charola) E.charolas.ocultar(0);
    else if (t < TI.sirve - 0.5) E.charolas.colocar(0, TAPA[0], TAPA_Y, TAPA[1], 0);
    else { const u = rampa(t, TI.sirve - 0.5, 0.6); E.charolas.colocar(0, lerp(TAPA[0], SERVIDA[0], u), TAPA_Y, lerp(TAPA[1], SERVIDA[1], u), 0); }
    E.charolas.tacos(0, { fuera: [t < TI.masTaco ? 1 : 1 - rampa(t, TI.masTaco, 0.35), 0, 0, 0, 0], harina: 0 });
    E.charolas.colocar(1, BARRA.charola[0], BARRA_Y, BARRA.charola[1], Math.PI / 2);
    E.charolas.tacos(1, { fuera: [1, 1, 1, t < TI.sale ? 0 : 0, 0], harina: 0 });
    for (let i = 2; i < 6; i++) E.charolas.ocultar(i);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, i === INSERTO ? rampa(t, TI.abre - 0.2, 0.35) * (1 - rampa(t, TI.cierra - 0.2, 0.35)) : 0);
    E.vaporera.vapor(1 + 0.25 * rampa(t, TI.abre - 0.1, 0.4) * (1 - rampa(t, TI.cierra, 1.0)));
    E.plancha.tostado(0.5);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.4);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const general = (p) => [V3([0.6 - 0.3 * p, 1.75, 7.8 - 0.5 * p]), V3([0.2, 1.15, 0.2])];
  // la señora desde dentro del puesto (a la izquierda de Chago), por encima del mostrador
  const senCam = () => [V3([-0.25, 1.85, -1.85]), cabeza(senora).add(V3([0, -0.25, 0]))];
  // Chago desde afuera, a la izquierda de la señora
  const chagoCam = (lejos = 1) => (p) => [V3([0.95, 2.25, lerp(2.6, 3.15, lejos) - 0.15 * p]), cabeza(chago).add(V3([0, -0.3, 0]))];   // entre la señora y el niño
  // el niño a la altura de su cabeza, desde la calle (está volteado hacia su mamá y hacia acá); detrás, la barra y el oficinista
  const hijoCam = (dx = 0, off = H_CAM) => () => { const h = cabeza(hijo); return [V3([h.x + off[0] + dx, h.y, h.z + off[1]]), h.clone().add(V3([dx * 0.5, 0.3, 0]))]; };
  const parCam = (p) => [V3([-1.45, 1.7, 2.6 - 0.1 * p]), V3([0.6, 1.4, -0.3])];                                   // la señora y Chago
  const escapeCam = (p) => [V3([-0.6 + 0.2 * p, 1.7, 4.9]), V3([1.75 + 0.2 * p, 1.05, 0.35])];                          // el oficinista se va de puntitas
  const ofiCam = () => { const o = ofiCongelado(), c = cabeza(ofi), r = o.rumbo; return [V3([c.x + Math.sin(r) * 3.2 - 0.3, c.y - 0.2, c.z + Math.cos(r) * 3.2]), c.clone().add(V3([0, -0.3, 0]))]; };
  const tacoCam = (p) => [V3([0.78, TAPA_Y + 0.95, 0.12 - 0.04 * p]), V3([SERVIDA[0], TAPA_Y + 0.02, SERVIDA[1] - 0.05])];
  const pagaCam = (p) => [V3([0.9 - 0.05 * p, 1.75, -1.95]), cabeza(ofi).add(V3([-0.25, -0.38, 0]))];                     // desde dentro: el oficinista paga
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, chagoCam(1), 34);
  SH_(T('02').t0, T('02').t1, senCam, 46);
  SH_(T('03').t0, T('03').t1, hijoCam(), 46);
  SH_(T('04').t0, T('04').t1, senCam, 46);
  SH_(T('05').t0, T('05').t1, chagoCam(1), 34, { comida: true });
  SH_(T('06').t0, T('06').t1, hijoCam(), 46);
  SH_(T('07').t0, T('07').t1, parCam, 42);
  SH_(T('08').t0, T('08').t1, hijoCam(), 46);
  SH_(T('09').t0, T('09').t1, senCam, 46);
  SH_(T('10').t0, T('10').t1, chagoCam(1), 34, { comida: true });
  SH_(T('10').t1, T('11').aud - 0.1, escapeCam, 46);
  SH_(T('11').aud - 0.1, T('11').t1, hijoCam(0, [1.0, 2.6]), 46);   // desde la derecha: señala hacia acá
  SH_(T('12').t0, T('12').t1, ofiCam, 38);
  SH_(T('13').t0, TI.masTaco - 0.7, chagoCam(0.5), 34);
  SH_(TI.masTaco - 0.7, TI.pulgar - 0.15, tacoCam, 46, { comida: true });                       // un taco más
  SH_(TI.pulgar - 0.15, TI.billete - 0.9, hijoCam(), 46);                                       // pulgar arriba
  SH_(TI.billete - 0.9, DUR + 1, pagaCam, 46);                                                   // el billete y el reloj
  return { simulate, shots: SHOTS };
}
