// Coreografía de «Fiesta sorpresa» (mundo casa). Escena única: la sala al anochecer (lámparas prendidas), con el sillón al
// frente (sofaAlFrente), la puerta del pasillo (pasillo) y la decoración de cumpleaños. La mamá y los niños decoran; Claude
// sostiene el lado caído del letrero. Alexia revela todo a todo volumen; el papá pregunta desde su cuarto. Claude tapa a
// Alexia: un cojín (05) y luego dos cojines, una cobija y una caja (09): una montañita. Alexia apaga las luces, todos se
// esconden agachados ENFRENTE del sillón (el sillón y el librero que está detrás quedan entre ellos y la puerta del pasillo, así
// que desde ahí no se ven, pero la cámara sí), el papá abre la puerta del pasillo y se prenden las luces: «¡Sorpresa!». Alexia revela el
// regalo desde la montañita. Remate: el papá abraza a los niños; el letrero colgando chueco; la barra de Alexia sonriendo.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, kit, cast, set } = ctx;
  const { ease, clamp, lerp, sp, SP, kf, animHuman, animBocina, envAt, mouthShape, blinkAt } = anim;
  const { drawClaudeFace } = kit;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => !l.junto && t >= l.t0 && t < l.t1);
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const dist2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const S = set.sala;
  S.sofaAlFrente(true); S.pasillo(true);
  // un librero detrás de la mitad izquierda del sillón: queda entre la puerta del pasillo y el escondite (enfrente del sillón),
  // así que desde la puerta no se ve a nadie, y la cámara (de frente) sí los ve agachados
  S.librero.colocar(-0.85, S.puntos.sofaTele[1] - 0.73);

  // ---------- lugares ----------
  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, PUERTA_P = S.puntos.puertaPasillo, ASIENTO = S.puntos.asientoTele;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]);
  const PILA = [MESA[0], MESA[1]];
  // la familia, decorando entre el sillón y la mesita (el centro queda libre para los vuelos de Claude)
  // la mamá a la izquierda; los niños a la derecha; el centro queda libre para los vuelos de Claude
  const M0 = [-1.05, -0.4], A0 = [0.9, -1.25], N0 = [1.38, -0.55];
  // el escondite: enfrente del sillón, sentados en el piso de espaldas a él y hechos bolita (el sillón y el librero quedan entre
  // ellos y la puerta del pasillo); al prender la luz saltan hacia el papá (SALTO_*: donde quedan parados)
  const ESC_M = [-0.62, -1.12], ESC_N = [0.3, -1.1], ESC_A = [1.32, -1.1];   // la niña a la derecha, con espacio para su globo entre ella y el niño   // a la mitad del respaldo (no junto al descansabrazos, que es bajo)
  const SALTO_M = [-1.45, -0.55];   // la mamá brinca hacia adelante y a la izquierda; los niños corren por detrás de ella
  const SALTO_N = [-0.4, -1.0], SALTO_A = [0.4, -1.0];   // brincan hacia la izquierda, hacia el papá
  // el papá: en el pasillo, en la puerta y en la sala; el abrazo del final a la izquierda del sillón
  const PA_PASILLO = [0.15, -4.55], PA_ABRE = [-0.95, -4.45], PA_PUERTA = [PUERTA_P[0] - 0.1, -3.5], PA_SALA = [-2.45, -2.62];
  const ABRAZO_N = [-1.82, -2.12], ABRAZO_A = [-3.13, -2.12];   // la niña a la izquierda del papá (su globo, del lado de afuera); un poco adelante: las manos del papá en sus espaldas   // la niña a la derecha del papá: su globo (en la mano derecha) queda del lado de afuera   // un poco adelante y a los lados del papá (la niña a su derecha, el niño a su izquierda)
  const aPuerta = (p) => yawTo2(p, PUERTA_P);
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + dist2(pts[i], p), 0);

  // ---------- la montañita: cada cosa se asienta sobre lo que ya hay abajo (se calcula una vez) ----------
  // El montón empieza con la mesita y la bocina; luego el cojín del 05, los dos del 09, la cobija (encima de todo, colgando
  // por los lados) y la caja (en lo más alto, inclinada según donde se apoya). Al frente queda una rendija entre la cobija y la
  // mesita, por donde se asoma la barra de Alexia.
  const MON = S.monton();
  const DOMO_Y = ALTO_MESA + alexia.BASE, DOMO_H = alexia.altura - alexia.BASE, DOMO_R = alexia.R0;
  MON.agregar((x, z) => { const r2 = ((x - PILA[0]) ** 2 + (z - PILA[1]) ** 2) / DOMO_R ** 2; return r2 < 1 ? DOMO_Y + DOMO_H * Math.sqrt(1 - r2) : r2 < 1.08 ? DOMO_Y : -Infinity; });
  const APLASTADO = 0.93;   // un cojín ya asentado queda un poco aplastado
  const COJ = {   // dónde está en el sillón ([x, y, z, giroX, giroY, giroZ]) y dónde se asienta en la montañita
    0: { sofa: [0.0, ASIENTO + 0.038, -1.62, 0, 0.12, 0], pila: { x: PILA[0] - 0.11, z: PILA[1] - 0.07, giro: 0.25 } },      // el del 05: encima de Alexia, cargado a la izquierda (la barra se ve por la derecha)
    1: { sofa: [-0.95, ASIENTO + 0.038, -1.62, 0, -0.1, 0], pila: { x: PILA[0] + 0.3, z: PILA[1] - 0.04, giro: -0.3 } },    // a la derecha, recargado en Alexia y en el primero
    3: { sofa: [-0.4, ASIENTO + 0.038, -1.62, 0, 0.05, 0], pila: { x: PILA[0] + 0.06, z: PILA[1] - 0.2, giro: 0.1 } },       // atrás y arriba, sobre los otros dos
  };
  for (const i of [0, 1, 3]) MON.agregar(S.cojines.asentar(i, { ...COJ[i].pila, soporte: MON.alto, aplasta: APLASTADO }));
  const COBIJA_PISO = [-0.75, 0, 0.8, 0.25];   // la cobija doblada, en el piso junto a la mesita
  // su orilla de enfrente queda justo frente a la bocina: entre la cobija y la mesita queda la rendija por donde se asoma la barra
  MON.agregar(S.cobija.preparar(PILA[0] + 0.02, PILA[1] + 0.215 - 0.4, MON.alto, { pendiente: 2.6, meseta: 0.035 }));
  const CAJA_I = 13, CAJA_PISO = [1.05, 0.1, 0.5];   // [x, z, giro]: la caja de la decoración, en el piso junto a la mesita
  // la caja: en la parte más alta de la montañita, inclinada según la cobija, sin atravesarla
  const CAJA_PILA = (() => {
    const { w, h, d } = S.cajas.lista[CAJA_I].userData, ry = 0.45;
    let best = [PILA[0], PILA[1], -1];
    for (let x = PILA[0] - 0.2; x <= PILA[0] + 0.2; x += 0.02) for (let z = PILA[1] - 0.2; z <= PILA[1] + 0.12; z += 0.02) { const a = MON.alto(x, z); if (a > best[2]) best = [x, z, a]; }
    const [cx, cz] = best, ax = [Math.sin(ry), Math.cos(ry)];
    const rx = clamp(Math.atan2(MON.alto(cx - ax[0] * 0.12, cz - ax[1] * 0.12) - MON.alto(cx + ax[0] * 0.12, cz + ax[1] * 0.12), 0.24), -0.35, 0.35);
    const e = new THREE.Euler(rx, ry, 0), v = new THREE.Vector3(); let yc = -Infinity;
    for (const u of [-1, -0.5, 0, 0.5, 1]) for (const q of [-1, -0.5, 0, 0.5, 1]) { v.set(u * w / 2, -h / 2, q * d / 2).applyEuler(e); yc = Math.max(yc, MON.alto(cx + v.x, cz + v.z) - v.y); }
    return [cx, yc - h / 2, cz, ry, rx];   // [x, y de la base (para colocar), z, giroY, giroX]
  })();

  // ---------- tiempos (todos salen de las líneas) ----------
  const CONGELA = T('02').end + 0.05;                      // todos se congelan y voltean a la puerta del pasillo
  const SUELTA_GLOBO = T('04').aud + 0.12;                 // el niño levanta las manos: se le va el globo
  const SUELTA = T('05').t0 + 0.1;                         // Claude suelta el letrero
  const G0 = SUELTA + 0.75, D0 = G0 + 0.85;                // agarra el cojín del sillón y lo deja caer sobre Alexia
  const TR = T('09').end - 0.15;                           // los viajes de Claude para taparla
  const G1 = TR + 0.45, D1 = TR + 0.9, G2 = D1 + 0.45, D2 = D1 + 0.9, G3 = D2 + 0.45, D3 = D2 + 0.9;
  const APAGA = T('10').end + 0.1;                         // Alexia apaga las luces
  const PRENDE = T('11a').aud - 0.2;                       // el papá prende la luz
  const SALTA = PRENDE + 0.05;                             // y saltan de detrás del sillón
  // el papá viene por el pasillo desde antes de la 09b («¡Ahí viene!»): se oyen sus pasos; llega a la puerta ya a oscuras
  const PA_CAMINA = T('09b').t0, PA_LLEGA = APAGA + 0.55 + dist2(PA_PASILLO, PA_ABRE) / 1.15, PA_VEL = dist2(PA_PASILLO, PA_ABRE) / (PA_LLEGA - PA_CAMINA);
  const ABRE = PA_LLEGA + 0.1, ASOMA = ABRE + 0.5, PA_EN_PUERTA = ASOMA + 0.45;
  const PA_ENTRA = T('12').t0 - 0.6, PA_LLEGA_SALA = PA_ENTRA + dist2(PA_PUERTA, PA_SALA) / 1.0;
  const VE_ALEXIA = T('13').aud + 1.6;                     // el papá voltea a ver la montañita
  const N_VA = T('12').aud, A_VA = T('12').aud + 0.9;     // los niños corren a abrazar al papá mientras dice su línea (por enfrente de la mamá)
  // rutas para esconderse (en lo oscuro: unos pasos hasta enfrente del sillón) y para ir con el papá (por delante de la mamá)
  const ESCONDE_A = [A0, ESC_A], ESCONDE_M = [M0, ESC_M], ESCONDE_N = [N0, [0.45, -0.35], ESC_N];
  const E_VA_A = APAGA + 0.12, E_VA_M = APAGA + 0.2, E_VA_N = APAGA + 0.15, VEL_E = 1.8;
  const A_ABRAZO = [SALTO_A, [0.25, -1.2], [-2.0, -1.2], [-3.5, -1.25], [-3.6, -2.0], ABRAZO_A];   // por detrás de la mamá (su globo, sobre el sillón); llega de lado, ya mirando al papá   // por delante de la mamá
  const M_JUNTA = [-1.0, -1.3], M_VA = T('14').t0 + 1.0;                 // la mamá se hace a un lado para ver el abrazo
  const N_ABRAZO = [SALTO_N, [-1.0, -1.22], [-1.95, -1.27], [-1.9, -1.75], ABRAZO_N];   // llega al lado izquierdo del papá
  const LLEGA_N2 = N_VA + largo(N_ABRAZO) / 2.2, LLEGA_A2 = A_VA + largo(A_ABRAZO) / 1.3;
  const ABRAZA = Math.max(LLEGA_N2, LLEGA_A2) + 0.1, PRIMERO = Math.min(LLEGA_N2, LLEGA_A2);   // cuando ya llegaron los dos / el primero

  // ---------- ayudantes ----------
  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const BRAZO_GLOBO = (s) => [-0.25, s * 0.8, -0.25];   // el brazo del globo, abierto hacia el lado
  const P = { papa: H(-1.57), mama: H(1.1), nino: H(-0.6), nina: H(0.5) };
  const PC = {};
  let frameNo = 0;
  const REPOSO = [0, 0, 0];
  function camino(pts, t0, vel, t) {   // recorrido por una línea quebrada a velocidad constante: [posición, rumbo, ¿en camino?]
    let d = Math.max(0, (t - t0) * vel);
    for (let i = 0; i < pts.length - 1; i++) { const L = dist2(pts[i], pts[i + 1]); if (d <= L) return [mezcla(pts[i], pts[i + 1], d / L), yawTo2(pts[i], pts[i + 1]), t > t0]; d -= L; }
    const n = pts.length; return [pts[n - 1], yawTo2(pts[n - 2], pts[n - 1]), false];
  }
  const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
  const continuo = (Pk) => { Pk.yaw = cerca(Pk.yaw, Pk._y ?? Pk.yaw); Pk._y = Pk.yaw; Pk.look = cerca(Pk.look, Pk.yaw); };
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  const mano = (R, s) => { R.arms[s].wr.updateWorldMatrix(true, false); return R.arms[s].wr.localToWorld(new THREE.Vector3(0, -0.13, 0.02)); };
  const manoClaude = (s) => { cl.hands[s].updateWorldMatrix(true, false); return cl.hands[s].localToWorld(new THREE.Vector3(0, -0.02, 0)); };
  const arr = (v) => [v.x, v.y, v.z];
  // cae desde y0 hasta y1 en d segundos (con gravedad) y rebota un poquito
  const caida = (t, ta, y0, y1, d = 0.17) => { const u = (t - ta) / d; if (u < 1) return y0 + (y1 - y0) * u * u; const r = t - ta - d; return y1 + 0.04 * Math.exp(-r * 9) * Math.abs(Math.sin(r * 21)); };
  const SOLTADO = {};
  // Globo de mano: flota arriba y a un lado de la cabeza (del lado de la mano), con el hilo tenso desde la mano; nunca atraviesa
  // cabezas (la suya ni las de los demás) y sigue a la mano con un poco de retraso y balanceo (resortes).
  const HUMANOS = [papa, mama, nino, nina];
  const medioCabeza = (R) => 0.31 * (R.escala ?? 1) * (R.o.cabeza ?? 1) + 0.07;   // medio cubo de la cabeza + el pelo
  // zona prohibida de cada persona: un cilindro alrededor de su cabeza (y su cuerpo, para quien es más alto que el globo)
  const apartar = (p, quien) => {
    for (let n = 0; n < 2; n++) {
    { const c = cl.root.position, rad = 0.7;   // Claude: su cuerpo y sus bracitos
      if (p[1] > c.y - 0.2 && p[1] < c.y + 1.05) { const dx = p[0] - c.x, dz = p[2] - c.z, d = Math.hypot(dx, dz); if (d < rad) { const k = d > 1e-3 ? rad / d : 0; p[0] = c.x + (d > 1e-3 ? dx * k : rad); p[2] = c.z + dz * k; } } }
    for (const Q of HUMANOS) {
      if (!Q.root.visible || Q === quien) continue;
      const c = cabeza(Q), rc = medioCabeza(Q), techo = c.y + rc + 0.3;
      if (p[1] > techo) continue;
      const rad = Math.max(rc * 1.42, ((Q.o.torsoW ?? 0.55) / 2 + 0.1) * (Q.escala ?? 1) * 1.42) + 0.22;   // (cubre la cabeza aunque esté girada)
      for (const [cx, cz] of [[c.x, c.z], [Q.root.position.x, Q.root.position.z]]) {
        const dx = p[0] - cx, dz = p[2] - cz, d = Math.hypot(dx, dz);
        if (d < rad) { const k = d > 1e-3 ? rad / d : 0; p[0] = cx + (d > 1e-3 ? dx * k : rad); p[2] = cz + dz * k; }
      }
    }
    }
    return p;
  };
  // Globo de mano: quien lo sostiene lleva ese brazo abierto hacia el lado (ver BRAZO_GLOBO), así que el globo flota arriba
  // de la mano, a un lado de la cabeza, con el hilo casi vertical (nunca le cruza la cabeza); se aparta de los demás y de Claude,
  // y sigue a la mano con un poco de retraso y balanceo (resortes).
  function globoDeMano(i, R, s, t, dt) {
    const h = arr(mano(R, s)), cab = cabeza(R), rc = medioCabeza(R);
    // firme: siempre arriba de su coronilla y nunca encima de su cabeza (del lado de la mano)
    const propio = (p) => {
      p[1] = Math.max(p[1], cab.y + rc + 0.25);
      let dx = p[0] - cab.x, dz = p[2] - cab.z; const d = Math.hypot(dx, dz), min = rc * 1.42 + 0.2;
      if (d < min) { let ux = h[0] - cab.x, uz = h[2] - cab.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
        const a = Math.max(0, dx * ux + dz * uz); dx = dx - ux * a; dz = dz - uz * a;   // lo lleva al lado de la mano
        p[0] = cab.x + ux * min + dx * 0.3; p[2] = cab.z + uz * min + dz * 0.3; }
      return p;
    };
    const obj = apartar(propio([h[0], h[1] + 0.85, h[2]]), R);
    const g = apartar(propio([0, 1, 2].map(j => sp('globo' + i + j, 1.6, 0.42, obj[j]).step(obj[j], dt) + (j === 0 ? Math.sin(t * 1.4 + i) * 0.025 : j === 2 ? Math.cos(t * 1.1 + i) * 0.02 : 0))), R);
    S.cumple.globo(i, h, t, g);
  }   // dónde iba cada cosa en el momento en que Claude la suelta (se guarda en el primer cuadro)
  // ruta de Claude: [segundo, [x, y, z], arco]; entre dos puntos va con ease y un arco hacia arriba
  function ruta(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [ta, a] = keys[i], [tb, b, arco = 0] = keys[i + 1];
      if (t < tb) { const k = ease((t - ta) / (tb - ta)), p = mezcla(a, b, k); p[1] += Math.sin(Math.PI * k) * arco; return p; }
    }
    return keys[keys.length - 1][1];
  }
  // C_PILA: arriba a la izquierda de la montañita, donde espera (fuera de los close-ups y sin tapar a nadie); C_MAMA: junto a la mamá, para oír lo que le pide
  const C_LETRERO = [1.55, 1.75, -3.24], C_PILA = [-0.35, 1.55, 0.35], C_MAMA = [-0.25, 1.0, -0.1], C_SOBRE = [PILA[0], 0.98, PILA[1] + 0.02];
  const C_SOFA0 = [0.0, 0.4, -1.58], C_SOFA1 = [-0.675, 0.4, -1.58], C_COBIJA = [COBIJA_PISO[0], 0.14, COBIJA_PISO[2]], C_CAJA = [CAJA_PISO[0], 0.16, CAJA_PISO[1]];
  // en el apagón Claude también se esconde: se sienta en el piso enfrente del sillón, a la derecha del niño, y sale con todos
  const C_ESCONDE = [1.95, -0.15, -1.2], C_SALE = [2.0, 1.0, -1.12];
  const C_VA = APAGA + 0.6, C_REGRESA = VE_ALEXIA - 0.1;
  const RUTA_C = [
    [0, C_LETRERO], [SUELTA + 0.12, C_LETRERO], [SUELTA + 0.45, [0.5, 1.45, -2.1], 0.1], [G0, C_SOFA0], [G0 + 0.1, C_SOFA0],
    [D0 - 0.05, C_SOBRE, 0.35], [D0 + 0.2, C_SOBRE], [D0 + 0.65, C_PILA, 0.1],
    [T('08').end, C_PILA], [T('09').t0 + 0.1, C_MAMA, 0.15],
    [TR, C_MAMA], [TR + 0.2, [-0.15, 1.2, -0.75], 0.05], [G1 - 0.05, C_SOFA1, 0.1], [G1 + 0.05, C_SOFA1], [D1 - 0.03, C_SOBRE, 0.45], [D1 + 0.05, C_SOBRE],
    [G2 - 0.05, C_COBIJA, 0.4], [G2 + 0.05, C_COBIJA], [D2 - 0.03, C_SOBRE, 0.4], [D2 + 0.05, C_SOBRE],
    [G3 - 0.05, C_CAJA, 0.3], [G3 + 0.05, C_CAJA], [D3 - 0.03, C_SOBRE, 0.35], [D3 + 0.08, C_SOBRE], [D3 + 0.35, C_PILA, 0.1],
    [C_VA, C_PILA], [C_VA + 0.55, [1.95, 1.1, -0.2], 0.1], [C_VA + 1.0, C_ESCONDE], [SALTA, C_ESCONDE], [SALTA + 0.3, C_SALE],
    [C_REGRESA, C_SALE], [T('14').t0 - 0.55, C_PILA, 0.5],   // llega medio segundo antes de su línea, ya quieto
  ];
  // el letrero: el lado izquierdo en su clavo; el derecho en la mano de Claude y, cuando lo suelta, atorado en la cortina
  const CLAVO = [-1.25, 2.97, -3.56], ATORADO = [1.24, 1.98, -3.43];

  // ---------- la decoración: ramos de globos (en los descansabrazos y en la lámpara) ----------
  const RAMOS = [[-1.35, 1.66, -2.5], [-2.55, 1.6, -3.36], [3.88, 1.02, -3.3]];   // arriba del librero, en la lámpara y en la lámpara de la derecha

  function simulate(t, dt) {
    const oscuro = t >= APAGA && t < PRENDE;
    const habla = (id) => t >= T(id).aud - 0.1 && t < T(id).end + 0.15;
    const congelados = (t >= CONGELA && t < T('04').t0) || (t >= T('06').t1 && t < T('08').t0) || (t >= T('09b').t0 + 0.4 && t < T('09b').end + 0.2);   // voltean a la puerta del pasillo (en la 09b: se oyen los pasos)
    const clp = [cl.root.position.x, cl.root.position.z];

    // ---------------- MAMÁ ----------------
    const pm = P.mama;
    pm.sentado = null; pm.sentar = null; pm.rodilla = null; pm.lean = 0; pm.nod = 0; pm.gesto = undefined; pm.arms = undefined; pm.reposo = undefined;
    let jM = 0;
    if (t < E_VA_M) {
      pm.pos = M0;
      const aAlexia = yawTo2(M0, PILA), aClaude = yawTo2(M0, clp);
      pm.yaw = congelados ? lerp(aAlexia, aPuerta(M0), 0.55) : t >= T('09').t0 - 0.3 ? aClaude : aAlexia;
      pm.look = congelados ? aPuerta(M0) : t >= T('05').t0 && t < T('06').t0 ? aClaude : t >= T('09').t0 - 0.3 ? aClaude : aAlexia;
      if (t < T('01').t0 - 0.3) { pm.yaw = 0.9; pm.look = yawTo2(M0, A0); pm.arms = { 1: [-1.2 + 0.15 * Math.sin(t * 3), 0.3, -0.6], [-1]: [-1.0, -0.2, -0.7] }; }   // les acomoda los globos a los niños
      if (habla('01')) { pm.arms = { 1: [-1.35, -0.32, -2.1] }; pm.lean = 0.12; }                                                // dedo en la boca
      if (t >= T('02').aud && t < T('04').t0) pm.reposo = 'cruzados';
      if (habla('09')) pm.gesto = 'suave';
    } else if (t < SALTA) {
      const [p, r, va] = camino(ESCONDE_M, E_VA_M, VEL_E, t);
      const llega = E_VA_M + largo(ESCONDE_M) / VEL_E, k = ease((t - llega - 0.35) / 0.3);   // primero se voltea y luego se agacha
      pm.pos = p; pm.yaw = va ? r : 0; pm.look = pm.yaw;
      if (k > 0) { pm.sentado = 0; pm.sentar = k; pm.rodilla = 0; pm.lean = 1.0 * k; pm.nod = 0.35 * k; pm.yaw = 0; pm.look = 0; }   // hecha bolita
    } else {
      const aPapa = yawTo2(SALTO_M, [papa.root.position.x, papa.root.position.z]);
      const [pj, rj, vj] = camino([SALTO_M, M_JUNTA], M_VA, 1.0, t);
      pm.pos = t < M_VA ? mezcla(ESC_M, SALTO_M, ease((t - SALTA) / 0.5)) : pj;
      pm.yaw = vj ? rj : t >= M_VA ? -0.6 : t >= T('13').aud ? yawTo2(SALTO_M, PILA) : lerp(0, -1.25, ease((t - SALTA) / 0.3));
      pm.look = vj ? rj : t >= M_VA ? yawTo2(M_JUNTA, PA_SALA) : t >= T('13').aud ? yawTo2(SALTO_M, PILA) : aPapa;
      const k = 1 - ease((t - SALTA) / 0.22);
      if (k > 0) { pm.sentado = 0; pm.sentar = k; pm.rodilla = 0; pm.lean = 1.0 * k; }
      jM = t < SALTA + 0.5 ? 0.22 * Math.sin(Math.PI * (t - SALTA) / 0.5) : 0;
      if (t < T('11a').end + 0.4) pm.gesto = 'brazosArriba'; else pm.reposo = 'entrelazadas';
    }
    pm.smile = oscuro ? 0.5 : t >= SALTA ? 0.85 : congelados ? -0.1 : habla('09') ? 0.1 : 0.55;
    pm.browY = congelados || (t >= T('02').aud && t < T('02').end) ? 0.12 : t >= SALTA && t < T('12').t0 ? 0.1 : 0;
    pm.browTilt = congelados || habla('09') ? 0.3 : t >= T('06').aud && t < T('06').end ? 0.35 : 0;
    pm.lid = 0;
    continuo(pm); animHuman(mama, 'mama', t, dt, frameNo, pm); mama.root.position.y += jM;

    // ---------------- NIÑO ----------------
    const pn = P.nino;
    pn.sentado = null; pn.sentar = null; pn.rodilla = null; pn.lean = 0; pn.nod = 0; pn.gesto = undefined; pn.arms = undefined; pn.tilt = 0;
    let jN = 0;
    if (t < E_VA_N) {
      pn.pos = N0;
      const aAlexia = yawTo2(N0, PILA);
      pn.yaw = congelados ? lerp(-0.6, aPuerta(N0), 0.5) : habla('04') ? -0.95 : -0.6;
      pn.look = congelados ? aPuerta(N0) : habla('04') ? -1.35 : t >= T('05').t0 && t < T('06').t0 ? yawTo2(N0, clp) : t >= T('09').t1 && t < T('09b').t0 ? yawTo2(N0, clp) : aAlexia;
      if (t < T('02').aud) { pn.look = -0.2 + 0.25 * Math.sin(t * 1.3); pn.arms = { 1: [-1.5 + 0.2 * Math.sin(t * 2.4), 0.25, -0.5] }; }   // levanta su globo y lo mira
      if (habla('04')) pn.gesto = 'alarma';
      if (t >= CONGELA && t < T('04').aud - 0.1) pn.arms = { 1: [-1.3, 0.25, -0.6], [-1]: [-0.3, -0.2, -0.4] };   // congelado con el globo
    } else if (t < SALTA) {
      const [p, r, va] = camino(ESCONDE_N, E_VA_N, VEL_E, t);
      const llega = E_VA_N + largo(ESCONDE_N) / VEL_E, k = ease((t - llega - 0.35) / 0.3);
      pn.pos = p; pn.yaw = va ? r : 0; pn.look = pn.yaw;
      if (k > 0) { pn.sentado = 0; pn.sentar = k; pn.rodilla = 0; pn.lean = 0.95 * k; pn.nod = 0.3 * k; pn.yaw = 0; pn.look = 0; }
    } else if (t < N_VA) {
      pn.pos = mezcla(ESC_N, SALTO_N, ease((t - SALTA) / 0.5)); pn.yaw = t >= T('13').aud ? yawTo2(SALTO_N, PILA) : lerp(0, -1.2, ease((t - SALTA) / 0.3));
      pn.look = t >= T('13').aud ? yawTo2(SALTO_N, PILA) : yawTo2(SALTO_N, [papa.root.position.x, papa.root.position.z]);
      const k = 1 - ease((t - SALTA) / 0.22);
      if (k > 0) { pn.sentado = 0; pn.sentar = k; pn.rodilla = 0; pn.lean = 0.95 * k; }
      jN = t < SALTA + 0.5 ? 0.25 * Math.sin(Math.PI * (t - SALTA) / 0.5) : 0;
      if (t < T('11a').end + 0.4) pn.gesto = 'brazosArriba';
    } else {
      const [p, r, va] = camino(N_ABRAZO, N_VA, 2.2, t);
      pn.pos = p; pn.yaw = va ? r : -1.2; pn.look = va ? r : yawTo2(ABRAZO_N, PA_SALA);
      if (t >= ABRAZA) { pn.arms = { [-1]: [-0.3, -0.75, -0.6] }; pn.tilt = 0.08; pn.yaw = -0.35; pn.look = -0.2; }   // abraza al papá del costado
    }
    pn.smile = t >= SALTA ? 0.95 : oscuro ? 0.6 : habla('04') ? -0.3 : congelados ? -0.2 : t >= T('05').t0 && t < T('06').end ? 0.1 : 0.7;
    pn.browY = habla('04') || congelados ? 0.14 : t >= SALTA ? 0.06 : 0.02;
    pn.browTilt = habla('04') || congelados ? 0.4 : 0;
    pn.lid = 0;
    continuo(pn); animHuman(nino, 'nino', t, dt, frameNo, pn); nino.root.position.y += jN;

    // ---------------- NIÑA ----------------
    const pa = P.nina;
    pa.sentado = null; pa.sentar = null; pa.rodilla = null; pa.lean = 0; pa.nod = 0; pa.gesto = undefined; pa.arms = undefined; pa.tilt = 0;
    let jA = 0;
    if (t < E_VA_A) {
      pa.pos = A0;
      const aAlexia = yawTo2(A0, PILA);
      pa.yaw = congelados ? lerp(0.3, aPuerta(A0), 0.5) : habla('08') ? 0.15 : 0.3;
      pa.look = congelados ? aPuerta(A0) : habla('08') ? -0.15 : t >= T('05').t0 && t < T('06').t0 ? yawTo2(A0, clp) : t >= T('09').t1 && t < T('09b').t0 ? yawTo2(A0, clp) : aAlexia;
      if (t < T('02').aud) { pa.look = yawTo2(A0, N0) + 0.2 * Math.sin(t * 1.7); pa.nod = 0.05 * Math.sin(t * 5); }   // brinca de gusto con su globo, junto a su hermano   // brinca de gusto con su globo
      if (habla('08')) pa.tilt = 0.14;
    } else if (t < SALTA) {
      const [p, r, va] = camino(ESCONDE_A, E_VA_A, VEL_E, t);
      const llega = E_VA_A + largo(ESCONDE_A) / VEL_E, k = ease((t - llega - 0.35) / 0.3);
      pa.pos = p; pa.yaw = va ? r : 0; pa.look = pa.yaw;
      if (k > 0) { pa.sentado = 0; pa.sentar = k; pa.rodilla = 0; pa.lean = 0.9 * k; pa.nod = 0.3 * k; pa.yaw = 0; pa.look = 0; }
    } else if (t < A_VA) {
      pa.pos = mezcla(ESC_A, SALTO_A, ease((t - SALTA) / 0.5)); pa.yaw = t >= T('13').aud ? yawTo2(SALTO_A, PILA) : lerp(0, -1.2, ease((t - SALTA) / 0.3));
      pa.look = t >= T('13').aud ? yawTo2(SALTO_A, PILA) : yawTo2(SALTO_A, [papa.root.position.x, papa.root.position.z]);
      const k = 1 - ease((t - SALTA) / 0.22);
      if (k > 0) { pa.sentado = 0; pa.sentar = k; pa.rodilla = 0; pa.lean = 0.9 * k; }
      jA = t < SALTA + 0.5 ? 0.22 * Math.sin(Math.PI * (t - SALTA) / 0.5) : 0;
      if (t < T('11a').end + 0.4) pa.gesto = 'brazosArriba';
    } else {
      const [p, r, va] = camino(A_ABRAZO, A_VA, 1.3, t);
      pa.pos = p; pa.yaw = va ? r : 1.2; pa.look = va ? r : yawTo2(ABRAZO_A, PA_SALA);
      if (t >= ABRAZA) { pa.arms = { 1: [-0.3, 0.75, -0.6] }; pa.tilt = -0.08; pa.yaw = 0.35; pa.look = 0.2; }   // abraza con la mano libre; el globo, del lado de afuera
    }
    pa.smile = habla('08') ? 1 : t >= SALTA ? 1 : congelados ? -0.1 : 0.8;
    pa.browY = congelados ? 0.12 : habla('08') ? 0.1 : 0.03;
    pa.browTilt = habla('08') ? 0.45 : congelados ? 0.35 : 0;
    pa.lid = 0;
    // el brazo que sostiene el globo, un poco abierto hacia el lado (así el hilo no le pasa por la cabeza ni el cuerpo),
    // salvo cuando la coreografía le pide otra cosa a ese brazo o levanta los brazos de gusto
    if (pa.gesto !== 'brazosArriba' && !(pa.arms && pa.arms[-1])) pa.arms = { ...(pa.arms ?? {}), [-1]: BRAZO_GLOBO(-1) };
    continuo(pa); animHuman(nina, 'nina', t, dt, frameNo, pa); nina.root.position.y += jA;

    // ---------------- PAPÁ: en su cuarto (no se ve) hasta el apagón ----------------
    const pp = P.papa;
    pp.lean = 0; pp.nod = 0; pp.gesto = undefined; pp.arms = undefined; pp.tilt = 0;
    // Brazos del papá de la puerta al abrazo: una sola secuencia continua (sin regresar al reposo entre poses, para que los
    // resortes no den latigazos): jala la puerta → prende la luz con la mano del lado del apagador (su izquierda, -x) →
    // ¡sorpresa!: los brazos abiertos al frente, y así se queda mientras dice su línea → al llegar los niños, los baja a sus espaldas.
    if (t >= ABRE - 0.4) {
      const CARA = (s) => [-1.15, s * 0.3, -0.95], ABRAZO = (s) => [-0.1, s * 0.18, -0.3], BAJA = (s) => [-0.6, s * 0.15, -0.5];   // sorpresa: brazos abiertos al frente (codos abajo); abrazo: las manos en las espaldas de los niños
      pp.arms = {
        1: kf(t, [[0, REPOSO], [ABRE - 0.4, [-0.45, 0.12, -0.5]], [ABRE - 0.2, [-0.8, 0.15, -0.55]], [ASOMA + 0.1, [-0.45, 0.1, -0.5]], [ASOMA + 0.35, REPOSO],
          [SALTA + 0.05, [-1.1, 0.35, -1.3]], [SALTA + 0.22, CARA(1)], [PRIMERO - 0.7, BAJA(1)], [PRIMERO - 0.3, ABRAZO(1)]]),
        [-1]: kf(t, [[0, REPOSO], [PRENDE - 0.55, [-0.4, -0.5, -0.5]], [PRENDE - 0.35, [-0.25, -0.95, -0.55]], [SALTA + 0.05, [-1.1, -0.35, -1.3]], [SALTA + 0.22, CARA(-1)],
          [PRIMERO - 0.7, BAJA(-1)], [PRIMERO - 0.3, ABRAZO(-1)]]),
      };
      pp.gesto = false;
    }
    papa.root.visible = t >= PA_CAMINA;
    if (t < ABRE) {
      const [p] = camino([PA_PASILLO, PA_ABRE], PA_CAMINA, PA_VEL, t);
      pp.pos = t < PA_CAMINA ? PA_PASILLO : p; pp.yaw = t < PA_LLEGA ? -1.5 : -0.5; pp.look = pp.yaw;
    } else if (t < PA_ENTRA) {
      const k = ease((t - ASOMA) / 0.45);
      pp.pos = t < ASOMA ? PA_ABRE : mezcla(PA_ABRE, PA_PUERTA, k);
      pp.yaw = t < ASOMA ? -0.5 : lerp(-0.5, 0.25, k);
      pp.look = t < PA_EN_PUERTA ? pp.yaw : t < PRENDE - 0.3 ? 0.35 + 0.35 * Math.sin((t - PA_EN_PUERTA) * 4) : 0.7;
      if (t >= PA_EN_PUERTA - 0.2 && t < PRENDE) { pp.lean = 0.22; pp.nod = 0.1; }                    // se asoma
    } else {
      const [p, r, va] = camino([PA_PUERTA, PA_SALA], PA_ENTRA, 1.0, t);
      pp.pos = p; pp.yaw = va ? r : t >= ABRAZA ? 0.05 : 0.25;
      pp.look = t >= VE_ALEXIA && t < T('14').t1 ? yawTo2(PA_SALA, PILA) : t >= ABRAZA ? 0.1 : 0.5;   // voltea a ver la montañita
    }
    const calcetines = t >= T('13').aud + 2.0 && t < T('14').t1;   // «calcetines, talla nueve»: se le cae la cara
    pp.smile = calcetines ? 0.0 : t >= SALTA + 0.6 ? 0.85 : 0.35;
    pp.browY = t >= SALTA && t < T('12').end ? 0.14 : calcetines ? 0.1 : 0;
    pp.browTilt = calcetines ? 0.3 : 0;
    pp.lid = 0;
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);

    // ---------------- PUERTA DEL PASILLO Y LUCES ----------------
    S.puertaPasillo.abrir(t < ABRE ? 0 : ease((t - ABRE) / 0.5));
    S.luces(oscuro ? 0 : 1);

    // ---------------- ALEXIA ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.5, 'escuchando'], [T('02').end + 0.05, 'feliz'], [T('05').aud + 0.3, 'escuchando'],
      [T('06').end + 0.05, 'feliz'], [T('09').end + 0.05, 'escuchando'], [T('10').end + 0.05, 'feliz'], [T('13').end + 0.05, 'feliz']]);
    animBocina(alexia, 'alexia', t, dt, { estado });

    // ---------------- CLAUDE ----------------
    const l = sayAt(t);
    const cp = ruta(t, RUTA_C);
    const prev = PC.prev ?? cp; let vel = Math.hypot(cp[0] - prev[0], cp[2] - prev[2]) / dt; if (vel > 15) vel = 0; PC.prev = cp;
    const amp = sp('camp', 4, 0.9).step(clamp(vel / 0.8, 0, 1), dt);
    let mira = null;
    if (t >= T('14').t0 - 1.0) mira = V3([-1.35, 0, 3.1]);                                              // a la cámara
    else if (t >= TR && t < D3 + 0.55) mira = V3([PILA[0], 0, PILA[1]]);
    else if (l && l.who === 'alexia') mira = V3([PILA[0], 0, PILA[1]]);
    else if (l && (l.who === 'papa' && t < PA_CAMINA)) mira = V3([PUERTA_P[0], 0, PUERTA_P[1]]);
    else if (l && l.who !== 'claude') mira = cabeza(cast[l.who]);
    else if (congelados) mira = V3([PUERTA_P[0], 0, PUERTA_P[1]]);
    else if (t >= SUELTA && t < D0 + 0.2) mira = V3([PILA[0], 0, PILA[1]]);
    const crudo = mira ? yawTo2([cp[0], cp[2]], [mira.x, mira.z]) : 0;
    const cyaw = sp('cyaw', 1.3, 0.55, 0).step(clamp(crudo, -1.2, 1.2), dt);
    const bob = Math.sin(t * 2.1) * 0.04;
    cl.root.position.set(cp[0], cp[1] + bob, cp[2]); cl.root.rotation.y = cyaw;
    const env = envAt('claude', t);
    const sq = sp('csq', 3.2, 0.28).step(env * 0.08, dt);
    const agachado = sp('cagacha', 2.5, 0.7).step(t >= C_VA + 0.9 && t < SALTA ? 1 : 0, dt);   // escondido: se aplasta un poco (se agacha a su manera)
    cl.body.position.y = 0.42 - 0.06 * agachado; cl.body.scale.set(1 + sq * 0.5 + 0.08 * agachado, 1 - sq * 0.45 - 0.17 * agachado, 1 + sq * 0.5 + 0.08 * agachado);
    cl.body.rotation.set(sp('cbank', 1.4, 0.5).step(amp * 0.3, dt), 0, sp('croll', 1.5, 0.35).step(-SP.cyaw.v * 0.12, dt));
    cl.ant.rotation.z = sp('cant', 3.2, 0.18).step(-(SP.cyaw.v + SP.croll.v * 3) * 0.12, dt);
    const carga = (t >= G0 && t < D0) || (t >= G1 && t < D1 + 0.08) || (t >= G2 && t < D2) || (t >= G3 && t < D3);
    const brazos = (s) => {
      if (t < SUELTA) return s < 0 ? [-0.25, -2.75] : [0, 0.3];                                   // sostiene el letrero
      if (carga) return [-0.55, s * 0.3];                                                         // carga algo abajo
      if (t >= T('14').aud && t < T('14').end) return kf(t, [[0, [0, s * 0.25]], [T('14').aud + 1.2, [-0.2, s * 0.75]], [T('14').aud + 1.8, [0, s * 0.25]]]);   // encoge los bracitos
      return kf(t, [[0, [0, s * 0.3]], [T('09').aud, [-0.6, s * 0.2]], [T('09').end, [0, s * 0.3]], [SALTA, [-0.12, s * 2.35]], [T('11a').end + 0.3, [0, s * 0.35]]]);
    };
    for (const s of [-1, 1]) { const kk = brazos(s); cl.arms[s].rotation.set(sp('cax' + s, 2.6, 0.35).step(kk[0], dt) + amp * 0.3, 0, sp('caz' + s, 2.6, 0.32).step(kk[1], dt)); }
    const emo = kf(t, [[0, 'happy'], [T('02').aud + 0.5, 'surprised'], [T('04').t0, 'embarrassed'], [T('05').t0, 'thinking'], [T('06').aud + 0.8, 'surprised'],
      [T('07').t0, 'embarrassed'], [T('09').aud, 'thinking'], [T('09').end, 'excited'], [D3 + 0.2, 'proud'], [T('10').aud + 1.0, 'surprised'],
      [SALTA, 'excited'], [T('12').t0, 'happy'], [T('13').aud + 1.0, 'embarrassed'], [T('14').t0, 'deadpan']]);
    drawClaudeFace(cl, { emo, mouth: mouthShape('claude', t, frameNo), blink: emo === 'neutral' || emo === 'happy' ? blinkAt(t, 1.1) : 0, lookX: clamp(Math.sin(crudo - cyaw) * 2, -1, 1), smile: 0.6, t });

    // ---------------- LA MONTAÑITA: cojines, cobija y caja ----------------
    // en su lugar → en la mano de Claude (desde tg) → cae (desde td) con gravedad, rebota un poquito y se aplasta al asentarse
    const manoI = arr(manoClaude(-1)), manoD = arr(manoClaude(1));
    const LLEGA = 0.18;
    const aplastar = (r) => r < 0 ? 1 : APLASTADO - 0.17 * Math.exp(-r * 10) * Math.cos(r * 26);
    const rebote = (r) => r < 0 ? 0 : 0.025 * Math.exp(-r * 9) * Math.abs(Math.sin(r * 20));
    const cojin = (i, tg, td, h) => {
      const sofa = COJ[i].sofa;
      if (t < tg) return S.cojines.colocar(i, ...sofa);
      const enMano = [h[0], h[1] - 0.1, h[2] + 0.04, 0, cyaw, 0];
      if (t < td) { const k = ease((t - tg) / 0.12); return S.cojines.colocar(i, ...sofa.map((v, j) => lerp(v, enMano[j], k))); }
      const s0 = (SOLTADO['c' + i] ??= enMano), fin = COJ[i].pila, u = clamp((t - td) / LLEGA, 0, 1), r = t - td - LLEGA;
      const Y0 = S.cojines.lista[i].userData.Y0 ?? 0;
      S.cojines.asentado(i, { dx: (s0[0] - fin.x) * (1 - u), dz: (s0[2] - fin.z) * (1 - u), sube: Math.max(0, (s0[1] - Y0)) * (1 - u * u) + rebote(r), aplasta: aplastar(r) });
    };
    cojin(0, G0, D0, manoI);
    cojin(1, G1, D1, manoD);
    cojin(3, G1, D1 + 0.08, manoI);
    if (t < G2) S.cobija.doblada(...COBIJA_PISO);
    else if (t < D2) { const k = ease((t - G2) / 0.12), m = [(manoI[0] + manoD[0]) / 2, (manoI[1] + manoD[1]) / 2 - 0.16, (manoI[2] + manoD[2]) / 2 + 0.04];
      S.cobija.doblada(lerp(COBIJA_PISO[0], m[0], k), lerp(COBIJA_PISO[1], m[1], k), lerp(COBIJA_PISO[2], m[2], k), lerp(COBIJA_PISO[3], cyaw, k)); }
    else { const u = clamp((t - D2) / 0.22, 0, 1), r = t - D2 - 0.22; S.cobija.cubrir({ cae: 0.35 * (1 - u * u) + (r > 0 ? 0.012 * Math.exp(-r * 8) * Math.abs(Math.sin(r * 16)) : 0) }); }
    if (t < G3) S.cajas.colocar(CAJA_I, CAJA_PISO[0], 0, CAJA_PISO[1], CAJA_PISO[2]);
    else if (t < D3) { const k = ease((t - G3) / 0.12), m = [(manoI[0] + manoD[0]) / 2, (manoI[1] + manoD[1]) / 2 - 0.3, (manoI[2] + manoD[2]) / 2 + 0.04];
      S.cajas.colocar(CAJA_I, lerp(CAJA_PISO[0], m[0], k), lerp(0, m[1], k), lerp(CAJA_PISO[1], m[2], k), lerp(CAJA_PISO[2], cyaw, k)); }
    else { const s0 = (SOLTADO.caja ??= [(manoI[0] + manoD[0]) / 2, (manoI[1] + manoD[1]) / 2 - 0.3, (manoI[2] + manoD[2]) / 2 + 0.04, cyaw]);
      const k = clamp((t - D3) / LLEGA, 0, 1), r = t - D3 - LLEGA;
      S.cajas.colocar(CAJA_I, lerp(s0[0], CAJA_PILA[0], k), lerp(s0[1], CAJA_PILA[1], k * k) + (r > 0 ? 0.03 * Math.exp(-r * 9) * Math.abs(Math.sin(r * 20)) : 0),
        lerp(s0[2], CAJA_PILA[2], k), lerp(s0[3], CAJA_PILA[3], k), CAJA_PILA[4] * k); }

    // ---------------- DECORACIÓN ----------------
    RAMOS.forEach((p, i) => S.cumple.ramo(i, p, t));
    // el letrero: en la mano de Claude; al soltarlo cae y se atora chueco en la cortina
    let B;
    if (t < SUELTA) B = manoI;
    else { const s = (SOLTADO.letrero ??= manoI), u = clamp((t - SUELTA) / 0.42, 0, 1), r = t - SUELTA - 0.42;
      B = [lerp(s[0], ATORADO[0], u), lerp(s[1], ATORADO[1], u * u), lerp(s[2], ATORADO[2], u)];
      if (r > 0) { B[0] += 0.05 * Math.exp(-r * 3.5) * Math.sin(r * 9); B[1] += 0.03 * Math.exp(-r * 4) * Math.sin(r * 14); } }
    S.cumple.letrero.colgar(CLAVO, B);
    // el globo del niño: en su mano hasta que levanta los brazos; luego sube al techo y se queda ahí
    if (t < SUELTA_GLOBO) globoDeMano(0, nino, 1, t, dt);
    else {   // se le escapa: sube desde donde estaba (con el hilo colgando) hasta el techo y se queda ahí
      const s0 = (SOLTADO.globo ??= [0, 1, 2].map(j => SP['globo0' + j].x)), u = t - SUELTA_GLOBO;
      const c = [s0[0] + 0.4 * (1 - Math.exp(-u * 0.8)), s0[1] + Math.min(3, u * 1.5), s0[2] + 0.3 * (1 - Math.exp(-u * 0.8))];   // se va hacia el frente y la derecha (lejos de los vuelos de Claude)
      S.cumple.globo(0, [c[0], Math.min(c[1], 3.01) - 0.8, c[2]], t, c);
    }
    // el globo de la niña, siempre en su mano izquierda
    globoDeMano(1, nina, -1, t, dt);

    frameNo++;
  }

  // ---------------- cámaras ----------------
  const caraClaude = () => cl.root.position.clone().add(V3([0, 0.45, 0]));
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  // Alexia: close-up desde la altura de la mesita; con la montañita, un poco más atrás para que quepa completa
  // (desde la derecha: así la familia queda fuera del cuadro y no hay cabezas cortadas en el fondo)
  const alexiaCam = (p) => [V3([MESA[0] + 0.45, ALTO_MESA + 0.27, MESA[1] + 1.25 - 0.06 * p]), V3([MESA[0], ALTO_MESA - 0.02, MESA[1]])];
  // la montañita: un poco más atrás para que quepa completa (dx: de qué lado; en la 13 la familia, detrás del sillón, queda completa al fondo)
  const montanaCam = (dx) => (p) => [V3([MESA[0] + dx, ALTO_MESA + 0.5, MESA[1] + 2.3 - 0.08 * p]), V3([MESA[0], ALTO_MESA + 0.15, MESA[1]])];
  const general = (p) => [V3([0.0, 3.0, 6.8 - 0.12 * p]), V3([-0.05, 0.95, -1.8])];   // alto: la puerta del pasillo se ve por encima de las cabezas
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, (p) => [V3([0.28, 1.55, 6.0 - 0.1 * p]), V3([0.28, 1.38, -2.0])], 53);                          // título: decorando (cerrado: la familia y la decoración llenan el cuadro; Claude abajo del título)
  SH_(T('01').t0, T('01').t1, (p) => frente(cabeza(mama), 1.0, 3.4, -0.12, -0.38, p));                              // la mamá, en secreto
  SH_(T('02').t0, CONGELA + 0.1, alexiaCam);                                                                           // Alexia, a todo volumen
  SH_(CONGELA + 0.1, T('03').t1, general, 50);                                                                         // todos voltean a la puerta del pasillo
  SH_(T('04').t0, T('04').t1, (p) => frente(cabeza(nino), -0.75, 2.8, 0, -0.08, p));                                  // el niño, en pánico (se le va el globo)
  SH_(T('05').t0, T('05').t1, (p) => [V3([0.85, 1.7, 4.4 - 0.15 * p]), V3([0.6, 1.2, -1.6])], 50);   // Claude suelta el letrero y le pone un cojín
  SH_(T('06').t0, T('06').t1, alexiaCam);                                                                              // Alexia, bajo el cojín
  SH_(T('06').t1, T('07').t1, general, 50);                                                                            // otra vez voltean a la puerta
  SH_(T('08').t0, T('08').t1, (p) => frente(cabeza(nina), -0.2, 2.7, 0, -0.06, p));                                  // la niña, inocente
  SH_(T('09').t0, T('09').t1, (p) => [V3([-0.5, 1.5, 3.1 - 0.12 * p]), V3([-0.72, 1.32, -0.3])], 40);               // la mamá le pide a Claude que la tape
  SH_(T('09').t1, T('09b').t0, () => [V3([0.05, 1.5, 5.0]), V3([0.05, 0.62, -0.7])], 54);                             // Claude la tapa: cojines, cobija y caja
  SH_(T('09b').t0, T('09b').t1, general, 50);                                                                           // pasos en el pasillo: todos voltean; «¡Ahí viene! ¡Apaguen la luz!»
  SH_(T('10').t0, T('10').t1, montanaCam(-0.1), 44);                                                                             // Alexia, desde la montañita (se apaga la luz)
  SH_(T('10').t1, T('11a').t1, general, 50);                                                                           // a oscuras: se esconden, se abre la puerta, ¡sorpresa!
  SH_(T('12').t0, T('12').t1, (p) => [V3([-3.55, 2.0, 1.6 - 0.1 * p]), V3([-2.45, 1.0, -2.4])], 50);           // el papá, feliz; los niños corren a abrazarlo                               // el papá, feliz
  SH_(T('13').t0, VE_ALEXIA, montanaCam(0.27), 48);   // al fondo, los niños completos; la mamá queda fuera del cuadro                                                                              // Alexia revela el regalo
  SH_(VE_ALEXIA, T('13').t1, (p) => frente(cabeza(papa), -0.25, 4.6, -0.4, -0.6, p), 48);                    // el papá (abrazando a los niños) voltea a ver la montañita                                // el papá voltea a ver la montañita
  SH_(T('14').t0, T('14').t1, (p) => frente(caraClaude(), -0.35, 2.9, 0, -0.05, p), 32);   // desde la izquierda: atrás, la ventana y el letrero                               // Claude, deadpan, a la cámara
  SH_(T('14').t1, DUR + 1, (p) => [V3([-1.15, 2.7, 6.2 - 0.12 * p]), V3([-1.1, 0.95, -1.5])], 58);                               // remate: el abrazo, el letrero chueco y Alexia sonriendo
  return { simulate, shots: SHOTS };
}
