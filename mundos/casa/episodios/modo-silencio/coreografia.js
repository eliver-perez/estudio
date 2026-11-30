// Coreografía de «Modo silencio» (mundo casa). Escena única: la sala de día, en modoTele (el sillón al frente y la tele
// frente a él, adelante a la derecha). Alexia baja SU volumen y desde entonces todo lo dice en susurros; compra audífonos
// para la familia y luego «todo lo del carrito». Claude trae caja tras caja y las apila detrás del sillón hasta tapar la
// ventana; nadie de la familia se entera.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, kit, cast, set } = ctx;
  const { ease, clamp, lerp, sp, SP, kf, animHuman, animBocina, envAt, mouthShape, blinkAt } = anim;
  const { drawClaudeFace, makeAudifonos, sujetar } = kit;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => t >= l.t0 && t < l.t1);
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const dist2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const S = set.sala;
  S.modoTele(true);

  // ---------- lugares ----------
  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, TELE = S.puntos.teleFrente;
  const SOFA_Z = S.puntos.sofaTele[1], ASIENTO = S.puntos.asientoTele, FRENTE_SOFA = S.puntos.frenteSofaTele + 0.01;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]);
  const [COJ_I, COJ_D] = S.puntos.cojinesTele, P_PAPA = [COJ_D, SOFA_Z + 0.1], P_MAMA_SOFA = [COJ_I, SOFA_Z + 0.1];
  const piso = (R, x) => [x, FRENTE_SOFA + 0.03 + R.o.torsoD * R.escala / 2];   // niños sentados en el piso, recargados en el sillón
  const N_PISO = piso(nino, 1.5), A_PISO = piso(nina, -1.2);                     // a los lados de las piernas de los papás
  const N_JUEGA = [2.2, 0.3], A_JUEGA = [-1.6, -0.2], M_DOBLA = [-0.65, 0.3];    // al principio (la mamá, a la orilla izquierda de la mesita)
  const PUERTA_N = [1.7, -2.55], CAJA = [-1.15, 0.95];                             // donde el niño recibe la caja y donde la deja (adelante de la mamá)
  // alrededor de la caja, cada quien en su lugar (a ~0.9 m entre sí): la mamá atrás a la derecha, el niño atrás a la izquierda
  // y la niña adelante a la izquierda
  const N_CAJA = [-1.5, 0.4], A_CAJA = [-1.6, 1.4];
  const M_CAJA = M_DOBLA;                                                       // la caja le queda junto: solo se voltea
  const aTele = (p) => yawTo2(p, TELE);
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + dist2(pts[i], p), 0);

  // ---------- tiempos (todos salen de las líneas) ----------
  const TIMBRE1 = T('06').t1 + 0.05;                       // suena el timbre: el niño corre a la puerta
  const CORRE = TIMBRE1 + 0.2;
  const IDA = [N_JUEGA, [1.85, -1.15], PUERTA_N], VUELTA = [PUERTA_N, [1.9, -1.15], [0.5, -0.75], [-1.0, -0.55], N_CAJA];   // rodea la mesita y a la mamá, y queda detrás de la caja
  const CORRE_V = 2.6, LLEGA_N = CORRE + largo(IDA) / CORRE_V, REGRESA = LLEGA_N + 0.3, DEJA = REGRESA + largo(VUELTA) / CORRE_V;
  const ABRE_CAJA = DEJA + 0.35, TOMA_N = ABRE_CAJA + 0.1, PONE_N = T('07').end - 0.55;
  const N_SIENTA = [N_CAJA, [-1.1, -0.5], [0.5, -0.7], [N_PISO[0], N_PISO[1] + 0.35]], N_VA = PONE_N + 0.55, N_LLEGA = N_VA + largo(N_SIENTA) / 1.2;
  // la niña rodea por la izquierda y sale antes de que llegue el niño
  const A_CAMINO = [A_JUEGA, [-2.4, 0.15], [-2.55, 0.85], A_CAJA], A_VA = DEJA - 1.1, A_LLEGA = A_VA + largo(A_CAMINO) / 1.4;
  const TOMA_A = Math.max(A_LLEGA + 0.1, T('08').t0 + 0.15), PONE_A = TOMA_A + 0.45;   // se los pone en su línea
  const A_SIENTA = [A_CAJA, [-1.75, 0.3], [-1.5, -0.3], [A_PISO[0], A_PISO[1] + 0.35]], A_VA2 = T('08').end + 0.1, A_LLEGA2 = A_VA2 + largo(A_SIENTA) / 1.3;
  const M_VA = T('08').end, TOMA_M = M_VA + 0.35, PONE_M = TOMA_M + 0.35, LANZA = PONE_M + 0.55, CACHA = LANZA + 0.5, PONE_P = CACHA + 0.15;
  const M_SIENTA = [M_CAJA, [-0.4, -0.3], [P_MAMA_SOFA[0], P_MAMA_SOFA[1] + 0.65]], M_VA2 = LANZA + 0.4, M_LLEGA = M_VA2 + largo(M_SIENTA) / 1.3;
  const PAZ = T('10').t0 - 1.5;                            // corte al plano de la familia en paz
  const SEC = T('11').t1 + 0.05;                           // la secuencia de las cajas
  const TIMBRES = [0, 1.5, 2.8, 3.85, 4.7, 5.35].map(d => SEC + 0.6 + d);   // cada vez más seguidos
  const VIAJES = []; { let fin = SEC + 0.6; TIMBRES.forEach((b, k) => { const a = Math.max(b, fin), d = 1.1 + 0.05 * k; VIAJES.push([a, a + d]); fin = a + d; }); }
  const sentar = (t, t0) => ease((t - t0) / 0.5);         // de pie (0) a sentado (1) en medio segundo

  // ---------- la pila detrás del sillón: 6 cajas grandes (escala 2.2) que tapan la ventana ----------
  const ESC_PILA = 2.2, Z_PILA = -3.08, h = (i) => S.cajas.lista[i].userData.h * ESC_PILA;
  const PILA = [[3, -0.3, 0], [0, 0.66, 0]];   // [caja, x, altura de su base]
  for (const i of [3, 0, 1, 5, 2, 4]) S.cajas.tono(i, [0xc08a5a, 0xb07a4c, 0xc89462][i % 3]);   // cartón más oscuro que el muro
  PILA.push([1, -0.3, h(3)], [5, 0.66, h(0)]); PILA.push([2, -0.3, h(3) + h(1)], [4, 0.66, h(0) + h(5)]);
  const D = [1.6, 1.8, -2.7];                              // Claude espera junto a la puerta (fuera del giro de la hoja)
  const AFUERA = [2.3, -3.95];

  // ---------- audífonos: uno por personaje, de distinto color, salen de la caja ----------
  const AUD = { nino: makeAudifonos({ color: 0xffc83d, para: nino }), nina: makeAudifonos({ color: 0x2ec4b6, para: nina }),
    mama: makeAudifonos({ color: 0x9b6cf0, para: mama }), papa: makeAudifonos({ color: 0xff7a3d, para: papa }) };
  // dentro de la caja no se ven (son más anchos que ella): salen por la boca de la caja cuando alguien los toma
  const BOCA = S.cajas.lista[10].userData.h * 1.4 + 0.04;
  const enCaja = [0, 0.03, 0.06, 0.09].map((dy) => {
    const o = new THREE.Object3D(); o.position.set(CAJA[0], BOCA + dy, CAJA[1]); o.rotation.set(0, 0.3, 0); o.updateMatrixWorld(); return o; });
  const RUTAS = {   // [segundo, ancla, duración, arco]: de un ancla a la siguiente en 0.35 s (o en «duración», con un arco si se avientan)
    nino: [[ABRE_CAJA, enCaja[0]], [TOMA_N, AUD.nino.agarre(nino, 1)], [PONE_N, AUD.nino.ancla]],
    nina: [[ABRE_CAJA, enCaja[1]], [TOMA_A, AUD.nina.agarre(nina, 1)], [PONE_A, AUD.nina.ancla]],
    mama: [[ABRE_CAJA, enCaja[2]], [TOMA_M, AUD.mama.agarre(mama, -1)], [PONE_M, AUD.mama.ancla]],
    papa: [[ABRE_CAJA, enCaja[3]], [TOMA_M, AUD.papa.agarre(mama, 1)], [LANZA, AUD.papa.agarre(papa, 1), CACHA - LANZA, 0.6], [PONE_P, AUD.papa.ancla]],
  };
  function moverAudifonos(t) {
    for (const [id, ruta] of Object.entries(RUTAS)) {
      const a = AUD[id]; let i = -1; ruta.forEach(([ti], j) => { if (t >= ti) i = j; });
      a.root.visible = i >= 1; if (i < 1) continue;   // en la caja (i = 0) no se ven
      const [ti, , dur = 0.35, arco = 0] = ruta[i], k = i === 0 ? 1 : ease((t - ti) / dur);
      sujetar(a.root, i === 0 ? ruta[0][1] : ruta[i - 1][1], ruta[i][1], k);
      if (arco) a.root.position.y += Math.sin(Math.PI * clamp((t - ti) / dur, 0, 1)) * arco;   // se los avienta
    }
  }

  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(0), mama: H(1.57), nino: H(-1.2), nina: H(1.0) };
  const PC = {};
  let frameNo = 0;
  const REPOSO = [0, 0, 0], REGAZO = (s) => [-0.5, s * 0.1, -0.7];
  const PONER = { adulto: (s) => [-2.22, 0, -1.48], nino: (s) => [-2.54, s * 0.24, -0.88] };   // las manos a las orejas
  // recorrido por una línea quebrada a velocidad constante: [posición, rumbo, ¿en camino?]
  function camino(pts, t0, vel, t) {
    let d = Math.max(0, (t - t0) * vel);
    for (let i = 0; i < pts.length - 1; i++) { const L = dist2(pts[i], pts[i + 1]); if (d <= L) return [mezcla(pts[i], pts[i + 1], d / L), yawTo2(pts[i], pts[i + 1]), t > t0]; d -= L; }
    const n = pts.length; return [pts[n - 1], yawTo2(pts[n - 2], pts[n - 1]), false];
  }
  // llega caminando frente a su lugar, se voltea y se sienta (la cadera va hacia atrás, al asiento)
  function sentarse(Pk, pts, t0, vel, t1, lugar, asiento, rodilla, lean, t) {
    const [p, r, va] = camino(pts, t0, vel, t), k = sentar(t, t1 + 0.25);
    Pk.pos = k > 0 ? mezcla(pts[pts.length - 1], lugar, k) : p; Pk.yaw = va ? r : 0;
    Pk.sentado = asiento; Pk.sentar = k; Pk.rodilla = rodilla; Pk.lean = lean * k;
    return va;
  }
  // ángulos sin saltos de ±π (si no, el resorte da la vuelta completa y el personaje se ladea): el rumbo, continuo
  // cuadro a cuadro, y la mirada, a menos de media vuelta del rumbo
  const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
  const continuo = (Pk) => { Pk.yaw = cerca(Pk.yaw, Pk._y ?? Pk.yaw); Pk._y = Pk.yaw; Pk.look = cerca(Pk.look, Pk.yaw); };
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };

  function simulate(t, dt) {
    const pazFamilia = t >= T('09').end;   // desde la 09, la familia solo ve la tele

    // ---------------- PAPÁ: en el sillón, viendo la tele ----------------
    const pp = P.papa;
    pp.pos = P_PAPA; pp.yaw = 0; pp.sentado = ASIENTO; pp.lean = -0.15;
    const aAlexia = yawTo2(P_PAPA, MESA);
    pp.look = kf(t, [[0, aTele(P_PAPA)], [T('01').aud - 0.1, aAlexia], [T('01').end + 0.3, aTele(P_PAPA)], [T('03').aud - 0.1, aAlexia], [T('03').end + 0.3, aTele(P_PAPA)],
      [LANZA - 0.2, yawTo2(P_PAPA, M_CAJA)], [PONE_P + 0.2, aTele(P_PAPA)]]);
    const cacha = (s) => [-1.55, s * 0.3, -0.45];
    pp.arms = {
      1: kf(t, [[0, REGAZO(1)], [T('03').aud - 0.15, [-1.95, 0.45, -2.1]], [T('03').end + 0.2, REGAZO(1)],                        // mano a la oreja
        [T('06').aud + 0.2, [-0.9, 0.35, -0.5]], [T('06').aud + 0.6, REGAZO(1)],                                                    // «¡luego!»
        [CACHA - 0.35, cacha(1)], [PONE_P, PONER.adulto(1)], [PONE_P + 0.55, REGAZO(1)]]),
      [-1]: kf(t, [[0, REGAZO(-1)], [CACHA - 0.35, cacha(-1)], [PONE_P, PONER.adulto(-1)], [PONE_P + 0.55, REGAZO(-1)]]) };
    const grita = (l) => t >= T(l).aud - 0.1 && t < T(l).end + 0.2;
    pp.browY = grita('01') || grita('03') ? 0.1 : pazFamilia ? 0.02 : -0.03;
    pp.browTilt = grita('03') ? 0.25 : pazFamilia ? 0.05 : -0.15;   // concentrado en la tele
    pp.smile = pazFamilia ? 0.6 : grita('06') ? 0.45 : 0.1;
    pp.lid = pazFamilia ? 0.3 : 0;
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);

    // ---------------- MAMÁ: dobla ropa en la orilla de la mesita; se pone sus audífonos, le avienta los suyos al papá y se sienta ----------------
    const pm = P.mama;
    pm.nod = 0; pm.sentado = null; pm.sentar = null; pm.rodilla = null; pm.lean = 0;
    const GIRA_M = Math.min(DEJA + 0.2, T('07').t0 - 0.2);   // oye llegar al niño y voltea a ver qué trae
    if (t < GIRA_M) { pm.pos = M_DOBLA; pm.yaw = 1.57; pm.look = 1.57; pm.nod = 0.25; }
    else if (t < M_VA) { pm.pos = M_DOBLA; pm.yaw = yawTo2(M_DOBLA, CAJA); pm.look = pm.yaw; pm.nod = 0.1; }   // voltea a ver qué llegó
    else if (t < M_VA2) { pm.pos = mezcla(M_DOBLA, M_CAJA, ease((t - M_VA) / 0.3)); pm.yaw = yawTo2(M_CAJA, CAJA); pm.look = t >= PONE_M ? yawTo2(M_CAJA, P_PAPA) : pm.yaw; pm.lean = t < TOMA_M + 0.25 ? 0.35 : 0; }
    else { const va = sentarse(pm, M_SIENTA, M_VA2, 1.3, M_LLEGA, P_MAMA_SOFA, ASIENTO, undefined, -0.15, t); pm.look = va ? pm.yaw : aTele(P_MAMA_SOFA); }
    const dobla = Math.floor(t / 0.7) % 2;   // dobla ropa: las manos van y vienen sobre la mesita
    pm.arms = t < GIRA_M ? { 1: dobla ? [-0.95, 0.15, -0.75] : [-0.75, 0.4, -1.05], [-1]: dobla ? [-0.75, -0.4, -1.05] : [-0.95, -0.15, -0.75] }
      : t < M_VA ? { 1: REPOSO, [-1]: REPOSO }
      : t < M_VA2 ? { 1: kf(t, [[0, [-0.7, 0.1, -0.2]], [TOMA_M, [-0.4, 0.15, -0.6]], [LANZA - 0.2, [0.3, 0.1, -0.3]], [LANZA, [-1.7, 0.1, -0.1]]]),   // avienta
          [-1]: kf(t, [[0, [-0.7, -0.1, -0.2]], [TOMA_M, [-0.4, -0.15, -0.6]], [PONE_M - 0.05, PONER.adulto(-1)], [PONE_M + 0.5, REPOSO]]) }
      : t < M_LLEGA + 0.25 ? { 1: REPOSO, [-1]: REPOSO } : { 1: REGAZO(1), [-1]: REGAZO(-1) };
    pm.smile = t >= PONE_M ? 0.65 : 0.35; pm.lid = t >= PONE_M + 0.3 ? 0.3 : 0; pm.browY = 0; pm.browTilt = 0;
    continuo(pm); animHuman(mama, 'mama', t, dt, frameNo, pm);

    // ---------------- NIÑO: juega; corre por la caja; saca sus audífonos; se sienta en el piso ----------------
    const pn = P.nino;
    pn.sentado = null; pn.sentar = null; pn.rodilla = null; pn.lean = 0; pn.nod = 0;
    let carga = false;
    if (t < CORRE) { pn.pos = N_JUEGA; pn.yaw = -1.2; pn.look = -1.2; }
    else if (t < REGRESA) { const [p, r] = camino(IDA, CORRE, CORRE_V, t); pn.pos = p; pn.yaw = t < LLEGA_N ? r : yawTo2(PUERTA_N, AFUERA); pn.look = pn.yaw; }
    else if (t < N_VA) { const [p, r] = camino(VUELTA, REGRESA, CORRE_V, t); pn.pos = p; pn.yaw = t < DEJA ? r : yawTo2(VUELTA.at(-1), CAJA); pn.look = pn.yaw; }
    else { const va = sentarse(pn, N_SIENTA, N_VA, 1.2, N_LLEGA, N_PISO, 0, 0, -0.15, t); pn.look = va ? pn.yaw : aTele(N_PISO); }
    if (t >= LLEGA_N && t < DEJA + 0.3) carga = true;
    pn.arms = t < CORRE ? { 1: [-0.9 + 0.3 * Math.sin(t * 5), 0.2, -0.9], [-1]: [-0.9 - 0.3 * Math.sin(t * 5), -0.2, -0.9] }   // juega
      : carga ? { 1: [-1.25, 0.32, -0.35], [-1]: [-1.25, -0.32, -0.35] }
      : t >= N_LLEGA + 0.25 ? { 1: REGAZO(1), [-1]: REGAZO(-1) }
      : { 1: kf(t, [[0, REPOSO], [TOMA_N - 0.25, [-0.7, 0.15, -0.05]], [TOMA_N + 0.3, [-2.6, 0.3, -0.4]], [PONE_N, PONER.nino(1)], [PONE_N + 0.5, REPOSO]]),
          [-1]: kf(t, [[0, REPOSO], [PONE_N, PONER.nino(-1)], [PONE_N + 0.5, REPOSO]]) };
    if (!pn.sentar) pn.lean = t >= DEJA - 0.05 && t < TOMA_N + 0.25 ? 0.45 : 0;
    pn.smile = t >= TOMA_N ? (t > N_LLEGA ? 0.7 : 0.95) : 0.6; pn.browY = t >= TOMA_N && t < PONE_N + 0.6 ? 0.12 : 0.03;
    pn.lid = 0; pn.browTilt = 0;
    continuo(pn); animHuman(nino, 'nino', t, dt, frameNo, pn);

    // ---------------- NIÑA: juega; va a la caja por los suyos; se sienta en el piso ----------------
    const pa = P.nina;
    pa.sentado = null; pa.sentar = null; pa.rodilla = null; pa.lean = 0;
    if (t < A_VA2) {
      const [p, r, va] = camino(A_CAMINO, A_VA, 1.4, t);
      pa.pos = t < A_VA ? A_JUEGA : p; pa.yaw = t < A_VA ? 1.0 : va ? r : yawTo2(A_CAMINO.at(-1), CAJA) - 0.4;
      pa.look = t >= PONE_A + 0.3 ? pa.yaw - 0.4 : pa.yaw;
      pa.arms = t < A_VA ? { 1: [-0.9 - 0.3 * Math.sin(t * 5), 0.2, -0.9], [-1]: [-0.9 + 0.3 * Math.sin(t * 5), -0.2, -0.9] }
        : { 1: kf(t, [[0, REPOSO], [TOMA_A - 0.2, [-0.7, 0.15, -0.05]], [TOMA_A + 0.25, [-2.4, 0.3, -0.5]], [PONE_A, PONER.nino(1)], [PONE_A + 0.5, REPOSO]]),
            [-1]: kf(t, [[0, REPOSO], [PONE_A, PONER.nino(-1)], [PONE_A + 0.5, REPOSO]]) };
      pa.lean = t >= TOMA_A - 0.25 && t < TOMA_A + 0.2 ? 0.4 : 0;
      pa.smile = t >= TOMA_A ? 1 : 0.8; pa.tilt = kf(t, [[0, 0], [T('08').aud, 0.14], [T('08').t1, 0]]);
    } else {
      const va = sentarse(pa, A_SIENTA, A_VA2, 1.3, A_LLEGA2, A_PISO, 0, 0, -0.15, t); pa.look = va ? pa.yaw : aTele(A_PISO);
      pa.arms = t >= A_LLEGA2 + 0.25 ? { 1: REGAZO(1), [-1]: REGAZO(-1) } : { 1: REPOSO, [-1]: REPOSO }; pa.smile = 0.85; pa.tilt = 0;
    }
    pa.lid = 0; pa.browY = 0.03;
    continuo(pa); animHuman(nina, 'nina', t, dt, frameNo, pa);

    // ---------------- LA CAJA DE LOS AUDÍFONOS ----------------
    const CJ = 10, ESC_CJ = 1.4;
    if (t < LLEGA_N + 0.05) S.cajas.ocultar();
    else if (t < ABRE_CAJA) {
      const y = nino.root.rotation.y, enManos = [nino.root.position.x + Math.sin(y) * 0.36, nino.root.position.z + Math.cos(y) * 0.36];
      const entra = ease((t - LLEGA_N - 0.05) / 0.35);
      const xz = t < REGRESA ? mezcla(AFUERA, enManos, entra) : t < DEJA ? enManos : mezcla(enManos, CAJA, ease((t - DEJA) / 0.25));
      S.cajas.ocultar(); S.cajas.colocar(CJ, xz[0], t < DEJA ? 0.3 : lerp(0.3, 0, ease((t - DEJA) / 0.3)), xz[1], y, 0, ESC_CJ);
    } else { S.cajas.ocultar(); S.cajas.colocarAbierta(CJ, CAJA[0], 0, CAJA[1], 0.3, 0, 0, ESC_CJ); }

    // ---------------- LA PILA: Claude trae cada caja ----------------
    let cargaC = null;
    VIAJES.forEach(([a, b], k) => {
      const [i, x, yb] = PILA[k];
      if (t < a + 0.15) return;
      if ((t - a) / (b - a) < 0.55) { cargaC = { i, entra: ease((t - a - 0.15) / (0.2 * (b - a))) }; return; }
      S.cajas.colocar(i, x, yb, Z_PILA, 0, 0, ESC_PILA);
    });

    // ---------------- PUERTA: el niño y luego Claude la abren un poco para recibir las cajas ----------------
    let k = 0;
    if (t >= LLEGA_N - 0.1 && t < REGRESA + 0.6) k = Math.min(ease((t - LLEGA_N + 0.1) / 0.3), 1 - ease((t - REGRESA) / 0.5)) * 0.55;
    for (const [a] of VIAJES) if (t >= a - 0.1 && t < a + 0.6) k = Math.max(k, Math.min(ease((t - a + 0.1) / 0.25), 1 - ease((t - a - 0.3) / 0.3)) * 0.6);
    S.puerta.abrir(k);

    // ---------------- ALEXIA: todo en susurros (la luz apenas) ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.4, 'escuchando'], [T('02').end + 0.05, 'apagada'], [T('04').end + 0.05, 'pedido'],
      [T('05').t0 + 0.6, 'apagada'], [T('10').end + 0.05, 'pedido'], [T('11').t0 + 0.5, 'feliz'], [T('13').end + 0.05, 'feliz']]);
    animBocina(alexia, 'alexia', t, dt, { estado, tenue: t < T('02').t0 ? undefined : t > T('13').end ? 0.6 : 0.35 });

    // ---------------- CLAUDE ----------------
    const l = sayAt(t);
    const C_LADO = [-1.6, 1.5, -2.6], C_PAPA = [1.45, 1.35, -0.85], C_FRENTE = [0.3, 0.95, -0.55], C_FIN = [1.75, 1.8, -2.3];
    const CLAUDE_FRENTE = T('11').t0 - 0.5;
    let cp;
    // vuelos con un arco hacia arriba: así pasa por encima de las cabezas y no frente a la cara del papá
    const vuela = (a, b, k, arco = 0.6) => { const p = mezcla(a, b, k); p[1] += Math.sin(Math.PI * k) * arco; return p; };
    const SALE = T('11').end + 0.05;   // acaba de gritar y se va a la puerta (antes del corte, para no quedar frente al papá)
    if (t < T('05').t0) cp = C_LADO;
    else if (t < TIMBRE1) cp = vuela(C_LADO, C_PAPA, ease((t - T('05').t0) / 0.7), 1.1);
    else if (t < CLAUDE_FRENTE) cp = vuela(C_PAPA, C_LADO, ease((t - TIMBRE1) / 0.9), 1.1);
    else if (t < SALE) cp = vuela(C_LADO, C_FRENTE, ease((t - CLAUDE_FRENTE) / 0.5), 0.3);
    else if (t < VIAJES[0][0]) cp = vuela(C_FRENTE, D, ease((t - SALE) / 0.6), 1.1);
    else {
      cp = D;
      VIAJES.forEach(([a, b], kk) => {
        if (t < a) return;
        const [i, x, yb] = PILA[kk], sobre = [x, yb + h(i) - 0.15, Z_PILA + 0.05];
        const vuelta = kk === VIAJES.length - 1 ? C_FIN : D, u = (t - a) / (b - a);
        if (u < 0.2) cp = D;
        else if (u < 0.55) { const v = ease((u - 0.2) / 0.35), sube = ease(Math.min(1, v / 0.4)); cp = [lerp(D[0], sobre[0], v), lerp(D[1], sobre[1], sube), lerp(D[2], sobre[2], v)]; }
        else if (u < 0.62) cp = sobre;
        else cp = mezcla(sobre, vuelta, ease(Math.min(1, (u - 0.62) / 0.38)));
        if (t >= b) cp = vuelta;
      });
    }
    const prev = PC.prev ?? cp; let vel = Math.hypot(cp[0] - prev[0], cp[2] - prev[2]) / dt; if (vel > 15) vel = 0; PC.prev = cp;
    const amp = sp('camp', 4, 0.9).step(clamp(vel / 0.8, 0, 1), dt);
    const cansado = t >= SEC ? clamp((t - SEC) / 7, 0, 1) : 0;   // cada viaje más resignado
    let mira = null;
    if (l && l.who === 'alexia') mira = V3([MESA[0], 0, MESA[1]]);
    else if (l && l.who !== 'claude' && !(t >= SEC && t < T('12').t0)) mira = cabeza(cast[l.who]);
    else if (l && l.id === '05') mira = cabeza(papa);
    const crudo = mira ? yawTo2([cp[0], cp[2]], [mira.x, mira.z]) : 0;
    const manotea = t >= T('11').aud && t < T('11').end + 0.2 ? Math.sin(t * 9) * 0.5 : 0;
    const cyaw = sp('cyaw', 1.3, 0.55, 0).step(clamp(crudo, -0.9, 0.9) + manotea, dt);
    const bob = Math.sin(t * (2.1 - cansado * 0.9)) * 0.045 * (1 - cansado * 0.5);
    cl.root.position.set(cp[0], cp[1] + bob, cp[2]); cl.root.rotation.y = cyaw;
    const env = envAt('claude', t);
    const sq = sp('csq', 3.2, 0.28).step(env * 0.08, dt);
    cl.body.position.y = 0.42; cl.body.scale.set(1 + sq * 0.5, 1 - sq * 0.45, 1 + sq * 0.5);
    const tiembla = t >= T('05').t0 && t < T('05').end ? Math.sin(t * 47) * 0.04 : 0;
    cl.body.rotation.set(sp('cbank', 1.4, 0.5).step(amp * 0.3 + cansado * 0.15, dt), 0, sp('croll', 1.5, 0.35).step(-SP.cyaw.v * 0.12, dt) + tiembla);
    cl.ant.rotation.z = sp('cant', 3.2, 0.18).step(-(SP.cyaw.v + SP.croll.v * 3) * 0.12 + cansado * 0.5, dt);   // la antena se cae de cansancio
    const brazos = (s) => {
      if (cargaC) return [-1.2, s * 0.55];                                                                     // carga la caja abajo
      if (manotea) return [-2.2 + Math.sin(t * 11 + s) * 0.6, s * 1.2];                                       // manotea
      return kf(t, [[0, [0, s * 0.2]], [T('05').aud, [0, s * 1.8]], [T('05').end + 0.3, s > 0 ? [-1.55, 0.35] : [0, s * 0.3]],
        [T('06').end, [-0.75, -s * 0.4]], [T('12').aud, s > 0 ? [-1.55, 0.35] : [-0.75, -s * 0.4]], [T('12').end, [-0.75, -s * 0.4]]]);
    };
    for (const s of [-1, 1]) { const kk = brazos(s); cl.arms[s].rotation.set(sp('cax' + s, 2.6, 0.35).step(kk[0], dt) + amp * 0.4, 0, sp('caz' + s, 2.6, 0.32).step(kk[1], dt)); }
    const emo = kf(t, [[0, 'neutral'], [T('02').aud + 0.5, 'thinking'], [T('04').aud + 1.5, 'surprised'], [T('06').end + 0.3, 'embarrassed'],
      [T('07').t0, 'thinking'], [T('11').t0, 'surprised'], [SEC, 'deadpan'], [VIAJES[3][0], 'embarrassed'], [T('12').aud, 'deadpan'], [T('12').end, 'embarrassed']]);
    drawClaudeFace(cl, { emo, mouth: mouthShape('claude', t, frameNo), blink: emo === 'neutral' ? blinkAt(t, 1.1) : 0, lookX: clamp(Math.sin(crudo - cyaw) * 2, -1, 1), smile: 0.6, t });
    // la caja que carga Claude: entra por la puerta y la lleva colgando debajo de él
    if (cargaC) {
      const { i, entra } = cargaC, bajo = [cp[0], cp[1] + 0.15 - h(i), cp[2]];
      const xyz = mezcla([AFUERA[0], 0.02, AFUERA[1]], bajo, entra);
      S.cajas.colocar(i, xyz[0], xyz[1], xyz[2], (1 - entra) * Math.PI / 2, 0, ESC_PILA);
    }

    moverAudifonos(t);
    S.tele.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras ----------------
  const caraClaude = () => cl.root.position.clone().add(V3([0, 0.45, 0]));
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  // Alexia: close-up un poco más alto de lo normal y mirando hacia abajo, para que el fondo sea el piso (atrás está el sillón con la familia)
  const alexiaCam = (p) => [V3([MESA[0] - 0.2, ALTO_MESA + 0.6, MESA[1] + 1.05 - 0.08 * p]), V3([MESA[0], ALTO_MESA - 0.02, MESA[1]])];
  const papaCam = (p) => frente(cabeza(papa), -0.1, 3.4, -0.12, -0.38, p);
  const general = (p) => [V3([0.1, 1.75, 6.3 - 0.15 * p]), V3([0.15, 1.0, -1.6])];
  const verTele = (d) => { const u = [0.15 - TELE[0], SOFA_Z - TELE[1]], n = Math.hypot(...u); return V3([TELE[0] + u[0] / n * d, 1.05, TELE[1] + u[1] / n * d]); };
  const dos = (p) => [V3([0.0, 1.5, 2.9 - 0.2 * p]), V3([1.0, 1.4, -1.2])];   // el papá y Claude
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, (p) => [verTele(1.2 + 0.25 * p), V3([TELE[0], 0.92, TELE[1]])], 50);                      // la tele prendida, a todo volumen
  SH_(T('01').t0, T('01').t1, papaCam);
  SH_(T('02').t0, T('02').t1, alexiaCam);
  SH_(T('03').t0, T('03').t1, papaCam);
  SH_(T('04').t0, T('04').t1, alexiaCam);
  SH_(T('05').t0, T('05').t1, dos, 46);                                                                          // Claude vuela al papá
  SH_(T('06').t0, T('06').t1, dos, 46);
  SH_(T('06').t1, T('07').t0, () => [V3([-0.5, 2.0, 6.0]), V3([1.0, 1.1, -1.8])], 54);                           // timbre: el niño corre por la caja
  SH_(T('07').t0, T('07').t1, (p) => [V3([-0.6, 1.35, 6.4 - 0.2 * p]), V3([-0.45, 1.0, 0.0])], 52);                        // abierta: la caja, los niños, la mamá y el papá; el niño saca los suyos y se los pone
  SH_(T('08').t0, T('08').t1, (p) => [V3([-0.8, 1.3, 6.1 - 0.2 * p]), V3([-0.65, 1.0, 0.1])], 50);                         // la niña saca los suyos y se los pone
  SH_(T('09').t0, PAZ, () => [V3([-0.5, 1.8, 7.0]), V3([-0.2, 1.15, -0.7])], 56);                                   // la mamá se pone los suyos, le avienta los del papá y se sienta
  SH_(PAZ, T('10').t0, general, 50);                                                                               // la familia en paz
  SH_(T('10').t0, T('10').t1, alexiaCam);
  SH_(T('11').t0, T('11').t1, () => [V3([0.15, 1.8, 4.6]), V3([0.15, 1.2, -1.2])], 56);                         // Claude grita frente a ellos
  SH_(T('11').t1, T('12').t0, () => [V3([-1.2, 2.5, 5.2]), V3([0.4, 1.5, -2.6])], 50);                            // las cajas: la puerta, la pila y la familia
  SH_(T('12').t0, T('12').t1, (p) => frente(caraClaude(), 0.35, 3.2, 0, -0.1, p), 28);                            // Claude, apenado, a la cámara
  SH_(T('12').t1, DUR + 1, () => [V3([0.15, 2.7, 6.6]), V3([0.15, 1.35, -1.8])], 50);                         // remate: general quieto, un poco alto para que se vea la pila
  return { simulate, shots: SHOTS };
}
