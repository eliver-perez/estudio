// Coreografía de "Conoce a la familia" (episodio de prueba del mundo casa).
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
// Del set se usan: set.lugares (mesa, puerta), set.puerta.abrir(k) y set.cajas.avalancha(t, tApertura).
export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, kit, cast, set } = ctx;
  const { ease, clamp, lerp, sp, SP, kf, animHuman, animBocina, envAt, mouthShape, blinkAt } = anim;
  const { drawClaudeFace } = kit;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => t >= l.t0 && t < l.t1);

  // ---------- lugares ----------
  const MESA = set.lugares.mesa, ALTO_MESA = set.lugares.alturaMesa, PUERTA = set.lugares.puerta;
  const PP = [-1.6, -1.4], PM = [-0.5, -1.6], PN0 = [0.6, -1.25], PN1 = [0.6, -0.9], PA = [1.45, -1.0];
  const C0 = [-3.6, 1.6], CP = [-1.05, 1.5];   // Claude llega volando desde la izquierda y se queda junto a la mesita
  const LLEGA = T('05').end - 1.4;
  alexia.root.position.set(MESA[0], ALTO_MESA, MESA[1]);
  const FIN = T('06').t1;                 // empieza el remate: timbre, puerta y avalancha
  const ABRE = FIN + 1.6;                 // la puerta se abre aquí
  const POS = { papa: PP, mama: PM, nino: PN1, nina: PA, alexia: MESA, claude: CP };

  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(0), mama: H(0), nino: H(0), nina: H(0) };
  const PC = {};
  let frameNo = 0;

  // Mirada: quien escucha mira a quien habla; en el remate todos voltean a la puerta y luego a Alexia.
  function mirar(id, me, t) {
    const l = sayAt(t), who = l && l.who;
    if (t > ABRE + 1.7) return yawTo2(me, MESA);
    if (t > FIN + 0.7) return yawTo2(me, PUERTA);
    if (who && who !== id) return yawTo2(me, POS[who]);
    return 0;
  }

  function simulate(t, dt) {
    // ---------------- PAPÁ ----------------
    const pp = P.papa; pp.pos = PP;
    pp.look = mirar('papa', PP, t); pp.yaw = clamp(pp.look * 0.4, -0.5, 0.5);
    pp.arms = {
      1: kf(t, [[0, [0, 0, 0]], [T('01').aud - 0.15, [0.2, 0.1, 0]], [T('01').aud + 0.05, [-1.0, -0.3, -1.6]], [T('01').t1, [0, 0, 0]],
        [ABRE + 1.4, [0.2, 0, 0]], [ABRE + 1.6, [-2.2, -0.35, -1.75]]]),   // al final se tapa la cara
      [-1]: kf(t, [[0, [0, 0, 0]]]) };
    pp.smile = kf(t, [[0, 0.3], [T('01').aud, 0.55], [T('05').end, 0.1], [FIN + 0.7, 0.2], [ABRE + 0.6, -0.5]]);
    pp.browY = kf(t, [[0, 0], [T('01').aud, 0.05], [T('05').end, 0.08], [ABRE + 0.4, 0.14], [ABRE + 1.6, -0.02]]);
    pp.browTilt = kf(t, [[0, 0], [T('05').end, 0.25], [ABRE + 1.6, 0.3]]);
    pp.lid = kf(t, [[0, 0], [ABRE + 1.6, 0.5]]);
    pp.nod = kf(t, [[0, 0], [T('01').aud, 0.06], [T('01').t1, 0], [ABRE + 1.6, 0.18]]);
    animHuman(papa, 'papa', t, dt, frameNo, pp);

    // ---------------- MAMÁ ----------------
    const pm = P.mama; pm.pos = PM;
    pm.look = mirar('mama', PM, t); pm.yaw = clamp(pm.look * 0.4, -0.5, 0.5);
    pm.arms = {
      [-1]: kf(t, [[0, [0, 0, 0]], [T('02').aud - 0.15, [0.25, 0, 0]], [T('02').aud + 0.05, [-0.9, -0.3, -1.2]], [T('02').t1, [0, 0, 0]],
        [ABRE + 0.4, [-0.3, -0.7, -0.5]], [ABRE + 1.5, [0, 0, 0]]]),
      1: kf(t, [[0, [0, 0, 0]], [ABRE + 0.4, [-0.3, 0.7, -0.5]], [ABRE + 1.5, [-0.1, 0.25, -1.3]]]) };   // manos arriba y luego a la cintura
    pm.smile = kf(t, [[0, 0.6], [T('02').aud, 0.85], [T('02').t1, 0.6], [T('05').end, 0.1], [ABRE + 0.4, -0.3]]);
    pm.browY = kf(t, [[0, 0], [T('02').aud, 0.06], [T('02').t1, 0], [ABRE + 0.4, 0.16], [ABRE + 1.5, -0.04]]);
    pm.browTilt = kf(t, [[0, 0], [ABRE + 1.5, -0.25]]);
    pm.tilt = kf(t, [[0, 0], [T('02').aud, 0.08], [T('02').t1, 0]]);
    animHuman(mama, 'mama', t, dt, frameNo, pm);

    // ---------------- NIÑO: da un paso al frente al decir su línea ----------------
    const pn = P.nino, kp = ease((t - (T('03').t0 + 0.05)) / 0.6);
    pn.pos = [lerp(PN0[0], PN1[0], kp), lerp(PN0[1], PN1[1], kp)];
    pn.look = mirar('nino', pn.pos, t); pn.yaw = clamp(pn.look * 0.4, -0.5, 0.5);
    const apunta = [-1.5, -0.25, 0.05];   // señala a Alexia con el brazo izquierdo
    pn.arms = {
      1: kf(t, [[0, [0, 0, 0]], [T('03').aud - 0.2, [0.3, 0, 0]], [T('03').aud, [-0.6, 0.3, -1.9]], [T('03').t1 + 0.2, [0, 0, 0]]]),
      [-1]: kf(t, [[0, [0, 0, 0]], [T('03').aud - 0.2, [0.3, 0, 0]], [T('03').aud, [-0.6, -0.3, -1.9]], [T('03').t1 + 0.2, [0, 0, 0]],
        [ABRE + 1.75, [0.25, -0.1, 0]], [ABRE + 1.95, apunta]]) };
    pn.lean = kf(t, [[0, 0], [T('03').aud, -0.07], [T('03').t1, 0]]);
    pn.smile = kf(t, [[0, 0.5], [T('03').aud, 1], [T('03').t1, 0.6], [ABRE + 0.4, -0.2], [ABRE + 1.8, 0.7]]);
    pn.browY = kf(t, [[0, 0], [T('03').aud, 0.07], [T('03').t1, 0], [ABRE + 0.4, 0.15], [ABRE + 1.8, 0.05]]);
    pn.browTilt = kf(t, [[0, -0.1]]);
    animHuman(nino, 'nino', t, dt, frameNo, pn);

    // ---------------- NIÑA: saluda con la mano ----------------
    const pa = P.nina; pa.pos = PA;
    pa.look = mirar('nina', PA, t); pa.yaw = clamp(pa.look * 0.4, -0.5, 0.5);
    const ola = Math.floor((t - T('04').aud) / 0.22) % 2 ? 0.15 : 0.6;   // la mano va y viene
    const saluda = t > T('04').aud - 0.1 && t < T('04').t1 + 0.4;
    pa.arms = {
      1: saluda ? [-2.7, ola, -0.35] : kf(t, [[0, [0, 0, 0]], [T('04').aud - 0.3, [0.3, 0, 0]]]),
      [-1]: kf(t, [[0, [0, 0, 0]], [ABRE + 1.95, [0.25, -0.1, 0]], [ABRE + 2.15, [-1.45, -0.3, 0.05]]]) };
    pa.tilt = kf(t, [[0, 0], [T('04').aud, 0.14], [T('04').t1 + 0.3, 0]]);
    pa.smile = kf(t, [[0, 0.8], [T('04').aud, 1], [ABRE + 0.4, 0.1], [ABRE + 2.0, 0.9]]);
    pa.browY = kf(t, [[0, 0.02], [ABRE + 0.4, 0.14], [ABRE + 2.0, 0.04]]);
    animHuman(nina, 'nina', t, dt, frameNo, pa);

    // ---------------- ALEXIA ----------------
    const estado = kf(t, [[0, 'apagada'], [T('05').t0 + 0.1, 'escuchando'], [T('05').aud - 0.85, 'procesando'], [T('05').end, 'pedido'],
      [T('06').t0 + 0.3, 'apagada'], [FIN + 0.6, 'feliz'], [ABRE + 1.0, 'pedido']]);
    animBocina(alexia, 'alexia', t, dt, { estado });

    // ---------------- CLAUDE: llega volando mientras Alexia habla ----------------
    const env = envAt('claude', t), l = sayAt(t), who = l && l.who;
    const cin = ease((t - LLEGA) / 1.3);
    const cpos = [lerp(C0[0], CP[0], cin), lerp(C0[1], CP[1], cin)];
    const prev = PC.prev ?? cpos, vel = Math.hypot(cpos[0] - prev[0], cpos[1] - prev[1]) / dt; PC.prev = cpos;
    const amp = sp('camp', 4, 0.9).step(clamp(vel / 0.8, 0, 1), dt);
    cl.root.visible = t > LLEGA - 0.1;
    const objetivo = t > FIN + 0.7 ? (t > ABRE + 1.7 ? yawTo2(CP, MESA) : yawTo2(CP, PUERTA)) : t < LLEGA + 1.1 ? Math.PI / 2 : who && who !== 'claude' ? yawTo2(CP, POS[who]) : 0;
    const niega = who === 'claude' && t > T('06').aud && t < T('06').end ? Math.sin((t - T('06').aud) * 13) * 0.22 : 0;   // dice que no con el cuerpo
    const cyaw = sp('cyaw', 1.3, 0.55, Math.PI / 2).step(t < LLEGA + 1.1 ? objetivo : clamp(objetivo * 0.8, -0.9, 0.9), dt) + niega;
    const hop = sp('chop', 2.6, 0.32).step(kf(t, [[0, 0], [T('05').end + 0.1, 0.12], [T('05').end + 0.35, 0], [ABRE + 0.3, 0.1], [ABRE + 0.55, 0]]), dt);
    const hy = 1.0 + Math.sin(t * 2.1) * 0.045 + (1 - cin) * 0.7 + hop;
    cl.root.position.set(cpos[0], hy, cpos[1]); cl.root.rotation.y = cyaw;
    const sq = sp('csq', 3.2, 0.28).step(env * 0.08 + (hop > 0.02 ? -0.05 : 0), dt);
    cl.body.position.y = 0.42; cl.body.scale.set(1 + sq * 0.5, 1 - sq * 0.45, 1 + sq * 0.5);
    cl.body.rotation.set(sp('cbank', 1.4, 0.5).step(amp * 0.3, dt) + sp('cpitch', 1.6, 0.4).step(kf(t, [[0, 0], [T('06').aud, 0.08], [T('06').t1, 0]]), dt), 0,
      sp('croll', 1.5, 0.35).step(-SP.cyaw.v * 0.12 + kf(t, [[0, 0], [T('05').end, 0.12], [T('06').t0, 0]]), dt));
    cl.ant.rotation.z = sp('cant', 3.2, 0.18).step(-(SP.cyaw.v + SP.chop.v * 2 + SP.croll.v * 3) * 0.12, dt);
    const brazos = (s) => kf(t, [[0, [0, s * 0.2]], [T('05').end, [0, s * 1.9]], [T('06').aud - 0.15, s > 0 ? [-1.55, 0.35] : [0, -0.2]], [T('06').t1 + 0.3, [0, s * 0.2]],
      [ABRE + 0.3, [0, s * 1.9]], [ABRE + 1.9, [-0.75, -s * 0.4]]]);
    for (const s of [-1, 1]) { const k = brazos(s); cl.arms[s].rotation.set(sp('cax' + s, 2.6, 0.35).step(k[0], dt) + amp * 0.5, 0, sp('caz' + s, 2.6, 0.32).step(k[1], dt)); }
    const emo = kf(t, [[0, 'happy'], [T('01').t0, 'neutral'], [T('04').end, 'happy'], [T('05').t0, 'neutral'], [T('05').end, 'surprised'], [T('06').aud, 'deadpan'],
      [T('06').t1 + 0.3, 'neutral'], [ABRE + 0.3, 'surprised'], [ABRE + 1.9, 'embarrassed']]);
    drawClaudeFace(cl, { emo, mouth: mouthShape('claude', t, frameNo), blink: emo === 'neutral' ? blinkAt(t, 1.1) : 0,
      lookX: clamp(Math.sin(objetivo - cyaw) * 2, -1, 1), smile: 0.6, t });

    // ---------------- PUERTA Y CAJAS ----------------
    set.puerta.abrir(ease((t - ABRE) / 0.55));
    set.cajas.avalancha(t, ABRE);
    frameNo++;
  }

  // ---------------- cámaras ----------------
  // Altura de la cabeza de cada humano: R.alturaCabeza (vale para adultos y niños). Claude: su pantalla.
  const HEAD = {
    papa: () => papa.root.position.clone().add(V3([0, papa.alturaCabeza, 0])), mama: () => mama.root.position.clone().add(V3([0, mama.alturaCabeza, 0])),
    nino: () => nino.root.position.clone().add(V3([0, nino.alturaCabeza, 0])), nina: () => nina.root.position.clone().add(V3([0, nina.alturaCabeza, 0])),
    claude: () => cl.root.position.clone().add(V3([0, 0.45, 0])),
  };
  // Cámara frente al personaje. camDy: altura de la cámara respecto a su cabeza (0 = a la altura de su cabeza, como con los niños).
  function frontCam(who, yaw, dist, side, camDy, lookDy, p, push = 0.04) {
    const h = HEAD[who](), dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), sv = V3([dir.z, 0, -dir.x]);
    const pos = h.clone().addScaledVector(dir, dist * (1 - push * p)).addScaledVector(sv, side); pos.y = h.y + camDy;
    return [pos, h.clone().add(V3([0, lookDy, 0]))];
  }
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  SH_(0, T('01').t0, (p) => [V3([-0.15, 1.75, 6.2 - 0.3 * p]), V3([-0.1, 1.05, -1.3])], 52);
  SH_(T('01').t0, T('01').t1, (p) => frontCam('papa', 0.05, 3.4, 0.1, -0.12, -0.36, p));
  SH_(T('02').t0, T('02').t1, (p) => frontCam('mama', 0.0, 3.4, 0.0, -0.12, -0.36, p));
  SH_(T('03').t0, T('03').t1, (p) => frontCam('nino', 0.0, 2.7, 0.0, 0.0, -0.28, p));      // niños: cámara a la altura de su cabeza
  SH_(T('04').t0, T('04').t1, (p) => frontCam('nina', 0.0, 2.6, 0.0, 0.0, -0.24, p));
  // Alexia: close-up desde la altura de la mesita
  SH_(T('05').t0, T('06').t0, (p) => [V3([MESA[0] + 0.12, ALTO_MESA + 0.27, MESA[1] + 1.35 - 0.12 * p]), V3([MESA[0], ALTO_MESA + 0.06, MESA[1]])]);
  SH_(T('06').t0, T('06').t1, (p) => frontCam('claude', 0.35, 2.9, 0.0, 0.0, -0.08, p));
  SH_(T('06').t1, DUR + 1, (p) => [V3([0.3, 2.4, 7.6 - 0.25 * p]), V3([0.3, 1.0, -1.5])], 52);
  return { simulate, shots: SHOTS };
}
