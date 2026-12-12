// Coreografía de «Apaga todo» (mundo casa). Escena única: la sala al anochecer en modoTele (el sillón al frente y la tele
// prendida delante), con la puerta del pasillo. El papá ve la tele en el cojín izquierdo; la mamá, en el derecho (en la
// mesita, la ropa que doblaba); el niño hace la tarea de rodillas frente a la mesita, en una laptop. El papá se levanta, se
// estira, le dice a Alexia «apaga todo» y se va hacia el pasillo; Alexia apaga las luces y la tele. A oscuras solo quedan
// la ventana, la luz de Alexia y la pantalla de la laptop («sin conexión»), que le ilumina la cara al niño. La mamá brinca
// del sillón (el refri, su helado). Alexia se apaga a sí misma a media palabra («Buenas no…»): la sala queda a oscuras.
// Remate: el niño le pregunta al papá qué prenden primero y el papá se tapa la cara. La niña y Claude no salen.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).

// Los tiempos que también usa sonidos.mjs (todos salen de las líneas).
export function tiempos(T) {
  const APAGA = T('02').end + 0.2;                 // se apagan las luces…
  return {
    LEVANTA: T('01').t0 + 0.05,                    // el papá se levanta del sillón
    CAMINA: T('02').end - 0.1,                     // y arranca hacia el pasillo (Alexia ya contestó)
    APAGA,
    TELE: APAGA + 0.3,                             // …la tele…
    INTERNET: APAGA + 0.55,                        // …y el internet (la laptop: «sin conexión»)
    REFRI: T('04').aud + 2.45,                     // «Refri, apagado»
    PARA_M: T('05').t0 + 0.05,                     // la mamá brinca del sillón…
    SIENTA_M: T('06').t0 + 0.4,                    // …y se deja caer otra vez
    DIMMER: T('07').aud + 3.35,                    // «Apagándome…»: Alexia se va apagando
    CORTE: T('07').end,                            // la voz se corta y Alexia se apaga
    TAPA: T('08').end + 0.45,                      // el papá se tapa la cara
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, clamp, lerp, SP, kf, animHuman, animBocina } = anim;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => !l.junto && t >= l.t0 && t < l.t1);
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const dist2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const S = set.sala;
  S.modoTele(true); S.pasillo(true);
  nina.root.visible = false; cl.root.visible = false;   // la niña y Claude no salen en este episodio

  // ---------- lugares ----------
  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, TELE = S.puntos.teleFrente, PUERTA_P = S.puntos.puertaPasillo;
  const SOFA_Z = S.puntos.sofaTele[1], ASIENTO = S.puntos.asientoTele, FRENTE_SOFA = S.puntos.frenteSofaTele + 0.01;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]); alexia.root.rotation.y = 0.95;   // un poco hacia la derecha: su cara de luz mira a la cámara de los close-ups
  const [COJ_I, COJ_D] = S.puntos.cojinesTele;
  const P_SOFA = [COJ_I, SOFA_Z + 0.1], P_PARADO = [COJ_I, FRENTE_SOFA + 0.28];
  const P_CAMINO = [P_PARADO, [P_PARADO[0] - 0.4, P_PARADO[1] + 0.03]];   // da unos pasos rumbo al pasillo… y en el apagón se frena
  const P_FIN = P_CAMINO[P_CAMINO.length - 1];
  const M_SOFA = [COJ_D + 0.54, SOFA_Z + 0.1], M_PARADO = [COJ_D + 0.56, FRENTE_SOFA + 0.28];   // en la orilla derecha del sillón (fuera de los planos del niño)
  const LAP = [MESA[0] + 0.37, MESA[1] - 0.17];        // la laptop, en la orilla de atrás de la mesita, a la derecha de Alexia
  const N_POS = [LAP[0], MESA[1] - 0.56];             // el niño, de rodillas frente a ella (entre el sillón y la mesita)
  const aAlexia = (p) => yawTo2(p, MESA), aTele = (p) => yawTo2(p, TELE);

  const TI = tiempos(T);
  const { LEVANTA, CAMINA, APAGA, INTERNET, PARA_M, SIENTA_M, DIMMER, CORTE, TAPA } = TI;
    S.tele.programa('show', { apagar: TI.TELE });

  // ---------- la laptop del niño (una sola: la coreografía se vuelve a crear cuando el tiempo regresa) ----------
  const lap = nino._laptop ??= (() => {
    const g = new THREE.Group(), M = (c, r = 0.5, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
    const gris = M(0x9aa1ab, 0.35, { metalness: 0.4 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.018, 0.23), gris); base.position.y = 0.009; base.castShadow = true; g.add(base);
    const teclas = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.002, 0.1), M(0x2c2f36, 0.7)); teclas.position.set(0, 0.019, -0.025); g.add(teclas);
    const bisagra = new THREE.Group(); bisagra.position.set(0, 0.018, -0.112); bisagra.rotation.x = -0.32; g.add(bisagra);
    const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.215, 0.012), gris); tapa.position.set(0, 0.1075, -0.006); tapa.castShadow = true; bisagra.add(tapa);
    const lienzo = document.createElement('canvas'); lienzo.width = 256; lienzo.height = 160;
    const tex = new THREE.CanvasTexture(lienzo); tex.colorSpace = THREE.SRGBColorSpace;
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.185), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    pantalla.position.set(0, 0.1075, 0.0005); bisagra.add(pantalla);
    // su luz: fría, desde la pantalla hacia quien la ve
    const luz = new THREE.PointLight(0xbfd6ff, 0, 1.6, 1.4); luz.position.set(0, 0.11, 0.18); bisagra.add(luz);
    ctx.set.sala.raiz.add(g);
    return { g, lienzo, tex, luz, modo: null };
  })();
  lap.g.position.set(LAP[0], ALTO_MESA, LAP[1]); lap.g.rotation.y = Math.PI - 0.12;   // la pantalla mira al niño
  function pantallaLaptop(modo) {
    if (lap.modo === modo) return; lap.modo = modo;
    const g = lap.lienzo.getContext('2d'), w = 256, h = 160;
    if (modo === 'tarea') {   // una página de la tarea: título, renglones y una imagen
      g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#3d7dd8'; g.fillRect(0, 0, w, 22);
      g.fillStyle = '#ffffff'; g.fillRect(8, 7, 60, 8);
      g.fillStyle = '#7fb069'; g.fillRect(14, 34, 70, 50); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(66, 46, 9, 0, 7); g.fill();
      g.fillStyle = '#9aa6b5'; for (let i = 0; i < 6; i++) g.fillRect(96, 36 + i * 9, 140 - (i % 3) * 22, 4);
      for (let i = 0; i < 5; i++) g.fillRect(14, 96 + i * 11, 226 - (i % 2) * 40, 4);
    } else {                  // sin conexión: pantalla gris con el ícono de wifi tachado
      g.fillStyle = '#e9ecf1'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#7a8494'; g.lineCap = 'round'; g.lineWidth = 9; const cx = w / 2, cy = 98;
      for (const r of [52, 34, 16]) { g.beginPath(); g.arc(cx, cy, r, -Math.PI * 0.78, -Math.PI * 0.22); g.stroke(); }
      g.fillStyle = '#7a8494'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
      g.strokeStyle = '#d64545'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx - 46, 46); g.lineTo(cx + 46, 112); g.stroke();
      g.fillStyle = '#7a8494'; g.fillRect(cx - 50, 128, 100, 8);
    }
    lap.tex.needsUpdate = true;
  }

  // ---------- luz de luna (relleno): a oscuras, una luz azul muy tenue desde el frente para que se lean las caras ----------
  const luna = S._lunaRelleno ??= (() => {
    const l = new THREE.DirectionalLight(0x8fa8e6, 0); l.position.set(0.6, 3.2, 6.5); l.target.position.set(-0.2, 0.8, -1.2);
    S.raiz.add(l, l.target); return l; })();

  // ---------- ayudantes ----------
  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(aTele(P_SOFA)), mama: H(aTele(M_SOFA) * 0.5), nino: H(0) };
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
  const quien = (t) => { const l = sayAt(t); return l ? l.who : null; };

  function simulate(t, dt) {
    const oscuro = t >= APAGA, habla = quien(t);

    // ---------------- PAPÁ ----------------
    const pp = P.papa;
    pp.sentado = null; pp.sentar = null; pp.lean = 0; pp.nod = 0; pp.gesto = undefined; pp.arms = undefined; pp.cara = undefined; pp.taparseCara = undefined; pp.lid = 0;
    pp.smile = 0.15; pp.browY = 0; pp.browTilt = 0;
    if (t < LEVANTA) {   // en el sillón, viendo la tele, cansado
      pp.pos = P_SOFA; pp.sentado = ASIENTO; pp.lean = -0.15; pp.yaw = aTele(P_SOFA) * 0.5; pp.look = aTele(P_SOFA); pp.reposo = 'regazo'; pp.lid = 0.55;
    } else if (t < CAMINA) {   // se levanta, se estira («ya me voy a dormir») y le habla a Alexia
      const k = 1 - ease((t - LEVANTA) / 0.5);
      pp.sentado = ASIENTO; pp.sentar = k; pp.pos = mezcla(P_PARADO, P_SOFA, k);
      pp.yaw = lerp(aTele(P_SOFA) * 0.5, aAlexia(P_PARADO) * 0.6, ease((t - LEVANTA) / 0.8)); pp.look = t >= T('01').aud + 1.45 ? aAlexia(P_PARADO) : pp.yaw;
      pp.reposo = 'sueltos';
      if (t >= LEVANTA + 0.45 && t < T('01').aud + 1.35) { pp.gesto = 'brazosArriba'; pp.lean = -0.12; pp.lid = 2; pp.nod = -0.15; }   // se estira con los ojos cerrados
      else pp.lid = 0.55;
    } else if (t < CAMINA) {   // espera a que Alexia conteste
      pp.pos = P_PARADO; pp.yaw = aAlexia(P_PARADO) * 0.6; pp.look = aAlexia(P_PARADO); pp.lid = 0.5;
    } else {   // arranca hacia el pasillo; en el apagón se frena y voltea
      const [p, r, va] = camino(P_CAMINO, CAMINA, 1.0, t);
      const rumbo = yawTo2(P_CAMINO[0], P_FIN); pp.pos = p; pp.yaw = rumbo; pp.look = rumbo; pp.lid = 0.45;
      if (oscuro) {
        const k = ease((t - APAGA - 0.25) / 0.6);
        pp.yaw = lerp(rumbo, aAlexia(P_FIN) - 0.25, k); pp.look = lerp(pp.yaw, aAlexia(P_FIN), k);
        pp.lid = 0; pp.browY = 0.1; pp.smile = -0.1;
        if (habla === 'nino' && t < T('04').t0) pp.look = mirarA(nino, P_FIN);
        if (habla === 'mama') pp.look = mirarA(mama, P_FIN);
        if (t >= T('06').t0) { pp.browTilt = 0.35; pp.smile = -0.15; }
        if (t >= CORTE) { pp.look = aAlexia(P_FIN); pp.cara = 'sorprendido'; }
        if (t >= T('08').aud + 0.5) { pp.cara = undefined; pp.look = mirarA(nino, P_FIN); pp.browTilt = 0.45; pp.smile = -0.2; }
        if (t >= TAPA) { pp.taparseCara = true; pp.arms = { [-1]: [0, 0, 0] }; pp.gesto = false; }
      }
    }
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);

    // ---------------- MAMÁ ----------------
    const pm = P.mama;
    pm.sentado = null; pm.sentar = null; pm.lean = 0; pm.nod = 0; pm.gesto = undefined; pm.arms = undefined; pm.reposo = undefined; pm.cara = undefined; pm.lid = 0;
    if (t < PARA_M) {   // en el sillón, viendo la tele; voltea a ver a quien habla
      pm.pos = M_SOFA; pm.sentado = ASIENTO; pm.lean = -0.1; pm.yaw = aTele(M_SOFA) * 0.5; pm.look = aTele(M_SOFA); pm.reposo = 'regazo';
      if (habla === 'papa') pm.look = mirarA(papa, M_SOFA);
      if (habla === 'alexia' || (oscuro && !habla)) pm.look = aAlexia(M_SOFA);
      if (habla === 'nino') pm.look = mirarA(nino, M_SOFA);
      pm.smile = oscuro ? -0.05 : 0.25; pm.browY = oscuro ? 0.08 : 0;
      if (t >= T('04').aud + 2.2) { pm.browY = 0.16; pm.smile = -0.2; pm.lean = 0.1; }   // «Refri, apagado»
    } else {   // brinca del sillón: «¿¡El refri!?»; luego se deja caer otra vez, resignada
      const k = t < SIENTA_M ? 1 - ease((t - PARA_M) / 0.4) : ease((t - SIENTA_M) / 0.55);
      pm.sentado = ASIENTO; pm.sentar = k; pm.pos = mezcla(M_PARADO, M_SOFA, k); pm.yaw = aAlexia(M_PARADO) * 0.7; pm.look = aAlexia(M_PARADO);
      pm.browY = 0.14; pm.browTilt = 0.4; pm.smile = -0.35;
      if (t < T('05').end + 0.2) pm.gesto = t >= T('05').aud + 1.0 ? 'cabeza' : undefined;
      else pm.reposo = 'cruzados';
      if (habla === 'papa') pm.look = mirarA(papa, M_PARADO);
      if (t >= T('06').t0) { pm.browTilt = -0.2; pm.browY = 0; pm.smile = -0.25; }
      if (t >= CORTE) { pm.browY = 0.1; pm.browTilt = 0.3; }
      if (t >= SIENTA_M) { pm.reposo = 'cruzados'; pm.lean = -0.05; pm.yaw = aAlexia(M_SOFA) * 0.6; pm.look = habla === 'papa' ? mirarA(papa, M_SOFA) : aAlexia(M_SOFA); }
      if (t >= T('08').aud) pm.look = mirarA(papa, M_SOFA);
    }
    continuo(pm); animHuman(mama, 'mama', t, dt, frameNo, pm);

    // ---------------- NIÑO: de rodillas frente a la laptop ----------------
    const pn = P.nino;
    pn.hincado = 1; pn.pos = N_POS; pn.lean = 0.12; pn.nod = 0; pn.gesto = undefined; pn.arms = undefined; pn.mano = undefined; pn.cara = undefined; pn.lid = 0;
    pn.yaw = 0; pn.look = 0; pn.smile = 0.3; pn.browY = 0; pn.browTilt = 0;
    const teclea = t < INTERNET + 0.35;
    if (teclea) {   // escribe en la laptop (las palmas un poco arriba del teclado)
      const tecla = (s) => [LAP[0] + s * 0.075, ALTO_MESA + 0.11 + 0.012 * Math.max(0, Math.sin(t * 15 + s * 1.7)), LAP[1] - 0.04];
      pn.mano = { 1: { punto: tecla(1) }, [-1]: { punto: tecla(-1) } };
      pn.nod = 0.28; pn.look = -0.05; pn.cara = 'concentrado';
      if (habla === 'papa' && t > T('01').aud + 1.4) { pn.nod = 0.15; }
    }
    if (oscuro) {
      pn.browY = 0.1;
      if (t < T('03').aud) { pn.look = 0.5 * Math.sin((t - APAGA) * 2.4); pn.nod = teclea ? 0.15 : 0; }   // ¿qué pasó?
      if (t >= T('03').aud && t < T('03').end + 0.2) { pn.browTilt = 0.45; pn.smile = -0.4; pn.look = 0; }
      if (t >= T('03').end + 0.2) { pn.look = aAlexia(N_POS) * 0.8; pn.smile = -0.2; pn.browTilt = 0.35; pn.reposo = 'entrelazadas'; }
      if (habla === 'mama') pn.look = 1.15;
      if (habla === 'papa') pn.look = -1.3;
      if (t >= CORTE) { pn.look = aAlexia(N_POS) * 0.8; pn.browY = 0.15; pn.smile = -0.1; }
      if (t >= T('08').t0 - 0.6) { pn.look = -0.45; pn.browTilt = 0.45; pn.browY = 0.12; pn.smile = 0; }   // a oscuras, voltea hacia donde está el papá
    }
    continuo(pn); animHuman(nino, 'nino', t, dt, frameNo, pn);

    // ---------------- ALEXIA ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 1.75, 'escuchando'], [T('01').end + 0.1, 'procesando'], [T('02').end + 0.05, 'feliz'],
      [T('04').end + 0.05, 'feliz'], [T('06').aud + 0.2, 'escuchando'], [CORTE, 'apagada']]);
    const tenue = t < DIMMER ? 1 : t < CORTE ? lerp(1, 0.4, ease((t - DIMMER) / (CORTE - DIMMER))) : 0;
    animBocina(alexia, 'alexia', t, dt, { estado, tenue });

    // ---------------- LA SALA: luces, tele y laptop ----------------
    S.luces(oscuro ? 0 : 1);
    luna.intensity = oscuro ? 0.55 : 0;
    S.puertaPasillo.abrir(0);
    S.tele.actualizar(t);
    pantallaLaptop(t < INTERNET ? 'tarea' : 'sinred');
    lap.luz.intensity = 0.9;
    frameNo++;
  }

  // ---------------- cámaras ----------------
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  const fija = (R, p, dy = 0) => V3([p[0], R.alturaCabeza + dy, p[1]]);   // dónde queda su cabeza en ese lugar (de pie)
  // Alexia: close-up un poco desde arriba y desde la derecha (el papá, el niño y la laptop quedan fuera del cuadro; atrás, la ropa y el tapete)
  const alexiaCam = (p) => [V3([MESA[0] + 0.98, ALTO_MESA + 0.62, MESA[1] + 0.5 - 0.04 * p]), V3([MESA[0] - 0.03, ALTO_MESA - 0.05, MESA[1] - 0.02])];   // un poco desde arriba: atrás, la mesita y el piso
  const general = (p) => [V3([-0.1, 1.75, 6.2 - 0.12 * p]), V3([-0.1, 0.95, -1.1])];
  const ninoCam = (yaw) => (p) => { const c = cabeza(nino); return frente(V3([N_POS[0], c.y, N_POS[1]]), yaw, 2.7, 0.02, -0.08, p); };
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, (p) => [V3([0.2, 1.75, 6.3 - 0.15 * p]), V3([0.1, 1.0, -1.3])], 50);                    // título: la sala al anochecer
  SH_(T('01').t0, T('01').t1, (p) => frente(fija(papa, P_PARADO), 0.35, 3.4, -0.14, -0.38, p));           // el papá se levanta y se estira
  SH_(T('02').t0, APAGA - 0.15, alexiaCam, 30);                                                                   // «¡Entendido! Apagando todo.»
  SH_(APAGA - 0.15, T('03').t0, general, 52);                                                                 // ¡apagón!
  SH_(T('03').t0, T('03').t1, ninoCam(0.15), 32);   // casi de frente (la mamá queda fuera del cuadro)                                                            // el niño, con la laptop sin internet
  SH_(T('04').t0, T('04').t1, alexiaCam, 30);                                                                     // «Internet, apagado. Refri, apagado.»
  SH_(T('05').t0, T('05').t1, (p) => frente(fija(mama, M_PARADO), -0.15, 3.4, -0.14, -0.38, p));         // la mamá brinca: ¡el helado!
  SH_(T('06').t0, T('06').t1, (p) => frente(fija(papa, P_FIN), 0.55, 3.4, -0.14, -0.38, p));             // el papá: «ya fue suficiente»
  SH_(T('07').t0, CORTE + 0.5, alexiaCam, 30);                                                                    // Alexia se apaga a sí misma
  SH_(CORTE + 0.5, T('08').t0, general, 52);                                                                  // la sala a oscuras
  SH_(T('08').t0, T('08').t1, ninoCam(0.15), 32);   // voltea hacia el papá; al frente, Alexia apagada                                                            // «Papá… ¿y ahora qué prendemos primero?»
  SH_(T('08').t1, DUR + 1, (p) => frente(fija(papa, P_FIN), 0.5, 3.6, -0.14, -0.4, p));                   // remate: el papá se tapa la cara
  return { simulate, shots: SHOTS };
}
