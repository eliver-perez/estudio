// Coreografía de «¿Dónde dejé las llaves?» (mundo casa). Escena única: la sala de día, la de siempre.
// El papá, apurado, busca las llaves en el sillón… con las llaves colgando de su mano derecha (el público las ve, él no).
// Se para frente a la mesita y le habla a Alexia; ella crea el recordatorio al pie de la letra. La niña, sentada en el
// sillón, ve todo como partido de tenis y al final pregunta qué trae en la mano. El papá baja las manos, ve las llaves
// (close-up), oye a Alexia («¿Te lo recuerdo mañana también?»), la mira y se va por la puerta de entrada sin decir nada.
// Remate: Alexia sonriendo y la niña, atrás, que se encoge de hombros. La mamá, el niño y Claude no salen.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).

// ---------- lugares (también los usa tiempos()) ----------
const P_BUSCA = [-0.55, -2.15];                 // frente al cojín izquierdo del sillón, agachado buscando
const P_HABLA = [-1.05, -0.95];                // atrás a la izquierda de la mesita, de frente a Alexia
const P_RUTA = [[-1.05, -0.95], [1.5, -1.55], [2.25, -2.55]];   // a la puerta de entrada, por fuera del sillón
const P_PUERTA = [2.25, -2.55], P_AFUERA = [2.3, -4.7];
const VEL = 1.5;                                 // va tarde: camina rápido
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

// Los tiempos que también usa sonidos.mjs (todos salen de las líneas).
export function tiempos(T) {
  const VOLTEA = T('01').t0 + 0.15;                          // deja de buscar y va hacia la mesita
  const CAMINA_1 = VOLTEA + 0.35, LLEGA_1 = CAMINA_1 + Math.hypot(P_HABLA[0] - P_BUSCA[0], P_HABLA[1] - P_BUSCA[1]) / 1.05;
  const MANOS_CABEZA = T('07').aud - 0.12;                   // «¡No!»: las manos a la cabeza (las llaves junto a la oreja)
  const BAJA = T('08').end + 0.1;                            // baja las manos y se ve la mano
  const VE_LLAVES = T('08').t1 + 0.65;                       // close-up de las llaves
  const REM = T('09').t1;                                    // remate: la mira…
  const CAMINA_2 = REM + 1.0;                                // …se da la vuelta y se va
  const LLEGA_PUERTA = CAMINA_2 + largo(P_RUTA) / VEL;
  const ABRE = LLEGA_PUERTA - 0.05;                          // abre la puerta (con la mano de las llaves)
  const SALE = ABRE + 0.35;                                  // cruza la puerta
  const CIERRA = SALE + 1.35 / VEL + 0.1;                    // ya bien afuera (z ≈ −3.9): la puerta se cierra
  const FINAL = CIERRA + 0.45;                               // corte a Alexia sonriendo y la niña que se encoge de hombros
  return { VOLTEA, CAMINA_1, LLEGA_1, MANOS_CABEZA, BAJA, VE_LLAVES, REM, CAMINA_2, LLEGA_PUERTA, ABRE, SALE, CIERRA, FINAL };
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, clamp, lerp, sp, kf, animHuman, animBocina } = anim;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => !l.junto && t >= l.t0 && t < l.t1);
  const quien = (t) => { const l = sayAt(t); return l ? l.who : null; };
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const dist2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const S = set.sala;
  mama.root.visible = false; nino.root.visible = false; cl.root.visible = false;   // no salen en este episodio

  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, ASIENTO = S.puntos.alturaAsiento;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]);
  const N_POS = [0.74, -2.6];                     // la niña, sentada en el cojín derecho del sillón
  const aAlexia = (p) => yawTo2(p, MESA);
  const Y_HABLA = yawTo2(P_HABLA, MESA) * 0.6;   // hacia dónde queda su cuerpo frente a la mesita
  const manoVer = () => {   // la mano derecha frente al pecho, para verse las llaves
    const f = [Math.sin(Y_HABLA), Math.cos(Y_HABLA)], d = [-f[1], f[0]];   // al frente y a su derecha (+x local)
    return [P_HABLA[0] + f[0] * 0.55 + d[0] * 0.1, papa.alturaCabeza - 0.4, P_HABLA[1] + f[1] * 0.55 + d[1] * 0.1];
  };
  const TI = tiempos(T);
  const { VOLTEA, CAMINA_1, LLEGA_1, MANOS_CABEZA, BAJA, VE_LLAVES, REM, CAMINA_2, LLEGA_PUERTA, ABRE, SALE, CIERRA, FINAL } = TI;

  // ---------- las llaves (una sola vez: la coreografía se vuelve a crear cuando el tiempo regresa) ----------
  // Un aro con tres llaves y un llavero rojo, colgando del puño derecho del papá. Un poco más grandes que unas de verdad,
  // para que se lean en el video vertical. Cuelgan derechas y se columpian con el movimiento de la mano.
  const llaves = papa._llaves ??= (() => {
    const g = new THREE.Group();
    const met = (c, r = 0.28) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.85 });
    const plat = met(0xd3d6db), oro = met(0xdcb24c, 0.3);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0035, 8, 28), plat); aro.position.y = -0.024; g.add(aro);
    const piezas = [];
    const colgar = (giro, hacer) => { const p = new THREE.Group(); p.position.y = -0.046; p.rotation.z = giro; g.add(p); hacer(p); piezas.push({ p, giro }); };
    const llave = (mat, cabeza) => (p) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.006), cabeza ?? mat); c.position.y = -0.02; p.add(c);
      const hoyo = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.002, 6, 14), mat); hoyo.position.set(0, -0.01, 0.0035); p.add(hoyo);
      const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.004), mat); hoja.position.y = -0.072; p.add(hoja);
      for (const [y, h] of [[-0.06, 0.008], [-0.078, 0.011], [-0.096, 0.007]]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.008, h, 0.004), mat); d.position.set(0.009, y, 0); p.add(d); }
    };
    colgar(-0.38, llave(plat));
    colgar(0.05, llave(oro));
    colgar(0.42, llave(plat, new THREE.MeshStandardMaterial({ color: 0x2f6fd6, roughness: 0.5 })));
    colgar(-0.05, (p) => {   // el llavero: una plaquita roja
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.062, 0.014), new THREE.MeshStandardMaterial({ color: 0xe0453a, roughness: 0.45 }));
      f.position.set(0, -0.046, -0.012); p.add(f);
    });
    g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    papa.arms[1].wr.add(g); g.position.set(0, -0.115, 0.01); g.scale.setScalar(1.3);
    return { g, piezas, prev: null };
  })();
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _w = new THREE.Vector3();
  function colgarLlaves(t, dt, rumbo) {   // derechas (hacia abajo) con un columpio según la velocidad de la mano
    papa.root.updateMatrixWorld(true);
    // el aro cuelga justo abajo del puño (y un poco al frente), sea cual sea el giro de la mano: así nunca se mete en el puño
    const wr = papa.arms[1].wr, ancla = wr.localToWorld(new THREE.Vector3(0, -0.06, 0.005));
    ancla.y -= 0.072; ancla.x += Math.sin(rumbo) * 0.025; ancla.z += Math.cos(rumbo) * 0.025;
    llaves.g.position.copy(wr.worldToLocal(ancla.clone()));
    llaves.g.getWorldPosition(_w);
    const v = llaves.prev && dt > 0 ? [(_w.x - llaves.prev[0]) / dt, (_w.y - llaves.prev[1]) / dt, (_w.z - llaves.prev[2]) / dt] : [0, 0, 0];
    llaves.prev = [_w.x, _w.y, _w.z];
    const vx = clamp(v[0], -3, 3), vz = clamp(v[2], -3, 3);
    const lado = vx * Math.cos(rumbo) - vz * Math.sin(rumbo), frente = vx * Math.sin(rumbo) + vz * Math.cos(rumbo);
    const sx = sp('llx', 7, 0.18).step(clamp(frente * 0.35, -0.7, 0.7), dt), sz = sp('llz', 7, 0.18).step(clamp(-lado * 0.35, -0.7, 0.7), dt);
    llaves.g.parent.getWorldQuaternion(_q).invert();
    _e.set(sx, rumbo, sz, 'YXZ'); llaves.g.quaternion.copy(_q).multiply(_q2.setFromEuler(_e));
    llaves.piezas.forEach((o, i) => { o.p.rotation.z = o.giro + sp('llp' + i, 9 + i * 1.7, 0.12).step(clamp(-lado * 0.25, -0.5, 0.5), dt); });
  }

  // ---------- ayudantes ----------
  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(Math.PI), nina: H(0) };
  let frameNo = 0;
  const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
  const continuo = (Pk) => { Pk.yaw = cerca(Pk.yaw, Pk._y ?? Pk.yaw); Pk._y = Pk.yaw; Pk.look = cerca(Pk.look, Pk.yaw); };
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  const mirarA = (R, p) => { const c = cabeza(R); return yawTo2(p, [c.x, c.z]); };
  function camino(pts, t0, vel, t) {   // recorrido por una línea quebrada a velocidad constante: [posición, rumbo, ¿en camino?]
    let d = Math.max(0, (t - t0) * vel);
    for (let i = 0; i < pts.length - 1; i++) { const L = dist2(pts[i], pts[i + 1]); if (d <= L) return [mezcla(pts[i], pts[i + 1], d / L), yawTo2(pts[i], pts[i + 1]), t > t0]; d -= L; }
    const n = pts.length; return [pts[n - 1], yawTo2(pts[n - 2], pts[n - 1]), false];
  }

  function simulate(t, dt) {
    const habla = quien(t);

    // ---------------- PAPÁ ----------------
    const pp = P.papa;
    pp.lean = 0; pp.nod = 0; pp.tilt = 0; pp.gesto = undefined; pp.arms = undefined; pp.mano = undefined; pp.cara = undefined; pp.lid = 0;
    pp.smile = 0; pp.browY = 0.04; pp.browTilt = 0.3; pp.reposo = 'sueltos';
    const aA = aAlexia(P_HABLA);
    if (t < VOLTEA) {   // de espaldas, agachado sobre el sillón: palmea los cojines con la mano izquierda
      pp.pos = P_BUSCA; pp.yaw = Math.PI; pp.look = Math.PI + 0.35 * Math.sin(t * 1.9); pp.lean = 0.42; pp.nod = 0.35;
      const palmea = [P_BUSCA[0] + 0.28 + 0.18 * Math.sin(t * 2.3), ASIENTO + 0.13 + 0.04 * Math.max(0, Math.sin(t * 9)), P_BUSCA[1] - 0.48];
      pp.mano = { [-1]: { punto: palmea } };
      pp.arms = { 1: [-0.35, 0.18, -0.55] };   // la mano de las llaves, un poco al frente
    } else if (t < LLEGA_1 + 0.1) {   // se endereza y camina a la mesita
      const [p, r] = camino([P_BUSCA, P_HABLA], CAMINA_1, 1.05, t);
      pp.pos = p; pp.yaw = t < CAMINA_1 ? lerp(Math.PI, r, ease((t - VOLTEA) / 0.35)) : r; pp.look = t < CAMINA_1 ? pp.yaw : lerp(r, aA, ease((t - CAMINA_1) / 0.9));
    } else if (t < REM + 0.9) {   // frente a la mesita, hablando con Alexia
      pp.pos = P_HABLA; pp.yaw = aA * 0.6; pp.look = aA;
      if (habla === 'nina') pp.look = mirarA(nina, P_HABLA);
      // 02: espera la respuesta, impaciente
      if (t >= T('02').t0) { pp.browTilt = 0.15; pp.smile = -0.05; }
      // 03: «¡Ahorita! ¡Ya voy tarde!»: sacude la mano de las llaves
      if (t >= T('03').aud - 0.15 && t < T('03').end + 0.25) {
        const k = t - T('03').aud;
        pp.arms = { 1: k < 0 ? [0.25, 0.1, 0] : [-1.05 + 0.15 * Math.sin(k * 15), -0.1, -0.5 + 0.22 * Math.sin(k * 15 + 0.8)] };
        pp.browTilt = -0.15; pp.browY = 0.02; pp.smile = -0.25; pp.lean = 0.06;
      }
      if (t >= T('03').end + 0.25) { pp.browTilt = 0.1; pp.smile = -0.1; }
      // antes de la 05: parpadea, incrédulo; luego la señala con la mano de las llaves
      if (t >= T('05').t0) { pp.lid = t < T('05').aud - 0.25 ? 0.5 : 0; pp.browTilt = -0.3; pp.smile = -0.3; pp.browY = -0.02; }
      if (t >= T('05').aud - 0.22 && t < T('05').end + 0.3) {
        pp.arms = { 1: t < T('05').aud ? [0.25, 0.1, 0] : [-1.2, -0.05, -0.4] }; pp.lean = 0.08; pp.yaw = aA * 0.8;
      }
      if (t >= T('06').t0) { pp.browTilt = 0.35; pp.smile = -0.3; pp.browY = 0.08; }
      // 07: «¡No!»: las manos a la cabeza
      if (t >= MANOS_CABEZA && t < BAJA) { pp.gesto = 'cabeza'; pp.browTilt = 0.5; pp.browY = 0.1; pp.smile = -0.45; pp.lean = 0.05; }
      // 08: la niña pregunta; él la voltea a ver
      if (t >= T('08').aud) { pp.look = mirarA(nina, P_HABLA); }
      // baja las manos y se ve la mano derecha: ahí están
      if (t >= BAJA) {
        pp.mano = { 1: { punto: manoVer() } }; pp.arms = { [-1]: [0, 0, 0] }; pp.gesto = false;
        pp.look = aA * 0.6; pp.nod = 0.2; pp.cara = 'concentrado'; pp.browY = 0.1; pp.browTilt = 0.05; pp.smile = -0.15; pp.lid = 0;
      }
      if (t >= VE_LLAVES + 0.55) { pp.lid = 0.25; pp.browY = 0.1; }
      // 09 y el remate: la mira, sin expresión
      if (t >= T('09').t0) { pp.mano = { 1: { punto: manoVer() } }; pp.arms = { [-1]: [0, 0, 0] }; pp.nod = 0.04; pp.look = aA; pp.lid = 0.6; pp.browY = 0; pp.browTilt = 0; pp.smile = -0.12; }
      if (t >= REM + 0.45) pp.look = aA + 0.25;
    } else {   // se da la vuelta y se va por la puerta de entrada, sin decir nada
      const ruta = [...P_RUTA];
      let [p, r] = camino(ruta, CAMINA_2, VEL, t);
      if (t >= LLEGA_PUERTA) { const [q, r2] = camino([P_PUERTA, P_AFUERA], SALE, VEL, t); p = q; r = t < SALE ? Math.PI : r2; }
      pp.pos = p; pp.yaw = t < CAMINA_2 ? lerp(aA * 0.6, yawTo2(P_RUTA[0], P_RUTA[1]), ease((t - REM - 0.9) / 0.1)) : r; pp.look = pp.yaw;
      pp.lid = 0.55; pp.smile = -0.12; pp.browTilt = 0; pp.browY = 0;
      if (t >= ABRE - 0.3 && t < SALE + 0.2) pp.arms = { 1: [-1.25, -0.05, -0.45] };   // jala la puerta
      pp.gesto = false;
    }
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);
    colgarLlaves(t, dt, papa.root.rotation.y);
    papa.root.visible = !(t > CIERRA + 0.2);   // ya afuera, con la puerta cerrada

    // ---------------- NIÑA: sentada en el sillón, viendo todo ----------------
    const pa = P.nina;
    pa.pos = N_POS; pa.sentado = ASIENTO; pa.lean = -0.05; pa.yaw = 0; pa.nod = 0; pa.tilt = 0; pa.gesto = undefined; pa.arms = undefined; pa.reposo = 'regazo';
    pa.smile = 0.45; pa.browY = 0.03; pa.browTilt = 0; pa.lid = 0;
    const cabezaPapa = mirarA(papa, N_POS), aAl = aAlexia(N_POS);
    pa.look = habla === 'alexia' ? aAl : cabezaPapa;   // como partido de tenis: de uno a otro
    if (t < VOLTEA) pa.look = cabezaPapa;
    if (t >= T('05').t0) { pa.smile = 0.25; pa.browY = 0.06; }
    if (t >= MANOS_CABEZA) { pa.browTilt = 0.2; pa.smile = 0.1; }
    if (t >= T('08').t0) {   // ve la mano del papá… y le pregunta, señalándola
      pa.look = cabezaPapa; pa.yaw = cabezaPapa * 0.45; pa.tilt = 0.12; pa.browY = 0.1; pa.browTilt = 0.15; pa.smile = 0.2;
      if (t >= T('08').aud + 0.6 && t < T('08').t1 + 0.6) pa.arms = { [-1]: t < T('08').aud + 0.8 ? [0.25, -0.1, 0] : [-1.4, -0.2, 0.05] };
    }
    if (t >= T('09').t0) { pa.look = aAl; pa.yaw = 0; pa.tilt = 0; }
    if (t >= CAMINA_2) { const c = cabeza(papa); pa.look = yawTo2(N_POS, [c.x, c.z]); }
    if (t >= CIERRA) { pa.look = aAl; }
    if (t >= FINAL + 0.25) { pa.gesto = 'curioso'; pa.smile = 0.35; pa.browY = 0.12; pa.tilt = 0.1; pa.look = 0; }   // se encoge de hombros
    continuo(pa); animHuman(nina, 'nina', t, dt, frameNo, pa);

    // ---------------- ALEXIA ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.05, 'escuchando'], [T('01').end + 0.05, 'procesando'], [T('02').end + 0.1, 'escuchando'],
      [T('03').end + 0.05, 'procesando'], [T('04').end + 0.05, 'feliz'], [T('05').aud, 'escuchando'], [T('05').end + 0.05, 'procesando'],
      [T('06').end + 0.05, 'feliz']]);
    animBocina(alexia, 'alexia', t, dt, { estado });

    // ---------------- PUERTA ----------------
    S.puerta.abrir(t < CIERRA ? ease((t - ABRE) / 0.45) : 1 - ease((t - CIERRA) / 0.3));
    frameNo++;
  }

  // ---------------- cámaras ----------------
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  const fija = (R, p, dy = 0) => V3([p[0], R.alturaCabeza + dy, p[1]]);   // dónde queda su cabeza en ese lugar (de pie)
  const papaCam = (p) => frente(fija(papa, P_HABLA), 0.62, 3.4, -0.14, -0.38, p);
  const papaSenala = (p) => {   // 05: más de lado, con aire a la derecha para el brazo que señala a Alexia
    const y = 0.2, [pos, mira] = frente(fija(papa, P_HABLA), y, 4.1, -0.14, -0.4, p), r = V3([Math.cos(y) * 0.16, 0, -Math.sin(y) * 0.16]);
    return [pos.add(r), mira.add(r)];
  };
  const alexiaCam = (p) => [V3([MESA[0] + 0.3, ALTO_MESA + 0.27, MESA[1] + 1.6 - 0.1 * p]), V3([MESA[0], ALTO_MESA + 0.07, MESA[1]])];   // desde la derecha: ni el papá ni la niña entran al cuadro
  const ninaCam = (p) => frente(cabeza(nina), -0.45, 2.7, 0.0, -0.1, p);
  const llavesCam = (p) => {   // close-up de la mano: de frente al papá, un poco abajo; arriba asoma su cara viendo la mano
    const w = V3(manoVer()), r = Y_HABLA + 0.15;
    const pos = w.clone().add(V3([Math.sin(r) * (1.35 - 0.1 * p), -0.08, Math.cos(r) * (1.35 - 0.1 * p)]));
    return [pos, w.clone().add(V3([0, 0.2, 0]))];
  };
  const general = (p) => [V3([0.35, 1.75, 6.4 - 0.15 * p]), V3([0.45, 1.0, -1.4])];
  const finalCam = (p) => [V3([0.3, 0.9, 2.6 - 0.12 * p]), V3([0.5, 0.85, -1.2])];   // Alexia al frente y la niña en el sillón, atrás
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, LLEGA_1 - 0.25, (p) => [V3([-0.05, 1.7, 5.9 - 0.15 * p]), V3([0.0, 1.0, -2.0])], 46);    // título: el papá busca en el sillón
  SH_(LLEGA_1 - 0.25, T('01').t1, papaCam);                                                      // «Alexia, recuérdame…»
  SH_(T('02').t0, T('02').t1, alexiaCam, 30);                                                     // «¡Claro que sí! ¿Cuándo…?»
  SH_(T('03').t0, T('03').t1, papaCam);                                                       // «¡Ahorita!»: sacude las llaves
  SH_(T('04').t0, T('04').t1, alexiaCam, 30);                                                     // «Recordatorio: …»
  SH_(T('05').t0, T('05').t1, papaSenala);                                                       // «¡Eso ya lo sé!»
  SH_(T('06').t0, T('06').t1, alexiaCam, 30);                                                     // «No tengo esa información…»
  SH_(T('07').t0, T('07').t1, papaCam);                                                       // «¡No!»
  SH_(T('08').t0, T('08').t1, ninaCam, 34);                                                   // «Papi… ¿qué traes en la mano?»
  SH_(T('08').t1, VE_LLAVES, papaCam);                                                        // baja las manos…
  SH_(VE_LLAVES, T('09').t0, llavesCam, 44);                                                  // …ahí están
  SH_(T('09').t0, T('09').t1, alexiaCam, 30);                                                     // «¿Te lo recuerdo mañana también?»
  SH_(T('09').t1, CAMINA_2 + 0.2, papaCam);                                                   // la mira, sin decir nada
  SH_(CAMINA_2 + 0.2, FINAL, general, 50);                                                    // se va por la puerta
  SH_(FINAL, DUR + 1, finalCam, 44);                                                          // Alexia sonriendo; atrás, la niña
  return { simulate, shots: SHOTS };
}
