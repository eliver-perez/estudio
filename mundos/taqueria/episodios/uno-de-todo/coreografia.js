// Coreografía de «Orden surtida» (carpeta uno-de-todo) (mundo taquería). Escena única: la esquina de mañana. Chago atiende detrás de la vaporera,
// con la charola en la mano izquierda; el indeciso pide «una orden surtida» y cambia el pedido una y otra vez mientras la fila
// crece detrás de él (el trailero; la señora con su hijo; el oficinista con prisa, asomándose). Remate: el trailero, que
// todavía no pedía, también pide «una orden surtida»; Chago pone los ojos en blanco y deja caer la cabeza sobre el mostrador.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { crearFila, caminar, mirarA, continuo, quienHabla } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [-0.3, -1.15];
export const CHAROLA_TAPA = [-0.62, -0.48];   // donde Chago deja la charola: sobre la tapa de en medio de la vaporera
const fila = crearFila({ frente: [-0.35, 0.7], direccion: [0.12, 1], separacion: 0.82, semilla: 4 });
export const LUGAR = {
  // orden de la fila: indeciso, trailero, oficinista (asomándose a la derecha), y al final la señora con el niño (la cola se
  // abre hacia la banqueta, para que la señora se pueda asomar y verse desde el puesto)
  indeciso: fila.lugar(0), trailero: fila.lugar(1, { lateral: -0.05, atras: 0.12 }), oficinista: fila.lugar(2, { lateral: 0.6, atras: 0.1 }),
  senora: fila.lugar(3, { lateral: 0.85, atras: 0.15 }), hijo: fila.lugar(3, { lateral: 1.9, atras: -0.2 }),
};
// caminos: los de la derecha llegan por la banqueta de enfrente del puesto; la señora y el niño salen de detrás de la bodega
export const CAMINO = {
  indeciso: [[3.4, 2.3], [1.0, 1.5], LUGAR.indeciso],
  trailero: [[9.0, 2.7], [1.6, 2.45], LUGAR.trailero],
  oficinista: [[9.0, 2.6], [1.8, 2.55], LUGAR.oficinista],
  senora: [[10.6, 3.3], [2.6, 3.4], LUGAR.senora],
  hijo: [[10.4, 2.7], [2.6, 2.7], LUGAR.hijo],   // por el lado del puesto, a 70 cm de su mamá (lejos de su bolsa), sin cruzarse
};
export const TRAILERO_PIDE = [0.42, 0.8], INDECISO_A_UN_LADO = [-0.55, 0.68];   // en la 15 el trailero se adelanta al mostrador, junto al indeciso, a pedir
export const VEL = { indeciso: 1.15, trailero: 1.3, senora: 1.3, hijo: 1.3, oficinista: 1.7 };
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  const sale = (quien, llega) => llega - largo(CAMINO[quien]) / VEL[quien];   // a qué hora sale para llegar a tiempo
  const R = {
    // llegadas: el indeciso ya viene caminando; el trailero, en la pausa después de la 04; la señora y el niño y luego el
    // oficinista, en la pausa después de la 06
    llega: { indeciso: T('01').aud - 0.2, trailero: T('05').t0 - 0.25, oficinista: T('07').aud - 2.0, senora: T('08').end + 0.3, hijo: T('08').end + 0.4 },   // el oficinista llega primero (formado 2 s antes de quejarse); la señora y el niño, antes de la 11
    charola: T('02').t1 + 0.05,                                            // Chago saca la charola
    sirve: [0, 1, 2, 3, 4].map(k => T('02').t1 + 0.7 + k * 0.32),        // los cinco tacos de la orden surtida, uno por uno
    quitaFrijol: T('04').end - 0.1, harina: T('06').end - 0.05, ponFrijol: T('10').end - 0.35,
    // la tapa 2 de la vaporera: [abre, cierra]
    tapas: [[T('02').t1 + 0.3, T('03').t0 - 0.25], [T('06').end - 0.4, T('06').end + 0.6], [T('10').end - 0.75, T('10').end + 0.35]],
    ojos: T('15').end + 0.05, desplome: T('15').end + 0.8, adelanta: T('15').t0 + 0.25,
  };
  R.sale = Object.fromEntries(Object.entries(R.llega).map(([q, l]) => [q, sale(q, l)]));
  R.golpe = R.desplome + 0.17;                                            // la cabeza pega en el mostrador (el resorte tarda eso)
  return R;
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, kit, cast, set } = ctx;
  const { ease, clamp, lerp, kf, animHuman } = anim;
  const { chago, indeciso, trailero, senora, hijo, oficinista } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  // los que no salen en este episodio
  for (const k of ['ayudante', 'albanil', 'estudiante', 'corredor', 'repartidor1', 'repartidor2', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('show');
  const SUP = E.puntos.alturaMostrador + 0.018;   // arriba de las tapas de la vaporera
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const xz = (R) => [R.root.position.x, R.root.position.z];
  const entre = (t, a, b) => t >= a && t < b;
  const ventana = (t, a, b, sube = 0.25, baja = 0.25) => Math.min(ease((t - a) / sube), 1 - ease((t - b) / baja));

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = {
    chago: nuevo(CHAGO, 0), indeciso: nuevo(CAMINO.indeciso[0], -1.9), trailero: nuevo(CAMINO.trailero[0], -1.6),
    senora: nuevo(CAMINO.senora[0], 0), hijo: nuevo(CAMINO.hijo[0], 0), oficinista: nuevo(CAMINO.oficinista[0], -1.6),
  };
  const IDX = { indeciso: 0, trailero: 1, oficinista: 2, senora: 3, hijo: 3 };
  let frameNo = 0;

  // a quién mira cada quien de la fila: a quien habla; en las pausas antes de la 13 y de la 15, todos al indeciso y al trailero
  function aQuien(yo, t) {
    if (entre(t, T('13').t0, T('13').aud)) return yo === 'indeciso' ? 'chago' : 'indeciso';
    if (entre(t, T('15').t0, T('15').aud + 0.4)) return yo === 'trailero' ? 'chago' : 'trailero';
    const h = quienHabla(LINES, t, 0.35);
    if (h && h !== yo) return h;
    if (yo === 'hijo') return entre(t, T('11').t0, T('12').t1) ? 'senora' : 'indeciso';
    if (yo === 'senora' && entre(t, T('11').t0, T('12').end)) return 'hijo';
    if (t >= T('13').aud) return yo === 'trailero' ? 'indeciso' : 'trailero';
    return yo === 'indeciso' ? 'chago' : 'indeciso';
  }
  // llega caminando a su lugar de la fila, se queda con una postura que cambia poco a poco y voltea a ver a quien toca
  function enFila(quien, R, t, extra = {}) {
    const p = P[quien], c = caminar(CAMINO[quien], TI.sale[quien], VEL[quien], t);
    R.root.visible = t >= TI.sale[quien];
    p.pos = c.pos; p.lean = 0; p.tilt = 0; p.nod = 0;
    if (c.caminando) { p.yaw = c.rumbo; p.look = c.rumbo; }
    else {
      const post = fila.postura(IDX[quien] + (quien === 'hijo' ? 5 : 0), t);
      p.yaw = extra.yaw ?? fila.rumbo(IDX[quien]); p.lean = post.lean; p.tilt = post.tilt; p.nod = post.nod;
      const q = cast[aQuien(quien, t)]; p.look = mirarA(c.pos, xz(q));
    }
    return c;
  }

  function simulate(t, dt) {
    const charola = t >= TI.charola;

    // ---------------- CHAGO: detrás de la vaporera; de alegre a desesperado ----------------
    const pc = P.chago;
    pc.pos = CHAGO; pc.yaw = 0; pc.lean = 0; pc.nod = 0; pc.tilt = 0; pc.cara = undefined; pc.gesto = undefined; pc.taparseCara = undefined;
    const habla = quienHabla(LINES, t, 0.3);
    const mira = entre(t, T('11').aud, T('12').end) ? 'hijo' : t >= T('13').aud ? (t >= T('14').t0 ? 'trailero' : 'indeciso') : 'indeciso';
    pc.look = mirarA(CHAGO, xz(cast[mira]));
    const sirviendo = entre(t, TI.charola + 0.2, TI.tapas[0][1]);
    if (sirviendo) { pc.look = 0.05; pc.nod = 0.4; pc.lean = 0.12; }                                   // ve la charola mientras sirve
    // brazo izquierdo: la charola (la saca de abajo, la sostiene, la ofrece congelado antes de la 13)
    const OFRECE = [-1.38, -0.08, -0.55], TOMA = [-1.15, -0.3, -0.55];
    const izq = !charola ? [0, 0, 0] : t < TI.charola + 0.45 ? [-0.85, -0.15, -0.75]               // la saca de abajo y la deja en la tapa
      : t < T('13').t0 - 0.2 ? [0, 0, 0] : t < T('13').t0 + 0.15 ? TOMA : OFRECE;                   // la levanta y la ofrece, congelado
    // brazo derecho: saluda en la 01; sirve de la vaporera a la charola; quita, cambia y regresa tacos
    const A_TAPA = [-1.2, 0.02, -0.35], A_CHAROLA = [-1.15, -0.42, -0.5];
    let der = [0, 0, 0];
    if (entre(t, T('01').aud - 0.1, T('01').end)) der = [-2.7, Math.floor(t / 0.22) % 2 ? 0.6 : 0.15, -0.35];
    else if (sirviendo) { const u = t - TI.sirve[0] + 0.4; der = u < 0 ? A_TAPA : u > 1.75 ? [0, 0, 0] : (Math.floor(u / 0.16) % 2 ? A_CHAROLA : A_TAPA); }
    else if (entre(t, TI.quitaFrijol - 0.35, TI.quitaFrijol + 0.3)) der = t < TI.quitaFrijol + 0.05 ? A_CHAROLA : [-0.8, 0.25, -0.9];
    else if (entre(t, TI.harina - 0.4, TI.harina + 0.5)) der = Math.floor((t - TI.harina) / 0.18) % 2 ? A_TAPA : A_CHAROLA;
    else if (entre(t, TI.ponFrijol - 0.45, TI.ponFrijol + 0.25)) der = t < TI.ponFrijol - 0.15 ? A_TAPA : A_CHAROLA;
    const desespera = entre(t, T('09').aud - 0.1, T('09').end + 0.25);                             // «Todos están buenos»: las manos a la cabeza
    pc.arms = desespera ? undefined : { 1: der, [-1]: izq };
    if (desespera) pc.gesto = 'cabeza';
    // la cara: de alegre (01–04) a sonrisa forzada (06–08) a desesperado (09 en adelante), y el remate
    const ojos = entre(t, TI.ojos, TI.desplome + 0.1);
    if (ojos || entre(t, T('09').aud - 0.1, T('09').aud + 0.9)) pc.cara = 'ojosEnBlanco';
    else if (t >= T('13').aud && t < T('14').t0) pc.cara = 'sorprendido';
    else if (t >= T('09').aud) pc.cara = 'harto';
    pc.smile = t < T('06').t0 ? 0.75 : t < T('09').t0 ? 0.95 : -0.4;
    pc.browTilt = t < T('05').t0 ? 0 : t < T('06').t0 ? 0.12 : t < T('09').t0 ? 0.32 : 0.2;
    pc.browY = t < T('06').t0 ? 0.02 : t < T('09').t0 ? 0.05 : 0;
    pc.lid = t >= T('06').t0 && t < T('09').t0 ? 0.15 : 0;
    if (entre(t, T('09').aud - 0.1, T('09').aud + 0.9)) { pc.lean = -0.16; pc.nod = -0.35; pc.look = 0; }   // inhala exagerado, viendo al cielo…
    else if (entre(t, T('09').aud + 0.9, T('09').end + 0.3)) { pc.lean = 0.08; pc.nod = 0.1; pc.look = 0; }  // …y se desinfla
    if (entre(t, T('13').t0 + 0.2, TI.ojos)) { pc.lean = 0.06; pc.gesto = false; }                    // congelado, ofreciendo la charola
    if (ojos) pc.nod = -0.12;
    pc.desplome = t >= TI.desplome; pc.superficie = SUP;
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- INDECISO: llega, piensa, cambia de opinión; en la 13 voltea y señala al trailero ----------------
    const pi = P.indeciso;
    const voltea = t >= T('13').aud - 0.2;
    enFila('indeciso', indeciso, t, voltea ? { yaw: mirarA(LUGAR.indeciso, LUGAR.trailero) } : {});
    pi.gesto = entre(t, T('02').aud - 0.3, T('02').end + 0.4) || entre(t, T('08').aud - 0.3, T('08').end + 0.3) ? 'barbilla' : undefined;
    pi.cara = entre(t, T('02').aud - 0.3, T('02').end + 0.4) || entre(t, T('08').aud - 0.3, T('08').end + 0.3) ? 'pensando'
      : entre(t, T('13').aud, T('13').t1) ? 'contento' : undefined;
    pi.arms = entre(t, T('13').aud + 0.8, T('13').end + 0.5) ? { 1: kf(t, [[0, [0.25, -0.1, 0]], [T('13').aud + 0.95, [-1.55, -0.22, -0.3]]]), [-1]: [0, 0, 0] } : undefined;
    if (voltea) { pi.look = mirarA(xz(indeciso), xz(trailero)); pi.nod = -0.08; }
    if (t >= TI.adelanta) pi.pos = [lerp(LUGAR.indeciso[0], INDECISO_A_UN_LADO[0], ease((t - TI.adelanta) / 0.6)), lerp(LUGAR.indeciso[1], INDECISO_A_UN_LADO[1], ease((t - TI.adelanta) / 0.6))];   // le hace lugar
    pi.smile = entre(t, T('13').aud, T('15').t0) ? 0.85 : undefined; pi.browY = voltea ? 0.04 : undefined;
    continuo(pi); animHuman(indeciso, 'indeciso', t, dt, frameNo, pi);

    // ---------------- TRAILERO: llega y espera; en la 14, confundido; en la 15, el mismo gesto del indeciso ----------------
    const pt = P.trailero;
    enFila('trailero', trailero, t);
    if (t >= TI.adelanta) {   // se adelanta al mostrador a pedir
      const c = caminar([LUGAR.trailero, [0.6, 1.4], TRAILERO_PIDE], TI.adelanta, 1.1, t);   // rodea al indeciso
      pt.pos = c.pos; if (c.caminando) { pt.yaw = c.rumbo; pt.look = c.rumbo; } else { pt.yaw = Math.PI - 0.1; pt.look = mirarA(c.pos, CHAGO); }
    }
    const piensa = t >= T('15').aud - 0.4;
    pt.gesto = piensa ? 'barbilla' : undefined; pt.cara = piensa ? 'pensando' : undefined;
    if (piensa && t >= TI.adelanta + 1.0) { pt.yaw = Math.PI - 0.7; pt.look = pt.yaw - 0.9; pt.nod = -0.12; }   // se voltea a su derecha (hacia la cámara), pensando                                           // mira el letrero de un lado, pensando
    if (entre(t, T('13').aud, T('15').t0)) pt.nod = 0.18;                                             // ve hacia abajo, al indeciso
    pt.browY = entre(t, T('14').aud - 0.2, T('14').end + 0.4) ? 0.08 : undefined;
    continuo(pt); animHuman(trailero, 'trailero', t, dt, frameNo, pt);

    // ---------------- SEÑORA e HIJO: el niño le jala el brazo; ella lo calla y luego se asoma ----------------
    const ps = P.senora, se = enFila('senora', senora, t);
    if (!se.caminando && entre(t, T('11').t0, T('12').end + 0.1)) { ps.look = mirarA(xz(senora), xz(hijo)); ps.nod += 0.28; }   // ve al niño hacia abajo
    const asoma = !se.caminando && entre(t, T('12').t0 - 0.2, T('15').t0) ? ease((t - T('12').t0 + 0.2) / 0.5) : 0;
    if (asoma) { ps.pos = [ps.pos[0] + 0.3 * asoma, ps.pos[1] - 0.05 * asoma]; ps.tilt += 0.18 * asoma; ps.lean += 0.06 * asoma; }
    continuo(ps); animHuman(senora, 'senora', t, dt, frameNo, ps);
    const ph = P.hijo, hc = enFila('hijo', hijo, t);
    const jala = entre(t, T('11').aud - 0.2, T('11').end + 0.2);
    if (!hc.caminando && entre(t, T('11').t0, T('12').t1)) { ph.yaw = -0.3; ph.look = mirarA(xz(hijo), xz(senora)); ph.nod = -0.28; }   // se voltea hacia su mamá (y hacia la cámara)
    ph.arms = jala ? { 1: [-2.05 + 0.22 * Math.sin(t * 9), 0.15, -0.35], [-1]: [0, 0, 0] } : undefined;
    ph.smile = 0.4;
    continuo(ph); animHuman(hijo, 'hijo', t, dt, frameNo, ph);

    // ---------------- OFICINISTA: llega con prisa; ve el reloj y el celular ----------------
    const po = P.oficinista, oc = enFila('oficinista', oficinista, t);
    const reloj = entre(t, oc.llega + 0.2, T('07').end + 0.35) || entre(t, T('10').t0, T('10').t0 + 1.0) || entre(t, T('14').t0, T('14').t0 + 1.2);
    const cel = entre(t, T('08').aud, T('09').end) || entre(t, T('11').aud, T('12').t1);
    po.gesto = oc.caminando ? undefined : reloj ? 'reloj' : cel ? 'celular' : undefined;
    po.smile = -0.25; po.browTilt = 0.1;
    if (!oc.caminando) po.lean += 0.03 * Math.sin(t * 7);                                              // inquieto
    continuo(po); animHuman(oficinista, 'oficinista', t, dt, frameNo, po);

    // ---------------- LA CHAROLA: aparece, se sirven los tacos, sale y regresa el de frijol, de maíz a harina ----------------
    if (!charola) E.charolas.ocultar(0);
    else {
      if (t < TI.charola + 0.45 || t >= T('13').t0) E.charolas.enMano(0, chago, -1, { minY: SUP });
      else E.charolas.colocar(0, CHAROLA_TAPA[0], SUP, CHAROLA_TAPA[1], 0);
      const fuera = TI.sirve.map(s => 1 - ease((t - s) / 0.22));
      fuera[4] = Math.max(fuera[4], ease((t - TI.quitaFrijol) / 0.3) * (1 - ease((t - TI.ponFrijol) / 0.25)));   // el de frijol (el último)
      E.charolas.tacos(0, { fuera, harina: ease((t - TI.harina) / 0.5) });
    }
    // la tapa de la vaporera (la de la derecha) se abre cuando Chago saca tacos
    let k = 0; for (const [a, b] of TI.tapas) k = Math.max(k, ventana(t, a, b));
    E.vaporera.abrir(2, k); E.vaporera.abrir(0, 0); E.vaporera.abrir(1, 0);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.f === charolaCam ? 1 : 0.3);   // luz cálida sobre la comida (más en el primer plano de la charola)
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  const CAM_PUESTO = [0.6, 1.6, -1.55];   // dentro del puesto, a la derecha de Chago (frente a la tele): de ahí se ven las caras de los clientes
  const deDentro = (R, dy = -0.1, desde = CAM_PUESTO) => () => [V3(desde), cabeza(R).add(V3([0, dy, 0]))];
  // el indeciso con la fila detrás (el trailero se asoma por encima de su hombro): abierto, para que nadie quede cortado
  const indecisoCam = () => [V3([0.75, 1.75, -1.6]), cabeza(indeciso).add(V3([0.05, 0.12, 0.3]))];
  const chagoCam = (p) => [V3([1.15 - 0.08 * p, 1.55, 1.85 - 0.12 * p]), V3([CHAGO[0], 1.5, CHAGO[1]])];
  const charolaCam = () => [V3([-0.22, 1.2, -0.03]), V3([CHAROLA_TAPA[0], SUP + 0.03, CHAROLA_TAPA[1]])];   // bajito, para que se vea el grosor de los tacos   // la charola sobre la tapa, desde el frente
  // toda la fila (los cinco) desde el fondo del puesto, al centro: para la pausa antes de la 13
  const filaCompleta = (p) => [V3([0.2, 2.0, -1.7]), V3([0.45 - 0.05 * p, 1.15, 1.9])];   // abajo de los focos (no salen en cuadro)
  const generalFila = (p) => [V3([1.12, 1.95, -1.55]), V3([-0.2 + 0.08 * p, 1.15, 1.6])];
  // la 13, la 15 y el remate: desde la derecha, afuera del puesto; se ven de tres cuartos el indeciso (volteado hacia el
  // trailero) y el trailero (volteado a su derecha, pensando), y Chago detrás del mostrador sin nadie enfrente
  const dos = (p) => [V3([lerp(2.9, 2.8, p), 2.1, lerp(2.7, 2.6, p)]), V3([-0.3, 1.42, 0.85])];
  const remate = (p) => { const e = ease(p); return [V3([lerp(3.25, 3.1, e), 2.0, lerp(2.4, 2.25, e)]), V3([lerp(-0.05, -0.1, e), lerp(1.3, 1.22, e), lerp(0.1, -0.05, e)])]; };
  const hijoCam = () => { const h = cabeza(hijo); return [V3([h.x - 0.05, h.y, h.z + 2.75]), h.clone().add(V3([0, -0.05, 0]))]; };
  SH_(0, T('01').t0, (p) => [V3([-1.0, 1.75, 6.8 - 0.4 * p]), V3([-0.3, 1.35, -0.6])], 46);   // la esquina: Chago solo, la vaporera echa vapor; llega el indeciso
  SH_(T('01').t0, T('01').t1, chagoCam, 30);
  SH_(T('02').t0, TI.charola + 0.72, indecisoCam, 50);
  SH_(TI.charola + 0.72, T('03').t0, charolaCam, 40);                                                 // Chago sirve los cuatro tacos
  SH_(T('03').t0, T('03').t1, indecisoCam, 50);
  SH_(T('04').t0, TI.quitaFrijol - 0.25, chagoCam, 30);                                         // relajado, de buen humor
  SH_(TI.quitaFrijol - 0.25, T('04').t1 + 0.45, charolaCam, 40);                                // sale el de frijol
  SH_(T('04').t1 + 0.45, T('05').t0, generalFila, 54);                                          // llega el trailero
  SH_(T('05').t0, T('05').t1, indecisoCam, 50);
  SH_(T('06').t0, TI.harina - 0.2, chagoCam, 30);                                               // sonrisa forzada
  SH_(TI.harina - 0.2, T('06').end + 0.6, charolaCam, 40);                                       // de maíz a harina
  SH_(T('06').end + 0.6, T('07').t0, generalFila, 54);                                         // llega el oficinista y se forma detrás del trailero
  SH_(T('07').t0, T('07').t1, deDentro(oficinista, -0.12, [0.95, 1.75, -1.55]), 24);
  SH_(T('08').t0, T('08').t1, indecisoCam, 50);
  SH_(T('09').t0, T('09').t1, chagoCam, 30);                                                    // desesperado
  SH_(T('10').t0, TI.ponFrijol - 0.3, indecisoCam, 50);
  SH_(TI.ponFrijol - 0.3, T('10').t1, charolaCam, 40);                                          // regresa el de frijol
  SH_(T('11').t0, T('11').t1, hijoCam, 34);
  SH_(T('12').t0, T('12').t1, deDentro(senora, -0.08, [1.0, 1.6, -1.55]), 26);
  SH_(T('12').t1, T('13').aud - 0.15, filaCompleta, 62);                                         // todos miran al indeciso; Chago congelado
  SH_(T('13').aud - 0.15, T('13').t1, dos, 54);                                                 // «lo mismo que él»
  SH_(T('14').t0, T('14').t1, deDentro(trailero, -0.3, [1.4, 2.05, -1.55]), 42);
  SH_(T('15').t0, DUR + 1, remate, 50);                                                         // la 15 y el remate: el trailero y Chago
  return { simulate, shots: SHOTS };
}
