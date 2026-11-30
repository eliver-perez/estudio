// Coreografía de «Música para dormir» (mundo casa). Dos escenas (episodio.json → escenas):
//   dormitorio de noche (01–05): los niños acostados con cara de sueño (y dormidos al terminar su línea), Alexia en el buró
//   y Claude flotando a media luz;
//   sala de día (06–14): timbre; el papá, con la mano en la perilla y la puerta cerrada, pregunta; Claude llega volando;
//   el papá abre apenas y lo sepultan las cajas. Desde la 08, un solo estado: cajas abiertas, almohadas por toda la sala
//   y el papá sentado en el sofá, aturdido.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
// Del set se usan: set.dormitorio (camas con su cobija, buró) y set.sala (mesa, puerta, cajas y almohadas).
export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, kit, cast, set, escenas, escenaEn } = ctx;
  const { ease, clamp, lerp, sp, SP, kf, animHuman, animBocina, envAt, mouthShape, blinkAt } = anim;
  const { drawClaudeFace } = kit;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => t >= l.t0 && t < l.t1);
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const D = set.dormitorio, S = set.sala;

  // ---------- tiempos clave (todos salen de las líneas) ----------
  const SALA = escenas[1].t;                      // corte a la sala (a la mitad del fundido)
  const CAMINA = SALA + 0.05, LLEGA = CAMINA + 1.1; // el papá camina a la puerta (el timbre suena antes, en el negro)
  const VUELA = T('07').t0 - 0.1;                 // Claude entra volando (0.95 s)
  const ABRE = T('07').end;                       // justo al terminar Claude, el papá abre apenas la puerta…
  const AV = ABRE;                                // …y las cajas la revientan: empiezan a caer en AV + 0.25
  const CAE = ABRE + 0.3, CAE_D = 0.4;            // el papá cae de espaldas
  const REM = ABRE + 2.3;                         // corte al remate: cajas abiertas, almohadas y el papá en el sofá
  const ENTRAN = T('08').end - 0.7;               // los niños entran por la izquierda (la niña primero, desde ENTRAN - 0.6)
  const MIRAN = T('14').end + 0.45;               // todos voltean a ver a Alexia; el papá se tapa la cara
  const DEADPAN = T('13').aud + (T('13').end - T('13').aud) * 0.6;   // «…y escondan la tarjeta»
  const DUERME = { nino: T('01').end + 0.4, nina: T('02').end + 0.4 };   // al terminar su línea se quedan dormidos

  // ---------- dormitorio (coordenadas del mundo: el cuarto está en x = 60) ----------
  const OX = D.puntos.origen[0];
  const BURO = D.puntos.buro, ALTO_BURO = D.puntos.alturaBuro;
  const CAMA_N = D.camas.izquierda, CAMA_A = D.camas.derecha;
  CAMA_N.tapar(nino); CAMA_A.tapar(nina);   // la cobija toma la forma de cada niño
  alexia.en('dormitorio').root.position.set(BURO[0], ALTO_BURO, BURO[1]);

  // ---------- sala ----------
  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]);
  // el papá va derecho a la puerta (por fuera del brazo del sillón) y se queda de tres cuartos, con la mano izquierda en la perilla
  const P_INI = [2.0, -1.5], P_PUERTA = [2.0, -3.0], P_CAE = [2.0, -2.75];
  const YAW_PERILLA = Math.PI + 0.8;
  const PERILLA = [-0.9, -0.55, -0.05];
  const largoPapa = papa.alturaCabeza;   // de los pies al centro de la cabeza, acostado plano
  const PISO_PAPA = { altura: -0.15, alturaAlmohada: 0, almohada: [P_CAE[0], P_CAE[1] + largoPapa], yaw: Math.PI };
  const SOFA = [0.68, -2.88], ASIENTO = 0.665;           // en el remate: sentado en el cojín derecho del sofá
  const MAMA = [-1.0, -1.3];
  const N_ENTRA = [-3.4, 0.5], N_MARCA = [-1.05, 0.5], A_ENTRA = [-3.6, 1.5], A_MARCA = [-0.45, 1.5];   // la niña adelante

  // ---------- Claude: [x, altura, z] ----------
  const C_CUARTO = [OX + 0.05, 1.3, -2.25], C_SUSURRO = [OX + 0.05, 1.05, -2.5];   // flota frente a la ventana; baja a susurrarle a Alexia
  const C_FUERA = [-4.0, 1.9, -0.6], C_PUERTA = [0.7, 1.5, 0.0], C_SUSTO = [0.4, 1.8, 0.4], C_REM = [1.4, 1.7, -1.8];   // en el remate flota a la derecha, arriba de las cajas
  const ACERCA = T('03').aud + 0.3;  // se acerca a Alexia (fuera de cuadro, mientras ella habla) para susurrarle
  function posClaude(t) {
    if (t < SALA) return mezcla(C_CUARTO, C_SUSURRO, ease((t - ACERCA) / 0.9));
    if (t >= REM) return C_REM;
    if (t < AV + 0.3) return mezcla(C_FUERA, C_PUERTA, ease((t - VUELA) / 0.95));
    return mezcla(C_PUERTA, C_SUSTO, ease((t - AV - 0.3) / 0.4));
  }

  // ---------- la avalancha: dónde cae cada caja (encima del papá: le tapan el torso y la cabeza; asoman piernas y brazos) ----------
  // [x, z, encimaDe]: en el orden en que caen (primero las grandes)
  const SEPULTADO = [
    [1.82, -1.3, null], [2.2, -1.3, null], [1.82, -1.75, null], [2.2, -1.75, null], [2.0, -2.15, null],
    [1.8, -0.95, null], [2.2, -0.95, null], [1.85, -0.55, null], [2.7, -2.0, null], [1.5, -1.0, null], [2.25, -0.55, null],
    [2.0, -1.3, 0], [2.0, -0.95, 5], [2.05, -0.6, 7], [2.5, -2.5, null], [1.5, -1.0, 9],
  ];

  // ---------- el remate (igual en todas las tomas desde la 08): cajas abiertas y almohadas por toda la sala ----------
  // cajas abiertas: [i, x, y (base), z, giroY, giroX, giroZ]; las volteadas de lado llevan giroZ ±π/2 y y = la mitad de su ancho
  const CAJAS_REM = [
    [0, -1.3, 0, -0.8, 0.2], [3, -0.7, 0, -0.85, -0.15], [12, -1.03, 0.42, -0.86, 0.5],      // frente a la mamá
    [7, 0.25, 0, -1.85, -0.2], [1, 1.35, 0, -1.75, 0.3],                                         // entre el sofá y la mesita
    [2, 2.3, 0, -2.6, 0.4], [5, 2.5, 0, -1.7, -0.3], [8, 2.0, 0.24, -1.1, 1.1, 0, Math.PI / 2],  // junto a la puerta (una volteada)
    [4, -1.6, 0, -1.9, -0.4], [6, -1.8, 0, -2.6, 0.2], [9, -2.0, 0, -0.9, 0.6], [11, -1.5, 0.21, -0.2, 0.3, 0, Math.PI / 2],   // del lado de la tele
    [10, 1.5, 0, 1.4, 0.15], [13, 0.95, 0, 0.9, 0.7], [14, 1.95, 0, 0.45, -0.5], [15, 0.4, 0.14, 1.75, 0.4, 0, -Math.PI / 2],    // al frente
  ];
  // almohadas: [x, y (base), z, giroY, giroX, giroZ]
  const ALM_REM = [
    // en el sofá, alrededor del papá (una en las piernas) y un montón enfrente que le tapa los pies
    [0.15, 0.665, -2.95, 0.2, 0, 0.15], [-0.4, 0.665, -2.85, -0.3], [-0.45, 0.83, -2.9, 0.4, 0.2], [1.11, 0.76, -2.85, 0, 0, 1.35],
    [0.7, 1.1, -3.3, 0.1, 0.3], [1.35, 0.76, -2.9, 1.57, 0.2], [1.05, 0, -2.0, 0.4],
    [0.45, 0, -2.25, 0.2], [0.95, 0, -2.3, -0.3], [0.7, 0.17, -2.3, 0.6], [0.6, 0.34, -2.38, -0.2, 0.25],
    // saliendo de las cajas frente a la mamá y a su alrededor
    [-1.3, 0.3, -0.8, 0.3, 0.9], [-0.7, 0.32, -0.85, -0.4, -0.9], [-1.0, 0.68, -0.86, 0.2], [-1.75, 0, -1.25, 1.2], [-1.75, 0.17, -1.3, 0.9, 0.15],
    [-0.3, 0, -1.3, 1.4], [-0.3, 0.17, -1.3, 1.1, -0.15], [-1.55, 0.12, -0.45, 0.3, 1.35],
    // saliendo de las demás cajas y regadas por la sala
    [0.25, 0.25, -1.85, 0.4, 0.8], [2.3, 0.28, -2.6, 0.2, -0.8], [2.5, 0.3, -1.7, -0.6, 0.8], [2.0, 0, -0.55, 0.5], [2.45, 0, -0.9, -0.3],
    [1.4, 0, -0.95, 1.1], [-1.6, 0.3, -1.9, 0.3, 0.7], [-2.0, 0.3, -0.9, 0.1, -0.8], [-0.9, 0, -2.0, 0.2], [0.14, 0.85, -0.5, -0.1], [0.45, 0, -1.2, 0.3],
    // alrededor de la mesita (sin tapar a Alexia) y al frente
    [0.95, 0, 0.25, 1.3], [0.95, 0.17, 0.3, 1.6], [-0.05, 0, -0.45, 0.05], [0.4, 0, -0.5, -0.3], [-0.05, 0.17, -0.47, -0.2], [0.38, 0.17, -0.45, 0.25],
    [0.15, 0.34, -0.48, 0.1], [0.12, 0.51, -0.5, -0.15, 0.1], [0.17, 0.68, -0.49, 0.2], [0.55, 0, 1.05, 0.7],
  ];

  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(0), mama: H(0), nino: H(0), nina: H(0) };
  const PC = {};
  let frameNo = 0;

  // Centro de la cabeza de un humano (de pie, sentado o acostado), en coordenadas del mundo.
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  // Dónde está cada quien (para las miradas): la cabeza de los humanos, la bocina en escena y Claude.
  function donde(id, t) {
    if (id === 'alexia') return t < SALA ? BURO : MESA;
    if (id === 'claude') { const c = posClaude(t); return [c[0], c[2]]; }
    const h = cabeza(cast[id]); return [h.x, h.z];
  }
  // A quién le habla cada línea (si no está aquí, habla al frente).
  const A_QUIEN = { '07': 'papa', '12': 'alexia' };
  // Mirada: quien escucha mira a quien habla; al final, todos a Alexia.
  function mirar(id, yo, t, base = 0) {
    if (t >= MIRAN) return yawTo2(yo, donde('alexia', t));
    const l = sayAt(t), who = l && l.who;
    if (who && who !== id) return yawTo2(yo, donde(who, t));
    if (who === id && A_QUIEN[l.id]) return yawTo2(yo, donde(A_QUIEN[l.id], t));
    return base;
  }
  const REPOSO = [0, 0, 0];                                    // brazos relajados hacia abajo
  const SOBRE_COBIJA = (s) => [-0.42, s * 0.1, 0];               // acostados: brazos rectos a los lados, encima de la cobija
  const APUNTA = [-1.45, 0.25, 0.05];                          // brazo derecho al frente: señala a Alexia

  function simulate(t, dt) {
    const enCuarto = t < SALA;

    // ---------------- NIÑOS ----------------
    for (const [id, R, Pk, cama, MARCA, ENTRA, inicio, durCamino, linea, apuntaIni, apuntaFin, yawHabla] of [
      ['nino', nino, P.nino, CAMA_N, N_MARCA, N_ENTRA, ENTRAN, 1.75, '09', T('09').aud, T('10').t1, 1.6],
      ['nina', nina, P.nina, CAMA_A, A_MARCA, A_ENTRA, ENTRAN - 0.6, 1.6, '10', T('10').aud, T('11').t0 + 0.3, 1.75]]) {
      if (enCuarto) {   // acostados, con la cabeza derecha sobre la almohada
        Pk.acostado = cama; Pk.lean = 0.35; Pk.look = 0;
        Pk.cara = t < DUERME[id] ? 'sueno' : 'dormido';
        Pk.arms = { 1: SOBRE_COBIJA(1), [-1]: SOBRE_COBIJA(-1) };
        Pk.lid = 0; Pk.browY = 0; Pk.browTilt = 0; Pk.tilt = 0; Pk.smile = 0.3;
      } else {          // entran a la sala y, en su línea, voltean hacia Alexia (de ese lado está la cámara) y la señalan
        Pk.acostado = null; Pk.lean = 0; Pk.cara = null;
        const k = clamp((t - inicio) / durCamino, 0, 1), caminando = k > 0 && k < 1;
        const habla = t >= T(linea).t0 - 0.2 && t < apuntaFin;
        Pk.pos = mezcla(ENTRA, MARCA, k);
        Pk.yaw = caminando ? yawTo2(ENTRA, MARCA) : habla ? yawHabla : 0.45;
        Pk.look = caminando ? Pk.yaw : habla ? yawHabla + 0.2 : mirar(id, Pk.pos, t, 0.45);
        Pk.arms = { 1: kf(t, [[0, REPOSO], [apuntaIni - 0.2, [0.25, 0.1, 0]], [apuntaIni, APUNTA], [apuntaFin, REPOSO]]), [-1]: REPOSO };
        Pk.lid = 0; Pk.browTilt = 0;
        Pk.smile = kf(t, [[0, 0.6], [T(linea).aud, 0.85], [T('11').t0, 0.5], [T('12').aud, 0.1], [MIRAN, 0.55]]);
        Pk.browY = kf(t, [[0, 0.05], [T('12').aud, 0.14], [MIRAN, 0.06]]);
        Pk.tilt = id === 'nina' ? kf(t, [[0, 0], [T('10').aud, 0.14], [T('10').t1 + 0.3, 0]]) : 0;
      }
      animHuman(R, id, t, dt, frameNo, Pk);
    }

    // ---------------- PAPÁ ----------------
    const pp = P.papa;
    pp.cara = null; pp.taparseCara = null; pp.sentado = null; pp.tilt = 0; pp.nod = 0;
    if (t < CAE) {   // de pie: camina a la puerta, pone la mano en la perilla, pregunta; al terminar Claude, abre apenas
      pp.acostado = null; pp.lean = 0;
      pp.pos = mezcla(P_INI, P_PUERTA, ease((t - CAMINA) / (LLEGA - CAMINA)));
      const caminando = t > CAMINA && t < LLEGA;
      pp.yaw = kf(t, [[0, 0], [CAMINA, Math.PI], [LLEGA, YAW_PERILLA], [ABRE - 0.15, Math.PI]]);
      pp.look = caminando ? Math.PI : kf(t, [[0, 0], [CAMINA, Math.PI], [LLEGA + 0.3, YAW_PERILLA + 0.85],   // voltea a preguntarle a la casa
        [VUELA + 0.3, yawTo2(pp.pos, donde('claude', t))], [ABRE - 0.15, Math.PI]]);
      pp.arms = { 1: REPOSO, [-1]: kf(t, [[0, REPOSO], [LLEGA - 0.1, PERILLA], [ABRE, [-0.7, -0.45, -0.5]]]) };   // mano en la perilla; jala
      pp.smile = kf(t, [[0, 0.35], [T('06').aud, 0.4], [VUELA + 0.3, 0], [ABRE, 0.2]]);
      pp.browY = kf(t, [[0, 0], [T('06').aud, 0.1], [T('06').end + 0.4, 0.04], [VUELA + 0.3, 0.13]]);
      pp.browTilt = kf(t, [[0, 0], [VUELA + 0.3, 0.2], [ABRE, 0]]);
      pp.tilt = kf(t, [[0, 0], [T('06').aud, 0.1], [T('06').end + 0.3, 0]]);
      pp.lid = 0;
    } else if (t < REM) {   // las cajas lo tumban de espaldas: queda boca arriba, sepultado, con piernas y brazos afuera
      const k = clamp((t - CAE) / CAE_D, 0, 1);
      pp.acostado = k >= 1 ? PISO_PAPA : null;
      pp.pos = mezcla(P_PUERTA, P_CAE, ease(k)); pp.yaw = Math.PI; pp.lean = 0; pp.look = Math.PI;
      pp.arms = k < 1 ? { 1: [-2.6, 0.6, -0.3], [-1]: [-2.6, -0.6, -0.3] } : { 1: [0.15, 1.45, 0], [-1]: [0.15, -1.45, 0] };   // brazos abiertos en el piso
      pp.smile = -0.5; pp.browY = 0.16; pp.browTilt = 0.3; pp.lid = 0;
    } else {   // remate: sentado en el sofá, aturdido, con almohadas alrededor
      pp.acostado = null; pp.sentado = ASIENTO; pp.pos = SOFA; pp.yaw = 0;
      const grita = t >= T('12').aud - 0.15 && t < T('12').t1 + 0.3;
      pp.cara = grita ? null : 'aturdido';
      pp.lean = sp('papaLean', 2.2, 0.6, -0.18).step(grita ? 0.12 : -0.18, dt);   // recargado en el respaldo; al gritar se endereza
      pp.look = mirar('papa', SOFA, t, 0);
      pp.taparseCara = t >= MIRAN + 0.35;
      const alto = (s) => [-1.4, s * 0.25, -0.05];
      pp.arms = { 1: kf(t, [[0, REPOSO], [T('12').aud - 0.15, [0.2, 0.1, 0]], [T('12').aud + 0.02, alto(1)], [T('12').t1 + 0.3, REPOSO]]),
        [-1]: kf(t, [[0, REPOSO], [T('12').aud - 0.15, [0.2, -0.1, 0]], [T('12').aud + 0.02, alto(-1)], [T('12').t1 + 0.3, REPOSO]]) };
      pp.smile = kf(t, [[0, -0.2], [T('12').aud, -0.7], [T('12').t1 + 0.3, -0.25], [MIRAN, -0.5]]);
      pp.browY = kf(t, [[0, 0], [T('12').aud, -0.04], [T('12').t1 + 0.3, 0]]);
      pp.browTilt = kf(t, [[0, 0], [T('12').aud, -0.35], [T('12').t1 + 0.3, 0]]);
      pp.lid = 0;
    }
    animHuman(papa, 'papa', t, dt, frameNo, pp);
    if (t >= CAE && t < CAE + CAE_D) {   // la caída: gira sobre los pies, hacia atrás, hasta quedar boca arriba en el piso
      const k = (t - CAE) / CAE_D, kk = k * k;   // acelera como al caer
      papa.root.rotation.order = 'YXZ'; papa.root.rotation.x = -Math.PI / 2 * kk; papa.root.position.y = 0.2 * kk;
    }

    // ---------------- MAMÁ: solo sale en el remate, entre las cajas y las almohadas ----------------
    const pm = P.mama; pm.pos = MAMA;
    mama.root.visible = t >= REM;
    pm.look = mirar('mama', MAMA, t, 0.15); pm.yaw = clamp(pm.look * 0.4, -0.5, 0.5);
    const que = (s) => [-0.95, s * 0.6, -0.7];
    pm.arms = {
      1: kf(t, [[0, REPOSO], [T('08').aud - 0.15, [-0.5, 0.2, -0.6]], [T('08').aud + 0.05, que(1)], [T('08').t1 + 0.3, REPOSO]]),
      [-1]: kf(t, [[0, REPOSO], [T('08').aud - 0.15, [-0.5, -0.2, -0.6]], [T('08').aud + 0.05, que(-1)], [T('08').t1 + 0.3, REPOSO]]) };
    pm.smile = kf(t, [[0, -0.45], [T('08').aud, -0.6], [T('09').aud, -0.3], [T('11').aud, -0.55], [MIRAN, -0.5]]);
    pm.browY = kf(t, [[0, -0.02], [T('09').aud, 0.06], [T('11').aud, -0.04]]);
    pm.browTilt = kf(t, [[0, -0.3], [T('09').aud, 0.1], [T('11').aud, -0.3]]);
    pm.lid = kf(t, [[0, 0.25], [T('09').aud, 0], [MIRAN, 0.4]]);
    pm.tilt = kf(t, [[0, 0], [T('08').aud, 0.08], [T('08').t1, 0]]);
    animHuman(mama, 'mama', t, dt, frameNo, pm);

    // ---------------- ALEXIA: la misma en el buró y en la mesita ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.45, 'escuchando'], [T('03').t0 + 0.05, 'procesando'], [T('03').end + 0.05, 'feliz'],
      [T('05').end + 0.02, 'pedido'], [SALA, 'apagada'], [AV + 0.6, 'feliz'],
      [T('11').end + 0.1, 'escuchando'], [T('12').aud + 0.1, 'confundida'], [T('13').t0 + 0.2, 'escuchando'], [T('13').end + 0.05, 'procesando'],
      [T('14').end + 0.02, 'pedido']]);
    animBocina(alexia.en(escenaEn(t).lugar), 'alexia', t, dt, { estado });

    // ---------------- CLAUDE ----------------
    const l = sayAt(t), cp = posClaude(t), prev = PC.prev ?? cp;
    let vel = Math.hypot(cp[0] - prev[0], cp[2] - prev[2]) / dt; if (vel > 15) vel = 0;   // los cortes no cuentan como vuelo
    PC.prev = cp;
    const amp = sp('camp', 4, 0.9).step(clamp(vel / 0.8, 0, 1), dt);
    const yo = [cp[0], cp[2]];
    const junto = t >= ACERCA + 0.6 && t < SALA;   // junto a Alexia: de frente, mirándola hacia abajo
    let mira = null;   // a dónde mira (sin límite); el cuerpo gira de tres cuartos a la cámara, como mucho
    if (t >= MIRAN) mira = donde('alexia', t);
    else if (junto) mira = null;
    else if (l && l.who !== 'claude') mira = donde(l.who, t);
    else if (l && l.id === '07') mira = donde('papa', t);
    const crudo = mira ? yawTo2(yo, mira) : 0;
    const volando = t >= VUELA && t < VUELA + 0.75;
    const objetivo = volando ? 1.15 : clamp(crudo, -0.9, 0.9);
    const panico = t >= VUELA && t < AV + 1.4;   // muy alarmado: tiembla
    const tiembla = panico ? Math.sin(t * 47) * 0.05 : 0;
    const cyaw = sp('cyaw', 1.3, 0.55, 0).step(objetivo, dt);
    const hop = sp('chop', 2.6, 0.32).step(kf(t, [[0, 0], [AV + 0.3, 0.15], [AV + 0.55, 0], [T('14').end + 0.1, 0.1], [T('14').end + 0.35, 0]]), dt);
    cl.root.position.set(cp[0], cp[1] + Math.sin(t * 2.1) * 0.045 + hop, cp[2]); cl.root.rotation.y = cyaw;
    const env = envAt('claude', t);
    const sq = sp('csq', 3.2, 0.28).step(env * 0.08 + (hop > 0.02 ? -0.05 : 0), dt);
    cl.body.position.y = 0.42; cl.body.scale.set(1 + sq * 0.5, 1 - sq * 0.45, 1 + sq * 0.5);
    const susurra = kf(t, [[0, 0], [T('04').aud - 0.25, 1], [T('04').t1, 0]]);   // se inclina hacia Alexia para susurrar
    cl.body.rotation.set(sp('cbank', 1.4, 0.5).step(amp * 0.3, dt) + sp('cpitch', 1.6, 0.4).step(susurra * 0.18 + kf(t, [[0, 0], [T('13').aud, 0.06], [T('13').t1, 0]]), dt), 0,
      sp('croll', 1.5, 0.35).step(-SP.cyaw.v * 0.12 + susurra * 0.1, dt) + tiembla);
    cl.ant.rotation.z = sp('cant', 3.2, 0.18).step(-(SP.cyaw.v + SP.chop.v * 2 + SP.croll.v * 3) * 0.12, dt) + tiembla * 3;
    const agita = (s) => [0, s * (1.75 + 0.35 * Math.sin(t * 18 + s))];   // brazos arriba, agitándolos
    const brazos = (s) => panico && t < T('07').aud + 0.4 ? agita(s) : kf(t, [[0, [0, s * 0.2]],
      [T('04').aud - 0.25, s > 0 ? [-1.2, -0.5] : [0, s * 0.2]], [T('04').t1, [0, s * 0.2]],         // susurro: una mano junto a la pantalla
      [T('05').aud + 0.4, [0, s * 1.6]], [T('05').end + 0.9, [-0.75, -s * 0.4]],                        // ¡pedido confirmado!… y se apena
      [SALA, [0, s * 0.2]],
      [T('07').aud + 0.4, s > 0 ? [-1.55, 0.35] : [0, s * 1.9]],                                         // «¡esperen!»: la mano al frente
      [AV + 0.3, [0, s * 2.1]], [AV + 1.4, [-0.75, -s * 0.4]],                                          // la avalancha
      [T('13').aud, s > 0 ? [-1.55, 0.35] : [0, s * 0.2]], [DEADPAN, [-0.75, -s * 0.4]],                // sugerencia… y la tarjeta
      [T('14').aud + 0.9, [0, s * 1.6]], [MIRAN + 0.6, [-0.75, -s * 0.4]]]);
    for (const s of [-1, 1]) { const k = brazos(s); cl.arms[s].rotation.set(sp('cax' + s, 2.6, 0.35).step(k[0], dt) + amp * 0.5, 0, sp('caz' + s, 2.6, 0.32).step(k[1], dt)); }
    const emo = kf(t, [[0, 'neutral'], [T('01').aud + 0.6, 'happy'], [T('03').aud + 0.9, 'surprised'], [T('04').t0, 'thinking'],
      [T('05').aud + 0.4, 'surprised'], [T('05').end + 0.9, 'embarrassed'],
      [SALA, 'neutral'], [VUELA, 'surprised'], [AV + 1.4, 'embarrassed'],
      [T('13').aud, 'neutral'], [DEADPAN, 'deadpan'], [T('14').aud + 0.9, 'surprised'], [MIRAN + 0.6, 'embarrassed']]);
    drawClaudeFace(cl, { emo, mouth: mouthShape('claude', t, frameNo), blink: emo === 'neutral' ? blinkAt(t, 1.1) : 0,
      lookX: clamp(Math.sin(crudo - cyaw) * 2, -1, 1), lookY: junto ? -0.8 : 0, smile: 0.6, t });

    // ---------------- PUERTA, CAJAS Y ALMOHADAS ----------------
    // la puerta: cerrada; al terminar Claude se abre apenas (0.2) y las cajas la revientan
    S.puerta.abrir(t >= REM ? 1 : t < AV + 0.25 ? 0.2 * ease((t - ABRE) / 0.2) : lerp(0.2, 1, ease((t - AV - 0.25) / 0.25)));
    if (t >= REM) {
      for (const [i, x, y, z, ry, rx = 0, rz = 0] of CAJAS_REM) S.cajas.colocarAbierta(i, x, y, z, ry, rx, rz);
      ALM_REM.forEach(([x, y, z, ry, rx, rz], i) => S.almohadas.colocar(i, x, y, z, ry, rx, rz));
    } else {
      S.almohadas.ocultar();
      if (t < ABRE - 0.05) S.cajas.ocultar();                                  // antes de abrir no se ve ninguna caja
      else S.cajas.avalancha(Math.max(t, AV - 0.3), AV, SEPULTADO);            // cerradas, apiladas afuera; caen en AV + 0.25
    }
    frameNo++;
  }

  // ---------------- cámaras ----------------
  const caraClaude = () => cl.root.position.clone().add(V3([0, 0.45, 0]));
  // Cámara frente a un punto p (cabeza o pantalla). camDy: altura de la cámara respecto al punto.
  function frente(p, yaw, dist, side, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), sv = V3([dir.z, 0, -dir.x]);
    const pos = p.clone().addScaledVector(dir, dist * (1 - push * k)).addScaledVector(sv, side); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  // Niño acostado: de tres cuartos y un poco desde arriba, desde el pasillo entre las camas; se ve la cabeza en la
  // almohada y el cuerpo bajo la cobija.
  const acostadoCam = (R, lado) => (p) => { const h = cabeza(R); return [V3([h.x + lado * 0.75, h.y + 1.15, h.z + 2.2 - 0.08 * p]), h.clone().add(V3([0, -0.15, 0.35]))]; };
  // Alexia: close-up desde la altura del mueble donde está (buró o mesita), con la bocina en la mitad de arriba.
  const alexiaCam = (punto, alto, dx, dy = -0.02) => (p) => [V3([punto[0] + dx, alto + 0.27, punto[1] + 1.32 - 0.1 * p]), V3([punto[0], alto + dy, punto[1]])];
  const general = (p) => [V3([-0.15, 1.75, 6.3 - 0.2 * p]), V3([-0.05, 0.95, -1.0])];
  // niños: desde el lado de Alexia (la señalan a ella), a la altura de su cabeza y a ~2.6 m; atrás solo queda el muro
  const desdeAlexia = (R, x, z, dy) => (p) => { const h = cabeza(R), c = V3([x, h.y, z]); return [c.lerp(h, 0.04 * p), h.clone().add(V3([0, dy, 0]))]; };
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  // --- dormitorio de noche ---
  SH_(0, T('01').t0, (p) => [V3([OX, 1.6, 5.0 - 0.4 * p]), V3([OX, 0.85, -1.8])], 50);                    // el cuarto a oscuras (título)
  SH_(T('01').t0, T('01').t1, acostadoCam(nino, 1), 40);
  SH_(T('02').t0, T('02').t1, acostadoCam(nina, -1), 40);
  SH_(T('03').t0, T('03').t1, alexiaCam(BURO, ALTO_BURO, 0.12));
  SH_(T('04').t0, T('04').t1, (p) => [V3([OX + 0.0, 1.25, 0.9 - 0.15 * p]), V3([OX + 0.0, 0.98, -2.5])], 40);   // Claude le susurra a Alexia
  SH_(T('05').t0, T('05').t1, alexiaCam(BURO, ALTO_BURO, -0.1));
  SH_(T('05').t1, SALA, (p) => [V3([OX, 1.6, 3.3 - 0.3 * p]), V3([OX, 0.75, -2.2])], 48);                 // dormidos; la palomita brilla
  // --- sala de día ---
  SH_(SALA, T('07').t0, () => [V3([-0.4, 1.55, 0.3]), V3([2.0, 1.3, -3.0])], 40);                         // el papá, con la mano en la perilla
  SH_(T('07').t0, ABRE, () => [V3([0.3, 1.65, 4.2]), V3([1.2, 1.3, -1.5])], 46);                            // Claude entra volando
  // abre apenas: la cámara ve la puerta y baja con las cajas hasta el papá sepultado
  SH_(ABRE, REM, (p, t) => [V3([-0.8, 2.2, -0.6]), V3([2.1, 0.9, -2.9]).lerp(V3([2.05, 0.4, -1.35]), ease((t - ABRE - 0.35) / 0.7))], 50);
  SH_(REM, T('08').t1, general, 50);                                                                         // remate: la sala llena
  SH_(T('09').t0, T('09').t1, desdeAlexia(nino, 1.45, -0.3, -0.25));
  SH_(T('10').t0, T('10').t1, desdeAlexia(nina, 1.9, 0.3, -0.22));
  SH_(T('11').t0, T('11').t1, alexiaCam(MESA, ALTO_MESA, 0.12, -0.07));   // atrás, la pila de almohadas
  SH_(T('12').t0, T('12').t1, (p) => { const h = cabeza(papa); return [V3([h.x - 0.25, h.y - 0.2, h.z + 3.4 - 0.12 * p]), h.clone().add(V3([0, -0.35, 0]))]; });
  SH_(T('13').t0, T('13').t1, (p) => frente(caraClaude(), -0.45, 3.0, 0, 0, -0.08, p), 32);
  SH_(T('14').t0, T('14').t1, alexiaCam(MESA, ALTO_MESA, 0.12, -0.07));
  SH_(T('14').t1, DUR + 1, general, 50);                                                                     // todos voltean a verla
  return { simulate, shots: SHOTS };
}
