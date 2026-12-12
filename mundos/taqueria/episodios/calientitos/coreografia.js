// Coreografía de «Calientitos» (mundo taquería). Dos escenas en la esquina: de día y, tras un fundido, de tarde.
// Chago, el repartidor 2 y el albañil. El albañil come en la mesa roja desde el principio (silla que mira al puesto).
// Suena la tablet morada: una reseña de una estrella («Llegaron fríos»). Chago la toma de la repisa (la tablet en su mano es
// utilería de este episodio, con la pantalla dibujada), contesta tecleando con un dedo y vuelve a sonar: el cliente pide otra
// vez. Chago abre la vaporera, sirve cinco tacos en una charola sobre las tapas y la envuelve en close-up: dos servilletas,
// dos bolsas y el nudo («como bebé»). Llega el repartidor 2 en la moto morada, recibe el paquete por encima del mostrador,
// saluda al albañil, camina a la mesa, se sienta, abre el paquete, se come un taco y le pasa otro al albañil.
// Escena 2 (de tarde): Chago limpia las tapas, suena la tablet y lee la segunda reseña. Remate: voltea despacio a la mesa;
// el albañil, solo, con medio taco en la mano, deja de masticar y lo esconde detrás de la espalda («yo no fui»).
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, mirarA, continuo, quienHabla } from '../../../../motor/fila.js';

// ---------- lugares y tiempos (también los usa sonidos.mjs) ----------
export const CH_TAB = [0.82, -1.3];                // Chago junto a la repisa de las tablets
export const CH_VAP = [0.6, -1.2];                 // Chago detrás de la vaporera
export const REPISA_MORADA = [1.15, 1.3, -1.86];   // la tablet morada en la gradilla
export const INSERTO = [0.204, -0.49];             // el inserto 0 de la vaporera, de donde salen los tacos
export const TAPA = [0.86, -0.5];                  // la charola, sobre las tapas de los insertos 2 y 3
export const REP = [0.85, 0.62];                   // el repartidor frente a la vaporera
export const MOTO = { park: [2.75, 2.65], baja: [2.55, 2.15], camino: [[2.55, 2.15], [1.6, 1.3], REP] };
export const A_MESA = [REP, [-1.0, 2.1], [-2.45, 2.25]];   // del mostrador a la silla (lejos del poste de la sombrilla)
export const VEL = 1.3, VEL_MESA = 1.5, RODADA = 2.6, BAJARSE = 0.6;
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function tiempos(T) {
  const R = {
    suena1: 1.2, toma1: 1.85,                       // la reseña: suena la tablet y Chago la toma
    suena2: T('04').t0 + 0.2,                       // el cliente vuelve a pedir
    pedido: T('04').t0 + 0.45,                      // la pantalla cambia al pedido nuevo
    deja: T('04').end - 0.85,                       // regresa la tablet a la repisa («¡Ahorita mismo!»)
    charola: T('05').t0 - 0.1,                      // la charola vacía sobre las tapas
    abre: T('05').t0 + 0.1,                         // abre el inserto 0
    tacos: Array.from({ length: 5 }, (_, i) => T('05').t0 + 0.6 + i * 0.3),
    serv1: T('05').aud + 0.4, serv2: T('05').aud + 1.0,       // doble servilleta
    bolsa1: T('05').aud + 1.8, bolsa2: T('05').aud + 2.5,     // doble bolsa
    nudo: T('05').aud + 3.2, palmadas: T('05').aud + 3.8,     // y bien tapadito, como bebé
    llega: T('06').aud - 0.3,                       // el repartidor llega al mostrador
    levanta: T('07').t0 + 0.1,                      // Chago levanta el paquete…
    pasa: T('07').aud + 1.2,                        // …y se lo pasa por encima del mostrador
    voltea: T('08').aud + 0.6,                      // «¡Quiubo, maestro!»
    sale: T('10').t0 + 0.05,                        // camina a la mesa
    tarde: T('13').t0,
    suena3: T('13').t0 + 0.4, toma3: T('13').t0 + 0.95,
    gira: T('13').t1 + 0.1,                         // remate: Chago voltea despacio a la mesa
  };
  R.camina = R.llega - largo(MOTO.camino) / VEL; R.estaciona = R.camina - BAJARSE; R.arranca = R.estaciona - RODADA;
  R.recibe = R.pasa + 0.4;
  R.enSilla = R.sale + largo(A_MESA) / VEL_MESA; R.sentado = R.enSilla + 0.6;
  R.enMesa = R.sentado + 0.15; R.abre2 = R.enMesa + 0.2;     // pone el paquete en la mesa y lo abre
  R.taco1 = T('12').t0 + 0.3;                     // toma un taco…
  R.muerde = T('12').aud + 1.1;                   // …le da una mordida…
  R.taco2 = T('12').aud + 2.2; R.pasaAlb = R.taco2 + 0.6;    // …y le pasa otro al albañil
  R.congela = R.gira + 1.25;                      // el albañil deja de masticar
  R.esconde = R.congela + 0.45;                   // y esconde el taco detrás de la espalda
  return R;
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, lerp, kf, animHuman } = anim;
  const { chago, repartidor2: rep, albanil } = cast;
  const E = set.esquina, V3 = (a) => new THREE.Vector3(...a), T = (k) => LN[k];
  const TI = tiempos(T);
  for (const k of ['brayan', 'trailero', 'oficinista', 'senora', 'hijo', 'estudiante', 'corredor', 'indeciso', 'repartidor1', 'repartidor3', 'claude']) if (cast[k]) cast[k].root.visible = false;
  E.motos[0].root.visible = false; E.motos[2].root.visible = false;
  E.tele.programa('show');
  const H = E.puntos.alturaMostrador, TAPA_Y = H + 0.02, HM = E.puntos.alturaMesa;
  const MESA = E.puntos.mesas[0];
  const S_ALB = E.sillas.find(s => s.mesa === 0 && s.pos[0] < MESA[0] - 0.3);    // mira al puesto
  const S_REP = E.sillas.find(s => s.mesa === 0 && s.pos[1] > MESA[1] + 0.3);    // la de enfrente de la calle (mira hacia la bodega)
  const MESA_REP = [MESA[0] + 0.04, MESA[1] + 0.27];                              // el paquete, frente al repartidor
  const MESA_ALB = [MESA[0] - 0.18, MESA[1]];                                     // la charola (vacía) del albañil
  const entre = (t, a, b) => t >= a && t < b;
  const rampa = (t, a, d) => ease(Math.min(1, Math.max(0, (t - a) / d)));
  const xz = (R) => [R.root.position.x, R.root.position.z];
  const cabeza = (R) => R.root.position.clone().add(V3([0, R.alturaCabeza, 0]));
  const _w = new THREE.Vector3();
  const cabezaS = (R, dy) => { R.head.getWorldPosition(_w); return _w.clone().add(V3([0, dy, 0])); };
  const tabletMorada = E.tablets.lista[1].pant.parent;
  const escena2 = (t) => t >= TI.tarde;

  // ---------- utilería del episodio (una sola vez: el reproductor vuelve a correr la coreografía cuando el tiempo regresa) ----------
  const U = E.__calientitos ??= (() => {
    const W = 240, Hc = 354, c = document.createElement('canvas'); c.width = W; c.height = Hc;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const tab = new THREE.Group(); tab.visible = false; E.raiz.add(tab);
    tab.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.014), new THREE.MeshStandardMaterial({ color: 0x7b4fc4, roughness: 0.45 })));
    const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.162, 0.239), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.25 }));
    pant.position.z = 0.0075; tab.add(pant);
    // el paquete: dos servilletas y dos bolsas encima de la charola 0 (se mueven junto con ella)
    const env = new THREE.Group(); env.visible = false; E.raiz.add(env);
    const papel = new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.9 });
    const bolsaM = new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.35, transparent: true, opacity: 0.93 });
    const pz = (w, d, y, giro) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.004, d), papel); m.position.y = y; m.rotation.y = giro; m.castShadow = true; env.add(m); m.userData.y0 = y; return m; };
    const s1 = pz(0.27, 0.2, 0.074, 0.05), s2 = pz(0.27, 0.2, 0.079, -0.32);
    const bl = (w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bolsaM); m.position.y = h / 2; m.castShadow = true; env.add(m); return m; };
    const b1 = bl(0.29, 0.1, 0.205), b2 = bl(0.31, 0.112, 0.225);
    const nudo = new THREE.Group(); nudo.position.y = 0.112; env.add(nudo);
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.02), bolsaM); o.position.set(s * 0.025, 0.028, 0); o.rotation.z = -s * 0.5; nudo.add(o); }
    // trapo para limpiar (escena 2)
    const trapo = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.09), new THREE.MeshStandardMaterial({ color: 0x3b7fc4, roughness: 0.9 }));
    trapo.visible = false; E.raiz.add(trapo);
    return { c, ctx: c.getContext('2d'), tex, W, H: Hc, tab, env, s1, s2, b1, b2, nudo, trapo, ultimo: null };
  })();

  // ---------- la pantalla de la tablet ----------
  const MORADO = '#7b4fc4', TINTA = '#26222e';
  function renglones(g, txt, maxW) {
    const out = []; let l = '';
    for (const w of txt.split(' ')) { const p = l ? l + ' ' + w : w; if (g.measureText(p).width > maxW && l) { out.push(l); l = w; } else l = p; }
    if (l) out.push(l); return out;
  }
  function estrellas(g, x, y, n) {
    g.font = '30px Arial';
    for (let i = 0; i < 5; i++) { g.fillStyle = i < n ? '#f2b01e' : '#d4cfdc'; g.fillText('★', x + i * 30, y); }
  }
  function pantalla(modo, k = 1) {
    const clave = modo + ':' + Math.round(k * 60);
    if (U.ultimo === clave) return; U.ultimo = clave;
    const g = U.ctx, W = U.W, H2 = U.H;
    g.fillStyle = '#f4f1fa'; g.fillRect(0, 0, W, H2);
    const cab = (t) => { g.fillStyle = MORADO; g.fillRect(0, 0, W, 38); g.fillStyle = '#fff'; g.font = 'bold 19px Arial'; g.fillText(t, 12, 26); };
    if (modo === 'resena1' || modo === 'resena2') {
      cab('RESEÑA NUEVA');
      g.fillStyle = '#7a7486'; g.font = '14px Arial'; g.fillText(modo === 'resena1' ? 'Pedido #52' : 'Pedido #53  ·  cortesía', 14, 62);
      estrellas(g, 14, 104, 1);
      g.fillStyle = '#e4dbf5'; g.beginPath(); g.roundRect(10, 124, W - 20, modo === 'resena1' ? 74 : 120, 14); g.fill();
      g.fillStyle = TINTA; g.font = 'bold 24px Arial';
      const txt = modo === 'resena1' ? ['Llegaron fríos.'] : ['Llegaron fríos…', 'y faltaron dos.'];
      txt.forEach((l, i) => g.fillText(l, 22, 168 + i * 34));
    } else if (modo === 'respuesta') {
      cab('RESEÑA NUEVA');
      estrellas(g, 14, 72, 1);
      g.fillStyle = '#7a7486'; g.font = '15px Arial'; g.fillText('«Llegaron fríos.»', 14, 98);
      g.fillStyle = MORADO; g.font = 'bold 14px Arial'; g.fillText('TU RESPUESTA:', 14, 124);
      const TXT = 'Mil disculpas, patrón. Pida otra vez y la orden va por la casa… bien calientita.';
      const n = Math.round(TXT.length * Math.min(1, k));
      g.font = '16px Arial'; const ls = renglones(g, TXT.slice(0, n) + (k < 1 && Math.floor(k * 30) % 2 ? '|' : ''), W - 36);
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(10, 132, W - 20, 104, 10); g.fill();
      g.fillStyle = TINTA; ls.slice(-5).forEach((l, i) => g.fillText(l, 18, 154 + i * 19));
      // el teclado (abajo, donde teclea con un dedo)
      g.fillStyle = '#d9d4e2'; g.fillRect(0, 246, W, H2 - 246);
      g.fillStyle = '#ffffff';
      for (let r = 0; r < 4; r++) for (let q = 0; q < (r === 3 ? 1 : 10 - r); q++) {
        const kw = r === 3 ? 120 : 20, x = r === 3 ? 60 : 4 + r * 11 + q * 23;
        g.beginPath(); g.roundRect(x, 254 + r * 24, kw, 19, 3); g.fill();
      }
    } else {   // pedido nuevo
      cab('PEDIDO NUEVO #53');
      g.fillStyle = TINTA; g.font = 'bold 22px Arial'; g.fillText('1 orden surtida', 14, 76);
      g.fillStyle = '#2e9d5a'; g.beginPath(); g.roundRect(14, 90, 112, 28, 14); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 14px Arial'; g.fillText('CORTESÍA', 34, 109);
      g.fillStyle = MORADO; g.font = 'bold 14px Arial'; g.fillText('NOTA DEL CLIENTE:', 14, 150);
      g.fillStyle = '#e4dbf5'; g.beginPath(); g.roundRect(10, 160, W - 20, 96, 14); g.fill();
      g.fillStyle = TINTA; g.font = '21px Arial'; ['Va. Pero ahora sí', 'calientitos, ¿eh?'].forEach((l, i) => g.fillText(l, 22, 196 + i * 30));
    }
    U.tex.needsUpdate = true;
  }
  const tabletEn = (pos, yaw, alto) => ({ c: [pos[0] + Math.sin(yaw) * 0.4, alto, pos[1] + Math.cos(yaw) * 0.4], yaw });

  // ---------- tacos en la mano (uno por personaje; se reutilizan) ----------
  function hacerTaco(R) {
    return R._tacoCal ??= (() => {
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
  const tacoRep = hacerTaco(rep), tacoAlb = hacerTaco(albanil);
  function tacoEnMano(taco, R, s, rumbo, visible, medio = false) {
    taco.visible = visible; if (!visible) return;
    R.root.updateMatrixWorld(true);
    const p = R.arms[s].wr.localToWorld(new THREE.Vector3(0, -0.06, 0.005)); p.y += 0.1;
    taco.position.copy(p); taco.rotation.set(0, rumbo, 0.15 * s);
    taco.scale.set(medio ? 0.55 : 1, 1, 1);
  }

  const nuevo = (pos, yaw) => ({ phase: 0, pos, yaw0: yaw, yaw, look: yaw });
  const P = { chago: nuevo(CH_TAB, 0), rep: nuevo(MOTO.baja, -1.6), alb: nuevo(S_ALB.pos, S_ALB.giro) };
  const limpiar = (p) => { p.reposo = undefined; p.lean = 0; p.nod = 0; p.tilt = 0; p.cara = undefined; p.gesto = undefined; p.arms = undefined; p.mano = undefined; p.smile = undefined; p.browY = undefined; p.browTilt = undefined; p.lid = undefined; p.sentado = undefined; p.sentar = undefined; };
  const GIRO_MOTO = -Math.PI / 2 + 0.3;
  let frameNo = 0;
  // dónde está el paquete en cada momento (base de la charola y su giro); lo llena simulate()
  const paq = { pos: [TAPA[0], TAPA_Y, TAPA[1]], giro: 0, visible: false };

  function simulate(t, dt) {
    const habla = quienHabla(LINES, t, 0.3);
    const e2 = escena2(t);
    const aMesa = (p) => mirarA(p, S_ALB.pos);

    // ---------------- CHAGO ----------------
    const pc = P.chago; limpiar(pc);
    const aRepisa = mirarA(CH_TAB, [REPISA_MORADA[0], REPISA_MORADA[2]]);
    // la tablet en la mano: de la primera reseña al pedido nuevo (escena 1) y la segunda reseña (escena 2)
    const conTablet = (!e2 && entre(t, TI.toma1 + 0.3, TI.deja + 0.15)) || (e2 && t >= TI.toma3 + 0.3);
    const enVapor = !e2 && entre(t, TI.deja + 0.5, T('08').t0);
    pc.pos = enVapor ? CH_VAP : CH_TAB; pc.yaw = 0; pc.look = 0; pc.smile = 0.55;
    if (!e2 && t >= T('08').t0) { pc.pos = CH_VAP; }
    // toma la tablet de la repisa
    const tomaT = e2 ? TI.toma3 : TI.toma1, suenaT = e2 ? TI.suena3 : TI.suena1;
    if (entre(t, suenaT, tomaT + 0.45)) { pc.yaw = aRepisa; pc.look = aRepisa; if (t >= suenaT + 0.35) pc.mano = { 1: { punto: REPISA_MORADA } }; }
    const yc = chago.root.rotation.y, tb = tabletEn(xz(chago), yc, chago.alturaCabeza - 0.6);
    const der = [Math.cos(yc), -Math.sin(yc)];
    const ab = (s, k) => [tb.c[0] + der[0] * s - Math.sin(yc) * 0.05, tb.c[1] - 0.05 + k, tb.c[2] + der[1] * s - Math.cos(yc) * 0.05];
    const tecleando = !e2 && entre(t, T('03').aud, T('03').end);
    if (conTablet) {
      pc.nod = 0.42; pc.gesto = false;
      pc.mano = { [-1]: { punto: ab(-0.12, 0) }, 1: { punto: ab(0.12, 0) } };
      if (tecleando) {   // teclea con un dedo, abajo a la derecha (el teclado)
        const tap = Math.max(0, Math.sin(t * Math.PI * 2 / 0.36));
        const n = [Math.sin(yc) * Math.cos(0.85), Math.sin(0.85), Math.cos(yc) * Math.cos(0.85)];   // hacia afuera de la pantalla
        const q = [tb.c[0] + der[0] * (0.03 + 0.03 * Math.sin(t * 2.3)), tb.c[1] - 0.07, tb.c[2] + der[1] * (0.03 + 0.03 * Math.sin(t * 2.3))];
        pc.mano[1] = { punto: [q[0] + n[0] * (0.05 + 0.04 * tap), q[1] + n[1] * (0.05 + 0.04 * tap), q[2] + n[2] * (0.05 + 0.04 * tap)] };
        pc.lid = 0.2; pc.smile = 0.15; pc.browY = 0.03; pc.tilt = 0.06;   // muy digno
      }
    }
    // escena 1: reacciones
    if (!e2) {
      if (entre(t, T('01').aud, T('01').aud + 1.9)) { pc.smile = 0.6; }
      if (entre(t, T('01').aud + 1.9, T('02').t0)) { pc.smile = -0.35; pc.browY = 0.1; pc.browTilt = -0.05; }   // ¿fríos? ¿mis tacos?
      if (entre(t, T('01').aud + 2.6, T('02').t0)) { pc.nod = 0; pc.tilt = 0.08; }
      if (entre(t, T('02').t0, T('03').aud)) { pc.nod = 0.1; pc.look = aMesa(CH_TAB); pc.smile = -0.2; pc.lid = 0.35; pc.browY = -0.02; }
      if (entre(t, TI.suena2 - 0.1, TI.suena2 + 0.6)) { pc.browY = 0.06; pc.smile = 0.3; }
      if (entre(t, T('04').aud, T('04').aud + 2.2)) { pc.smile = 0.25; }
      if (entre(t, T('04').aud + 2.2, TI.deja + 0.5)) { pc.smile = 0.75; pc.browY = 0.06; pc.nod = 0; pc.lean = 0.05; }   // ¡ahorita mismo!
      if (entre(t, TI.deja, TI.deja + 0.5)) { pc.yaw = aRepisa; pc.look = aRepisa; pc.mano = { 1: { punto: REPISA_MORADA } }; }
      // 05: sirve los tacos y envuelve la orden
      const aTapa = mirarA(CH_VAP, TAPA);
      if (entre(t, TI.abre - 0.3, T('05').t1)) { pc.yaw = 0.05; pc.look = aTapa; pc.nod = 0.35; pc.gesto = false; pc.cara = 'concentrado'; pc.smile = 0.3; }
      if (entre(t, TI.abre - 0.3, TI.abre + 0.25)) pc.mano = { [-1]: { punto: [INSERTO[0], H + 0.16, INSERTO[1] + 0.12] } };   // levanta la tapa
      const t0t = TI.tacos[0] - 0.25, t4t = TI.tacos[4] + 0.1;
      if (entre(t, t0t, t4t)) {
        const i = Math.max(0, Math.min(4, Math.floor((t - t0t) / 0.3))), u = ((t - t0t) / 0.3) % 1;
        pc.mano = { 1: { punto: u < 0.45 ? [INSERTO[0], H + 0.2, INSERTO[1]] : [TAPA[0] - 0.08 + i * 0.035, TAPA_Y + 0.17, TAPA[1]] } };
        pc.look = u < 0.45 ? mirarA(CH_VAP, INSERTO) : aTapa;
      }
      const envolver = (tt) => entre(t, tt - 0.25, tt + 0.2);
      if (envolver(TI.serv1) || envolver(TI.serv2) || envolver(TI.bolsa1) || envolver(TI.bolsa2)) pc.mano = { [-1]: { punto: [TAPA[0] - 0.1, TAPA_Y + 0.2, TAPA[1] + 0.02] }, 1: { punto: [TAPA[0] + 0.1, TAPA_Y + 0.2, TAPA[1] + 0.02] } };
      if (entre(t, TI.nudo - 0.25, TI.nudo + 0.35)) pc.mano = { 1: { punto: [TAPA[0] - 0.02, TAPA_Y + 0.27, TAPA[1]] }, [-1]: { punto: [TAPA[0] + 0.03, TAPA_Y + 0.27, TAPA[1]] } };
      if (entre(t, TI.palmadas, T('05').t1)) {   // palmaditas, con cariño
        const k = Math.max(0, Math.sin((t - TI.palmadas) * Math.PI * 2 / 0.55));
        pc.mano = { 1: { punto: [TAPA[0] + 0.02, TAPA_Y + 0.21 + 0.06 * k, TAPA[1]] } };
        pc.cara = undefined; pc.smile = 0.9; pc.lid = 0.3; pc.tilt = 0.12; pc.browTilt = 0.25;
      }
      // 06-07: el repartidor; levanta el paquete y se lo pasa
      if (entre(t, T('05').t1, TI.levanta)) { pc.look = t > TI.camina ? mirarA(CH_VAP, xz(rep)) : aTapa; pc.smile = 0.7; }
      const PASE = [0.8, H + 0.36, -0.18];
      if (entre(t, TI.levanta, TI.recibe + 0.1)) {
        const u = rampa(t, TI.levanta + 0.1, TI.pasa - TI.levanta - 0.2);
        pc.mano = { 1: { punto: [lerp(TAPA[0], PASE[0], u), lerp(TAPA_Y + 0.29, PASE[1], u), lerp(TAPA[1], PASE[2], u)] } };
        pc.lean = 0.28 * u; pc.look = u < 0.4 ? aTapa : mirarA(CH_VAP, xz(rep)); pc.nod = 0.1; pc.gesto = false;
        paq.chago = [lerp(TAPA[0], PASE[0], u), lerp(TAPA_Y, PASE[1] - 0.17, u), lerp(TAPA[1], PASE[2], u)];
      }
      if (entre(t, T('07').t0, T('08').t0)) { pc.smile = 0.6; pc.browY = 0.05; if (t > TI.recibe + 0.1) pc.gesto = undefined; }
      if (entre(t, TI.recibe + 0.1, T('07').t1)) { pc.arms = { [-1]: kf(t, [[0, [0.25, -0.1, 0]], [TI.recibe + 0.3, [-1.5, -0.25, 0.05]]]) }; }   // ¡vuélele! (apunta a la calle)
      if (t >= T('08').t0) { pc.look = mirarA(CH_VAP, xz(rep)); pc.smile = 0.5; }
      if (entre(t, TI.voltea, T('10').t0)) { pc.smile = 0.1; pc.browTilt = 0.2; pc.browY = 0.03; }
      if (entre(t, T('10').t0, T('11').t0)) { pc.smile = -0.1; pc.browTilt = 0.35; pc.browY = 0.06; pc.reposo = 'cintura'; }
      if (entre(t, T('11').t0, T('12').t0)) { pc.gesto = 'cabeza'; pc.lean = 0.12; pc.browY = 0.1; pc.browTilt = 0.5; pc.smile = -0.5; }
      if (t >= T('12').t0) { pc.cara = 'harto'; pc.reposo = 'cintura'; }
    } else {
      // escena 2: limpia las tapas; suena la tablet; la lee; voltea despacio a la mesa
      if (t < TI.suena3 + 0.3) {
        const a = (t - TI.tarde) * 5;
        pc.mano = { 1: { punto: [0.72 + 0.1 * Math.cos(a), TAPA_Y + 0.13, -0.5 + 0.05 * Math.sin(a)] } };
        pc.look = mirarA(CH_TAB, [0.72, -0.5]); pc.nod = 0.35; pc.smile = 0.3; pc.gesto = false;
      }
      if (conTablet) { pc.smile = 0; pc.lid = 0.15; }
      if (entre(t, T('13').aud, T('13').end + 0.2)) { pc.lid = 0.5; pc.smile = -0.3; pc.browY = -0.01; }
      if (t >= T('13').end + 0.2) { pc.lid = 0.55; pc.smile = -0.35; pc.gesto = false; }
      if (t >= TI.gira) {   // voltea despacio a la mesa, con la tablet en la mano
        const u = rampa(t, TI.gira, 1.2), aM = aMesa(CH_TAB);
        pc.look = lerp(0, aM, u); pc.yaw = lerp(0, aM * 0.45, u); pc.nod = lerp(0.42, 0.05, u);
        pc.lid = 0.6; pc.smile = -0.4; pc.browY = -0.03;
      }
    }
    continuo(pc);
    const pov = !!(plano(t) && plano(t).pov);   // en el plano subjetivo, sin cabeza, cuello ni brazos (no tapan la pantalla)
    chago.head.parent.visible = !pov; chago.arms[1].sh.visible = !pov; chago.arms[-1].sh.visible = !pov;
    animHuman(chago, 'chago', t, dt, frameNo, pc);

    // la tablet: en la repisa hasta que la toma; luego en su mano
    tabletMorada.visible = !conTablet;
    if (conTablet) {
      const yb = chago.root.rotation.y, tc = tabletEn(xz(chago), yb, chago.alturaCabeza - 0.6);
      U.tab.visible = true; U.tab.position.set(...tc.c); U.tab.rotation.set(-0.85, yb + Math.PI, 0, 'YXZ');   // enfrente del pecho, la pantalla hacia su cara
      if (e2) pantalla('resena2');
      else if (t < T('03').aud) pantalla('resena1');
      else if (t < TI.pedido) pantalla('respuesta', (t - T('03').aud) / (T('03').end - T('03').aud - 0.2));
      else pantalla('pedido');
    } else U.tab.visible = false;
    // el trapo (escena 2)
    U.trapo.visible = e2 && t < TI.suena3 + 0.35;
    if (U.trapo.visible) { chago.root.updateMatrixWorld(true); const p = chago.arms[1].wr.localToWorld(new THREE.Vector3(0, -0.09, 0.02)); U.trapo.position.set(p.x, TAPA_Y + 0.02, p.z); U.trapo.rotation.set(0, t * 0.7, 0); }

    // ---------------- REPARTIDOR 2: llega en moto, recibe el paquete y se sienta con el albañil ----------------
    const pr = P.rep; limpiar(pr);
    const M = E.motos[1], vis = t >= TI.arranca && !e2;
    M.root.visible = vis; rep.root.visible = vis;
    if (vis) M.recorrido(t, [[TI.arranca, 12, MOTO.park[1] + 0.3, -Math.PI / 2], [TI.estaciona, MOTO.park[0], MOTO.park[1], GIRO_MOTO]]);
    const aChago = mirarA(REP, CH_VAP);
    let carga = false;   // carga el paquete con las dos manos
    if (!vis) pr.pos = MOTO.baja;
    else if (t < TI.camina) {   // en la moto y luego se baja
      const as = M.asiento(), baja = ease((t - TI.estaciona) / BAJARSE);
      pr.sentado = as.alto; pr.sentar = 1 - baja; pr.pos = [lerp(as.pos[0], MOTO.baja[0], baja), lerp(as.pos[1], MOTO.baja[1], baja)];
      pr.yaw = as.giro; pr.look = as.giro;
      if (baja < 0.5) { M.root.updateWorldMatrix(true, false); const puno = (sx) => M.root.localToWorld(new THREE.Vector3(sx * 0.3, 1.07, 0.5)).toArray(); pr.mano = { 1: { punto: puno(1) }, [-1]: { punto: puno(-1) } }; }
      if (baja >= 1) pr.sentado = undefined;
    } else if (t < TI.sale) {   // camina al mostrador y espera
      const c = caminar(MOTO.camino, TI.camina, VEL, t);
      pr.pos = c.pos; pr.yaw = c.caminando ? c.rumbo : Math.PI; pr.look = c.caminando ? c.rumbo : aChago; pr.smile = 0.6;
      if (!c.caminando) {
        if (entre(t, TI.pasa - 0.45, TI.recibe + 0.2)) { pr.mano = { [-1]: { punto: [0.72, H + 0.25, -0.12] }, 1: { punto: [0.9, H + 0.25, -0.12] } }; pr.lean = 0.25; pr.look = mirarA(REP, [0.8, -0.2]); pr.nod = 0.25; }
        if (t >= TI.recibe + 0.2) { carga = true; pr.arms = { 1: [-0.6, 0.12, -1.15], [-1]: [-0.6, -0.12, -1.15] }; }
        if (entre(t, T('08').t0, TI.voltea)) pr.nod = 0.15;   // «Sale.»
        if (t >= TI.voltea) { pr.look = aMesa(REP); pr.yaw = Math.PI + (aMesa(REP) - Math.PI) * 0.4; pr.smile = 1; pr.browY = 0.06; }
      }
    } else if (t < TI.enSilla) {   // con el paquete, a la mesa
      const c = caminar(A_MESA, TI.sale, VEL_MESA, t);
      pr.pos = c.pos; pr.yaw = c.rumbo; pr.look = c.rumbo; pr.smile = 0.8; carga = true;
      pr.arms = { 1: [-0.6, 0.12, -1.15], [-1]: [-0.6, -0.12, -1.15] };
    } else {   // se sienta, pone el paquete en la mesa, lo abre y come
      const k = rampa(t, TI.enSilla, 0.6), fin = A_MESA.at(-1);
      pr.sentado = S_REP.alto; pr.sentar = k; pr.pos = [lerp(fin[0], S_REP.pos[0], k), lerp(fin[1], S_REP.pos[1], k)];
      pr.yaw = S_REP.giro; pr.look = S_REP.giro; pr.smile = 0.8;
      if (t < TI.enMesa) { carga = true; pr.arms = { 1: [-0.6, 0.12, -1.15], [-1]: [-0.6, -0.12, -1.15] }; }
      const sobre = (dx, dz, dy = 0.17) => [MESA_REP[0] + dx, HM + dy, MESA_REP[1] + dz];
      if (entre(t, TI.enMesa - 0.15, TI.abre2 + 0.75)) { pr.mano = { 1: { punto: sobre(-0.1, 0.05) }, [-1]: { punto: sobre(0.1, 0.05) } }; pr.look = mirarA(S_REP.pos, MESA_REP); pr.nod = 0.35; pr.lean = 0.15; }
      if (entre(t, TI.abre2, TI.abre2 + 0.75)) { const w = Math.sin((t - TI.abre2) * 18) * 0.04; pr.mano = { 1: { punto: sobre(-0.1 + w, 0.03, 0.2) }, [-1]: { punto: sobre(0.1 - w, 0.03, 0.2) } }; }
      if (entre(t, TI.abre2 + 0.75, T('12').t0)) { pr.look = mirarA(S_REP.pos, CH_VAP); pr.smile = 0.7; }
      if (t >= T('11').t0 && t < T('12').t0) { pr.look = mirarA(S_REP.pos, CH_VAP); pr.smile = 0.6; pr.browY = 0.05; }
      // 12: toma un taco, le da una mordida y le pasa otro al albañil
      if (t >= T('12').t0) {
        pr.look = t < T('12').aud ? mirarA(S_REP.pos, MESA_REP) : mirarA(S_REP.pos, CH_VAP);
        if (entre(t, TI.taco1 - 0.3, TI.taco1 + 0.1)) pr.mano = { [-1]: { punto: sobre(0.05, 0, 0.15) } };
        const cR = cabezaS(rep, -0.02), f = [Math.sin(S_REP.giro), Math.cos(S_REP.giro)];
        const boca = [cR.x + f[0] * 0.2, cR.y - 0.2, cR.z + f[1] * 0.2], reposoT = [S_REP.pos[0] + 0.12, HM + 0.24, S_REP.pos[1] - 0.32];
        if (t >= TI.taco1 + 0.1) {
          const mord = [TI.muerde, TI.muerde + 2.6, TI.muerde + 4.2, TI.muerde + 5.7];
          let kb = 0; for (const m of mord) kb = Math.max(kb, Math.sin(Math.min(1, Math.max(0, (t - m + 0.35) / 0.9)) * Math.PI));
          pr.mano = { ...(pr.mano ?? {}), [-1]: { punto: [lerp(reposoT[0], boca[0], kb), lerp(reposoT[1], boca[1], kb), lerp(reposoT[2], boca[2], kb)] } };
          pr.nod = 0.1 * kb; pr.lid = 0.3 * kb;
        }
        if (entre(t, TI.taco2 - 0.3, TI.taco2 + 0.05)) pr.mano = { ...(pr.mano ?? {}), 1: { punto: sobre(-0.05, 0, 0.15) } };
        if (entre(t, TI.taco2 + 0.05, TI.pasaAlb + 0.3)) { pr.mano = { ...(pr.mano ?? {}), 1: { punto: [MESA[0] - 0.32, HM + 0.28, MESA[1] + 0.38] } }; pr.look = aMesa(S_REP.pos); }
        if (entre(t, TI.pasaAlb + 0.3, T('12').end)) { pr.smile = 0.9; pr.gesto = false; }
        if (t >= T('12').end) { pr.look = aMesa(S_REP.pos); pr.smile = 1; pr.lid = 0.25; pr.nod = 0.05 * Math.sin(t * 7) + pr.nod; pr.gesto = false; }   // platican a gusto
      }
    }
    continuo(pr); animHuman(rep, 'repartidor2', t, dt, frameNo, pr);
    tacoEnMano(tacoRep, rep, -1, S_REP.giro + Math.PI / 2, !e2 && t >= TI.taco1 + 0.1);

    // ---------------- ALBAÑIL: sentado en la mesa ----------------
    const pa = P.alb; limpiar(pa);
    pa.pos = S_ALB.pos; pa.sentado = S_ALB.alto; pa.yaw = S_ALB.giro; pa.reposo = 'muslos'; pa.smile = 0.7;
    pa.look = habla === 'chago' || (!e2 && t < T('06').t0) ? mirarA(S_ALB.pos, CH_TAB) : mirarA(S_ALB.pos, xz(rep));
    if (e2) pa.look = S_ALB.giro - 0.25;
    const cA = cabezaS(albanil, -0.02), fA = [Math.sin(S_ALB.giro), Math.cos(S_ALB.giro)];
    const enMesa = [MESA[0] - 0.42, HM + 0.2, MESA[1] + 0.18];
    const bocaA = [cA.x + fA[0] * 0.2, cA.y - 0.2, cA.z + fA[1] * 0.2];
    const conTacoA = t < T('07').t0 || t >= TI.pasaAlb + 0.15;   // se acaba su taco mientras la cámara está en el mostrador
    let kbA = 0;
    if (conTacoA && !(entre(t, T('02').aud - 0.3, T('02').end)) && !(entre(t, T('09').aud - 0.3, T('09').end)) && t < TI.congela) {
      const per = e2 ? 2.4 : 4.2, ph = ((t + 0.7) % per) / per;
      kbA = Math.sin(Math.min(1, ph / 0.35) * Math.PI);
    }
    if (conTacoA) pa.mano = { [-1]: { punto: [lerp(enMesa[0], bocaA[0], kbA), lerp(enMesa[1], bocaA[1], kbA), lerp(enMesa[2], bocaA[2], kbA)] } };
    pa.nod = 0.1 * kbA;
    if (entre(t, T('02').t0, T('03').t0)) { pa.smile = 1; pa.lid = 0.2; pa.browY = 0.05; }
    if (entre(t, TI.voltea, T('10').t0)) { pa.smile = 1; pa.browY = 0.06; }
    if (entre(t, T('09').t0, T('09').end + 0.4)) {   // «¡Siéntate tantito!»: señala la silla
      pa.arms = { 1: kf(t, [[0, [0.25, 0.1, 0]], [T('09').aud + 0.2, [-1.25, 0.75, -0.05]]]) };
    }
    if (entre(t, TI.pasaAlb - 0.25, TI.pasaAlb + 0.15)) pa.mano = { [-1]: { punto: [MESA[0] - 0.36, HM + 0.27, MESA[1] + 0.34] } };   // recibe el taco
    if (!e2 && t >= TI.pasaAlb + 0.15) { pa.smile = 1; pa.lid = 0.2; }
    if (e2) {
      pa.smile = 0.75; pa.lid = 0.25;
      if (t >= TI.congela) { pa.cara = 'yonofui'; pa.smile = 0; pa.look = mirarA(S_ALB.pos, CH_TAB); }
      if (t >= TI.esconde) { pa.mano = undefined; pa.arms = { [-1]: kf(t, [[0, [-0.6, -0.1, -0.9]], [TI.esconde + 0.1, [0.85, -0.18, -1.05]]]) }; }   // detrás de la espalda
    }
    continuo(pa); animHuman(albanil, 'albanil', t, dt, frameNo, pa);
    tacoEnMano(tacoAlb, albanil, -1, S_ALB.giro + Math.PI / 2, conTacoA, e2);

    // ---------------- el paquete (charola 0 + envoltura) ----------------
    const tacosFuera = [0, 1, 2, 3, 4].map(i => 1 - rampa(t, TI.tacos[i] + 0.05, 0.2));
    if (!e2 && t >= TI.taco1 + 0.1) tacosFuera[0] = 1;
    if (!e2 && t >= TI.taco2 + 0.05) tacosFuera[1] = 1;
    paq.visible = !e2 && t >= TI.charola;
    paq.giro = 0;
    if (t < TI.levanta + 0.1) paq.pos = [TAPA[0], TAPA_Y, TAPA[1]];
    else if (t < TI.pasa) paq.pos = paq.chago ?? [TAPA[0], TAPA_Y, TAPA[1]];
    else if (t < TI.enMesa) {
      rep.root.updateMatrixWorld(true);
      const a = rep.arms[1].wr.getWorldPosition(new THREE.Vector3()), b = rep.arms[-1].wr.getWorldPosition(new THREE.Vector3());
      const yr = rep.root.rotation.y;
      const enRep = [(a.x + b.x) / 2 + Math.sin(yr) * 0.06, (a.y + b.y) / 2 - 0.07, (a.z + b.z) / 2 + Math.cos(yr) * 0.06];
      const u = carga || t >= TI.recibe ? rampa(t, TI.pasa, TI.recibe - TI.pasa) : 0;
      const de = paq.chago ?? enRep;
      paq.pos = [lerp(de[0], enRep[0], u), lerp(de[1], enRep[1], u), lerp(de[2], enRep[2], u)];
      paq.giro = lerp(0, yr - Math.PI, u);
    } else { paq.pos = [MESA_REP[0], HM, MESA_REP[1]]; paq.giro = 0; }
    if (paq.visible) { E.charolas.colocar(0, ...paq.pos, paq.giro); E.charolas.tacos(0, { fuera: tacosFuera }); } else E.charolas.ocultar(0);
    // la envoltura: aparece capa por capa y desaparece al abrirla
    const abre = rampa(t, TI.abre2, 0.6);
    const capa = (m, tt, sube) => { const k = rampa(t, tt - 0.2, 0.3); m.visible = k > 0.01; if (sube) { m.scale.set(1, Math.max(0.01, k), 1); m.position.y = (m.geometry.parameters.height * Math.max(0.01, k)) / 2; } else { m.position.y = m.userData.y0 + 0.12 * (1 - k); } return k; };
    const kAbre = 1 - abre;
    U.env.visible = paq.visible && kAbre > 0.02;
    if (U.env.visible) {
      U.env.position.set(...paq.pos); U.env.rotation.set(0, paq.giro, 0);
      capa(U.s1, TI.serv1, false); capa(U.s2, TI.serv2, false); capa(U.b1, TI.bolsa1, true); capa(U.b2, TI.bolsa2, true);
      const kn = rampa(t, TI.nudo - 0.15, 0.3); U.nudo.visible = kn > 0.01; U.nudo.scale.setScalar(Math.max(0.01, kn));
      U.env.scale.set(1, Math.max(0.02, kAbre), 1);
    }
    // la charola del albañil (ya sin tacos al llegar el repartidor)
    E.charolas.colocar(1, MESA_ALB[0], HM, MESA_ALB[1], Math.PI / 2);
    E.charolas.tacos(1, { fuera: t < T('07').t0 ? [1, 1, 0, 0, 1] : [1, 1, 1, 1, 1] });
    for (let i = 2; i < 6; i++) E.charolas.ocultar(i);

    // ---------------- tablets, vaporera y luz ----------------
    E.tablets.sonar(1, TI.suena1, 2.4);
    E.tablets.sonar(1, TI.suena2, 2.0);
    E.tablets.sonar(1, TI.suena3, 2.0);
    for (let i = 0; i < E.vaporera.n; i++) E.vaporera.abrir(i, 0);
    E.vaporera.abrir(0, e2 ? 0 : rampa(t, TI.abre, 0.35) * (1 - rampa(t, TI.tacos[4] + 0.35, 0.35)));
    E.vaporera.vapor(1);
    E.plancha.tostado(0.5);
    const pl = plano(t);
    E.luzComida(pl && pl.comida ? 1 : 0.4);
    E.tele.luz(0.3);
    E.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras (formato vertical) ----------------
  const SHOTS = [];
  const SH_ = (a, b, f, fov, extra = {}) => SHOTS.push({ a, b, f, fov, ...extra });
  const plano = (t) => SHOTS.find(x => t >= x.a && t < x.b);
  const general = (p) => [V3([0.4 - 0.3 * p, 1.75, 7.8 - 0.5 * p]), V3([-0.2, 1.2, 0.0])];
  const chagoCam = (lejos = 1) => (p) => [V3([lerp(-1.1, -0.75, 1 - lejos), 1.55, lerp(1.45, 2.3, lejos) - 0.15 * p]), cabeza(chago).add(V3([0, -0.35, 0]))];
  const tabletCam = () => {   // lo que ve Chago: de frente a la pantalla, a 28 cm
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(U.tab.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(U.tab.quaternion);
    const c = U.tab.position.clone().addScaledVector(up, -0.012);
    return [c.clone().addScaledVector(n, 0.28), c];
  };
  const albCam = (dist = 1) => () => { const c = cabezaS(albanil, 0.05); return [V3([lerp(-1.3, -0.6, dist), 1.55, lerp(1.2, 1.25, dist)]), c.add(V3([0, -0.3, 0]))]; };
  const sirveCam = (p) => [V3([0.95 + 0.03 * p, TAPA_Y + 0.95, -0.02 - 0.04 * p]), V3([TAPA[0] - 0.14, TAPA_Y + 0.05, TAPA[1]])];   // de frente, un poco desde arriba
  const motoCam = () => { const x = E.motos[1].root.position.x; return [V3([Math.max(1.6, x - 1.1), 1.7, 8.2]), V3([Math.max(1.4, x - 0.6), 1.0, 2.0])]; };
  const repCam = () => [V3([1.35, 2.2, -1.9]), cabeza(rep).add(V3([0, -0.3, 0]))];   // desde dentro del puesto
  const paseCam = (p) => [V3([-0.75 - 0.05 * p, 1.7, 1.0]), V3([0.75, 1.25, -0.35])];      // de lado: Chago le pasa el paquete
  const caminaCam = () => { const x = Math.max(-2.85, rep.root.position.x - 0.2); return [V3([-1.4, 1.7, 6.6]), V3([x, 1.15, 1.5])]; };
  const mesaCam = (p) => [V3([-1.75 - 0.06 * p, 1.65, -1.25]), V3([-3.3, 1.15, 1.4])];   // la mesa de tres cuartos: los dos de frente
  const remateCh = () => [V3([-0.8, 1.55, 1.6]), cabeza(chago).add(V3([0, -0.33, 0]))];
  SH_(0, TI.toma1 + 0.6, general, 46);
  SH_(TI.toma1 + 0.6, T('01').aud + 2.3, tabletCam, 54, { pov: true });
  SH_(T('01').aud + 2.3, T('01').t1, chagoCam(0.6), 40);
  SH_(T('02').t0, T('02').t1, albCam(1), 44);
  SH_(T('03').t0, T('03').aud + 0.9, chagoCam(0.6), 40);
  SH_(T('03').aud + 0.9, T('03').t1, tabletCam, 54, { pov: true });
  SH_(T('03').t1, TI.pedido + 0.1, chagoCam(0.6), 40);
  SH_(TI.pedido + 0.1, T('04').aud + 2.2, tabletCam, 54, { pov: true });
  SH_(T('04').aud + 2.2, T('04').t1, chagoCam(1), 40);
  SH_(T('04').t1, TI.palmadas - 0.2, sirveCam, 44, { comida: true });
  SH_(TI.palmadas - 0.2, T('05').t1, chagoCam(0.4), 40);
  SH_(T('06').t0, TI.camina + 1.0, motoCam, 46);
  SH_(TI.camina + 1.0, T('06').t1, repCam, 44);
  SH_(T('07').t0, T('07').t1, paseCam, 46);
  SH_(T('08').t0, T('08').t1, repCam, 44);
  SH_(T('09').t0, T('09').t1, albCam(1), 44);
  SH_(T('10').t0, TI.enSilla + 0.1, caminaCam, 46);
  SH_(TI.enSilla + 0.1, T('10').t1, mesaCam, 50);
  SH_(T('11').t0, T('11').t1, chagoCam(0.6), 40);
  SH_(T('12').t0, TI.tarde, mesaCam, 50);
  SH_(TI.tarde, TI.toma3 + 0.55, chagoCam(1), 40);
  SH_(TI.toma3 + 0.55, T('13').aud + 1.4, tabletCam, 54, { pov: true });
  SH_(T('13').aud + 1.4, TI.gira + 1.1, chagoCam(0.6), 40);
  SH_(TI.gira + 1.1, TI.esconde + 2.4, albCam(1), 45);
  SH_(TI.esconde + 2.4, DUR + 1, remateCh, 40);
  return { simulate, shots: SHOTS };
}
