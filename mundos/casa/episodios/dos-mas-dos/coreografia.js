// Coreografía de «Dos más dos» (mundo casa). Dos escenas en la sala con el sillón al frente (sofaAlFrente, sin tele).
// Escena 1, de día: la niña, sentada en el sillón con su cuaderno, le pregunta a Alexia cuánto es dos más dos y Alexia
// empieza una clase desde el cero. El niño pasa por detrás del sillón («Es cuatro»), se queda a oír y en la 06 rodea el
// sillón por la izquierda y se sienta junto a su hermana. El papá entra por la izquierda (07) y, cuando Alexia le dice
// «Siéntese, por favor», duda y se sienta. La mamá entra por la puerta de entrada (09) y, con «Tome asiento», se sienta en
// la orilla derecha, muy derechita. Fundido.
// Escena 2, al anochecer: los cuatro dormidos en el sillón, recargados unos en otros, con el cuaderno en el piso. Alexia
// sigue igual de animada. La niña contesta «Cuatro» entre sueños y, con «Mañana explicamos dos más tres», los cuatro abren
// los ojos de golpe. Claude no sale.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).

// ---------- lugares (también los usa tiempos()) ----------
const ZS = -1.75 + 0.1;                                    // la cadera de quien se sienta en el sillón al frente (sofaTele + 0.1)
const P_SOFA = [-0.85, ZS], N_SOFA = [-0.2, ZS], NA_SOFA = [0.42, ZS], M_SOFA = [1.2, ZS];
const N_RUTA_1 = [[3.5, -2.6], [-0.55, -2.6]];                       // el niño, por detrás del sillón (de derecha a izquierda)
const N_RUTA_2 = [[-0.55, -2.6], [-1.6, -2.5], [-1.6, -1.0], [-0.2, -1.0]];   // rodea la orilla izquierda y llega a su lugar
const P_RUTA = [[-3.7, 0.8], [-1.1, 0.85]];                       // el papá entra por la izquierda y se para frente a Alexia
const P_ANTES = [-0.85, -1.05];                                     // donde se para antes de sentarse
const M_RUTA = [[2.3, -4.3], [2.3, -3.2], [1.95, -1.25]];           // la mamá entra por la puerta de entrada
const M_ANTES = [1.2, -1.05];
const VN = 0.9, VP = 1.05, VM = 1.1;
const dist2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + dist2(pts[i], p), 0);

// Los tiempos que también usa sonidos.mjs (todos salen de las líneas).
export function tiempos(T) {
  const N_LLEGA_1 = T('03').aud + 0.35;                                  // el niño ya pasó detrás de su hermana cuando dice «Es cuatro»
  const N_CAMINA_1 = N_LLEGA_1 - largo(N_RUTA_1) / VN;
  const N_CAMINA_2 = T('06').aud + 0.2, N_SIENTA = N_CAMINA_2 + largo(N_RUTA_2) / VN;
  const P_CAMINA = T('07').t0 - 0.5, P_LLEGA = P_CAMINA + largo(P_RUTA) / VP;
  const P_DUDA = T('08').end + 0.05;                                     // «Siéntese, por favor»: duda…
  const P_VA = P_DUDA + 0.45, P_SIENTA = P_VA + dist2(P_RUTA[1], P_ANTES) / 0.9;   // …y obedece
  const ABRE = T('09').t0 + 0.05;                                        // la mamá abre la puerta
  const M_CAMINA = ABRE + 0.35, M_LLEGA = M_CAMINA + largo(M_RUTA) / VM;
  const CIERRA = M_CAMINA + 1.6;                                         // la puerta se cierra sola detrás de ella
  const M_VA = T('10').end + 0.12, M_SIENTA = M_VA + dist2(M_RUTA[2], M_ANTES) / 1.1;
  const NOCHE = T('11').t0;                                              // corte (a la mitad del fundido) a la sala al anochecer
  const ABREN = T('13').end + 0.45;                                      // remate: los cuatro abren los ojos de golpe
  return { N_CAMINA_1, N_LLEGA_1, N_CAMINA_2, N_SIENTA, P_CAMINA, P_LLEGA, P_DUDA, P_VA, P_SIENTA, ABRE, M_CAMINA, M_LLEGA, CIERRA, M_VA, M_SIENTA, NOCHE, ABREN };
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, clamp, lerp, kf, animHuman, animBocina } = anim;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => !l.junto && t >= l.t0 && t < l.t1);
  const quien = (t) => { const l = sayAt(t); return l ? l.who : null; };
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const S = set.sala;
  S.sofaAlFrente(true);
  if (cl) cl.root.visible = false;   // Claude no sale en este episodio

  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, ASIENTO = S.puntos.asientoTele;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]); alexia.root.rotation.y = 1.05;   // su cara de luz mira a la cámara de los close-ups (desde la derecha)
  const aAlexia = (p) => yawTo2(p, MESA);
  const TI = tiempos(T);
  const { N_CAMINA_1, N_LLEGA_1, N_CAMINA_2, N_SIENTA, P_CAMINA, P_LLEGA, P_DUDA, P_VA, P_SIENTA, ABRE, M_CAMINA, CIERRA, M_VA, M_SIENTA, NOCHE, ABREN } = TI;

  // ---------- el cuaderno de la niña (uno solo: la coreografía se vuelve a crear cuando el tiempo regresa) ----------
  const cuaderno = nina._cuaderno ??= (() => {
    const g = new THREE.Group(), M = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.26), M(0xe0559a)); tapa.castShadow = true; g.add(tapa);
    const hojas = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.008, 0.245), M(0xf7f5ef, 0.9)); hojas.position.y = 0.009; g.add(hojas);
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.001, 0.004), M(0x9db7e8)); r.position.set(0.005, 0.0135, -0.08 + i * 0.04); g.add(r); }
    S.raiz.add(g); return g; })();
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _e = new THREE.Euler();
  function ponerCuaderno(t) {
    cuaderno.visible = true;
    if (t >= NOCHE) {   // se le cayó al piso, frente al sillón
      cuaderno.position.set(0.62, 0.008, -1.0); cuaderno.rotation.set(0, 0.55, 0); return;
    }
    nina.root.updateMatrixWorld(true);
    nina.arms[-1].wr.localToWorld(_a.set(0, -0.07, 0)); nina.arms[1].wr.localToWorld(_b.set(0, -0.07, 0));
    cuaderno.position.copy(_a.add(_b).multiplyScalar(0.5)); cuaderno.position.y += 0.03;
    _e.set(-1.0, nina.root.rotation.y, 0, 'YXZ'); cuaderno.quaternion.setFromEuler(_e);
  }

  // ---------- ayudantes ----------
  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(Math.PI / 2), mama: H(Math.PI), nino: H(-Math.PI / 2), nina: H(0) };
  let frameNo = 0;
  const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
  const continuo = (Pk) => { Pk.yaw = cerca(Pk.yaw, Pk._y ?? Pk.yaw); Pk._y = Pk.yaw; Pk.look = cerca(Pk.look, Pk.yaw); };
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  const mirarA = (R, p) => { const c = cabeza(R); return yawTo2(p, [c.x, c.z]); };
  const QUIEN_R = { papa, mama, nino, nina };
  function camino(pts, t0, vel, t) {   // recorrido por una línea quebrada a velocidad constante: [posición, rumbo, ¿en camino?]
    let d = Math.max(0, (t - t0) * vel);
    for (let i = 0; i < pts.length - 1; i++) { const L = dist2(pts[i], pts[i + 1]); if (d <= L) return [mezcla(pts[i], pts[i + 1], d / L), yawTo2(pts[i], pts[i + 1]), t > t0]; d -= L; }
    const n = pts.length; return [pts[n - 1], yawTo2(pts[n - 2], pts[n - 1]), false];
  }
  // llega parado a «antes» y se sienta en «lugar» en medio segundo, girando hacia el frente
  function sentarse(Pk, antes, lugar, t0, rumbo) {
    const k = ease((t - t0) / 0.5);
    Pk.sentado = ASIENTO; Pk.sentar = k; Pk.pos = mezcla(antes, lugar, k); Pk.yaw = lerp(rumbo, 0, ease((t - t0 + 0.25) / 0.5));
    return k;
  }
  let t = 0;
  const limpiar = (Pk) => { Pk.lean = 0; Pk.nod = 0; Pk.tilt = 0; Pk.gesto = undefined; Pk.arms = undefined; Pk.cara = undefined; Pk.lid = 0; Pk.browY = 0; Pk.browTilt = 0; Pk.smile = undefined; Pk.reposo = undefined; Pk.sentado = null; Pk.sentar = null; Pk.hundido = undefined; };
  // en la escena 2, todos sentados y dormidos; con el remate, los ojos bien abiertos
  function dormido(Pk, pos, tilt, nod, yo) {
    Pk.pos = pos; Pk.sentado = ASIENTO; Pk.sentar = 1; Pk.yaw = 0; Pk.lean = -0.1;
    if (t < ABREN) { Pk.cara = 'dormido'; Pk.tilt = tilt; Pk.nod = nod; Pk.look = tilt * -0.6; Pk.gesto = false; }
    else { Pk.cara = 'sorprendido'; Pk.lid = 0; Pk.browY = 0.25; Pk.smile = -0.2; Pk.look = aAlexia(pos); Pk.lean = 0.02; Pk.gesto = false; }
  }

  function simulate(tt, dt) {
    t = tt;
    const habla = quien(t), noche = t >= NOCHE;

    // ---------------- NIÑA ----------------
    const pa = P.nina; limpiar(pa);
    if (!noche) {
      pa.pos = NA_SOFA; pa.sentado = ASIENTO; pa.yaw = 0; pa.lean = -0.05; pa.reposo = 'regazo';
      pa.arms = { 1: [-0.8, 0.1, -0.95], [-1]: [-0.8, -0.1, -0.95] }; pa.gesto = false;   // el cuaderno en las piernas
      pa.look = aAlexia(NA_SOFA); pa.smile = 0.45; pa.browY = 0.05;
      if (t < T('01').t0 - 0.6) { pa.look = 0; pa.nod = 0.3; }                             // viendo su cuaderno
      if (habla && habla !== 'nina' && habla !== 'alexia' && QUIEN_R[habla]) pa.look = mirarA(QUIEN_R[habla], NA_SOFA);
      if (t >= T('03').t0 && t < T('03').t1 + 0.2) pa.look = mirarA(nino, NA_SOFA);
      if (t >= T('04').end - 1.2 && t < T('05').t1) { pa.browTilt = 0.35; pa.smile = 0.05; pa.browY = 0.12; }   // «¿Nada?»
      if (t >= T('05').t0 && t < T('05').t1) { pa.look = 0; pa.nod = 0.28; }                // ve su cuaderno, confundida
      if (t >= T('06').t0) { pa.smile = 0.3; pa.browTilt = 0.1; }
      if (t >= T('08').t0) { pa.lid = 0.2; pa.smile = 0.15; }                                // ya se está aburriendo
    } else {
      dormido(pa, NA_SOFA, -0.35, 0.18, 'nina');                                              // recargada hacia la mamá
      if (t < ABREN) { pa.arms = { 1: [-0.5, 0.1, -0.7], [-1]: [-0.5, -0.1, -0.7] }; }
      if (t >= T('12').t0 && t < ABREN) pa.smile = 0.35;                                      // «Cuatro», entre sueños
    }
    continuo(pa); animHuman(nina, 'nina', t, dt, frameNo, pa);
    ponerCuaderno(t);

    // ---------------- NIÑO ----------------
    const pn = P.nino; limpiar(pn);
    if (noche) dormido(pn, N_SOFA, 0.38, 0.15, 'nino');                                       // recargado en el papá
    else if (t < N_CAMINA_2) {   // pasa por detrás del sillón, se queda a oír
      const [p, r, va] = camino(N_RUTA_1, N_CAMINA_1, VN, t);
      pn.pos = p; pn.yaw = va ? r : lerp(r, aAlexia(p), ease((t - N_LLEGA_1) / 0.5)); pn.look = va ? r : aAlexia(p);
      pn.smile = 0.2; pn.lid = 0.15;
      if (t >= T('03').t0 && t < T('03').t1) { pn.look = r + 0.5; pn.lid = 0.35; pn.smile = 0.1; pn.gesto = false; }   // «Es cuatro», sin voltear
      if (t >= T('04').aud + 0.3) { pn.browY = 0.12; pn.browTilt = 0.15; pn.smile = 0; pn.lid = 0; pn.reposo = 'cruzados'; }
      if (t >= T('05').t0) { pn.browY = 0.15; pn.smile = 0.25; pn.reposo = undefined; }     // le da curiosidad
      if (habla === 'nina' && t > T('04').t0) pn.look = mirarA(nina, p);
    } else if (t < N_SIENTA) {   // rodea el sillón por la izquierda
      const [p, r] = camino(N_RUTA_2, N_CAMINA_2, VN, t);
      pn.pos = p; pn.yaw = r; pn.look = lerp(r, aAlexia(p), 0.4); pn.smile = 0.25; pn.browY = 0.1;
    } else {
      sentarse(pn, N_RUTA_2[3], N_SOFA, N_SIENTA, Math.PI / 2); pn.lean = -0.05;
      pn.look = aAlexia(N_SOFA); pn.smile = 0.25; pn.browY = 0.08;
      if (habla && habla !== 'nino' && habla !== 'alexia' && QUIEN_R[habla]) pn.look = mirarA(QUIEN_R[habla], N_SOFA);
      if (t >= T('08').t0) { pn.lid = 0.3; pn.smile = 0.05; pn.reposo = 'muslos'; }
    }
    continuo(pn); animHuman(nino, 'nino', t, dt, frameNo, pn);

    // ---------------- PAPÁ ----------------
    const pp = P.papa; limpiar(pp);
    if (noche) dormido(pp, P_SOFA, -0.12, 0.25, 'papa');                                       // la cabeza hacia el niño
    else if (t < P_VA) {
      const [p, r, va] = camino(P_RUTA, P_CAMINA, VP, t);
      pp.pos = t < P_CAMINA ? [-6, 0.8] : p;
      pp.yaw = va ? r : aAlexia(p) * 0.7; pp.look = va ? lerp(r, aAlexia(p), 0.5) : aAlexia(p);
      pp.smile = 0.15; pp.browTilt = 0.1;
      if (t >= T('07').t0 && t < T('07').t1) { pp.browTilt = 0.2; pp.smile = 0.1; }
      if (t >= T('08').t0) { pp.browY = 0.1; pp.browTilt = 0.3; pp.smile = -0.05; }
      if (t >= T('08').aud + 1.8) { pp.browY = 0.16; pp.smile = -0.15; pp.cara = 'sorprendido'; }   // «noventa y siete»
      if (t >= P_DUDA) { pp.cara = undefined; pp.look = mirarA(nino, p); pp.browTilt = 0.4; pp.smile = -0.1; pp.gesto = 'curioso'; }  // duda…
      if (pp.pos[0] < -5) pp.yaw = Math.PI / 2;
    } else if (t < P_SIENTA) {
      const [p, r] = camino([P_RUTA[1], P_ANTES], P_VA, 0.9, t);
      pp.pos = p; pp.yaw = r; pp.look = aAlexia(p); pp.browTilt = 0.3; pp.smile = -0.1;
    } else {
      sentarse(pp, P_ANTES, P_SOFA, P_SIENTA, yawTo2(P_RUTA[1], P_ANTES)); pp.lean = -0.05; pp.reposo = 'regazo';
      pp.look = aAlexia(P_SOFA); pp.browTilt = 0.25; pp.smile = -0.05;
      if (habla === 'mama') pp.look = mirarA(mama, P_SOFA);
    }
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);
    papa.root.visible = t >= P_CAMINA || noche;

    // ---------------- MAMÁ ----------------
    const pm = P.mama; limpiar(pm);
    if (noche) { dormido(pm, M_SOFA, 0.12, -0.12, 'mama'); pm.hundido = 1; }                // la cabeza hacia atrás
    else if (t < M_VA) {
      const [p, r, va] = camino(M_RUTA, M_CAMINA, VM, t);
      pm.pos = p; pm.yaw = va ? r : aAlexia(p) * 0.7; pm.look = va ? lerp(r, aAlexia(p), t > M_CAMINA + 1.2 ? 0.7 : 0) : aAlexia(p);
      pm.smile = 0.2; pm.browY = 0.05; pm.reposo = 'cintura';
      if (t >= T('09').aud - 0.2 && t < T('09').t1) { pm.look = yawTo2(p, [0.1, -1.6]); }   // «¿Ya terminaron la tarea?» a la familia
      if (t >= T('10').aud + 0.6) { pm.browY = 0.2; pm.browTilt = 0.2; pm.smile = -0.1; pm.cara = 'sorprendido'; pm.reposo = undefined; }
    } else {
      if (t < M_SIENTA) { const [p, r] = camino([M_RUTA[2], M_ANTES], M_VA, 1.1, t); pm.pos = p; pm.yaw = r; }
      else sentarse(pm, M_ANTES, M_SOFA, M_SIENTA, yawTo2(M_RUTA[2], M_ANTES));
      pm.hundido = 0; pm.lean = 0.06; pm.reposo = 'regazo';                                  // en la orilla, muy derechita
      pm.look = aAlexia(pm.pos); pm.browY = 0.12; pm.browTilt = 0.25; pm.smile = -0.05;
    }
    continuo(pm); animHuman(mama, 'mama', t, dt, frameNo, pm);
    mama.root.visible = t >= ABRE || noche;

    // ---------------- ALEXIA ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.3, 'escuchando'], [T('01').end + 0.05, 'procesando'], [T('02').end, 'feliz'],
      [T('03').end + 0.05, 'procesando'], [T('04').end, 'feliz'], [T('05').end + 0.05, 'procesando'], [T('06').end, 'feliz'],
      [T('07').end + 0.05, 'procesando'], [T('08').end, 'feliz'], [T('09').end + 0.05, 'procesando'], [T('10').end, 'feliz'],
      [NOCHE, 'feliz'], [T('11').end + 0.05, 'confundida'], [T('12').end + 0.1, 'procesando'], [T('13').end, 'feliz']]);
    animBocina(alexia, 'alexia', t, dt, { estado });

    // ---------------- PUERTA ----------------
    S.puerta.abrir(noche ? 0 : t < CIERRA ? ease((t - ABRE) / 0.5) : 1 - ease((t - CIERRA) / 0.4));
    frameNo++;
  }

  // ---------------- cámaras ----------------
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  const fija = (R, p, dy = 0) => V3([p[0], R.alturaCabeza + dy, p[1]]);
  const general = (p) => [V3([0.05, 1.65, 6.6 - 0.12 * p]), V3([0.05, 0.95, -1.7])];
  const alexiaCam = (p) => [V3([MESA[0] + 1.39 * (1 - 0.05 * p), ALTO_MESA + 0.25, MESA[1] + 0.8 * (1 - 0.05 * p)]), V3([MESA[0], ALTO_MESA + 0.0, MESA[1]])];   // desde la derecha: atrás queda el muro izquierdo, sin nadie
  const ninaCam = (p) => frente(cabeza(nina), -0.12, 2.75, 0, -0.14, p);
  const pasaNino = (p) => [V3([0.85, 1.2, 2.3 - 0.06 * p]), V3([0.0, 0.95, -2.1])];                  // la niña al frente; atrás pasa el niño
  const ninos = (p) => [V3([-0.5, 1.1, 3.2 - 0.08 * p]), V3([-0.45, 0.8, -1.8])];                     // los dos niños en el sillón
  const papaCam = (p) => frente(fija(papa, P_RUTA[1]), aAlexia(P_RUTA[1]) * 0.62, 3.4, -0.14, -0.38, p);   // de frente a él, por encima de Alexia
  const mamaCam = (p) => { const c = cabeza(mama); return [V3([0.75, 1.45, 1.9]), c.clone().add(V3([0, -0.3, 0]))]; };
  const nocheCam = (p) => [V3([0.18, 1.2, 4.7 - 0.35 * p]), V3([0.18, 0.78, -1.6])];                    // la familia dormida y Alexia al frente
  const remate = (p) => [V3([0.18, 1.05, 4.0 - 0.06 * p]), V3([0.18, 0.82, -1.6])];
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, general, 50);                                                    // título: la niña con su cuaderno
  SH_(T('01').t0, T('01').t1, ninaCam, 36);                                           // «¿Cuánto es dos más dos?»
  SH_(T('02').t0, T('02').t1, alexiaCam, 30);                                         // «¡Excelente pregunta!…»
  SH_(T('03').t0, T('03').t1, pasaNino, 44);                                          // «Es cuatro»
  SH_(T('04').t0, T('04').t1, alexiaCam, 30);                                         // «Aún no llegamos a esa parte…»
  SH_(T('05').t0, T('05').t1, pasaNino, 44);                                          // «¿Nada?» (atrás, el niño ya se interesó)
  SH_(T('06').t0, T('06').aud + 1.4, alexiaCam, 30);                                  // «Nada. Imaginen una caja vacía…»
  SH_(T('06').aud + 1.4, T('06').t1, ninos, 52);                                      // …y el niño se sienta a oír
  SH_(T('07').t0, T('07').t1, papaCam);                                               // «La niña solo quiere el resultado»
  SH_(T('08').t0, P_DUDA + 0.05, alexiaCam, 30);                                      // «Lección uno de noventa y siete…»
  SH_(P_DUDA + 0.05, T('09').aud - 0.25, general, 50);                                // el papá duda, se sienta; entra la mamá
  SH_(T('09').aud - 0.25, T('09').t1, mamaCam, 40);                                   // «¿Ya terminaron la tarea?»
  SH_(T('10').t0, T('10').t1, alexiaCam, 30);                                         // «Llega tarde, señora. Tome asiento»
  SH_(T('10').t1, NOCHE, general, 50);                                                // la mamá se sienta en la orilla
  SH_(NOCHE, T('12').t0, nocheCam, 50);                                               // horas después: todos dormidos
  SH_(T('12').t0, T('12').t1, ninaCam, 36);                                           // «Cuatro», entre sueños
  SH_(T('12').t1, ABREN - 0.25, alexiaCam, 30);                                       // «¡Correcto! Mañana explicamos…»
  SH_(ABREN - 0.25, DUR + 1, remate, 50);                                             // los cuatro abren los ojos de golpe
  return { simulate, shots: SHOTS };
}
