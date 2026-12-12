// Coreografía de «Lo de siempre» (mundo taquería). Escena única: la esquina de tarde. Solo Chago y el albañil (con casco).
// El albañil llega caminando, se recarga en el mostrador frente a la vaporera y pide «lo de siempre». Chago no lo reconoce
// (lo ve con los ojos entrecerrados) y adivina: la charola sobre la tapa de la vaporera va cambiando (cuatro tacos, el quinto,
// todos de harina) mientras Chago suda cada vez más (P.sudor). «¡Eso!»: Chago respira aliviado… «es la primera vez que vengo».
// El albañil se lleva la charola a la mesa y se sienta. Remate en silencio: Chago camina al pizarrón y escribe con gis
// «LO DE SIEMPRE: $85» (esquina.pizarron); el albañil levanta el pulgar desde la mesa.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [0.7, -1.25];                 // detrás de la vaporera
export const PIZARRA = [-0.5, -1.66];              // frente al pizarrón (a su derecha), para escribir con la mano derecha
export const LUCIR = [-0.18, -1.5];                // al terminar se hace a un lado para lucirlo
export const ALBANIL = [0.82, 0.62];               // afuera, frente a la vaporera
export const LLEGA = [[-2.6, 4.2], [-0.4, 1.6], ALBANIL];                          // llega desde la calle
export const A_MESA = [ALBANIL, [-2.1, 0.3], [-3.72, 0.32], [-3.7, 0.86]];         // se va a la mesa, por delante de ella
export const TAPA = [0.72, -0.5];                  // la charola, sobre la tapa de la vaporera
export const SERVIDA = [0.8, -0.08];               // la charola, en la orilla del mostrador, enfrente de él
export const TEXTO = 'LO DE SIEMPRE: $85';
export const VEL_LLEGA = 1.15, VEL_MESA = 1.35, VEL_CHAGO = 0.95;
export function tiempos(T) {
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const llegaIni = T('01').aud + 0.35 - largo(LLEGA) / VEL_LLEGA;                    // llega justo después de empezar a hablar
  const toma = T('11').aud + 0.45, sale = T('11').aud + 1.05;                         // toma la charola y se va a la mesa
  const enMesa = sale + largo(A_MESA) / VEL_MESA;
  const camina = T('11').end + 0.55, junto = camina + Math.hypot(PIZARRA[0] - CHAGO[0], PIZARRA[1] - CHAGO[1]) / VEL_CHAGO;
  const escribe = junto + 0.35, DURA = 2.5;
  return {
    llegaIni, llega: llegaIni + largo(LLEGA) / VEL_LLEGA,
    entrecierra: T('02').t0 + 0.1,                                                     // no lo reconoce
    charola: T('03').aud + 0.25,                                                       // pone la charola con cuatro tacos
    tapa: T('05').aud + 0.2, quinto: T('05').aud + 1.25,                               // abre la vaporera y cae el quinto
    harina: T('07').end - 0.75,                                                        // «todos de harina»
    sirve: T('09').aud + 1.2,                                                          // le pone la charola enfrente
    toma, sale, enMesa, sienta: enMesa + 0.55,
    camina, junto, escribe, termina: escribe + DURA,
    pulgar: escribe + DURA + 0.35,
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, albanil } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['brayan', 'trailero', 'oficinista', 'senora', 'hijo', 'estudiante', 'corredor', 'indeciso', 'repartidor1', 'repartidor2', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador, TAPA_Y = H + 0.02;
  const SILLA = E.sillas.find(s => s.mesa === 0 && s.pos[0] < E.puntos.mesas[0][0] - 0.3);   // la silla de la mesa 1 que mira al puesto
  const MESA = E.puntos.mesas[0];
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const entre = (t, a, b) => t >= a && t < b;
  const rampa = (t, a, d) => ease(Math.min(1, Math.max(0, (t - a) / d)));
  const aAlbanil = mirarA(CHAGO, ALBANIL), aChago = mirarA(ALBANIL, CHAGO), aCharola = mirarA(CHAGO, TAPA);

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = { chago: nuevo(CHAGO, aAlbanil), albanil: nuevo(LLEGA[0], mirarA(LLEGA[0], LLEGA[1])) };
  const limpiar = (p) => { p.reposo = undefined; p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sudor = undefined; p.sentado = undefined; p.sentar = undefined; };
  let frameNo = 0;

  function simulate(t, dt) {
    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = aAlbanil; pc.look = aAlbanil;
    // el sudor sube con cada adivinanza y se queda hasta el final
    pc.sudor = t < T('05').t0 ? 0 : t < T('07').t0 ? 0.3 * rampa(t, T('05').aud, 1.5) : t < T('09').t0 ? lerp(0.3, 0.65, rampa(t, T('07').aud, 2.5)) : lerp(0.65, 1, rampa(t, T('09').aud, 1.5));
    if (entre(t, T('01').t0, T('02').t0)) { pc.smile = 0.55; pc.browY = 0.03; }                                       // ¡un cliente!
    if (entre(t, TI.entrecierra, T('02').aud + 0.1)) { pc.lid = 0.75; pc.browTilt = -0.25; pc.lean = 0.1; pc.tilt = 0.12; pc.smile = 0.1; pc.gesto = false; }   // ¿y este quién es?
    if (entre(t, T('02').aud + 0.1, T('03').t0)) { pc.smile = 0.8; pc.browY = 0.05; }                                 // «¡quiubo, patrón!»
    if (entre(t, T('03').t0, T('04').t0)) { pc.smile = 0.4; pc.browTilt = 0.15; pc.look = t < TI.charola + 0.5 ? aCharola : aAlbanil; }
    if (t < TI.charola + 0.5 && t >= TI.charola - 0.5) pc.mano = { 1: { punto: [TAPA[0] - 0.05, TAPA_Y + 0.14, TAPA[1] - 0.12] } };   // pone la charola
    if (entre(t, T('04').t0, T('05').t0)) { pc.smile = 0.15; pc.browTilt = 0.35; pc.browY = 0.04; pc.gesto = false; }      // ups
    if (entre(t, T('05').t0, T('06').t0)) {
      pc.browTilt = 0.4; pc.smile = 0.45;
      if (entre(t, TI.tapa - 0.3, TI.quinto + 0.5)) { pc.look = aCharola; pc.nod = 0.25; pc.mano = { [-1]: { punto: [0.95, TAPA_Y + 0.22, -0.62] } }; }   // abre el inserto y saca el quinto
    }
    if (entre(t, T('06').t0, T('07').t0)) { pc.browTilt = 0.45; pc.smile = 0.2; pc.lid = 0.1; }
    if (entre(t, T('07').t0, T('08').t0)) { pc.browTilt = 0.4; pc.browY = 0.05; pc.smile = 0.5; if (entre(t, TI.harina - 0.4, TI.harina + 0.6)) pc.look = aCharola; }
    if (entre(t, T('08').t0, T('09').t0)) { pc.cara = 'yonofui'; pc.gesto = false; }                                    // esperando el veredicto
    if (entre(t, T('09').t0, T('10').t0)) {
      pc.browTilt = 0.5; pc.browY = 0.06; pc.smile = 0.55; pc.lean = 0.06;
      const u = rampa(t, TI.sirve - 0.5, 0.6);
      if (entre(t, TI.sirve - 0.7, TI.sirve + 0.3)) pc.mano = { [-1]: { punto: [lerp(TAPA[0] + 0.05, SERVIDA[0] + 0.02, u), H + 0.14, lerp(TAPA[1] - 0.1, SERVIDA[1] - 0.12, u)] } };   // se la pone enfrente
    }
    if (entre(t, T('10').end, T('11').t0)) { pc.gesto = 'alivio'; pc.smile = 0.75; pc.lid = 0.3; }                       // ¡uf!
    if (entre(t, T('11').t0, TI.camina)) {                                                                              // «…es la primera vez que vengo»
      const k = rampa(t, T('11').aud + 0.6, 0.6);
      pc.smile = lerp(0.6, -0.05, k); pc.lid = lerp(0.2, 0.45, k); pc.browY = -0.01; pc.gesto = false;
      if (t > T('11').end - 0.3) pc.cara = 'harto';
      pc.look = t > TI.sale + 0.3 ? mirarA(CHAGO, albanil.root.position.toArray().filter((_, i) => i !== 1)) : aAlbanil;
    }
    // remate: camina al pizarrón, escribe con gis y voltea muy satisfecho
    let kEsc = 0;
    if (t >= TI.camina) {
      const w = caminar([CHAGO, PIZARRA], TI.camina, VEL_CHAGO, t);
      pc.pos = w.pos; pc.yaw = w.caminando ? w.rumbo : Math.PI; pc.look = pc.yaw; pc.cara = t < TI.junto ? 'harto' : undefined; pc.gesto = false;
      if (t >= TI.junto) { pc.smile = 0.3; pc.lid = 0.25; pc.nod = 0.08; }
      if (t >= TI.escribe - 0.35 && t < TI.termina + 0.15) {
        kEsc = Math.min(1, Math.max(0, (t - TI.escribe) / (TI.termina - TI.escribe)));
        E.pizarron.escribir(TEXTO, kEsc);
        const [x, y, z] = E.pizarron.punta(kEsc);
        pc.mano = { 1: { punto: [x + 0.03, y - 0.1 + 0.012 * Math.sin(t * 31), z + 0.11] } };
        pc.look = Math.PI - 0.12; pc.nod = 0.12;
      }
      if (t >= TI.termina + 0.15) {                                                                                     // ¡listo! se hace a un lado y voltea
        const w2 = caminar([PIZARRA, LUCIR], TI.termina + 0.2, 0.8, t); pc.pos = w2.pos;
        pc.yaw = Math.PI + 2.6 * rampa(t, TI.termina + 0.2, 0.6); pc.look = pc.yaw - 0.15;
        pc.smile = 0.85; pc.lid = 0.3; pc.browY = 0.05; pc.gesto = 'cintura';
      }
    }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);
    if (t < TI.escribe - 0.35) E.pizarron.escribir(TEXTO, 0);
    else if (t >= TI.termina + 0.15) E.pizarron.escribir(TEXTO, 1);
    if (entre(t, TI.escribe - 0.4, TI.termina + 0.4)) E.pizarron.gis(chago, 1, kEsc); else E.pizarron.gis(null);

    // ---------------- ALBAÑIL ----------------
    const pa = P.albanil; limpiar(pa);
    pa.pos = ALBANIL; pa.yaw = aChago; pa.look = aChago;
    if (t < TI.llega) { const w = caminar(LLEGA, TI.llegaIni, VEL_LLEGA, t); pa.pos = w.pos; pa.yaw = w.rumbo; pa.look = w.rumbo; }
    const recargado = t >= TI.llega + 0.3 && t < TI.toma - 0.2;
    if (recargado) { pa.reposo = 'cintura'; pa.lean = -0.04; }                                                        // muy seguro, manos en la cintura
    if (entre(t, T('01').t0, T('02').t0)) { pa.smile = 0.95; pa.browY = 0.04; }
    if (entre(t, T('02').t0, T('03').t0)) { pa.smile = 0.9; }
    if (entre(t, TI.charola - 0.2, T('04').t0)) pa.look = mirarA(ALBANIL, TAPA);                                     // ve la charola
    if (entre(t, T('06').t0, T('07').t0)) { pa.gesto = 'dedo'; pa.lid = 0.15; pa.smile = 0.7; pa.tilt = -0.08; }         // «ay, jefe…»
    if (entre(t, T('07').t0, T('08').t0) && t > TI.harina - 0.5) pa.look = mirarA(ALBANIL, TAPA);
    if (entre(t, T('08').t0, T('09').t0)) { pa.gesto = 'barbilla'; pa.lid = 0.25; pa.smile = 0.3; pa.look = mirarA(ALBANIL, TAPA); }   // ahí vas…
    if (entre(t, T('09').t0, T('10').t0)) { pa.lid = 0.2; pa.smile = 0.4; pa.look = t > TI.sirve - 0.6 ? mirarA(ALBANIL, SERVIDA) : aChago; }
    if (entre(t, T('10').t0, T('11').t0)) { pa.smile = 1; pa.browY = 0.06; }
    if (t >= T('11').t0) { pa.smile = 0.95; pa.browY = 0.03; }
    if (entre(t, TI.toma - 0.35, TI.sale)) { pa.lean = 0.1; pa.mano = { 1: { punto: [SERVIDA[0] - 0.06, H + 0.14, SERVIDA[1] + 0.02] } }; }   // toma la charola
    const lleva = t >= TI.toma && t < TI.sienta;
    if (lleva && t >= TI.sale) pa.arms = { 1: [-0.95, 0.12, -0.75] };
    if (t >= TI.sale) {
      const w = caminar(A_MESA, TI.sale, VEL_MESA, t);
      pa.pos = w.pos; pa.yaw = w.caminando ? w.rumbo : mirarA(A_MESA[A_MESA.length - 1], MESA); pa.look = t < T('11').end ? mirarA(pa.pos, CHAGO) : pa.yaw;
      if (t >= TI.enMesa) {                                                                                            // se sienta
        const k = rampa(t, TI.enMesa, 0.55);
        pa.sentado = SILLA.alto; pa.sentar = k; pa.pos = [lerp(w.pos[0], SILLA.pos[0], k), lerp(w.pos[1], SILLA.pos[1], k)];
        pa.yaw = SILLA.giro; pa.look = SILLA.giro;
        if (t >= TI.sienta) pa.mano = { [-1]: { punto: [MESA[0] - 0.2, E.puntos.alturaMesa + 0.13, MESA[1] - 0.12] } };
      }
    }
    if (t >= TI.pulgar) {                                                                                               // ¡el pulgar arriba!
      pa.arms = { 1: kf(t, [[0, [0.2, 0.1, -0.3]], [TI.pulgar + 0.15, [-1.15, 0.35, -1.55]]]) };
      pa.smile = 1; pa.lid = 0.3; pa.browY = 0.05; pa.nod = 0.05 * Math.sin((t - TI.pulgar) * 7);
      pa.look = SILLA.giro + 0.1;
    }
    continuo(pa); animHuman(albanil, 'albanil', t, dt, frameNo, pa);

    // ---------------- utilería ----------------
    // la charola: aparece sobre la tapa (cuatro tacos), cae el quinto, se vuelven de harina, se la ponen enfrente, se la lleva
    if (t < TI.charola) E.charolas.ocultar(0);
    else if (t < TI.sirve - 0.5) E.charolas.colocar(0, TAPA[0], TAPA_Y, TAPA[1], 0);
    else if (t < TI.toma) { const u = rampa(t, TI.sirve - 0.5, 0.6); E.charolas.colocar(0, lerp(TAPA[0], SERVIDA[0], u), lerp(TAPA_Y, H, u), lerp(TAPA[1], SERVIDA[1], u), 0); }
    else if (t < TI.sienta) E.charolas.enMano(0, albanil, 1, { minY: t < TI.sale ? H : 0 });
    else E.charolas.colocar(0, MESA[0] - 0.18, E.puntos.alturaMesa, MESA[1], Math.PI / 2);
    const k5 = t < TI.quinto ? 1 : 1 - rampa(t, TI.quinto, 0.45);
    E.charolas.tacos(0, { fuera: [0, 0, 0, 0, k5], harina: rampa(t, TI.harina, 0.5) });
    for (let i = 1; i < 6; i++) E.charolas.ocultar(i);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, i === 3 ? (t >= TI.tapa && t < TI.quinto + 0.6 ? 1 : 0) : 0);
    E.plancha.tostado(0.5);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.4);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const general = (p) => [V3([0.9 - 0.3 * p, 1.75, 7.6 - 0.5 * p]), V3([0.1, 1.3, 0])];
  // el albañil desde dentro del puesto (a la izquierda de la tele): de frente, por encima del mostrador
  const alCam = (dy = -0.2) => () => [V3([-0.25, 1.85, -1.85]), cabeza(albanil).add(V3([0, dy, 0]))];
  const chagoCam = (lejos = 1) => (p) => [V3([lerp(-1.1, -0.75, 1 - lejos), 1.55, lerp(1.45, 2.3, lejos) - 0.15 * p]), cabeza(chago).add(V3([0, -0.35, 0]))];   // desde afuera, a la izquierda del albañil
  const charolaCam = (p) => [V3([0.3 + 0.04 * p, TAPA_Y + 0.78, 0.12 - 0.05 * p]), V3([TAPA[0], TAPA_Y + 0.04, TAPA[1]])];   // la charola, por encima del mostrador
  const aLaMesa = (p) => [V3([-0.4 - 0.4 * p, 1.75, 7.4]), V3([-1.0 - 1.5 * p, 1.15, 0.2])];                             // se va a la mesa; Chago lo ve irse
  const alPizarron = (p) => [V3([0.15, 1.6, 2.4 - 0.2 * p]), V3([-0.35, 1.4, -1.55])];                                  // Chago camina al pizarrón
  const pizarronCam = (p) => [V3([-1.38, 1.62, -1.02 - 0.06 * p]), V3([-1.0, 1.36, -2.07])];                            // el gis en el pizarrón
  const pulgarCam = () => [V3([-0.6, 1.62, 1.25]), cabeza(albanil).add(V3([0, -0.3, 0]))];                               // el albañil en la mesa
  const final = (p) => [V3([-0.5, 1.5, 1.2 - 0.2 * p]), V3([-0.5, 1.4, -2.0])];                                      // Chago junto al pizarrón
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, alCam(), 50);
  SH_(T('02').t0, T('02').t1, chagoCam(1), 38);
  SH_(T('03').t0, T('03').t1, chagoCam(1), 40);
  SH_(T('04').t0, T('04').t1, alCam(), 50);
  SH_(T('05').t0, TI.tapa + 0.1, chagoCam(1), 40);
  SH_(TI.tapa + 0.1, T('05').t1, charolaCam, 44, { comida: true });
  SH_(T('06').t0, T('06').t1, alCam(), 50);
  SH_(T('07').t0, TI.harina - 0.35, chagoCam(0.4), 40);
  SH_(TI.harina - 0.35, T('07').t1, charolaCam, 44, { comida: true });
  SH_(T('08').t0, T('08').t1, alCam(), 50);
  SH_(T('09').t0, T('09').t1, chagoCam(0.4), 40);
  SH_(T('10').t0, T('10').t1, alCam(), 50);
  SH_(T('10').t1, T('11').t0, chagoCam(0.4), 40);
  SH_(T('11').t0, TI.sale + 0.2, alCam(), 50);
  SH_(TI.sale + 0.2, TI.camina, aLaMesa, 48);
  SH_(TI.camina, TI.escribe - 0.1, alPizarron, 44);
  SH_(TI.escribe - 0.1, TI.termina + 0.3, pizarronCam, 40);
  SH_(TI.termina + 0.3, TI.pulgar + 1.2, pulgarCam, 44);
  SH_(TI.pulgar + 1.2, DUR + 1, final, 46);
  return { simulate, shots: SHOTS };
}
