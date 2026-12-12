// Coreografía de «Sin prisa» (mundo taquería). Escena única: la esquina de mañana.
// El oficinista llega casi corriendo desde la parada del camión (a la derecha, en la banqueta) y pide tres de chicharrón: su camión
// pasa en cinco minutos. Todo sale lento: la vaporera casi no echa vapor (vaporera.vapor), no hay salsa roja ni verde (Brayan
// voltea las botellas y apenas cae una gota) y Brayan se hace bolas con el cambio del billete de quinientos. El camión (set.camion)
// aparece a lo lejos, se acerca despacio y, justo cuando Chago le da el cambio de golpe, pasa por la calle sin detenerse.
// Remate: el oficinista se sienta en la mesa, se quita el reloj (R.reloj) y lo guarda; detrás, la vaporera echa una nube enorme.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [0.8, -1.2];                // detrás de la vaporera
export const CHAGO_SIRVE = [0.56, -1.12];           // medio paso hacia el mostrador para servir
export const CHAGO_CAMBIO = [0.5, -1.15];         // medio paso hacia Brayan para quitarle el cambio
export const BRAYAN = [-0.55, -1.15];              // junto a la plancha
export const BRAYAN_COBRA = [-0.42, -1.1];         // medio paso hacia el mostrador para cobrar
export const OFI = [0.3, 0.6];                     // afuera, frente al mostrador
export const CHAROLA = [0.52, -0.12];               // su orden, en la orilla del mostrador
export const BOTELLAS = { 0: [-0.32, -0.45], 2: [-0.2, -0.48], 1: [-0.12, -0.07], 3: [0.8, -0.07] };   // la naranja, a un lado de la charola   // la roja y la verde, del lado de Brayan; la amarilla, a un lado
export const PARADA = [3.3, 3.35];                 // la parada del camión, en la orilla de la banqueta
export const CARRIL = 7.4;                         // el carril de enfrente (z)
export const CAMINO = { llega: [[5.6, 2.9], [1.5, 1.55], OFI], mesa: [OFI, [-1.0, 1.35], [-1.95, 1.5]] };
export const VEL = { llega: 1.9, mesa: 1.15 };
export function tiempos(T) {
  const R = {
    abre: T('02').aud + 2.3,                                      // Chago levanta la tapa: un hilito de vapor
    botellaRoja: T('05').aud - 0.3, botellaVerde: T('05').aud + 1.55, gota: T('05').aud + 2.6,
    sirve: T('07').aud + 0.4,                                     // la charola, de la vaporera a la orilla del mostrador
    billete: T('08').aud + 0.2, daBillete: T('08').end + 0.05,
    chagoPaso: T('12').t0 - 0.2, quita: T('12').aud + 0.25, entrega: T('12').aud + 1.7, guarda: T('12').end + 0.25,
    toma: T('12').end + 0.55,                                     // agarra su charola y voltea a la calle
    paso: T('12').t1 + 2.0,                                       // el camión pasa enfrente del puesto (x = 0)
    levanta: T('14').end + 0.15,                                  // remate: se va a la mesa
  };
  // el camión: aparece a lo lejos, se acerca despacio (tráfico) y pasa sin detenerse; [t, x]
  R.camion = [[T('10').t0 - 1.0, 78], [T('12').t0, 38], [R.paso, 0], [R.paso + 5.5, -46]];
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  R.llega = T('01').aud - 0.1; R.saleOfi = R.llega - largo(CAMINO.llega) / VEL.llega;
  R.enMesa = R.levanta + largo(CAMINO.mesa) / VEL.mesa; R.sienta = R.enMesa + 0.05;
  R.reloj = R.sienta + 0.85; R.quitaReloj = R.reloj + 0.7; R.bolsa = R.quitaReloj + 0.6;
  R.vapor = R.bolsa + 0.6;                                        // …y la vaporera, por fin, a todo vapor
  return R;
}
// interpola linealmente una curva [[t, valor], …]
export const curva = (pts, t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); }
  return pts.at(-1)[1];
};

export default function coreografia(ctx) {
  const { THREE, LN, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, brayan, oficinista: ofi } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['trailero', 'albanil', 'senora', 'hijo', 'estudiante', 'corredor', 'indeciso', 'repartidor1', 'repartidor2', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos) m.root.visible = false;
  if (ofi.celular) ofi.celular.visible = false;   // hoy no trae el celular en la mano: vive pegado al reloj
  E.tele.programa('show');
  E.parada.colocar(PARADA[0], PARADA[1], -0.35);
  const H = E.puntos.alturaMostrador;
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const entre = (t, a, b) => t >= a && t < b;
  const xz = (R) => [R.root.position.x, R.root.position.z];
  const SILLA = E.sillas.reduce((a, s) => Math.hypot(s.pos[0] + 2.28, s.pos[1] - 1.15) < Math.hypot(a.pos[0] + 2.28, a.pos[1] - 1.15) ? s : a);
  const MESA = E.puntos.mesas[SILLA.mesa];

  // utilería del episodio (una sola vez: el reproductor vuelve a correr la coreografía cuando el tiempo regresa)
  const U = E.__sinPrisa ??= (() => {
    const caja = (w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); m.visible = false; m.castShadow = true; E.raiz.add(m); return m; };
    const billete = caja(0.15, 0.004, 0.07, 0x5f8fb8);                    // el de quinientos (azul, genérico)
    const cambio = new THREE.Group(); cambio.visible = false; E.raiz.add(cambio);   // el cambio: billetes y unas monedas
    for (const [c, y, r] of [[0x8a6fb0, 0, 0.1], [0xd08a55, 0.005, -0.12], [0x6fa36a, 0.01, 0.05]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.004, 0.065), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); b.position.y = y; b.rotation.y = r; cambio.add(b); }
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 14), new THREE.MeshStandardMaterial({ color: 0xc9b26a, roughness: 0.3, metalness: 0.7 })); m.position.set(-0.02 + k * 0.022, 0.015 + k * 0.004, 0.01); cambio.add(m); }
    const gota = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshStandardMaterial({ color: 0x4f9a3a, roughness: 0.25 })); gota.scale.y = 1.5; gota.visible = false; E.raiz.add(gota);
    return { billete, cambio, gota };
  })();
  const _w = new THREE.Vector3();
  const enMano = (obj, Q, s, frente = 0.06, abajo = 0.09) => {   // un objeto plano en la palma de Q (derecho, mirando a donde mira)
    Q.arms[s].wr.getWorldPosition(_w); const y = Q.root.rotation.y;
    obj.visible = true; obj.position.set(_w.x + Math.sin(y) * frente, _w.y - abajo, _w.z + Math.cos(y) * frente); obj.rotation.set(0, y, 0);
  };

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const aOfi = (p) => mirarA(p, OFI);
  const P = { chago: nuevo(CHAGO, aOfi(CHAGO)), brayan: nuevo(BRAYAN, aOfi(BRAYAN)), ofi: nuevo(CAMINO.llega[0], -2.0) };
  const limpiar = (p) => { p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sentado = undefined; p.sentar = undefined; };
  const camionX = (t) => curva(TI.camion, t);
  let frameNo = 0;

  function simulate(t, dt) {
    const bus = t >= TI.camion[0][0] && t < TI.camion.at(-1)[0];
    // ---------------- OFICINISTA ----------------
    const po = P.ofi; limpiar(po);
    const aChago = mirarA(OFI, CHAGO), aBrayan = mirarA(OFI, BRAYAN), aCalle = mirarA(OFI, [OFI[0], 6]);
    if (t < TI.levanta) {
      const c = caminar(CAMINO.llega, TI.saleOfi, VEL.llega, t);
      po.pos = c.pos; po.yaw = c.caminando ? c.rumbo : Math.PI; po.look = c.caminando ? c.rumbo : aChago;
      if (!c.caminando) {
        po.browTilt = 0.3; po.browY = 0.02;   // cara de prisa todo el tiempo
        if (entre(t, T('01').aud + 1.5, T('01').end + 0.3) || entre(t, T('06').aud - 0.2, T('06').aud + 1.6)) po.gesto = 'reloj';
        if (entre(t, T('02').aud + 2.0, T('03').t0)) po.look = mirarA(OFI, E.puntos.vaporera);   // la vaporera «medio fría»
        if (entre(t, T('03').t0, T('03').end + 0.2)) po.mano = { 1: { punto: [OFI[0] + 0.16, H + 0.1 + 0.025 * Math.max(0, Math.sin(t * 19)), 0.0] } };   // tamborilea
        if (entre(t, T('04').t0, T('06').t0)) po.look = mirarA(OFI, BRAYAN);
        if (entre(t, T('07').t0, T('08').t0)) { po.look = mirarA(OFI, CHAROLA) ; po.nod = 0.25; }
        // el billete de quinientos: de la bolsa a la mano de Brayan
        if (entre(t, TI.billete, TI.daBillete + 0.15)) { po.mano = { 1: { punto: [0.05, H + 0.3, -0.15] } }; po.lean = 0.12; }
        if (entre(t, T('08').t0, T('12').t0)) po.look = aBrayan;
        if (entre(t, T('09').t0, T('12').t0)) { po.lid = 0.35; po.smile = -0.3; }
        // «¡Ya viene llegando el camión!»: voltea a la calle, hacia donde viene
        const veCamion = entre(t, T('10').aud + 1.0, T('10').t1) || entre(t, T('11').aud + 2.6, T('11').aud + 4.0);
        if (veCamion) { po.look = mirarA(OFI, [camionX(t), CARRIL]); po.yaw = Math.PI - 0.6; po.browY = 0.08; po.browTilt = 0.45; po.lid = 0; po.cara = 'sorprendido'; }
        if (entre(t, T('11').aud + 4.0, T('12').t0)) { po.gesto = 'reloj'; }
        // el cambio: Chago se lo pone en la mano; lo guarda y agarra su charola
        if (entre(t, TI.entrega - 0.5, TI.guarda)) { po.mano = { 1: { punto: [OFI[0] - 0.05, H + 0.28, 0.12] } }; po.look = mirarA(OFI, CHAGO_CAMBIO); }
        if (entre(t, TI.guarda, TI.toma)) po.arms = { 1: [0.1, 0.12, -0.2] };
        if (t >= TI.toma) {
          const u = ease((t - TI.toma) / 0.5);
          po.mano = { 1: { punto: [lerp(CHAROLA[0] + 0.1, OFI[0] + 0.25, u), H + 0.12 + 0.05 * u, lerp(CHAROLA[1], 0.95, u)] } };
          if (t >= TI.toma + 0.35) {   // voltea a la calle con la charola en la mano y sigue al camión con la mirada
            po.yaw = kf(t, [[0, Math.PI], [TI.toma + 0.35, 0.35]]); po.look = bus ? mirarA(xz(ofi), [camionX(t), CARRIL]) : mirarA(OFI, [-12, CARRIL]);
            po.cara = t < T('13').aud - 0.3 ? 'sorprendido' : undefined;
          }
          if (t >= T('13').aud - 0.3) { po.lid = 0.55; po.smile = -0.15; po.browY = -0.01; po.browTilt = 0.1; po.gesto = false; po.look = mirarA(OFI, [-12, CARRIL]); }   // «…Ya se fue.» sin expresión
          if (t >= T('14').t0) { po.yaw = Math.PI - 0.5; po.look = mirarA(OFI, CHAGO); }
          if (t >= T('14').end - 0.4) po.nod = kf(t, [[0, 0], [T('14').end - 0.2, 0.25], [T('14').end + 0.1, 0]]);   // sí, otra
        }
      }
    } else {
      // remate: a la mesa con su charola, se sienta, se quita el reloj y lo guarda en la bolsa
      const c = caminar(CAMINO.mesa, TI.levanta, VEL.mesa, t), k = ease((t - TI.sienta) / 0.5);
      po.pos = k > 0 ? [lerp(CAMINO.mesa.at(-1)[0], SILLA.pos[0], k), lerp(CAMINO.mesa.at(-1)[1], SILLA.pos[1], k)] : c.pos;
      po.yaw = c.caminando ? c.rumbo : SILLA.giro; po.look = po.yaw;
      if (t >= TI.sienta) { po.sentado = SILLA.alto; po.sentar = k; }
      po.lid = 0.5; po.smile = -0.15; po.gesto = false;
      if (t < TI.enMesa + 0.1) po.mano = { 1: { punto: [c.pos[0] + Math.sin(po.yaw) * 0.3 + Math.cos(po.yaw) * 0.18, 1.1, c.pos[1] + Math.cos(po.yaw) * 0.3 - Math.sin(po.yaw) * 0.18] } };
      if (t >= TI.reloj) {
        po.arms = { [-1]: [-0.85, -0.05, -1.25] };   // el antebrazo al frente, sobre la mesa
        po.look = SILLA.giro - 0.35; po.nod = 0.35;
        if (t < TI.bolsa) { ofi.arms[-1].wr.getWorldPosition(_w); po.mano = { 1: { punto: [_w.x, _w.y + 0.02, _w.z] } }; }
        else po.mano = { 1: { punto: [SILLA.pos[0] - Math.sin(SILLA.giro) * 0.05 - Math.cos(SILLA.giro) * 0.24, SILLA.alto + 0.18, SILLA.pos[1] - Math.cos(SILLA.giro) * 0.05 + Math.sin(SILLA.giro) * 0.24] } };   // a la bolsa del pantalón
      }
      if (t >= TI.bolsa + 0.5) { po.arms = undefined; po.mano = undefined; po.nod = 0.1; po.look = SILLA.giro; }
      if (t >= TI.vapor + 0.6) { po.look = mirarA(SILLA.pos, E.puntos.vaporera); po.nod = 0; }   // voltea a la vaporera, sin expresión
    }
    for (const m of ofi.reloj ?? []) m.visible = t < TI.quitaReloj;
    continuo(po); animHuman(ofi, 'oficinista', t, dt, frameNo, po);

    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    pc.pos = CHAGO; pc.yaw = aOfi(CHAGO); pc.look = aOfi(CHAGO);
    const VAP = [E.puntos.vaporera[0], H + 0.2, -0.62];
    if (entre(t, T('02').aud + 1.6, TI.abre + 0.45)) { pc.mano = { 1: { punto: VAP } }; pc.look = mirarA(CHAGO, [0.7, -0.5]); pc.nod = 0.3; pc.smile = 0.1; pc.browTilt = 0.25; }   // levanta la tapa: ni vapor
    if (entre(t, T('04').t0, T('05').t1)) { pc.look = mirarA(CHAGO, BRAYAN); pc.yaw = aOfi(CHAGO) - 0.5; }
    if (entre(t, T('05').aud + 2.6, T('05').t1)) { pc.browTilt = 0.35; pc.smile = -0.2; }
    if (entre(t, T('07').t0, T('08').t0)) {   // le sirve: saca la charola de la vaporera y la pone en la orilla
      const k = ease((t - T('07').t0 + 0.1) / 0.5); pc.pos = [lerp(CHAGO[0], CHAGO_SIRVE[0], k), lerp(CHAGO[1], CHAGO_SIRVE[1], k)];
      const u = ease((t - TI.sirve) / 0.8);
      if (t < TI.sirve + 1.1) pc.mano = { 1: { punto: [lerp(0.62, CHAROLA[0] + 0.02, u), H + 0.18, lerp(-0.62, CHAROLA[1] - 0.02, u)] } };
      pc.look = t < TI.sirve + 1.0 ? mirarA(CHAGO_SIRVE, [lerp(0.62, CHAROLA[0], u), lerp(-0.6, CHAROLA[1], u)]) : aOfi(CHAGO_SIRVE);
      if (t >= TI.sirve + 1.0) { pc.smile = 0.5; pc.browTilt = 0.2; }
    }
    if (entre(t, T('08').t0, T('11').t0)) { const k = ease((t - T('08').t0) / 0.5); pc.pos = [lerp(CHAGO_SIRVE[0], CHAGO[0], k), lerp(CHAGO_SIRVE[1], CHAGO[1], k)]; pc.look = mirarA(CHAGO, xz(brayan)); pc.smile = 0.1; }
    if (entre(t, T('11').t0, T('12').t0)) { pc.look = mirarA(CHAGO, xz(brayan)); pc.gesto = 'cintura'; pc.lid = 0.45; pc.browTilt = -0.05; pc.smile = -0.1; }   // ya se está desesperando
    if (entre(t, T('12').t0 - 0.2, T('13').t0)) {
      const k = ease((t - TI.chagoPaso) / 0.35); pc.pos = [lerp(CHAGO[0], CHAGO_CAMBIO[0], k), lerp(CHAGO[1], CHAGO_CAMBIO[1], k)];
      pc.yaw = aOfi(CHAGO_CAMBIO) - 0.35; pc.look = t < TI.quita + 0.4 ? mirarA(CHAGO_CAMBIO, xz(brayan)) : aOfi(CHAGO_CAMBIO);
      // de un jalón: le quita el cambio a Brayan (izquierda) y se lo pone en la mano al oficinista
      if (entre(t, TI.quita - 0.35, TI.entrega + 0.25)) { brayan.arms[-1].wr.getWorldPosition(_w); pc.mano = { [-1]: { punto: t < TI.quita + 0.2 ? [_w.x, _w.y + 0.06, _w.z] : [OFI[0] - 0.07, H + 0.3, -0.06] } }; }
      pc.browY = -0.02; pc.smile = 0.2;
    }
    if (t >= T('13').t0) { pc.pos = CHAGO_CAMBIO; pc.yaw = aOfi(CHAGO_CAMBIO); pc.look = t < T('14').t0 ? mirarA(CHAGO_CAMBIO, [-10, CARRIL]) : aOfi(CHAGO_CAMBIO); }
    if (entre(t, T('14').t0, TI.levanta)) { pc.smile = 0.75; pc.browY = 0.04; }
    if (t >= TI.levanta) { pc.look = mirarA(CHAGO_CAMBIO, xz(ofi)); pc.smile = 0.6; }
    if (t >= TI.vapor + 0.15) { pc.look = mirarA(CHAGO_CAMBIO, [0.75, -0.4]); pc.cara = 'sorprendido'; pc.gesto = false; }   // ¡ahora sí calentó!
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- BRAYAN ----------------
    const pb = P.brayan; limpiar(pb);
    const cobra = ease((t - TI.billete) / 0.4) * (1 - ease((t - TI.quita - 0.4) / 0.5));
    pb.pos = [lerp(BRAYAN[0], BRAYAN_COBRA[0], cobra), lerp(BRAYAN[1], BRAYAN_COBRA[1], cobra)]; const BP = pb.pos;
    pb.yaw = aOfi(BP); pb.look = aOfi(BP);
    if (entre(t, T('04').t0, T('05').aud)) pb.look = mirarA(BRAYAN, CHAGO);
    // «Se acabó, jefe. Y la verde… también»: voltea las botellas
    const conRoja = entre(t, TI.botellaRoja, T('05').t1), conVerde = entre(t, TI.botellaVerde, T('05').t1);
    if (conRoja) {
      const sube = ease((t - TI.botellaRoja) / 0.4), menea = 0.035 * Math.sin(t * 22) * (t < TI.botellaVerde ? 1 : 0.2);
      pb.mano = { 1: { punto: t < TI.botellaRoja + 0.25 ? [BOTELLAS[0][0], H + 0.2, BOTELLAS[0][1]] : [BRAYAN[0] + 0.24, lerp(H + 0.2, 1.42, sube) + menea, BRAYAN[1] + 0.42] } };
      pb.look = mirarA(BRAYAN, [BRAYAN[0] + 0.24, BRAYAN[1] + 0.5]); pb.nod = -0.1; pb.browTilt = 0.35; pb.smile = -0.1;
    }
    if (conVerde) {
      const sube = ease((t - TI.botellaVerde) / 0.4), menea = t > TI.gota - 0.4 && t < TI.gota ? 0.04 * Math.sin(t * 26) : 0;
      pb.mano = { ...pb.mano, [-1]: { punto: t < TI.botellaVerde + 0.25 ? [BOTELLAS[2][0], H + 0.2, BOTELLAS[2][1]] : [BRAYAN[0] - 0.05, lerp(H + 0.2, 1.38, sube) + menea, BRAYAN[1] + 0.46] } };
      pb.look = mirarA(BRAYAN, [BRAYAN[0] - 0.05, BRAYAN[1] + 0.5]);
    }
    if (entre(t, T('05').t1, T('06').t1)) { pb.cara = 'ups'; }
    // el billete: lo recibe, lo ve y se le olvida
    if (entre(t, TI.billete + 0.35, TI.daBillete + 0.15)) { pb.mano = { [-1]: { punto: [0.0, H + 0.3, -0.32] } }; pb.lean = 0.15; }
    if (entre(t, T('09').aud, T('09').end)) {
      pb.mano = { [-1]: { punto: [BP[0] + 0.05, kf(t, [[0, 1.2], [T('09').aud + 4.0, 1.42]]), BP[1] + 0.38] } };
      pb.look = t > T('09').aud + 4.0 ? mirarA(BP, [BP[0] + 0.05, BP[1] + 0.5]) : aOfi(BRAYAN);
      pb.nod = t > T('09').aud + 4.0 ? 0.15 : 0; pb.cara = t > T('09').aud + 4.6 ? 'distraido' : 'pensando';
    }
    if (entre(t, T('10').t0, T('11').t0)) pb.cara = 'ups';
    // cuenta las monedas una por una, muy despacio (el cambio en la palma izquierda)
    if (entre(t, T('11').t0, TI.quita + 0.2)) {
      const palma = [BP[0] + 0.2, 1.12, BP[1] + 0.34];
      pb.mano = { [-1]: { punto: palma }, 1: { punto: [palma[0] + 0.07, palma[1] + 0.05 + 0.05 * Math.max(0, Math.sin(t * 4.2)), palma[2] + 0.02] } };
      pb.look = mirarA(BP, [palma[0], palma[2] + 0.2]); pb.nod = 0.42; pb.cara = 'concentrado';
    }
    if (entre(t, TI.quita + 0.2, T('13').t0)) { pb.cara = 'ups'; pb.look = mirarA(BP, CHAGO_CAMBIO); pb.gesto = false; }
    if (t >= T('13').t0) { pb.look = mirarA(BP, [-10, CARRIL]); }
    if (t >= TI.levanta) pb.look = mirarA(BP, xz(ofi));
    if (t >= TI.vapor + 0.25) { pb.look = mirarA(BP, [0.75, -0.4]); pb.cara = 'sorprendido'; }
    continuo(pb); animHuman(brayan, 'brayan', t, dt, frameNo, pb);

    // ---------------- utilería ----------------
    // las botellas: la roja y la verde, vacías, del lado de Brayan (y en su mano mientras las voltea)
    for (const [i, [x, z]] of Object.entries(BOTELLAS)) { const B = E.salsas.botellas[i]; B.g.position.set(x, H, z); B.g.rotation.set(0, 0, 0); }
    if (conRoja && t >= TI.botellaRoja + 0.25) { brayan.arms[1].wr.getWorldPosition(_w); E.salsas.botellas[0].g.position.set(_w.x, _w.y + 0.02, _w.z); E.salsas.botellas[0].g.rotation.set(Math.PI, 0, 0); }
    if (conVerde && t >= TI.botellaVerde + 0.25) { brayan.arms[-1].wr.getWorldPosition(_w); E.salsas.botellas[2].g.position.set(_w.x, _w.y + 0.02, _w.z); E.salsas.botellas[2].g.rotation.set(Math.PI, 0, 0); }
    // la gotita de salsa verde que cae al mostrador
    U.gota.visible = false;
    if (entre(t, TI.gota, TI.gota + 0.5)) { brayan.arms[-1].wr.getWorldPosition(_w); const u = (t - TI.gota) / 0.5, y0 = _w.y - 0.27; U.gota.visible = true; U.gota.position.set(_w.x, Math.max(H + 0.01, y0 - 4.9 * (u * 0.5) ** 2 * 4), _w.z); }
    // la charola: Chago la saca de la vaporera y la pone en la orilla; el oficinista se la lleva a la mesa
    if (t < TI.sirve) E.charolas.ocultar(0);
    else if (t < TI.sirve + 0.85) { E.charolas.enMano(0, chago, 1, { minY: H + 0.005 }); E.charolas.tacos(0, {}); }
    else if (t < TI.toma + 0.3) E.charolas.colocar(0, CHAROLA[0], H, CHAROLA[1], 0.1);
    else if (t < TI.enMesa + 0.1) E.charolas.enMano(0, ofi, 1);
    else E.charolas.colocar(0, MESA[0] + 0.28, E.puntos.alturaMesa, MESA[1] + 0.05, 0.3);
    for (let i = 1; i < 6; i++) E.charolas.ocultar(i);
    // el dinero
    U.billete.visible = false; U.cambio.visible = false;
    if (entre(t, TI.billete, TI.daBillete)) enMano(U.billete, ofi, 1, 0.07, 0.06);
    else if (entre(t, TI.daBillete, T('10').t0)) enMano(U.billete, brayan, -1, 0.07, 0.06);
    if (entre(t, T('11').t0, TI.quita + 0.15)) enMano(U.cambio, brayan, -1, 0.07, 0.05);
    else if (entre(t, TI.quita + 0.15, TI.entrega)) enMano(U.cambio, chago, -1, 0.07, 0.05);
    else if (entre(t, TI.entrega, TI.guarda)) enMano(U.cambio, ofi, 1, 0.07, 0.05);
    // la vaporera: fría (un hilito) y, en el remate, a todo vapor
    E.vaporera.vapor(t < TI.vapor ? 0.13 : lerp(0.13, 3, ease((t - TI.vapor) / 0.5)));
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    if (entre(t, TI.abre, T('03').t0 + 0.6)) E.vaporera.abrir(2, ease((t - TI.abre) / 0.4));
    if (entre(t, T('07').aud - 0.2, TI.sirve + 0.6)) E.vaporera.abrir(1, ease((t - T('07').aud + 0.2) / 0.4));
    if (t >= TI.vapor - 0.15) for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, ease((t - TI.vapor + 0.15) / 0.3) * (0.6 + 0.08 * i));   // ¡las tapas brincan!
    E.plancha.tostado(0.5);
    // el camión
    if (bus) { const x = camionX(t); E.camion.colocar(x, CARRIL, -Math.PI / 2, 78 - x); } else E.camion.ocultar();
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.4);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const general = (p) => [V3([1.3 - 0.2 * p, 1.75, 7.6 - 0.4 * p]), V3([0.9, 1.35, -0.2])];
  // el oficinista desde dentro del puesto, entre Chago y Brayan, por encima del mostrador
  const ofiCam = (dy = -0.4) => () => [V3([0.2, 2.1, -1.9]), cabeza(ofi).add(V3([0, dy, 0]))];
  const chagoCam = () => [V3([1.5, 1.6, 2.4]), cabeza(chago).add(V3([0, -0.35, 0]))];      // desde afuera, a la derecha del oficinista
  const brayanCam = () => [V3([-1.35, 1.55, 2.3]), cabeza(brayan).add(V3([0, -0.38, 0]))];  // desde afuera, a la izquierda del oficinista
  const calleCam = (fov) => () => [V3([0.5, 1.6, 7.0]), V3([46, 2.0, CARRIL])];                        // la calle: el camión, a lo lejos
    const pasaCam = () => [V3([0.6, 1.65, 10.8]), V3([0.3, 1.35, 0.6])];                      // desde la otra banqueta: el camión pasa y tapa todo
  const sefueCam = () => [V3([-2.1, 1.62, 2.9]), cabeza(ofi).add(V3([0, -0.3, 0]))];         // «…Ya se fue»
  const remate = (p) => [V3([-1.05, 1.75, 7.6 - 0.3 * p]), V3([-1.05, 1.2, 0.3])];
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, ofiCam(), 44);
  SH_(T('02').t0, T('02').t1, chagoCam, 38, { comida: true });
  SH_(T('03').t0, T('03').t1, ofiCam(-0.55), 48);
  SH_(T('04').t0, T('04').t1, chagoCam, 38);
  SH_(T('05').t0, T('05').t1, brayanCam, 44);
  SH_(T('06').t0, T('06').t1, ofiCam(), 44);
  SH_(T('07').t0, T('07').t1, chagoCam, 38, { comida: true });
  SH_(T('08').t0, T('08').t1, ofiCam(-0.5), 46);
  SH_(T('09').t0, T('09').t1, brayanCam, 44);
  SH_(T('10').t0, T('10').aud + 1.05, ofiCam(), 44);
  SH_(T('10').aud + 1.05, T('10').t1, calleCam(), 24);
  SH_(T('11').t0, T('11').aud + 2.6, brayanCam, 44);
  SH_(T('11').aud + 2.6, T('11').aud + 4.0, calleCam(), 30);
  SH_(T('11').aud + 4.0, T('11').t1, brayanCam, 44);
  SH_(T('12').t0, T('12').t1, chagoCam, 38);
  SH_(T('12').t1, T('13').aud - 0.9, pasaCam, 36);
  SH_(T('13').aud - 0.9, T('13').t1, sefueCam, 40);
  SH_(T('14').t0, T('14').t1, chagoCam, 38);
  SH_(T('14').t1, DUR + 1, remate, 58);
  return { simulate, shots: SHOTS };
}
