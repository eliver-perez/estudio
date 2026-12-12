// Coreografía de «La nota» (mundo taquería). Escena única: la esquina de día.
// Suena la tablet morada: un pedido de la aplicación con una nota larguísima. Brayan la toma de la repisa y la lee (la tablet
// en su mano es utilería de este episodio, con la nota en la pantalla); Chago sirve diez tacos de la vaporera en dos charolas.
// A media orden llega otro mensaje: «Le echaste poquita cebolla. Échale más», y Chago, sin buscar a nadie, le echa un puñado.
// Llega el repartidor 1 en moto: la dirección es «Tacos Nene… mesa dos». IMPORTANTE: la cámara no muestra las mesas hasta la
// pausa después de la línea 10; el trailero (sentado en la mesa dos con su celular) aparece por primera vez en la 11.
// El repartidor lleva las dos charolas a la mesa (unos tres metros). Remate: suena la tablet naranja, Brayan apunta a la mesa
// uno, donde el niño saluda con su celular, y Chago se lleva las manos a la cabeza.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo, quienHabla } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CHAGO = [-0.22, -1.15];               // entre la plancha y la vaporera
export const CHAGO2 = [-0.5, -1.15];               // al acercar las charolas se hace a un lado (deja ver al repartidor desde adentro)
export const BRAYAN = [0.78, -1.25];               // junto a la repisa de las tablets
export const REPISA_MORADA = [1.15, 1.3, -1.86];   // la tablet morada en la gradilla
export const VAPOR = [0.2, -0.49];                 // el inserto 0 de la vaporera, de donde salen los tacos
export const CHAROLAS = [[-0.36, -0.47], [-0.09, -0.47]];     // dónde las sirve Chago
export const FRENTE = [[-0.45, -0.07], [-0.19, -0.09]];       // dónde las deja para el repartidor
export const MESA_CH = [[-2.68, 1.32], [-2.8, 1.04]];          // en la mesa dos, frente al trailero
export const REP = [-0.05, 0.6];                   // el repartidor en el mostrador
export const MOTO = { park: [2.75, 2.65], baja: [2.55, 2.15], camino: [[2.55, 2.15], [1.0, 1.3], REP] };
export const A_MESA = [REP, [-1.15, 1.6], [-2.28, 1.6]];      // del mostrador a la mesa (lejos del poste de la sombrilla)
export const A_MOTO = [[-2.28, 1.6], [-1.5, 2.9], [1.0, 3.0], [2.55, 2.15]];   // por fuera (detrás de las cámaras del puesto)   // de regreso a la moto
export const VEL = 1.3, RODADA = 2.6, BAJARSE = 0.6;
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  const R = {
    suena: T('01').t0 - 0.9,                       // la tablet morada: nuevo pedido
    toma: T('01').t0 + 0.25,                        // Brayan la toma de la repisa
    tacos: Array.from({ length: 10 }, (_, i) => T('03').aud + 0.2 + i * 0.53),   // cada taco a la charola
    pizca: T('08').t0 + 0.05,                       // un poquito de cebolla
    mensaje: T('08').t0 + 0.55,                     // otro mensaje
    punado: T('08').end + 0.35,                     // el puñado grande
    acerca: T('09').t0 + 0.4,                       // Chago acerca las charolas al frente
    llega: T('09').aud - 0.2,
    agarra: T('11').end + 0.15,                     // el repartidor agarra las charolas…
  };
  R.camina = R.llega - largo(MOTO.camino) / VEL; R.estaciona = R.camina - BAJARSE; R.arranca = R.estaciona - RODADA;
  R.lleva = R.agarra + 0.55; R.enMesa = R.lleva + largo(A_MESA) / VEL; R.deja = R.enMesa + 0.1; R.dejo = R.deja + 0.5;
  R.sale = T('12').t1 + 0.15; R.enMoto = R.sale + largo(A_MOTO) / VEL; R.monta = R.enMoto + 0.6; R.vaSe = R.monta + 2.4;
  R.naranja = T('14').t1 + 0.25;                  // remate: la tablet naranja
  R.apunta = R.naranja + 2.0; R.nino = R.apunta + 0.75; R.cabeza = R.nino + 1.9;
  return R;
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, brayan, trailero, repartidor1: rep, hijo, senora } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['oficinista', 'albanil', 'estudiante', 'corredor', 'indeciso', 'repartidor2', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  for (const m of E.motos.slice(1)) m.root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador, HM = E.puntos.alturaMesa;
  const entre = (t, a, b) => t >= a && t < b;
  const xz = (R) => [R.root.position.x, R.root.position.z];
  const _w = new THREE.Vector3();
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));            // de pie
  const cabezaS = (R, dy) => { R.head.getWorldPosition(_w); return _w.clone().add(V3([0, dy, 0])); };   // sentado (desde el cuello)
  const S_TRAILERO = E.sillas[0], S_NINO = E.sillas[3], S_SENORA = E.sillas[4];   // mesa dos (la de enfrente) y mesa uno (la del fondo)
  const MESA2 = E.puntos.mesas[0], MESA1 = E.puntos.mesas[1];
  const tabletMorada = E.tablets.lista[1].pant.parent;   // la tablet de la gradilla (sin su base)

  // ---------- utilería del episodio (una sola vez: el reproductor vuelve a correr la coreografía cuando el tiempo regresa) ----------
  const U = E.__laNota2 ??= (() => {
    const W = 240, Hc = 354, c = document.createElement('canvas'); c.width = W; c.height = Hc;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); g.visible = false; E.raiz.add(g);
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.014), new THREE.MeshStandardMaterial({ color: 0x7b4fc4, roughness: 0.45 })); g.add(cuerpo);
    const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.162, 0.239), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.25 }));
    pant.position.z = 0.0075; g.add(pant);
    // cebolla doradita que cae de la mano a las charolas
    const cebM = new THREE.MeshStandardMaterial({ color: 0xe8c682, roughness: 0.6 });
    const trozos = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.006, 0.01), cebM); m.visible = false; m.userData.o = [Math.sin(i * 2.3) * 0.07, Math.cos(i * 1.7) * 0.05, (i % 4) * 0.05]; E.raiz.add(m); return m; });
    return { g, c, ctx: c.getContext('2d'), tex, W, H: Hc, trozos, ultimo: null };
  })();

  // la pantalla de la tablet: la nota (con scroll), un mensaje nuevo o la dirección de entrega
  const NOTA = ['3 de deshebrada', '3 de chicharrón', '2 con papa', '2 de frijol', 'Con cebolla doradita', 'Doraditos, pero no', 'tan doraditos', 'Salsa: la que no pica,', 'la que pica poquito y', 'la que pica mucho', 'La tortilla volteada', 'El repollo de ladito', 'No toquen el de en medio'];
  function pantalla(modo, scroll) {
    const clave = modo + ':' + Math.round(scroll);
    if (U.ultimo === clave) return; U.ultimo = clave;
    const g = U.ctx, W = U.W, H2 = U.H;
    g.fillStyle = '#f4f1fa'; g.fillRect(0, 0, W, H2);
    g.fillStyle = '#7b4fc4'; g.fillRect(0, 0, W, 38); g.fillStyle = '#fff'; g.font = 'bold 20px Arial'; g.fillText('PEDIDO #48', 12, 26);
    if (modo === 'nota') {
      g.save(); g.beginPath(); g.rect(0, 40, W, H2 - 40); g.clip();
      g.fillStyle = '#7b4fc4'; g.font = 'bold 15px Arial'; g.fillText('NOTA DEL CLIENTE:', 12, 64 - scroll);
      g.fillStyle = '#26222e'; g.font = '17px Arial';
      NOTA.forEach((l, i) => g.fillText(l, 12, 92 + i * 26 - scroll));
      g.restore();
      g.fillStyle = 'rgba(123,79,196,0.5)'; g.fillRect(W - 7, 46 + scroll * 0.6, 4, 60);   // barra de scroll
    } else if (modo === 'mensaje') {
      g.fillStyle = '#7b4fc4'; g.font = 'bold 15px Arial'; g.fillText('MENSAJE NUEVO', 12, 66);
      g.fillStyle = '#e4dbf5'; g.beginPath(); g.roundRect(10, 80, W - 20, 120, 14); g.fill();
      g.fillStyle = '#26222e'; g.font = '19px Arial'; g.fillText('Le echaste poquita', 22, 116); g.fillText('cebolla.', 22, 144); g.fillText('Échale más.', 22, 172);
    } else {
      g.fillStyle = '#7b4fc4'; g.font = 'bold 15px Arial'; g.fillText('ENTREGAR EN:', 12, 70);
      g.fillStyle = '#26222e'; g.font = 'bold 27px Arial'; g.fillText('Tacos Nene', 12, 112); g.fillText('mesa 2', 12, 148);
      g.fillStyle = '#7b4fc4'; g.beginPath(); g.roundRect(12, 176, 160, 34, 17); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 14px Arial'; g.fillText('DESCUENTO 10%', 26, 198);
    }
    U.tex.needsUpdate = true;
  }
  // dónde va la tablet en la mano de Brayan (enfrente del pecho, inclinada hacia su cara)
  const tabletEn = (pos, yaw, alto) => {
    const f = [Math.sin(yaw), Math.cos(yaw)];
    return { c: [pos[0] + f[0] * 0.42, alto, pos[1] + f[1] * 0.42], yaw };
  };

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = {
    chago: nuevo(CHAGO, 0), brayan: nuevo(BRAYAN, 0), trailero: nuevo(S_TRAILERO.pos, S_TRAILERO.giro),
    rep: nuevo(MOTO.baja, -1.6), hijo: nuevo(S_NINO.pos, S_NINO.giro), senora: nuevo(S_SENORA.pos, S_SENORA.giro),
  };
  const limpiar = (p) => { p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sentado = undefined; p.sentar = undefined; p.reposo = undefined; };
  const GIRO_MOTO = -Math.PI / 2 + 0.3;
  const A_MESA_DOS = (p) => mirarA(p, [MESA2[0] - 0.4, MESA2[1]]);
  let frameNo = 0;

  function simulate(t, dt) {
    const habla = quienHabla(LINES, t, 0.3);
    const revelado = t >= T('10').end + 0.3;   // ya saben dónde está el cliente

    // ---------------- BRAYAN: lee la nota ----------------
    const pb = P.brayan; limpiar(pb);
    pb.pos = BRAYAN;
    const aChago = mirarA(BRAYAN, CHAGO), aRepisa = mirarA(BRAYAN, [REPISA_MORADA[0], REPISA_MORADA[2]]);
    const conTablet = t >= TI.toma + 0.3;
    pb.yaw = aChago * 0.35; pb.look = aChago;
    if (t < TI.toma + 0.45) {   // voltea a la repisa y toma la tablet
      pb.yaw = aRepisa; pb.look = aRepisa;
      if (t >= TI.suena + 0.3) pb.mano = { 1: { punto: REPISA_MORADA } };
    }
    const leyendo = ['01', '03', '04', '06', '08', '10'].some(k => entre(t, T(k).aud - 0.1, T(k).end)) && !(entre(t, T('01').aud, T('01').aud + 1.4));
    if (leyendo) { pb.look = pb.yaw; pb.nod = 0.42; pb.cara = undefined; pb.gesto = false; }
    if (entre(t, T('08').aud + 4.4, T('08').end + 1.2)) { pb.nod = 0.05; pb.look = aChago; pb.browY = 0.05; pb.browTilt = 0.3; }   // levanta la vista hacia Chago
    if (entre(t, T('09').t0, T('10').t0)) pb.look = mirarA(BRAYAN, xz(rep));
    if (entre(t, T('10').aud + 2.6, T('10').end + 0.3)) { pb.browTilt = 0.35; pb.browY = 0.05; }   // «…mesa dos»
    if (revelado) { pb.yaw = A_MESA_DOS(BRAYAN) * 0.5 + aChago * 0.5; pb.look = A_MESA_DOS(BRAYAN); pb.nod = 0; pb.cara = 'sorprendido'; }
    if (t >= T('11').end + 0.5) { pb.cara = undefined; pb.look = habla === 'chago' ? aChago : A_MESA_DOS(BRAYAN); }
    // remate: la tablet naranja; voltea, la ve y apunta a la mesa uno
    if (t >= TI.naranja) {
      pb.yaw = kf(t, [[0, aRepisa + 0.3], [TI.apunta - 0.2, mirarA(BRAYAN, MESA1) + 0.6]]); pb.look = kf(t, [[0, aRepisa], [TI.apunta - 0.3, mirarA(BRAYAN, MESA1)]]);
      pb.cara = t < TI.apunta ? 'concentrado' : 'ups'; pb.nod = t < TI.apunta - 0.4 ? 0.15 : 0;
      if (t >= TI.apunta - 0.15) pb.arms = { [-1]: kf(t, [[0, [0.25, -0.1, 0]], [TI.apunta, [-1.5, -0.25, 0.05]]]) };
    }
    // la tablet en la mano: la sostiene con la derecha (la mano en su orilla) y hace scroll con la izquierda
    const yb = brayan.root.rotation.y, tb = tabletEn(xz(brayan), yb, brayan.alturaCabeza - 0.6);
    const der = [Math.cos(yb), -Math.sin(yb)];
    if (conTablet) {
      // la orilla de abajo de la tablet (su «arriba» va hacia arriba y hacia el frente)
      const ab = (s, k) => [tb.c[0] + der[0] * s - Math.sin(yb) * 0.05, tb.c[1] - 0.05 + k, tb.c[2] + der[1] * s - Math.cos(yb) * 0.05];
      pb.mano = { ...(pb.mano ?? {}), 1: { punto: ab(0.12, 0) } };
      if (leyendo) pb.mano[-1] = { punto: ab(-0.12, 0) };   // de los lados, sin tapar la pantalla   // la sostiene con las dos manos
    }
    continuo(pb); animHuman(brayan, 'brayan', t, dt, frameNo, pb);

    // la tablet: en la repisa hasta que la toma; luego en su mano
    tabletMorada.visible = !conTablet;
    if (conTablet) {
      U.g.visible = true;
      U.g.position.set(tb.c[0], tb.c[1], tb.c[2]);
      U.g.rotation.set(-0.85, yb + Math.PI, 0, 'YXZ');   // enfrente del pecho, la pantalla hacia su cara
      let modo = 'nota', scroll = 0;
      if (t >= T('03').aud) scroll = Math.min(20, (t - T('03').aud) * 3);
      if (t >= T('04').aud) scroll = 20 + Math.min(1, (t - T('04').aud) / (T('04').end - T('04').aud)) * 100;
      if (t >= T('06').aud) scroll = 120 + Math.min(1, (t - T('06').aud) / (T('06').end - T('06').aud)) * 100;
      if (t >= TI.mensaje) modo = 'mensaje';
      if (t >= T('10').aud) modo = 'entrega';
      pantalla(modo, scroll);
    } else U.g.visible = false;

    // ---------------- CHAGO: sirve, echa cebolla, acerca las charolas ----------------
    const pc = P.chago; limpiar(pc);
    const ladito = ease((t - TI.acerca + 0.3) / 0.6) * (1 - ease((t - T('10').end) / 0.6));
    pc.pos = [lerp(CHAGO[0], CHAGO2[0], ladito), CHAGO[1]]; pc.yaw = 0.05;
    const aBrayan = mirarA(CHAGO, BRAYAN), aCharolas = mirarA(CHAGO, [-0.22, -0.3]);
    pc.look = habla === 'brayan' ? aBrayan : 0.05;
    if (t < T('03').aud && t >= TI.suena) pc.look = aBrayan;
    if (entre(t, T('02').t0, T('03').aud)) { pc.smile = 0.6; pc.reposo = 'cintura'; }
    // 03: los diez tacos, de la vaporera a las charolas
    const T0 = TI.tacos[0] - 0.3, T9 = TI.tacos[9] + 0.5;
    if (entre(t, T0, T9)) {
      const i = Math.max(0, Math.min(9, Math.floor((t - TI.tacos[0] + 0.3) / 0.53)));
      const u = (t - TI.tacos[i] + 0.3) / 0.53, ch = CHAROLAS[i < 5 ? 0 : 1], k = i % 5;
      const dest = [ch[0] - 0.08 + k * 0.035, H + 0.16, ch[1]];
      pc.mano = { 1: { punto: u < 0.45 ? [VAPOR[0], H + 0.2, VAPOR[1]] : dest } };
      pc.look = u < 0.45 ? mirarA(CHAGO, VAPOR) : mirarA(CHAGO, ch); pc.nod = 0.35; pc.cara = 'concentrado'; pc.gesto = false;
    }
    if (entre(t, T9, T('05').t0)) { pc.look = aCharolas; pc.nod = 0.25; pc.browTilt = 0.15; pc.gesto = false; }
    if (entre(t, T('04').aud + 3.0, T('05').t0)) { pc.look = aBrayan; pc.nod = 0; pc.browY = 0.04; pc.browTilt = 0.3; }   // «…pero no tan doraditos»
    if (entre(t, T('05').t0, T('05').t1)) { pc.look = kf(t, [[0, aBrayan], [T('05').aud + 1.6, mirarA(CHAGO, E.puntos.plancha)]]); pc.cara = 'pensando'; pc.gesto = 'barbilla'; }
    if (entre(t, T('06').t0, T('07').t0)) { pc.look = aBrayan; pc.browTilt = 0.3; pc.reposo = 'cintura'; }
    if (entre(t, T('07').t0, T('07').t1)) { pc.look = kf(t, [[0, aCharolas], [T('07').aud + 1.0, aBrayan]]); pc.gesto = 'curioso'; pc.browTilt = 0.4; pc.browY = 0.04; pc.smile = -0.2; }
    // la pizca y el puñado de cebolla doradita (de la plancha a las charolas)
    const PL = [-0.62, H + 0.18, -0.4];
    if (entre(t, TI.pizca - 0.35, TI.pizca + 0.8)) { pc.mano = { 1: { punto: t < TI.pizca ? PL : [-0.24, H + 0.3, -0.47] } }; pc.look = aCharolas; pc.nod = 0.3; pc.gesto = false; }
    if (entre(t, T('08').aud + 4.4, TI.punado - 0.45)) { pc.cara = 'ups'; pc.look = aBrayan; pc.gesto = false; pc.mano = { 1: { punto: [-0.3, H + 0.42, -0.52] } }; }   // congelado con la cebolla en la mano
    if (entre(t, TI.punado - 0.45, TI.punado + 1.3)) {
      pc.mano = { 1: { punto: t < TI.punado ? PL : [-0.22, H + 0.34, -0.47] } }; pc.look = aCharolas; pc.nod = 0.35;
      pc.lid = 0.4; pc.smile = -0.2; pc.browY = -0.02; pc.gesto = false;   // serio, sin buscar a nadie
    }
    // acerca las charolas al frente, para el repartidor
    const acerca = ease((t - TI.acerca) / 0.7);
    if (entre(t, TI.acerca - 0.3, TI.acerca + 1.0)) {
      const p = (j) => [lerp(CHAROLAS[j][0], FRENTE[j][0], acerca), H + 0.14, lerp(CHAROLAS[j][1], FRENTE[j][1], acerca) - 0.02];
      pc.mano = { [-1]: { punto: p(0) }, 1: { punto: p(1) } }; pc.look = aCharolas; pc.nod = 0.3; pc.lean = 0.2 * acerca;
    }
    if (entre(t, TI.acerca + 1.0, T('10').t0)) pc.look = mirarA(CHAGO, xz(rep));
    if (entre(t, T('10').t0, T('10').end + 0.3)) pc.look = aBrayan;
    if (revelado) { pc.look = A_MESA_DOS(CHAGO); pc.yaw = -0.35; pc.cara = 'sorprendido'; }
    if (t >= T('11').end + 0.4) { pc.cara = undefined; pc.lid = 0.45; pc.smile = -0.2; pc.look = mirarA(CHAGO, xz(rep)); }
    if (t >= TI.enMesa - 0.5) pc.look = A_MESA_DOS(CHAGO);
    if (entre(t, T('13').t0, T('13').t1)) { pc.gesto = 'curioso'; pc.lean = 0.18; pc.browTilt = 0.35; pc.lid = 0; pc.smile = -0.1; }
    if (entre(t, T('14').t0, TI.naranja)) { pc.lid = 0.55; pc.smile = -0.35; pc.browTilt = 0.2; pc.reposo = 'cintura'; }
    if (t >= TI.naranja) { pc.look = mirarA(CHAGO, BRAYAN); pc.lid = 0.3; }
    if (t >= TI.apunta) pc.look = mirarA(CHAGO, MESA1);
    if (t >= TI.cabeza) { pc.yaw = 0.05; pc.look = 0.05; pc.gesto = 'cabeza'; pc.cara = 'harto'; pc.smile = -0.6; }
    continuo(pc); animHuman(chago, 'chago', t, dt, frameNo, pc);

    // ---------------- REPARTIDOR: llega en moto, pregunta y lleva las charolas a la mesa ----------------
    const pr = P.rep; limpiar(pr);
    const M = E.motos[0], vis = t >= TI.arranca;
    M.root.visible = vis; rep.root.visible = vis;
    if (vis) M.recorrido(t, [[TI.arranca, 12, MOTO.park[1] + 0.3, -Math.PI / 2], [TI.estaciona, MOTO.park[0], MOTO.park[1], GIRO_MOTO], [TI.monta, MOTO.park[0], MOTO.park[1], GIRO_MOTO], [TI.vaSe, 14, MOTO.park[1] + 0.5, Math.PI / 2]]);
    if (!vis) pr.pos = MOTO.baja;
    else if (t < TI.camina) {   // en la moto y luego se baja
      const as = M.asiento(), baja = ease((t - TI.estaciona) / BAJARSE);
      pr.sentado = as.alto; pr.sentar = 1 - baja; pr.pos = [lerp(as.pos[0], MOTO.baja[0], baja), lerp(as.pos[1], MOTO.baja[1], baja)];
      pr.yaw = as.giro; pr.look = as.giro;
      if (baja < 0.5) { M.root.updateWorldMatrix(true, false); const puno = (sx) => M.root.localToWorld(new THREE.Vector3(sx * 0.3, 1.07, 0.5)).toArray(); pr.mano = { 1: { punto: puno(1) }, [-1]: { punto: puno(-1) } }; }
      if (baja >= 1) pr.sentado = undefined;
    } else if (t < TI.lleva) {
      const c = caminar(MOTO.camino, TI.camina, VEL, t);
      pr.pos = c.pos; pr.yaw = c.caminando ? c.rumbo : Math.PI; pr.look = c.caminando ? c.rumbo : mirarA(REP, BRAYAN);
      if (!c.caminando) {
        if (entre(t, T('09').t0, T('09').aud + 0.3)) pr.gesto = 'celular';
        if (habla === 'chago') pr.look = mirarA(REP, CHAGO);
        if (revelado) { pr.look = A_MESA_DOS(REP); pr.yaw = Math.PI - 0.5; }
        if (t >= TI.agarra) { pr.yaw = Math.PI; pr.look = mirarA(REP, [-0.3, -0.1]); pr.nod = 0.35; pr.lean = 0.15; pr.mano = { [-1]: { punto: [FRENTE[0][0], H + 0.13, FRENTE[0][1]] }, 1: { punto: [FRENTE[1][0], H + 0.13, FRENTE[1][1]] } }; }
      }
    } else if (t < TI.deja) {   // con las dos charolas, a la mesa
      const c = caminar(A_MESA, TI.lleva, VEL, t);
      pr.pos = c.pos; pr.yaw = c.caminando ? c.rumbo : A_MESA_DOS(A_MESA.at(-1)); pr.look = pr.yaw;
      pr.arms = { 1: [-0.6, 0.12, -1.15], [-1]: [-0.6, -0.12, -1.15] };
    } else {
      const fin = A_MESA.at(-1); pr.pos = fin; pr.yaw = mirarA(fin, MESA2); pr.look = mirarA(fin, xz(trailero));
      if (t < TI.dejo + 0.2) { pr.mano = { 1: { punto: [MESA_CH[0][0], HM + 0.14, MESA_CH[0][1]] }, [-1]: { punto: [MESA_CH[1][0], HM + 0.14, MESA_CH[1][1]] } }; pr.lean = 0.2; pr.look = mirarA(fin, MESA2); }
      if (entre(t, T('12').t0, T('12').t1)) { pr.lid = 0.5; pr.smile = 0; pr.gesto = false; }
    }
    if (t >= TI.sale) {   // se regresa a su moto y se va
      if (t < TI.enMoto) { const c = caminar(A_MOTO, TI.sale, VEL, t); pr.pos = c.pos; pr.yaw = c.rumbo; pr.look = c.rumbo; pr.mano = undefined; pr.lean = 0; }
      else {
        const as = M.asiento(), k = ease((t - TI.enMoto) / 0.6);
        pr.sentado = as.alto; pr.sentar = k; pr.pos = [lerp(MOTO.baja[0], as.pos[0], k), lerp(MOTO.baja[1], as.pos[1], k)]; pr.yaw = as.giro; pr.look = as.giro;
        M.root.updateWorldMatrix(true, false); const puno = (sx) => M.root.localToWorld(new THREE.Vector3(sx * 0.3, 1.07, 0.5)).toArray(); if (k > 0.5) pr.mano = { 1: { punto: puno(1) }, [-1]: { punto: puno(-1) } };
      }
      if (t >= TI.vaSe + 0.5) { M.root.visible = false; rep.root.visible = false; }
    }
    continuo(pr); animHuman(rep, 'repartidor1', t, dt, frameNo, pr);

    // ---------------- TRAILERO: en la mesa dos, con su celular ----------------
    const pt = P.trailero; limpiar(pt);
    pt.pos = S_TRAILERO.pos; pt.yaw = S_TRAILERO.giro; pt.sentado = S_TRAILERO.alto; pt.look = S_TRAILERO.giro;
    pt.gesto = 'celular';
    if (t >= T('11').t0 - 0.3) {
      pt.gesto = undefined; pt.look = mirarA(S_TRAILERO.pos, CHAGO); pt.smile = 0.85;
      if (t < T('11').end + 0.6) pt.arms = { [-1]: kf(t, [[0, [0.2, -0.1, 0]], [T('11').t0, [-2.6, -0.3 - 0.2 * Math.sin(t * 13), -0.35]]]) };   // ¡aquí!, con el celular en alto
    }
    if (t >= TI.lleva) pt.look = mirarA(S_TRAILERO.pos, xz(rep));
    if (t >= T('13').t0) pt.look = mirarA(S_TRAILERO.pos, CHAGO);
    if (entre(t, T('14').t0, T('14').t1)) { pt.gesto = 'curioso'; pt.smile = 0.6; }
    if (t >= T('14').t1) { pt.look = mirarA(S_TRAILERO.pos, [MESA_CH[0][0], MESA_CH[0][1]]); pt.nod = 0.35; pt.smile = 0.9; pt.mano = { 1: { punto: [MESA_CH[0][0] - 0.05, HM + 0.16, MESA_CH[0][1]] } }; }   // ya comiendo
    continuo(pt); animHuman(trailero, 'trailero', t, dt, frameNo, pt);

    // ---------------- LA MESA UNO: el niño (con su celular) y su mamá ----------------
    const ph = P.hijo; limpiar(ph);
    ph.pos = S_NINO.pos; ph.yaw = S_NINO.giro; ph.sentado = S_NINO.alto; ph.look = S_NINO.giro; ph.gesto = 'celular';
    if (t >= TI.nino - 0.4) {   // saluda con el celular, muy contento
      ph.gesto = undefined; ph.look = mirarA(S_NINO.pos, BRAYAN); ph.cara = 'contento'; ph.smile = 1;
      ph.arms = { 1: kf(t, [[0, [0.2, 0.1, 0]], [TI.nino - 0.2, [-2.7, 0.15 + 0.45 * (Math.floor(t / 0.22) % 2), -0.35]]]) };
    }
    continuo(ph); animHuman(hijo, 'hijo', t, dt, frameNo, ph);
    const ps = P.senora; limpiar(ps);
    ps.pos = S_SENORA.pos; ps.yaw = S_SENORA.giro; ps.sentado = S_SENORA.alto; ps.look = mirarA(S_SENORA.pos, xz(hijo)); ps.reposo = 'regazo';
    continuo(ps); animHuman(senora, 'senora', t, dt, frameNo, ps);

    // ---------------- utilería ----------------
    // los tacos: van cayendo en las charolas, uno por uno
    for (let j = 0; j < 2; j++) {
      const fuera = [0, 1, 2, 3, 4].map(k => 1 - ease((t - TI.tacos[j * 5 + k] + 0.05) / 0.25));
      E.charolas.tacos(j, { fuera });
      if (t < TI.tacos[0] - 0.6) E.charolas.ocultar(j);
      else if (t < TI.acerca) E.charolas.colocar(j, CHAROLAS[j][0], H, CHAROLAS[j][1], 0);
      else if (t < TI.lleva - 0.15) E.charolas.colocar(j, lerp(CHAROLAS[j][0], FRENTE[j][0], acerca), H, lerp(CHAROLAS[j][1], FRENTE[j][1], acerca), 0);
      else if (t < TI.deja + 0.3) E.charolas.enMano(j, rep, j === 0 ? -1 : 1, { minY: 0.75 });
      else E.charolas.colocar(j, MESA_CH[j === 0 ? 1 : 0][0], HM, MESA_CH[j === 0 ? 1 : 0][1], 0.3);
    }
    for (let i = 2; i < 6; i++) E.charolas.ocultar(i);
    // la cebolla: una pizca y luego un puñado
    for (const [i, m] of U.trozos.entries()) {
      const [a, n] = i < 4 ? [TI.pizca + 0.05, 4] : [TI.punado + 0.1, 16];
      const u = (t - a - m.userData.o[2]) / 0.38;
      m.visible = u >= 0 && u < 1.25;
      if (m.visible) {
        const ch = i % 2 ? CHAROLAS[1] : CHAROLAS[0], uu = Math.min(1, u);
        m.position.set(-0.24 + (ch[0] + 0.22) * uu + m.userData.o[0], lerp(H + 0.3, H + 0.06, uu * uu), -0.47 + m.userData.o[1]);
        m.rotation.set(i, t * 4 + i, 0);
      }
      void n;
    }
    // tablets: la morada (pedido y mensaje) y, en el remate, la naranja
    E.tablets.sonar(1, TI.suena, 2.6);
    E.tablets.sonar(2, TI.naranja, 4.0);
    // la vaporera: la tapa del inserto 0 abierta mientras sirve
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    E.vaporera.abrir(0, ease((t - TI.tacos[0] + 0.7) / 0.4) * (1 - ease((t - TI.tacos[9] - 0.6) / 0.4)));
    E.plancha.tostado(0.5);
    const plano = SHOTS.find(x => t >= x.a && t < x.b);
    E.luzComida(plano && plano.comida ? 1 : 0.35);
    brayan.head.parent.visible = !(plano && plano.pov);   // en el plano subjetivo, sin cabeza ni cuello
    E.tele.luz(0.3);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical). Hasta la pausa de la 10, ninguna muestra las mesas ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const general = (p) => [V3([0.75 - 0.2 * p, 1.75, 7.3 - 0.4 * p]), V3([0.5, 1.3, -0.6])];
  const brayanCam = () => [V3([1.0, 1.6, 2.3]), cabeza(brayan).add(V3([0, -0.3, 0]))];
  const chagoCam = () => [V3([-0.45, 1.6, 2.35]), cabeza(chago).add(V3([0, -0.3, 0]))];
  const sirveCam = () => [V3([-0.15, 1.8, 2.35]), V3([-0.22, 1.22, -0.6])];            // de arriba: las charolas y las manos de Chago
  const dosCam = (p) => [V3([0.3, 1.65, 3.6 - 0.2 * p]), V3([0.28, 1.55, -1.2])];          // Chago y Brayan
  // lo que ve Brayan: la cámara en sus ojos (su cabeza se oculta en este plano) mirando la tablet
  const tabletCam = () => {   // de frente a la pantalla, a 28 cm (la pantalla llena casi todo el cuadro)
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(U.g.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(U.g.quaternion);
    const c = U.g.position.clone().addScaledVector(up, -0.012);
    return [c.clone().addScaledVector(n, 0.28), c];
  };
  const motoCam = () => { const x = E.motos[0].root.position.x; return [V3([Math.max(1.6, x - 1.1), 1.7, 8.2]), V3([Math.max(1.4, x - 0.6), 1.0, 2.0])]; };
  const repCam = () => [V3([0.25, 2.3, -1.95]), cabeza(rep).add(V3([0, -0.32, 0]))];   // desde dentro del puesto, entre Chago y Brayan   // desde dentro del puesto, por encima del mostrador
  const voltean = (p) => [V3([-2.0, 1.95, 0.75 - 0.15 * p]), V3([0.1, 1.45, -0.6])];   // los tres voltean hacia la mesa (hacia la cámara)
  const trailCam = () => [V3([-0.6, 1.5, 1.25]), cabezaS(trailero, 0.05)];   // desde el lado del puesto: la mesa uno queda fuera del cuadro
  const llevaCam = () => [V3([-0.9, 1.75, 6.2]), V3([-1.45, 1.0, 1.0])];
  const mesaCam = () => [V3([-2.75, 1.75, 6.0]), V3([-2.85, 1.5, 1.3])];
  const ninoCam = () => [V3([-3.55, 1.2, 0.95]), cabezaS(hijo, 0.0)];
  const naranjaCam = () => [V3([1.45, 1.45, -0.8]), V3([1.2, 1.28, -1.85])];   // la tablet naranja en la repisa
  const remate = () => [V3([-0.3, 1.62, 2.8]), cabeza(chago).add(V3([0, -0.32, 0]))];
  const media = (k, f = 0.5) => T(k).aud + (T(k).end - T(k).aud) * f;
  SH_(0, T('01').t0, general, 46);
  SH_(T('01').t0, T('01').t1, brayanCam, 40);
  SH_(T('02').t0, T('02').t1, chagoCam, 38);
  SH_(T('03').t0, T('03').aud + 1.3, tabletCam, 54, { pov: true });
  SH_(T('03').aud + 1.3, T('03').t1, sirveCam, 44, { comida: true });
  SH_(T('04').t0, media('04', 0.5), brayanCam, 40);
  SH_(media('04', 0.5), T('04').t1, dosCam, 44);
  SH_(T('05').t0, T('05').t1, chagoCam, 38);
  SH_(T('06').t0, T('06').aud + 1.4, tabletCam, 54, { pov: true });
  SH_(T('06').aud + 1.4, T('06').t1, brayanCam, 40);
  SH_(T('07').t0, T('07').t1, chagoCam, 38);
  SH_(T('08').t0, TI.mensaje + 0.5, sirveCam, 44, { comida: true });
  SH_(TI.mensaje + 0.5, T('08').aud + 2.0, tabletCam, 54, { pov: true });
  SH_(T('08').aud + 2.0, T('08').aud + 4.6, brayanCam, 40);
  SH_(T('08').aud + 4.6, TI.punado + 1.4, chagoCam, 38, { comida: true });
  SH_(TI.punado + 1.4, TI.camina + 1.2, motoCam, 46);
  SH_(TI.camina + 1.2, T('09').t1, repCam, 44);
  SH_(T('10').t0, T('10').aud + 1.6, brayanCam, 40);
  SH_(T('10').aud + 1.6, T('10').end + 0.2, tabletCam, 54, { pov: true });
  SH_(T('10').end + 0.2, T('11').t0, voltean, 48);
  SH_(T('11').t0, T('11').t1, trailCam, 40);
  SH_(T('11').t1, T('12').t0, llevaCam, 46);
  SH_(T('12').t0, T('12').t1, mesaCam, 42);
  SH_(T('13').t0, T('13').t1, chagoCam, 38);
  SH_(T('14').t0, T('14').t1, trailCam, 40);
  SH_(T('14').t1, TI.naranja + 1.3, naranjaCam, 40);
  SH_(TI.naranja + 1.3, TI.apunta + 0.6, brayanCam, 40);
  SH_(TI.apunta + 0.2, TI.cabeza - 0.3, ninoCam, 44);
  SH_(TI.cabeza - 0.3, DUR + 1, remate, 40);
  return { simulate, shots: SHOTS };
}
