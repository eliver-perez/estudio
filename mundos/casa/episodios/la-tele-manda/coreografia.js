// Coreografía de «La tele manda» (mundo casa). Escena única: la sala al anochecer en modoTele (el sillón al frente y la tele
// prendida delante, adelante a la derecha). La familia ve una telenovela en el sillón: el papá a la izquierda, el niño, la
// niña y la mamá a la derecha. El galán de la tele le habla a «Alexia» y Alexia (en la mesita) le hace caso a la tele, no a
// la familia: apaga las luces (queda la luz de la tele sobre ellos), susurra con la luz a la mitad, no apaga la tele y, cuando
// el galán le pide matrimonio, se le olvida el susurro: «¡Acepto!» con la luz a todo y la palomita. Los cuatro voltean
// despacio de la tele a Alexia; la niña pregunta por el pastel y el papá se tapa la cara. Claude no sale.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).

// Los tiempos que también usa sonidos.mjs (todos salen de las líneas).
export function tiempos(T) {
  return {
    APAGA: T('02').end + 0.12,                     // Alexia apaga las luces
    SUSURRO: T('05').aud - 0.1,                    // desde aquí Alexia habla en susurros (luz a la mitad)
    LEVANTA_N: T('09').t0 + 0.05,                  // el niño brinca del sillón
    ACEPTA: T('13').aud - 0.05,                    // «¡Acepto!»: luz a todo
    PALOMITA: T('13').end + 0.1,                   // la palomita ✓
    SIENTA_N: T('09').end + 0.3,                   // el niño se vuelve a sentar
    VOLTEAN: T('13').end + 0.8,                    // los cuatro voltean despacio de la tele a Alexia
    TAPA: T('14').end + 0.35,                      // el papá se tapa la cara
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, clamp, lerp, kf, animHuman, animBocina } = anim;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => !l.junto && t >= l.t0 && t < l.t1);
  const mezcla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const S = set.sala;
  S.modoTele(true);
  if (cl) cl.root.visible = false;   // Claude no sale en este episodio

  // ---------- lugares ----------
  const MESA = S.puntos.mesa, ALTO_MESA = S.puntos.alturaMesa, TELE = S.puntos.teleFrente;
  const SOFA_Z = S.puntos.sofaTele[1], ASIENTO = S.puntos.asientoTele, FRENTE_SOFA = S.puntos.frenteSofaTele + 0.01;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]); alexia.root.rotation.y = 0.95;   // su cara de luz mira a la cámara de los close-ups
  const ZS = SOFA_Z + 0.1;
  const P_SOFA = [-0.85, ZS], N_SOFA = [-0.2, ZS], NA_SOFA = [0.42, ZS], M_SOFA = [1.05, ZS];
  const N_PARADO = [-0.3, FRENTE_SOFA + 0.32];        // el niño, de pie frente al sillón (entre el papá y la mesita)
  const aTele = (p) => yawTo2(p, TELE), aAlexia = (p) => yawTo2(p, MESA);

  const TI = tiempos(T);
  const { APAGA, SUSURRO, LEVANTA_N, SIENTA_N, ACEPTA, PALOMITA, VOLTEAN, TAPA } = TI;

  // la telenovela: los planos van con el diálogo (0 los dos, 1 él de cerca, 2 ella de cerca, 3 los ojos de ella)
  S.tele.programa('telenovela', { desde: 0, planos: [
    [0, 0], [T('01').aud - 0.3, 1], [T('01').end + 0.2, 2], [T('03').t0, 0], [T('04').aud - 0.25, 1], [T('04').end + 0.3, 3],
    [T('06').t0, 0], [T('08').t0, 2], [T('10').t0, 0], [T('12').t0 + 0.2, 0], [T('12').aud + 0.75, 1], [T('12').end + 0.15, 3],
  ] });

  // ---------- luz de luna (relleno): a oscuras, una luz azul muy tenue desde el frente para que se lean las caras ----------
  const luna = S._lunaRelleno ??= (() => {
    const l = new THREE.DirectionalLight(0x8fa8e6, 0); l.position.set(0.6, 3.2, 6.5); l.target.position.set(-0.2, 0.8, -1.2);
    S.raiz.add(l, l.target); return l; })();

  // ---------- ayudantes ----------
  const H = (p) => ({ phase: 0, yaw0: aTele(p) * 0.5, yaw: aTele(p) * 0.5, look: aTele(p) });
  const P = { papa: H(P_SOFA), mama: H(M_SOFA), nino: H(N_SOFA), nina: H(NA_SOFA) };
  let frameNo = 0;
  const cerca = (a, ref) => a + 2 * Math.PI * Math.round((ref - a) / (2 * Math.PI));
  const continuo = (Pk) => { Pk.yaw = cerca(Pk.yaw, Pk._y ?? Pk.yaw); Pk._y = Pk.yaw; Pk.look = cerca(Pk.look, Pk.yaw); };
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  const mirarA = (R, p) => { const c = cabeza(R); return yawTo2(p, [c.x, c.z]); };
  const quien = (t) => { const l = sayAt(t); return l ? l.who : null; };
  const QUIEN_R = { papa, mama, nino, nina };
  // a quién mira alguien sentado: a la tele, salvo que hable alguien de la familia (o Alexia, desde que se dan cuenta)
  function mirada(Pk, yo, pos, t) {
    const h = quien(t);
    let look = aTele(pos);
    if (h && h !== yo && QUIEN_R[h]) look = mirarA(QUIEN_R[h], pos);
    if (h === 'alexia' && t >= APAGA) look = aAlexia(pos);
    if (t >= VOLTEAN) look = lerp(aTele(pos), aAlexia(pos), ease((t - VOLTEAN - (Pk._retraso ?? 0)) / 0.9));   // voltean despacio
    return look;
  }
  function sentado(Pk, pos) {
    Pk.pos = pos; Pk.sentado = ASIENTO; Pk.sentar = null; Pk.lean = -0.12; Pk.yaw = aTele(pos) * 0.45; Pk.hincado = undefined;
  }
  const limpiar = (Pk) => { Pk.nod = 0; Pk.gesto = undefined; Pk.arms = undefined; Pk.cara = undefined; Pk.taparseCara = undefined; Pk.lid = 0; Pk.browY = 0; Pk.browTilt = 0; Pk.smile = undefined; Pk.reposo = undefined; };

  function simulate(t, dt) {
    const oscuro = t >= APAGA, habla = quien(t), caras = t >= VOLTEAN;

    // ---------------- PAPÁ ----------------
    const pp = P.papa; limpiar(pp); sentado(pp, P_SOFA); pp.reposo = 'regazo'; pp._retraso = 0.25;
    pp.look = mirada(pp, 'papa', P_SOFA, t); pp.smile = 0.2;
    if (oscuro) { pp.smile = -0.05; pp.browY = 0.08; }
    if (t >= T('03').t0 && t < T('04').t0) { pp.look = aAlexia(P_SOFA); pp.browTilt = 0.3; pp.smile = -0.1; pp.lean = 0.05; }
    if (t >= T('06').t0 && t < T('09').t0) { pp.browTilt = 0.25; pp.smile = -0.15; }
    if (t >= T('10').t0 && t < T('11').t1) {   // «¡apaga la tele!»: se echa al frente y apunta a la tele
      pp.lean = 0.12; pp.look = aAlexia(P_SOFA); pp.browTilt = -0.3; pp.smile = -0.3;
      pp.arms = { 1: kf(t, [[T('10').t0, [0.25, 0.1, 0]], [T('10').aud - 0.05, [-1.35, 0.55, -0.05]], [T('11').t0 + 0.4, [0, 0, 0]]]) };
    }
    if (t >= T('11').t0 && t < T('12').t0) { pp.browY = 0.15; pp.browTilt = 0.3; pp.smile = -0.2; }
    if (caras) { pp.browY = 0.18; pp.smile = -0.15; pp.cara = t < T('14').t0 ? 'sorprendido' : undefined; pp.lean = -0.05; }
    if (t >= T('14').t0) pp.look = mirarA(nina, P_SOFA);
    if (t >= TAPA) { pp.taparseCara = true; pp.arms = { [-1]: [0, 0, 0] }; pp.gesto = false; }
    continuo(pp); animHuman(papa, 'papa', t, dt, frameNo, pp);

    // ---------------- MAMÁ ----------------
    const pm = P.mama; limpiar(pm); sentado(pm, M_SOFA); pm.reposo = 'regazo'; pm._retraso = 0.1;
    pm.look = mirada(pm, 'mama', M_SOFA, t); pm.smile = 0.3;
    if (t < APAGA) { pm.gesto = false; }   // embobada con la telenovela
    if (oscuro) { pm.smile = 0; pm.browY = 0.06; }
    if (t >= T('06').t0 && t < T('08').t0) {   // «¡prende la luz!»… y Alexia la calla
      pm.look = aAlexia(M_SOFA); pm.lean = 0.08; pm.browTilt = -0.3; pm.smile = -0.25;
      if (t >= T('06').end + 0.05) { pm.browY = 0.2; pm.browTilt = 0.1; pm.smile = -0.35; pm.reposo = 'cruzados'; pm.cara = 'sorprendido'; }   // ¡indignada!
    }
    if (t >= T('08').t0 && t < VOLTEAN) { pm.reposo = 'cruzados'; pm.smile = -0.2; pm.browTilt = -0.15; }
    if (caras) { pm.browY = 0.2; pm.smile = -0.3; pm.cara = 'sorprendido'; pm.reposo = 'regazo'; }
    if (t >= T('14').t0) { pm.cara = undefined; pm.look = mirarA(nina, M_SOFA); pm.browTilt = 0.35; pm.browY = 0.1; }
    continuo(pm); animHuman(mama, 'mama', t, dt, frameNo, pm);

    // ---------------- NIÑA ----------------
    const pa = P.nina; limpiar(pa); sentado(pa, NA_SOFA); pa._retraso = 0.0; pa.lean = -0.05;
    pa.look = mirada(pa, 'nina', NA_SOFA, t);
    if (oscuro) pa.browY = 0.08;
    if (t >= T('08').t0 && t < T('08').t1) {   // «Mami… la de la tele también se llama Alexia»: voltea a la mamá y apunta a la tele
      pa.look = t < T('08').aud + 0.9 ? mirarA(mama, NA_SOFA) : aTele(NA_SOFA);
      pa.arms = { 1: kf(t, [[T('08').t0, [0, 0, 0]], [T('08').aud + 0.75, [0.2, 0.1, 0]], [T('08').aud + 0.95, [-1.5, 0.35, 0.05]]]) };
      pa.browY = 0.12; pa.smile = 0.5;
    }
    if (caras) { pa.browY = 0.15; pa.smile = 0.45; pa.cara = undefined; }
    if (t >= T('14').t0) { pa.look = aAlexia(NA_SOFA); pa.smile = 0.85; pa.browY = 0.2; pa.gesto = 'entrelazadas'; }   // «¿Va a haber pastel?»
    continuo(pa); animHuman(nina, 'nina', t, dt, frameNo, pa);

    // ---------------- NIÑO ----------------
    const pn = P.nino; limpiar(pn); pn._retraso = 0.4;
    if (t < LEVANTA_N || t >= SIENTA_N + 0.45) {
      sentado(pn, N_SOFA); pn.lean = -0.05; pn.look = mirada(pn, 'nino', N_SOFA, t);
      if (t >= SIENTA_N) { pn.reposo = 'cruzados'; pn.smile = -0.1; pn.browTilt = -0.2; if (caras) { pn.cara = 'sorprendido'; pn.reposo = undefined; } }
      if (oscuro) { pn.browY = 0.1; pn.smile = 0.1; }
      if (t >= T('03').t0 && t < T('04').t0) pn.look = mirarA(papa, N_SOFA);
    } else {   // brinca del sillón y señala a Alexia
      const k = t < SIENTA_N ? 1 - ease((t - LEVANTA_N) / 0.35) : ease((t - SIENTA_N) / 0.45);   // brinca y luego se deja caer
      pn.sentado = ASIENTO; pn.sentar = k; pn.pos = mezcla(N_PARADO, N_SOFA, k); pn.lean = 0;
      pn.yaw = aAlexia(N_PARADO) * 0.85; pn.look = aAlexia(N_PARADO);
      if (t < T('09').t1) {
        pn.arms = { 1: kf(t, [[LEVANTA_N, [0.25, 0.1, 0]], [T('09').aud + 0.1, [-1.25, 0.2, 0.05]], [T('09').end + 0.35, [0, 0, 0]]]) };
        pn.browY = 0.15; pn.smile = 0.4;
      }
      if (habla === 'papa') pn.look = mirarA(papa, N_PARADO);
            if (caras) { pn.look = aAlexia(N_PARADO); pn.browY = 0.2; pn.smile = -0.1; pn.cara = 'sorprendido'; pn.reposo = 'sueltos'; }
      if (t >= T('14').t0) { pn.cara = undefined; pn.look = mirarA(nina, N_PARADO); }
    }
    continuo(pn); animHuman(nino, 'nino', t, dt, frameNo, pn);

    // ---------------- ALEXIA: solo le hace caso a la tele ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.1, 'escuchando'], [T('01').end + 0.05, 'procesando'], [T('02').end, 'feliz'],
      [APAGA + 0.7, 'escuchando'], [T('12').end + 0.05, 'procesando'], [T('13').end, 'feliz'], [PALOMITA, 'pedido']]);
    const tenue = t < SUSURRO || t >= ACEPTA ? 1 : lerp(1, 0.4, ease((t - SUSURRO) / 0.3));   // 1 = toda su luz
    animBocina(alexia, 'alexia', t, dt, { estado, tenue });

    // ---------------- LA SALA: luces y tele ----------------
    S.luces(oscuro ? 0 : 1);
    luna.intensity = oscuro ? 0.5 : 0;
    S.tele.actualizar(t);
    frameNo++;
  }

  // ---------------- cámaras ----------------
  function frente(p, yaw, dist, camDy, lookDy, k, push = 0.04) {
    const dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), pos = p.clone().addScaledVector(dir, dist * (1 - push * k)); pos.y = p.y + camDy;
    return [pos, p.clone().add(V3([0, lookDy, 0]))];
  }
  const sentadoEn = (R, p) => { const c = cabeza(R); return V3([p[0], c.y, p[1]]); };
  const alexiaCam = (p) => [V3([MESA[0] + 0.98, ALTO_MESA + 0.62, MESA[1] + 0.5 - 0.04 * p]), V3([MESA[0] - 0.03, ALTO_MESA - 0.05, MESA[1] - 0.02])];
  const verTele = (d) => { const u = [0.15 - TELE[0], SOFA_Z - TELE[1]], n = Math.hypot(...u); return V3([TELE[0] + u[0] / n * d, 1.0, TELE[1] + u[1] / n * d]); };
  const teleCerca = (p) => [verTele(1.3 - 0.08 * p), V3([TELE[0], 0.93, TELE[1]])];
  const general = (p) => [V3([-0.1, 1.75, 6.2 - 0.12 * p]), V3([0.1, 0.9, -1.2])];
  // la familia desde junto a la tele (de frente, iluminada por la pantalla)
  const familia = (p) => [V3([0.1, 1.2, 3.6 - 0.1 * p]), V3([0.1, 0.85, SOFA_Z])];
  // un plano medio de alguien sentado, con el vecino completo a un lado (sin medias caras en la orilla)
  const conVecino = (R, pos, dx, yaw) => (p) => { const c = sentadoEn(R, pos), [a, b] = frente(c, yaw, 3.3, -0.1, -0.32, p); b.x += dx; a.x += dx * 0.6; return [a, b]; };
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, general, 52);                                                                            // título: la familia viendo la tele
  SH_(T('01').t0, T('01').t1, teleCerca, 50);                                                                  // el galán: «Alexia… apaga la luz»
  SH_(T('02').t0, APAGA - 0.1, alexiaCam, 30);                                                                  // «¡Con gusto!»
  SH_(APAGA - 0.1, T('03').t0, familia, 54);                                                                   // ¡apagón! solo la luz de la tele
  SH_(T('03').t0, T('03').t1, conVecino(papa, P_SOFA, 0.36, 0.15), 43);        // «¿Y la luz?»
  SH_(T('04').t0, T('04').t1, teleCerca, 50);                                                                  // «Alexia… no hagas ruido»
  SH_(T('05').t0, T('05').t1, alexiaCam, 30);                                                                   // «Entendido…» (susurro)
  SH_(T('06').t0, T('07').aud - 0.2, conVecino(mama, M_SOFA, -0.3, -0.1), 38); // «¡prende la luz!»… indignada
  SH_(T('07').aud - 0.2, T('07').t1, alexiaCam, 30);                                                            // «Shhh… no hagas ruido»
  SH_(T('08').t0, T('08').t1, conVecino(nina, NA_SOFA, 0.36, 0.05), 46);          // la niña
  SH_(T('09').t0, T('09').t1, (p) => frente(cabeza(nino), 0.3, 2.8, 0, -0.18, p), 38);                        // el niño brinca y la señala
  SH_(T('10').t0, T('10').t1, conVecino(papa, P_SOFA, 0.36, 0.15), 43);        // «¡apaga la tele!»
  SH_(T('11').t0, T('11').t1, alexiaCam, 30);                                                                   // «Shhh… ya viene lo bueno»
  SH_(T('12').t0, T('12').t1, teleCerca, 50);                                                                  // «¿te quieres casar conmigo?»
  SH_(T('13').t0, VOLTEAN - 0.1, alexiaCam, 30);                                                                // «¡Acepto!» y la palomita
  SH_(VOLTEAN - 0.1, DUR + 1, familia, 54);                                                                    // voltean despacio; el pastel; el papá se tapa la cara
  return { simulate, shots: SHOTS };
}
