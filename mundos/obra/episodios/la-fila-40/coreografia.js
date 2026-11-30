// Coreografía de "La fila 40": posiciones, gestos, expresiones y cámaras, sincronizados con la línea de tiempo.
// T('07') devuelve la línea 07 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, kit, cast } = ctx;
  const { ease, clamp, lerp, sp, SP, kf, animHuman, envAt, mouthShape, blinkAt } = anim;
  const { drawClaudeFace } = kit;
  const { jefe, emp, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
const T = (k) => LN[k];
const REV0 = T('07').t1, REV1 = T('08').t0;
const JP = [-1.25, 7.0], EP = [1.3, 7.15], CP = [0.1, 7.85];
const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const PJ = { phase: 0, yaw0: Math.PI / 2 }, PE = { phase: 0, yaw0: -2.79 }, PC = { phase: 0 };
let simT = -1, frameNo = 0;
const win2 = (t, a, b, fi = 0.25, fo = 0.3) => Math.min(ease((t - a) / fi), ease((b - t) / fo));
const sayAt = (t) => LINES.find(l => t >= l.t0 && t < l.t1);

function simulate(t, dt) {
  const sp_ = sayAt(t), who = sp_ && sp_.who;
  // ---------------- JEFE ----------------
  const wk = ease((t - 0.2) / 2.3);
  PJ.pos = [lerp(-4.6, JP[0], wk), lerp(6.3, JP[1], wk)];
  PJ.yaw = t < 2.45 ? yawTo2([-4.6, 6.3], JP) : 0.35;
  const jLook = who === 'jefe' ? (t < T('04').t0 ? yawTo2(JP, EP) : yawTo2(JP, CP)) : who ? yawTo2(JP, who === 'emp' ? EP : CP) : t < REV1 ? yawTo2(JP, EP) : yawTo2(JP, CP);
  PJ.look = t < 2.2 ? PJ.yaw : (t > REV0 && t < REV1 ? -2.6 : jLook);
  PJ.lean = kf(t, [[0, 0], [2.5, -0.05], [2.8, 0], [T('10').t0, 0.06], [T('10').aud + 0.6, 0]]);
  PJ.arms = {
    1: kf(t, [[0, [0, 0, 0]], [T('01').aud + 0.5, [0.25, -0.1, 0]], [T('01').aud + 0.7, [-1.25, 0.6, -0.3]], [T('01').t1 - 0.3, [0, 0, 0]],
      [T('03').aud - 0.1, [0.3, 0, 0]], [T('03').aud + 0.05, [-0.6, 0.3, -1.9]], [T('03').t1, [0, 0, 0]],
      [T('12').aud + 0.6, [0.2, 0, 0]], [T('12').aud + 0.8, [-1.35, 0.25, -0.15]], [T('12').t1 + 0.1, [0, 0, 0]],
      [T('13').t1 + 0.4, [-2.2, -0.35, -1.75]]]),
    [-1]: kf(t, [[0, [0, 0, 0]], [T('01').aud + 0.9, [-0.3, -0.2, -0.9]], [T('01').t1, [0, 0, 0]],
      [T('03').aud - 0.1, [0.3, 0, 0]], [T('03').aud + 0.05, [-0.6, -0.3, -1.9]], [T('03').t1, [0, 0, 0]],
      [T('08').aud, [-0.35, -0.25, -1.2]], [T('08').t1, [0, 0, 0]], [T('10').t0, [0.1, 0.1, 0]], [T('10').t1, [0, 0, 0]]]) };
  PJ.browY = kf(t, [[0, 0], [T('01').t0, 0.06], [T('04').t0, 0], [REV0, 0.12], [T('08').t0, -0.03], [T('09').t1, 0.06], [T('10').aud, -0.01], [T('11').t0, 0.04], [T('12').t0, -0.02]]);
  PJ.browTilt = kf(t, [[0, 0], [T('01').t0, -0.1], [T('03').t0, 0.1], [T('06').t0, 0], [REV0, 0.3], [T('08').t0, -0.3], [T('09').t1, 0.25], [T('12').t0, 0.2]]);
  PJ.lid = kf(t, [[0, 0], [T('03').aud, 0.25], [T('04').t0, 0], [T('08').t0, 0.42], [T('09').t1, 0], [T('10').t0, 0.5], [T('11').t0, 0.2], [T('12').t0, 0.45], [T('13').t1, 0.6]]);
  PJ.smile = kf(t, [[0, 0.1], [T('01').t0, 0.3], [T('03').t0, 0.8], [T('04').t0, 0.2], [REV0, -0.4], [T('09').t1, -0.6], [T('11').t0, -0.3]]);
  PJ.nod = kf(t, [[0, 0], [T('10').t0, 0.22], [T('10').aud + 0.4, 0], [T('13').t1 + 0.4, 0.15]]);
  PJ.tilt = kf(t, [[0, 0], [T('08').t0, 0.1], [T('09').t1, 0], [T('12').t0, -0.08]]);
  // ---------------- EMPLEADO ----------------
  PE.pos = EP;
  PE.yawF = 0.9;
  PE.yaw = kf(t, [[0, -2.79], [T('01').t1 - 0.6, -0.55], [T('07').t0 + 0.15, -2.9], [REV1 + 0.1, -0.55]]);
  PE.look = kf(t, [[0, -2.79], [T('01').t1 - 0.8, yawTo2(EP, JP)], [T('03').t1, yawTo2(EP, CP)], [T('05').aud - 0.3, -0.1], [T('05').t1, yawTo2(EP, CP)],
    [T('07').t0 + 0.05, -2.9], [REV1 + 0.1, yawTo2(EP, JP)], [T('09').t0, yawTo2(EP, CP)], [T('10').t0, yawTo2(EP, JP)], [T('11').t0, yawTo2(EP, CP)], [T('12').t0, yawTo2(EP, JP)], [T('13').t0, yawTo2(EP, CP)]]);
  PE.arms = {
    [-1]: kf(t, [[0, [-0.6, 0, -0.9]], [T('01').t1 - 0.7, [0, 0, 0]], [T('02').aud, [-0.9, -0.3, -1.2]], [T('02').t1, [0, 0, 0]],
      [T('05').aud - 0.3, [0.3, 0.1, 0]], [T('05').aud - 0.1, [-1.5, -0.25, 0.05]], [T('05').t1 + 0.3, [0, 0, 0]],
      [T('07').aud, [-1.1, 0.3, -0.2]], [T('07').t1 + 0.4, [0, 0, 0]]]),
    1: kf(t, [[0, [-0.6, 0, -0.9]], [T('01').t1 - 0.7, [0, 0, 0]], [T('13').t1 + 0.4, [-0.2, 0.55, -0.6]]]) };
  PE.browY = kf(t, [[0, 0], [T('02').t0, 0.08], [T('04').t0, 0.03], [T('07').t0, 0.12], [T('08').t0, 0.1], [T('13').t1, 0.12]]);
  PE.browTilt = kf(t, [[0, 0], [T('02').t0, 0.1], [T('06').t1, 0.3], [T('08').t0, 0.35]]);
  PE.smile = kf(t, [[0, 0.4], [T('02').t0, 0.7], [T('06').t1, 0], [T('07').t0, -0.4], [T('13').t1, 0.3]]);
  PE.nod = kf(t, [[0, 0.25], [T('01').t1 - 0.9, 0], [T('07').aud, 0.1], [REV1, 0]]);
  PE.tilt = kf(t, [[0, 0], [T('07').t0, 0.12], [REV1, 0]]);
  animHuman(jefe, 'jefe', t, dt, frameNo, PJ);
  animHuman(emp, 'emp', t, dt, frameNo, PE);
  // ---------------- CLAUDE (robot) ----------------
  const cin = ease((t - 3.6) / 2.0), cout = ease((t - T('13').t1 - 0.6) / 2.4);
  let cpos = [lerp(3.6, CP[0], cin), lerp(8.8, CP[1], cin)];
  cpos = [lerp(cpos[0], 1.2, cout), lerp(cpos[1], 1.5, cout)];
  const prev = PC.prev ?? cpos; const dist = Math.hypot(cpos[0] - prev[0], cpos[1] - prev[1]); PC.prev = cpos;
  PC.phase += dist / 0.32 * Math.PI * 2;
  const amp = sp('camp', 4, 0.9).step(clamp(dist / dt / 0.8, 0, 1), dt);
  const cl_ = cl;
  const ctyaw = t < 5.7 ? -Math.PI / 2 : t > T('13').t1 + 0.5 ? Math.PI - 0.2 : (who && who !== 'claude' ? yawTo2(CP, who === 'jefe' ? JP : EP) * 0.8 : t > REV1 ? yawTo2(CP, JP) * 0.7 : 0);
  const cyaw = sp('cyaw', 1.3, 0.55, -Math.PI / 2).step((t < 5.7 || t > T('13').t1 + 0.5) ? ctyaw : clamp(ctyaw, -0.75, 0.75), dt);
  const hop = sp('chop', 2.6, 0.32).step(kf(t, [[0, 0], [T('04').t0 + 0.1, 0.12], [T('04').t0 + 0.35, 0], [T('11').aud, 0.1], [T('11').aud + 0.25, 0], [T('13').aud + 0.3, 0.08], [T('13').aud + 0.5, 0]]), dt);
  const hy = 1.05 + Math.sin(t * 2.1) * 0.045 + (1 - cin) * 0.6 + cout * 1.2 + hop;
  cl_.root.position.set(cpos[0], hy, cpos[1]); cl_.root.rotation.y = cyaw;
  const fl = 0.85 + 0.15 * Math.sin(t * 40) * Math.sin(t * 23); cl_.jet.material.emissiveIntensity = 1.8 * fl + amp; cl_.cone.scale.set(1, 0.8 + 0.4 * amp + 0.1 * fl, 1); cl_.jetLight.intensity = 0.5 + amp * 0.6;
  const env = envAt('claude', t);
  const sq = sp('csq', 3.2, 0.28).step(env * 0.08 + (hop > 0.02 ? -0.05 : 0), dt);
  cl_.body.position.y = 0.42;
  cl_.body.scale.set(1 + sq * 0.5, 1 - sq * 0.45, 1 + sq * 0.5);
  cl_.body.rotation.set(sp('cbank', 1.4, 0.5).step(amp * 0.3, dt) + sp('cpitch', 1.6, 0.4).step(kf(t, [[0, 0], [T('09').t0, 0.06], [T('09').t1, 0], [T('11').t0, -0.12], [T('11').t1, 0]]), dt),
    0, sp('croll', 1.5, 0.35).step(-SP.cyaw.v * 0.12 + kf(t, [[0, 0], [T('04').aud + 0.2, -0.14], [T('04').t1, 0], [T('06').aud, 0.1], [T('06').t1, 0]]), dt));
  const antV = SP.cyaw.v + SP.chop.v * 2 + SP.croll.v * 3;
  cl_.ant.rotation.z = sp('cant', 3.2, 0.18).step(-antV * 0.12 + (t > T('04').t0 - 0.6 && t < T('04').aud ? 0.35 : 0), dt);
  const ca = (s) => kf(t, [[0, [0, s * 0.2]], [T('04').aud, s > 0 ? [-1.6, 0.6] : [0, -0.2]], [T('04').t1, [0, s * 0.2]],
    [T('06').aud, [0, s * 0.6 + 0.4 * s]], [T('06').t1, [0, s * 0.2]], [T('09').aud, [-0.4, -s * 0.3]], [T('09').t1, [0, s * 0.2]],
    [T('11').aud, [0, s * 0.95]], [T('11').t1, [0, s * 0.2]], [T('13').aud - 0.2, [0, s * 2.6]], [T('13').t1 + 0.3, [0, s * 0.2]]]);
  for (const s of [-1, 1]) { const k = ca(s); cl_.arms[s].rotation.set(sp('cax' + s, 2.6, 0.35).step(k[0], dt) + amp * 0.5, 0, sp('caz' + s, 2.6, 0.32).step(k[1], dt) + (t > T('13').aud && t < T('13').t1 ? Math.sin(t * 14 + s) * 0.18 : 0)); }
  const emo = kf(t, [[0, 'happy'], [3.6, 'neutral'], [T('04').t0 - 0.5, 'thinking'], [T('04').aud, 'neutral'], [T('06').aud, 'happy'], [T('06').t1, 'neutral'], [T('07').aud, 'embarrassed'],
    [REV1, 'neutral'], [T('09').t0, 'deadpan'], [T('09').t1 + 0.2, 'neutral'], [T('11').t0, 'proud'], [T('11').t1, 'neutral'], [T('12').aud + 1.0, 'surprised'], [T('13').t0, 'excited'], [T('13').t1, 'happy']]);
  cl_.glow.material.emissiveIntensity = 1.4 + env * 3 + (emo === 'surprised' ? 2 : 0);
  const talking = who === 'claude';
  drawClaudeFace(cl_, { emo: talking && emo === 'neutral' ? 'neutral' : emo, mouth: mouthShape('claude', t, frameNo), blink: emo === 'neutral' ? blinkAt(t, 1.1) : 0,
    lookX: clamp(Math.sin(ctyaw - cyaw) * 2, -1, 1), smile: 0.6, t });
  frameNo++;
}

// ---------------- cameras (medium framing) ----------------
const HEAD = { jefe: () => jefe.root.position.clone().add(new THREE.Vector3(0, 1.72, 0)), emp: () => emp.root.position.clone().add(new THREE.Vector3(0, 1.72, 0)), claude: () => cl.root.position.clone().add(new THREE.Vector3(0, 0.45, 0)) };
function frontCam(who, yaw, dist, side, camY, lookDy, p, push = 0.05) {
  const h = HEAD[who](); const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)); const sv = new THREE.Vector3(dir.z, 0, -dir.x);
  const pos = h.clone().addScaledVector(dir, dist * (1 - push * p)).addScaledVector(sv, side); pos.y = camY;
  return [pos, h.clone().add(new THREE.Vector3(0, lookDy, 0))];
}
const SHOTS = [];
const SH_ = (a, b, f) => SHOTS.push({ a, b, f });
SH_(0, T('01').t0, (p) => { const jx = jefe.root.position.x; return [V3([jx + 1.3, 1.9, 13.4]), V3([jx + 0.6, 1.15, 7])]; });
SH_(T('01').t0, T('01').t1, (p) => frontCam('jefe', 0.35, 3.6, 0.6, 1.6, -0.36, p));
SH_(T('02').t0, T('02').t1, (p) => frontCam('emp', -0.55, 3.6, -0.55, 1.6, -0.36, p));
SH_(T('03').t0, T('03').t1, (p) => [V3([0.05, 1.95, 14.6 - 0.4 * p]), V3([0.0, 1.15, 7.1])]);
SH_(T('04').t0, T('04').t1, (p) => [V3([0.55, 1.58, 10.9 - 0.25 * p]), V3([0.1, 1.42, 7.85])]);
SH_(T('05').t0, T('05').t1, (p) => [V3([0.0, 1.6, 10.9]), V3([1.05, 1.3, 7.15])]);
SH_(T('06').t0, T('06').t1, (p) => [V3([-0.45, 1.58, 10.8 - 0.2 * p]), V3([0.1, 1.42, 7.85])]);
SH_(T('07').t0, T('07').t0 + 1.1, (p) => [V3([0.3, 1.95, 14.4]), V3([0.2, 1.15, 7.2])]);
SH_(T('07').t0 + 1.1, T('07').t1, (p) => { const h = HEAD.emp(); return [h.clone().add(V3([-0.9, -0.15, -2.7 + 0.2 * p])), h.clone().add(V3([0, -0.3, 0]))]; });
SH_(REV0, REV1, (p) => { const k = ease(p); return [V3([0.5, 1.9, 11.8]).lerp(V3([6, 17, 24]), k), V3([0.3, 1.2, 6]).lerp(V3([0, 0, -24]), k)]; });
SH_(T('08').t0, T('08').t1, (p) => frontCam('jefe', 0.35, 3.4, 0.55, 1.6, -0.34, p));
SH_(T('09').t0, T('09').t1, (p) => [V3([0.3, 1.55, 10.5 - 0.3 * p]), V3([0.1, 1.42, 7.85])]);
SH_(T('10').t0, T('10').t1, (p) => frontCam('jefe', 0.35, 3.3, 0.5, 1.6, -0.34, p));
const M11 = (T('11').aud + T('11').t1) / 2;
SH_(T('11').t0, M11, (p) => [V3([-0.4, 1.58, 10.7 - 0.2 * p]), V3([0.1, 1.42, 7.85])]);
SH_(M11, T('11').t1, (p) => [V3([2.8 - 1.2 * p, 1.35, 3.6]), V3([-0.5, 1.15, 0])]);
SH_(T('12').t0, T('12').t1, (p) => [V3([-0.15, 1.75, 12.0 - 0.3 * p]), V3([-0.5, 1.35, 7.4])]);
SH_(T('13').t0, T('13').t1, (p) => [V3([0.45, 1.58, 10.8]), V3([0.1, 1.42, 7.85])]);
SH_(T('13').t1, DUR + 1, (p) => [V3([0.1, 2.3, 15.8 + 0.3 * p]), V3([0.0, 0.95, 6.2])]);
  return { simulate, shots: SHOTS };
}
