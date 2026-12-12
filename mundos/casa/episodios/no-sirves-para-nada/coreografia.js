// Coreografía de «No sirves para nada» (mundo casa). Escena única: la sala de día en modoTele, con un partido en la tele.
// El papá ve el partido en el sillón (cojín izquierdo); el niño hace la tarea en el piso, recargado en el sillón, con un
// cuaderno en las piernas; la mamá dobla ropa en la orilla izquierda de la mesita. El delantero falla, el papá se para, da
// dos pasos y le grita a la tele «¡No sirves para nada!»; desde donde está, Alexia queda justo entre él y la tele, y lo toma
// al pie de la letra. Corte (línea 10): la familia de rodillas detrás de la mesita, pidiéndole perdón. Alexia acepta… y apaga
// la tele a media jugada («¡Gooo…!»). Remate: el papá, de rodillas, se tapa la cara; Claude, a su lado, serio.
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
  S.modoTele(true);
  nina.root.visible = false;   // la niña no sale en este episodio

  // ---------- lugares ----------
  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, TELE = S.puntos.teleFrente;
  const SOFA_Z = S.puntos.sofaTele[1], ASIENTO = S.puntos.asientoTele, FRENTE_SOFA = S.puntos.frenteSofaTele + 0.01;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]);
  const [COJ_I] = S.puntos.cojinesTele;
  const P_SOFA = [COJ_I, SOFA_Z + 0.1], P_PARADO = [COJ_I, FRENTE_SOFA + 0.28];
  // donde grita: Alexia queda justo entre él y la tele
  const dirTA = (() => { const u = [MESA[0] - TELE[0], MESA[1] - TELE[1]], n = Math.hypot(...u); return [u[0] / n, u[1] / n]; })();
  const P_GRITA = [MESA[0] + dirTA[0] * 1.55, MESA[1] + dirTA[1] * 1.55];
  const N_PISO = [1.5, FRENTE_SOFA + 0.03 + nino.o.torsoD * nino.escala / 2];   // el niño en el piso, recargado en el sillón
  const [, COJ_D] = S.puntos.cojinesTele, M_SOFA = [COJ_D, SOFA_Z + 0.1], YAW_M = 0;   // la mamá ve el partido en el cojín derecho
  // de rodillas, en fila detrás de la mesita, viendo a Alexia
  const K_PAPA = [MESA[0], -0.4], K_MAMA = [-0.68, -0.3], K_NINO = [0.92, -0.3];
  const aTele = (p) => yawTo2(p, TELE), aAlexia = (p) => yawTo2(p, MESA);

  // ---------- tiempos (todos salen de las líneas) ----------
  const DISPARA = T('01').aud + 2.85, FALLA = T('01').aud + 3.4;          // en la voz del narrador: «¡dispara!» y «¡La falló!»
  const PARA = T('02').t0 + 0.05, CAMINA = T('02').aud + 0.75, LLEGA = CAMINA + dist2(P_PARADO, P_GRITA) / 0.9;
  const APUNTA = T('03').aud - 0.05;
  const VOLTEA_N = T('08').end + 0.15;                                     // el niño voltea despacio a ver al papá
  const TODOS = T('09').end + 0.1;                                         // todos voltean a ver al papá
  const HINCA = T('09').t1 + 0.55;                                         // el papá se deja caer de rodillas ahí mismo…
  const RODILLAS = HINCA + 0.75;                                           // …corte a Alexia; luego, la familia de rodillas detrás de la mesita
  const APAGA = T('14').end;                                               // la tele se apaga a media palabra
  const TAPA = APAGA + 1.0;                                                // el papá se tapa la cara
  S.tele.programa('futbol', { jugadas: [{ t: DISPARA, gol: false }, { t: APAGA - 0.2, gol: true }], apagar: APAGA });

  // ---------- el cuaderno del niño (uno solo: la coreografía se vuelve a crear cuando el tiempo regresa) ----------
  const cuaderno = nino._cuaderno ??= (() => {
    const g = new THREE.Group(), M = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.26), M(0x2d6cdf)); tapa.castShadow = true; g.add(tapa);
    const hojas = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.008, 0.245), M(0xf7f5ef, 0.9)); hojas.position.y = 0.009; g.add(hojas);
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.001, 0.004), M(0x9db7e8)); r.position.set(0.005, 0.0135, -0.08 + i * 0.04); g.add(r); }
    ctx.set.sala.raiz.add(g); return g; })();
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  // el niño lo sostiene con las dos manos frente al pecho, inclinado hacia él (como quien lee)
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  function ponerCuaderno(visible) {
    cuaderno.visible = visible; if (!visible) return;
    nino.root.updateMatrixWorld(true);
    nino.arms[-1].wr.localToWorld(_a.set(0, -0.07, 0)); nino.arms[1].wr.localToWorld(_b.set(0, -0.07, 0));
    cuaderno.position.copy(_a.add(_b).multiplyScalar(0.5)); cuaderno.position.y += 0.03;
    _e.set(-1.3, nino.root.rotation.y, 0, 'YXZ'); cuaderno.quaternion.setFromEuler(_e);
  }

  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(aTele(P_SOFA)), mama: H(YAW_M), nino: H(0) };
  const PC = {};
  let frameNo = 0, rodillasAntes = false;
  const REGAZO = (s) => [-0.5, s * 0.1, -0.7];
  const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
  const continuo = (Pk) => { Pk.yaw = cerca(Pk.yaw, Pk._y ?? Pk.yaw); Pk._y = Pk.yaw; Pk.look = cerca(Pk.look, Pk.yaw); };
  const cabeza = (R) => { if (!R.head) return R.root.position.clone().add(V3([0, 0.45, 0]));   // Claude: su pantalla
    R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  // en un corte: el personaje aparece ya en su lugar, sin dar pasos ni girar a la vista
  function teletransporta(Pk, who) { Pk.prev = Pk.pos; Pk._y = Pk.yaw; const s = SP[who + 'yaw']; if (s) { s.x = Pk.yaw; s.v = 0; } }
  const quienHabla = (t) => { const l = sayAt(t); return l && l.who !== 'narrador' ? l.who : null; };
  const mirarA = (R, p) => { const c = cabeza(R); return yawTo2(p, [c.x, c.z]); };

  function simulate(t, dt) {
    const rodillas = t >= RODILLAS, corte = rodillas && !rodillasAntes; rodillasAntes = rodillas;
    const habla = quienHabla(t);

    // ---------------- PAPÁ ----------------
    const pp = P.papa;
    pp.reposo = undefined; pp.sentado = null; pp.sentar = null; pp.hincado = null; pp.lean = 0; pp.gesto = undefined; pp.arms = undefined; pp.cara = undefined; pp.taparseCara = undefined;
    pp.nod = 0;
    if (!rodillas) {
      if (t < PARA) {   // sentado, echado hacia adelante: el delantero va solo
        pp.pos = P_SOFA; pp.sentado = ASIENTO; pp.yaw = aTele(P_SOFA); pp.look = pp.yaw;
        pp.lean = t < DISPARA ? lerp(-0.1, 0.25, clamp((t - T('01').aud) / 2.6, 0, 1)) : t < FALLA ? 0.32 : -0.2;
        pp.browY = t > FALLA ? 0.12 : 0.04; pp.browTilt = t > FALLA ? 0.45 : -0.1; pp.smile = t > FALLA ? -0.4 : 0.1;
        pp.arms = t >= DISPARA - 0.4 && t < FALLA ? { 1: [-0.9, 0.3, -1.6], [-1]: [-0.9, -0.3, -1.6] } : { 1: REGAZO(1), [-1]: REGAZO(-1) };   // puños apretados
      } else if (t < CAMINA) {   // se para
        const k = 1 - ease((t - PARA) / 0.5);
        pp.sentado = ASIENTO; pp.sentar = k; pp.pos = mezcla(P_PARADO, P_SOFA, k); pp.yaw = aTele(P_PARADO); pp.look = pp.yaw;
      } else {   // camina a donde grita y se queda ahí
        const u = clamp((t - CAMINA) / (LLEGA - CAMINA), 0, 1);
        pp.pos = mezcla(P_PARADO, P_GRITA, ease(u)); pp.yaw = aTele(pp.pos); pp.look = pp.yaw;
      }
      if (t >= PARA) {
        const H_ = pp.pos;
        if (t >= T('03').end + 0.3) {   // ya gritó: voltea a ver a quien habla
          pp.yaw = aTele(H_) - 0.45;
          if (habla === 'alexia') pp.look = aAlexia(H_);
          else if (habla && habla !== 'papa') pp.look = mirarA(cast[habla], H_);
          else pp.look = aAlexia(H_);
        }
        pp.gesto = t >= T('02').aud && t < T('02').end + 0.2 ? 'cabeza' : undefined;
        if (t >= APUNTA - 0.25 && t < T('03').end + 0.35) pp.arms = { 1: kf(t, [[0, [0.25, 0.1, 0]], [APUNTA, [-1.55, 0.02, 0.05]], [T('03').end + 0.1, [-1.5, 0.02, 0.05]]]), [-1]: [0, 0, 0] }, pp.reposo = 'cintura', pp.gesto = false;
        pp.browY = t < T('03').end + 0.3 ? 0.08 : 0.02; pp.browTilt = t < T('02').end ? 0.4 : t < T('03').end + 0.3 ? -0.35 : 0.05; pp.smile = t < T('03').end + 0.3 ? -0.3 : 0.05;
        if (t >= T('04').aud && t < T('05').t0) { pp.browY = 0.12; pp.smile = -0.1; }   // «¿qué?»
        if (t >= TODOS) { pp.cara = 'ups'; pp.look = aAlexia(H_) + 0.25 * Math.sin((t - TODOS) * 5); }               // todos lo voltean a ver
        if (t >= HINCA) { pp.cara = undefined; pp.hincado = ease((t - HINCA) / 0.45); pp.yaw = aAlexia(H_); pp.look = pp.yaw; pp.gesto = 'suplicar'; pp.browTilt = 0.55; pp.smile = 0.1; }   // se deja caer de rodillas
      }
    } else {   // de rodillas detrás de la mesita
      pp.pos = K_PAPA; pp.yaw = aAlexia(K_PAPA); pp.look = pp.yaw; pp.hincado = 1; pp.lean = 0.08;
      if (corte) teletransporta(pp, 'papa');
      pp.gesto = t < T('11').t0 ? 'suplicar' : t < APAGA ? undefined : false;
      pp.browY = 0.06; pp.browTilt = t < T('12a').t0 ? 0.55 : 0.2; pp.smile = t < T('12a').t0 ? 0.15 : 0.7;
      if (t >= T('12a').t0 && t < T('13').t0) pp.gesto = 'aplauso';   // a coro: un aplauso corto, sin abrir los brazos (tiene a alguien a cada lado)
      if (habla && habla !== 'alexia' && habla !== 'papa') pp.look = mirarA(cast[habla], K_PAPA);
      if (t >= APAGA) {   // se apaga la tele: congelado… y se tapa la cara poco a poco
        pp.look = aTele(K_PAPA) * 0.6; pp.cara = t < TAPA ? 'sorprendido' : undefined; pp.smile = -0.2; pp.browTilt = 0.5;
        pp.taparseCara = t >= TAPA; pp.arms = { [-1]: [0, 0, 0] };
      }
    }
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);

    // ---------------- MAMÁ ----------------
    const pm = P.mama;
    pm.hincado = null; pm.lean = 0; pm.nod = 0; pm.gesto = undefined; pm.arms = undefined; pm.reposo = undefined;
    pm.sentado = null; pm.cara = undefined;
    if (!rodillas) {   // en el sillón: aburrida con el partido; voltea a ver a quien habla y, en la 09, se cruza de brazos
      pm.pos = M_SOFA; pm.sentado = ASIENTO; pm.lean = -0.1; pm.yaw = aTele(M_SOFA) * 0.5; pm.look = aTele(M_SOFA); pm.reposo = 'regazo';
      if (t >= T('02').aud) pm.look = habla && habla !== 'mama' ? (habla === 'alexia' ? aAlexia(M_SOFA) : mirarA(cast[habla], M_SOFA)) : mirarA(papa, M_SOFA);
      if (t >= T('09').t0 - 0.3) { pm.reposo = 'cruzados'; pm.lean = 0.05; pm.look = t < T('09').aud + 0.9 ? aAlexia(M_SOFA) : mirarA(papa, M_SOFA); }
      pm.browY = t >= T('09').t0 - 0.3 ? -0.05 : 0; pm.browTilt = t >= T('09').t0 - 0.3 ? -0.3 : 0; pm.smile = t >= T('09').t0 - 0.3 ? -0.2 : 0.2;
      pm.lid = t < T('02').t0 ? 0.35 : 0;   // aburrida
    } else {
      pm.pos = K_MAMA; pm.yaw = aAlexia(K_MAMA); pm.look = pm.yaw; pm.hincado = 1; pm.lean = 0.05;
      if (corte) teletransporta(pm, 'mama');
      pm.reposo = 'entrelazadas'; pm.gesto = t >= T('12a').t0 && t < T('13').t0 ? 'aplauso' : t >= T('11').t0 && t < T('12a').t0 ? 'suplicar' : undefined;
      if (habla === 'papa' && t < T('12a').t0) pm.look = mirarA(papa, K_MAMA); pm.lid = 0;
      pm.browY = 0.03; pm.browTilt = 0.3; pm.smile = t >= T('12a').t0 && t < APAGA ? 0.7 : 0.2;
      if (t >= APAGA) { pm.look = mirarA(papa, K_MAMA); pm.cara = 'harto'; } else pm.cara = undefined;
    }
    continuo(pm); animHuman(mama, 'mama', t, dt, frameNo, pm);

    // ---------------- NIÑO ----------------
    const pn = P.nino;
    pn.sentado = null; pn.sentar = null; pn.rodilla = null; pn.hincado = null; pn.lean = 0; pn.nod = 0; pn.gesto = undefined; pn.arms = undefined; pn.cara = undefined;
    if (!rodillas) {
      pn.pos = N_PISO; pn.yaw = 0; pn.sentado = 0; pn.rodilla = 0; pn.lean = -0.15;
      pn.arms = { 1: [-0.75, 0.12, -0.95], [-1]: [-0.75, -0.12, -0.95] }; pn.gesto = false;
      pn.look = 0; pn.nod = 0.3;   // viendo su cuaderno
      if (t >= T('02').aud && t < T('04').t0) { pn.look = mirarA(papa, N_PISO); pn.nod = 0.05; }
      if (t >= T('04').t0 && t < T('07').t0) { pn.look = habla === 'claude' ? mirarA(cl, N_PISO) : aAlexia(N_PISO); pn.nod = 0.1; }
      if (t >= T('07').t0 && t < VOLTEA_N) { pn.nod = 0.42; pn.look = 0; pn.lid = 0.25; }   // ni levanta la vista del cuaderno
      if (t >= VOLTEA_N) { pn.look = lerp(0, mirarA(papa, N_PISO), ease((t - VOLTEA_N) / 1.1)); pn.nod = 0; }
      pn.smile = t >= VOLTEA_N ? -0.1 : 0.4; pn.browY = t >= VOLTEA_N ? 0.1 : 0; pn.lid = t >= VOLTEA_N ? 0.45 : 0;
    } else {
      pn.pos = K_NINO; pn.yaw = aAlexia(K_NINO); pn.look = pn.yaw; pn.hincado = 1; pn.lean = 0.05; pn.lid = 0;
      if (corte) teletransporta(pn, 'nino');
      pn.gesto = 'suplicar';
      if (habla === 'papa' && t < T('12a').t0) pn.look = mirarA(papa, K_NINO);
      pn.browY = 0.05; pn.browTilt = 0.35; pn.smile = t >= T('12a').t0 && t < APAGA ? 0.8 : 0.3;
      if (t >= APAGA) { pn.gesto = false; pn.look = mirarA(papa, K_NINO); pn.cara = 'ups'; }
    }
    continuo(pn); animHuman(nino, 'nino', t, dt, frameNo, pn);
    ponerCuaderno(!rodillas);

    // ---------------- ALEXIA ----------------
    const estado = kf(t, [[0, 'apagada'], [T('03').end + 0.1, 'escuchando'], [T('04').end + 0.05, 'feliz'], [T('07').aud + 0.2, 'escuchando'],
      [T('08').end + 0.05, 'feliz'], [T('10').aud + 0.3, 'escuchando'], [T('11').end + 0.05, 'escuchando'], [T('12a').end + 0.05, 'feliz'], [T('13').end + 0.05, 'pedido'], [APAGA + 1.2, 'feliz']]);
    animBocina(alexia, 'alexia', t, dt, { estado });

    // ---------------- CLAUDE ----------------
    const C_LADO = [-2.3, 1.5, -2.6], C_MESA = [-0.3, 1.1, -0.45], C_APARTE = [-0.1, 1.25, -0.95], C_REZO = [1.2, 1.3, -0.95], C_FIN = [0.68, 1.55, -1.1];
    const vuela = (a, b, k, arco = 0.6) => { const p = mezcla(a, b, k); p[1] += Math.sin(Math.PI * k) * arco; return p; };
    const VA = T('05').t0 - 0.35;
    let cp;
    if (t < VA) cp = C_LADO;
    else if (t < T('06').t1) cp = vuela(C_LADO, C_MESA, ease((t - VA) / 0.8), 0.7);
    else if (!rodillas) cp = vuela(C_MESA, C_APARTE, ease((t - T('06').t1) / 0.7), 0.2);
    else if (t < APAGA + 0.6) cp = C_REZO;
    else cp = vuela(C_REZO, C_FIN, ease((t - APAGA - 0.6) / 0.7), 0.15);   // se acerca al papá
    if (corte) PC.prev = cp;
    const prev = PC.prev ?? cp; let vel = Math.hypot(cp[0] - prev[0], cp[2] - prev[2]) / dt; if (vel > 15) vel = 0; PC.prev = cp;
    const amp = sp('camp', 4, 0.9).step(clamp(vel / 0.8, 0, 1), dt);
    let mira = null;
    if (habla === 'alexia' || (t >= T('03').end && t < T('05').t0)) mira = V3([MESA[0], 0, MESA[1]]);
    else if (habla === 'claude') mira = V3([MESA[0], 0, MESA[1]]);
    else if (habla) mira = cabeza(cast[habla]);
    else if (t >= TODOS && !rodillas) mira = cabeza(papa);
    else if (t >= APAGA) mira = cabeza(papa);
    const crudo = mira ? yawTo2([cp[0], cp[2]], [mira.x, mira.z]) : 0.3;
    const cyaw = sp('cyaw', 1.3, 0.55, 0).step(clamp(crudo, -1.2, 1.2), dt);
    const bob = Math.sin(t * 2.1) * 0.045;
    cl.root.position.set(cp[0], cp[1] + bob, cp[2]); cl.root.rotation.y = cyaw;
    const env = envAt('claude', t);
    const sq = sp('csq', 3.2, 0.28).step(env * 0.08, dt);
    cl.body.position.y = 0.42; cl.body.scale.set(1 + sq * 0.5, 1 - sq * 0.45, 1 + sq * 0.5);
    cl.body.rotation.set(sp('cbank', 1.4, 0.5).step(amp * 0.3, dt), 0, sp('croll', 1.5, 0.35).step(-SP.cyaw.v * 0.12, dt));
    cl.ant.rotation.z = sp('cant', 3.2, 0.18).step(-(SP.cyaw.v + SP.croll.v * 3) * 0.12 + (t >= APAGA + 0.6 ? 0.35 : 0), dt);   // al final, la antena caída
    const brazos = (s) => kf(t, [[0, [0, s * 0.2]], [T('03').end, [-0.6, s * 0.9]], [T('04').end, [0, s * 0.25]],
      [T('05').aud, [-1.2, s * 0.55]], [T('05').aud + 0.8, [-0.75, s * 0.35]], [T('05').end + 0.2, [0, s * 0.25]],
      [RODILLAS, [-0.75, -s * 0.4]], [APAGA, [-0.2, s * 1.1]], [APAGA + 0.6, [-0.75, -s * 0.4]]]);
    for (const s of [-1, 1]) { const kk = brazos(s); cl.arms[s].rotation.set(sp('cax' + s, 2.6, 0.35).step(kk[0], dt) + amp * 0.4, 0, sp('caz' + s, 2.6, 0.32).step(kk[1], dt)); }
    const emo = kf(t, [[0, 'neutral'], [T('03').end + 0.1, 'surprised'], [T('05').aud, 'embarrassed'], [T('06').end + 0.1, 'deadpan'],
      [T('07').end, 'thinking'], [T('08').end + 0.1, 'deadpan'], [RODILLAS, 'embarrassed'], [T('13').aud + 3.9, 'surprised'], [APAGA, 'surprised'], [APAGA + 0.9, 'deadpan']]);
    drawClaudeFace(cl, { emo, mouth: mouthShape('claude', t, frameNo), blink: emo === 'neutral' ? blinkAt(t, 1.1) : 0, lookX: clamp(Math.sin(crudo - cyaw) * 2, -1, 1), smile: 0.6, t });

    S.tele.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras ----------------
  const caraClaude = () => cl.root.position.clone().add(V3([0, 0.45, 0]));
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  // Alexia: close-up un poco alto, mirando hacia abajo (el fondo es el piso y la orilla del sillón)
  const alexiaBaja = (p) => [V3([MESA[0] + 0.1, ALTO_MESA + 0.25, MESA[1] + 1.3 - 0.08 * p]), V3([MESA[0], ALTO_MESA + 0.02, MESA[1]])];
  const alexiaCam = (p) => [V3([MESA[0] - 0.2, ALTO_MESA + 0.6, MESA[1] + 1.05 - 0.08 * p]), V3([MESA[0], ALTO_MESA - 0.02, MESA[1]])];
  const verTele = (d) => { const u = [0.15 - TELE[0], SOFA_Z - TELE[1]], n = Math.hypot(...u); return V3([TELE[0] + u[0] / n * d, 1.0, TELE[1] + u[1] / n * d]); };
  const teleCerca = (p) => [verTele(1.3 - 0.08 * p), V3([TELE[0], 0.93, TELE[1]])];
  // desde la tele: el papá le grita «a la tele»… y Alexia, abajo, en primer plano
  const desdeTele = (p) => [V3([MESA[0] - dirTA[0] * 1.55, 1.2, MESA[1] - dirTA[1] * 1.55]), V3([P_GRITA[0] * 0.75 + MESA[0] * 0.25, 0.95 - 0.03 * p, P_GRITA[1] * 0.75 + MESA[1] * 0.25])];
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, (p) => [V3([0.3, 1.75, 6.3 - 0.15 * p]), V3([0.2, 1.0, -1.4])], 50);                                // la sala: el partido
  SH_(T('01').t0, DISPARA - 0.9, (p) => [V3([0.4, 1.25, 3.7 - 0.15 * p]), V3([0.4, 0.85, -1.4])], 54);              // la familia viendo el partido
  SH_(DISPARA - 0.9, T('01').t1, teleCerca, 50);                                                                        // ¡dispara!… ¡la falló!
  SH_(T('02').t0, T('02').t1, (p) => frente(cabeza(papa), 0.3, 3.4, -0.12, -0.36, p));                                 // se para: «¡Ese era gol!»
  SH_(T('03').t0, T('03').t1, desdeTele, 46);                                                                           // «¡No sirves para nada!»
  SH_(T('04').t0, T('04').t1, alexiaCam);
  SH_(T('05').t0, T('05').t1, (p) => [V3([0.6, 1.5, 2.9 - 0.1 * p]), V3([-0.55, 1.1, -0.45])], 46);   // Claude le explica a Alexia; el papá, a un lado                      // Claude le explica a Alexia
  SH_(T('06').t0, T('06').t1, alexiaCam);
  SH_(T('07').t0, T('07').t1, (p) => frente(cabeza(nino), -0.15, 2.8, 0, -0.22, p), 32);                                        // el niño, sin despegar la vista del cuaderno
  SH_(T('08').t0, T('08').end + 0.1, alexiaCam);
  SH_(T('08').end + 0.1, T('09').t0, () => [V3([0.17, 1.35, 5.3]), V3([0.17, 0.85, -0.9])], 58);                          // el niño voltea despacio a ver al papá
  SH_(T('09').t0, T('09').t1, (p) => [V3([1.15, 1.1, 2.3 - 0.1 * p]), V3([1.1, 0.88, -1.4])], 40);                 // la mamá (con el niño a un lado)                                  // «¿Quién le dijo…?»
  SH_(T('09').t1, RODILLAS, () => frente(V3([P_GRITA[0], 1.62, P_GRITA[1]]), 0.5, 3.4, -0.1, -0.4, 0));                   // todos voltean al papá… y se hinca                                    // todos voltean al papá
  SH_(RODILLAS, T('10').aud - 0.05, alexiaBaja);                                                                // Alexia espera…
  SH_(T('10').aud - 0.05, T('10').t1, (p) => [V3([MESA[0], 1.3, 2.75 - 0.1 * p]), V3([MESA[0], 1.08, K_PAPA[1]])], 30);          // corte: de rodillas
  SH_(T('11').t0, T('11').t1, alexiaBaja);
  SH_(T('12a').t0, T('12a').t1 + 0.15, () => [V3([0.25, 1.6, 4.7]), V3([0.25, 0.85, -0.3])], 48);                        // a coro
  SH_(T('12a').t1 + 0.15, T('13').t1, alexiaBaja);
  SH_(T('14').t0, APAGA + 0.45, teleCerca, 50);                                                                         // ¡Gooo…! (se apaga)
  SH_(APAGA + 0.45, DUR + 1, (p) => [V3([0.15, 1.35, 3.9 - 0.12 * p]), V3([0.15, 1.0, -0.4])], 50);                    // remate
  return { simulate, shots: SHOTS };
}
