// Kit de personajes estilo bloques: humanos articulados (makeHuman) y Claude bloque naranja flotante (makeClaude).
// Las caras se dibujan en canvas cada cuadro (ojos, cejas, boca de caricatura).
export function crearKitPersonajes({ THREE, RoundedBoxGeometry, scene }) {
// ---------- builders ----------
const RB = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.05, h / 2.05, d / 2.05));
const mat = (c, rough = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
function part(parent, geo, m, pos = [0, 0, 0]) { const x = new THREE.Mesh(geo, m); x.position.set(...pos); x.castShadow = x.receiveShadow = true; parent.add(x); return x; }
function joint(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; }
function faceCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

// Opciones nuevas (todas opcionales; sin ellas el personaje sale idéntico al de siempre):
//   casco: false · peinado: 'corto' | 'largo' | 'despeinado' | 'chongos' (moños color monoC) · lentes: 'cuadrados' | 'redondos' (armazón lentesC)
//   cuello: color (cuello de playera polo) · pestanas: true · pecas: true · escala (tamaño total) · cabeza (tamaño de la cabeza relativo)
//   parpadeo: desfase del parpadeo en segundos · ojos (tamaño, 1 = normal) · ojosRedondos: true · cejaAlta (px) · cejaCurva: true
//   bocaAncha (1 = normal) · rubor (intensidad 0–1 de cachetes rosados) · sonrisa (sonrisa base si la coreografía no la da)
function makeHuman(o) {
  const root = joint(scene); const R = { root, o };
  const esc = o.escala ?? 1, cab = o.cabeza ?? 1; R.escala = esc;
  if (esc !== 1) root.scale.setScalar(esc);
  // Altura (en metros, sobre el piso) del centro de la cabeza: para cámaras y miradas con cualquier escala.
  R.alturaCabeza = esc * (0.72 + 0.02 + 0.64 + 0.05 + 0.31 * cab);
  const hips = joint(root, [0, 0.72, 0]); R.hips = hips;
  const pants = mat(o.pants), shoe = mat(o.shoe, 0.7), skin = mat(o.skin, 0.55), shirt = mat(o.shirt, 0.7);
  R.legs = {};
  for (const s of [-1, 1]) {
    const hj = joint(hips, [s * o.legX, 0, 0]);
    part(hj, RB(o.legW, 0.38, o.legW + 0.02, 0.05), pants, [0, -0.17, 0]);
    const kj = joint(hj, [0, -0.36, 0]);
    part(kj, RB(o.legW - 0.01, 0.3, o.legW + 0.01, 0.05), pants, [0, -0.13, 0]);
    part(kj, RB(o.legW + 0.03, 0.1, 0.32, 0.04), shoe, [0, -0.31, 0.05]);
    R.legs[s] = { hj, kj };
  }
  const spine = joint(hips, [0, 0.02, 0]); R.spine = spine;
  part(spine, RB(o.torsoW, 0.64, o.torsoD, 0.09), shirt, [0, 0.32, 0]);
  if (o.belly) part(spine, RB(o.torsoW - 0.08, 0.36, 0.12, 0.06), shirt, [0, 0.2, o.torsoD / 2 - 0.02]);
  part(spine, RB(o.torsoW + 0.01, 0.07, o.torsoD + 0.01, 0.03), mat(o.belt, 0.6), [0, 0.02, 0]);
  if (o.vest) {
    const vt = faceCanvas(128, 128); const g = vt.g;
    g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#dde5ea'; g.fillRect(0, 54, 128, 10); g.fillRect(0, 84, 128, 10);
    g.fillStyle = o.shirt; g.fillRect(56, 0, 16, 128); vt.t.needsUpdate = true;
    const vm = new THREE.MeshStandardMaterial({ map: vt.t, roughness: 0.55 });
    const plain = new THREE.MeshStandardMaterial({ map: (() => { const c = faceCanvas(128, 128); c.g.fillStyle = '#ff7a1a'; c.g.fillRect(0, 0, 128, 128); c.g.fillStyle = '#dde5ea'; c.g.fillRect(0, 54, 128, 10); c.g.fillRect(0, 84, 128, 10); c.t.needsUpdate = true; return c.t; })(), roughness: 0.55 });
    const v = new THREE.Mesh(RB(o.torsoW + 0.04, 0.5, o.torsoD + 0.04, 0.08), [plain, plain, plain, plain, vm, plain]);
    v.position.set(0, 0.36, 0); v.castShadow = true; spine.add(v);
  }
  if (o.badge) part(spine, RB(0.05, 0.06, 0.02, 0.01), mat(0x4fb3ff, 0.4), [0.15, 0.46, o.torsoD / 2 + 0.005]);
  // arms
  R.arms = {};
  for (const s of [-1, 1]) {
    const sh = joint(spine, [s * (o.torsoW / 2 + 0.085), 0.56, 0]);
    part(sh, RB(0.17, 0.32, 0.18, 0.05), o.sleeveLong ? shirt : shirt, [0, -0.12, 0]);
    if (o.cuff) part(sh, RB(0.18, 0.04, 0.19, 0.015), mat(o.cuff, 0.5), [0, -0.27, 0]);
    const el = joint(sh, [0, -0.28, 0]);
    part(el, RB(0.145, 0.27, 0.155, 0.05), skin, [0, -0.12, 0]);
    const wr = joint(el, [0, -0.26, 0]);
    part(wr, RB(0.15, 0.15, 0.15, 0.05), skin, [0, -0.06, 0.005]);
    R.arms[s] = { sh, el, wr };
  }
  // head
  const neck = joint(spine, [0, 0.64, 0]); R.neck = neck;
  part(neck, RB(0.18, 0.08, 0.18, 0.03), skin, [0, 0.02, 0]);
  if (o.cuello != null) {  // cuello de playera polo: banda alrededor del cuello y dos solapas al frente
    const cm = mat(o.cuello, 0.7);
    part(spine, RB(0.3, 0.06, 0.28, 0.025), cm, [0, 0.655, 0]);
    for (const s of [-1, 1]) { const f = part(spine, RB(0.11, 0.075, 0.025, 0.012), cm, [s * 0.065, 0.62, o.torsoD / 2 + 0.005]); f.rotation.z = s * 0.45; }
  }
  const head = joint(neck, [0, 0.05, 0]); R.head = head;
  if (cab !== 1) head.scale.setScalar(cab);
  R.face = faceCanvas(256, 256);
  const fm = new THREE.MeshStandardMaterial({ map: R.face.t, roughness: 0.55 });
  const hm = new THREE.Mesh(RB(0.62, 0.62, 0.6, 0.1), [skin, skin, mat(o.hair, 0.8), skin, fm, skin]);
  hm.position.y = 0.31; hm.castShadow = hm.receiveShadow = true; head.add(hm);
  part(head, RB(0.09, 0.1, 0.08, 0.03), mat(o.nose, 0.55), [0, 0.27, 0.32]);
  for (const s of [-1, 1]) part(head, RB(0.05, 0.12, 0.09, 0.02), skin, [s * 0.32, 0.3, 0]);
  if (o.peinado) peinado(head, o);
  else part(head, RB(0.64, 0.14, 0.5, 0.05), mat(o.hair, 0.85), [0, 0.5, -0.08]);
  if (o.lentes) lentes(head, o);
  if (o.beard) {
    R.beard = faceCanvas(256, 128);
    const bm = new THREE.MeshStandardMaterial({ map: R.beard.t, roughness: 0.9 }), bs = mat(o.beardC, 0.9);
    const b = new THREE.Mesh(RB(0.66, 0.27, 0.64, 0.08), [bs, bs, bs, bs, bm, bs]); b.position.set(0, 0.1, 0.005); b.castShadow = true; head.add(b);
  }
  // hard hat
  const hat = joint(head, [0, 0.6, 0]); R.hat = hat;  // sin casco queda vacío (la animación lo sigue usando)
  if (o.casco !== false) {
    const hc = new THREE.MeshPhysicalMaterial({ color: o.hat, roughness: 0.3, clearcoat: 0.6 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hc); dome.scale.set(1, 0.62, 1.04); dome.castShadow = true; hat.add(dome);
    part(hat, RB(0.76, 0.04, 0.82, 0.02), hc, [0, 0.005, 0.05]);
    part(hat, RB(0.07, 0.03, 0.6, 0.012), hc, [0, 0.205, 0]);
  }
  return R;
}

// Peinados hechos de bloques redondeados, en coordenadas de la cabeza (cubo de 0.62: x ±0.31, y 0–0.62, z ±0.30).
function peinado(head, o) {
  const hm = mat(o.hair, 0.85);
  const P = (w, h, d, pos, rot = [0, 0, 0], r = 0.05, m = hm) => { const x = part(head, RB(w, h, d, r), m, pos); x.rotation.set(...rot); return x; };
  const tipo = o.peinado;
  // Base común: casquete arriba y nuca.
  P(0.67, 0.13, 0.65, [0, 0.6, -0.005], [0, 0, 0], 0.06);
  if (tipo === 'corto') {
    P(0.66, 0.36, 0.1, [0, 0.43, -0.27]);
    for (const s of [-1, 1]) P(0.04, 0.16, 0.46, [s * 0.32, 0.5, -0.06], [0, 0, 0], 0.018);
    P(0.5, 0.06, 0.07, [0.04, 0.55, 0.3], [0, 0, -0.06], 0.025);
  } else if (tipo === 'largo') {
    P(0.69, 0.8, 0.12, [0, 0.26, -0.29]);                                   // caída de la nuca hasta los hombros
    for (const s of [-1, 1]) {
      P(0.07, 0.74, 0.5, [s * 0.35, 0.26, -0.06], [0, 0, 0], 0.03);         // lados
      P(0.09, 0.66, 0.13, [s * 0.345, 0.24, 0.2], [0, 0, s * -0.03], 0.04); // mechones al frente que enmarcan la cara
    }
    P(0.62, 0.11, 0.08, [-0.02, 0.57, 0.3], [0, 0, 0.05], 0.04);            // fleco
    P(0.3, 0.1, 0.08, [0.15, 0.56, 0.31], [0, 0, -0.16], 0.04);                 // fleco de lado
  } else if (tipo === 'despeinado') {
    P(0.66, 0.36, 0.1, [0, 0.43, -0.27]);
    for (const s of [-1, 1]) P(0.04, 0.16, 0.46, [s * 0.32, 0.5, -0.06], [0, 0, 0], 0.018);
    // mechones parados: bloques que salen hacia arriba y hacia afuera, cada uno con su ángulo
    const mechones = [[-0.23, 0.12, 0.62], [-0.12, -0.02, 0.28], [-0.01, 0.16, -0.08], [0.11, 0.0, -0.34], [0.23, 0.13, -0.7],
      [-0.05, -0.18, 0.12], [-0.2, -0.2, 0.45], [0.17, -0.2, -0.5]];
    mechones.forEach(([x, z, rz], i) => P(0.12, 0.17 + (i % 3) * 0.03, 0.12, [x, 0.69, z], [z * 1.5, 0, rz * 1.15], 0.045));
    P(0.15, 0.08, 0.07, [-0.1, 0.6, 0.31], [0.35, 0, 0.45], 0.03);            // mechones sobre la frente
    P(0.13, 0.07, 0.07, [0.1, 0.6, 0.31], [0.35, 0, -0.4], 0.03);
  } else if (tipo === 'chongos') {
    P(0.66, 0.36, 0.1, [0, 0.43, -0.27]);
    for (const s of [-1, 1]) P(0.04, 0.2, 0.46, [s * 0.32, 0.48, -0.06], [0, 0, 0], 0.018);
    P(0.56, 0.08, 0.07, [0, 0.56, 0.3], [0, 0, 0], 0.03);                     // fleco corto
    const moño = mat(o.monoC ?? 0xff6fa8, 0.5);
    for (const s of [-1, 1]) {
      const b = part(head, new THREE.SphereGeometry(0.135, 28, 20), hm, [s * 0.27, 0.71, -0.05]); b.scale.set(1, 0.95, 0.95);
      for (const k of [-1, 1]) P(0.13, 0.1, 0.05, [s * 0.26 + k * 0.07, 0.69, 0.11], [0, 0, k * 0.4], 0.03, moño);  // moño al frente del chongo
      P(0.055, 0.055, 0.06, [s * 0.26, 0.69, 0.125], [0, 0, 0], 0.02, moño);
    }
  }
}

// Lentes: armazón al frente de los ojos, puente sobre la nariz y patas hacia las orejas.
function lentes(head, o) {
  const m = mat(o.lentesC ?? 0x1c1c22, 0.35), ey = 0.296, z = 0.322;
  for (const s of [-1, 1]) {
    const ex = s * 0.106;
    if (o.lentes === 'redondos') part(head, new THREE.TorusGeometry(0.068, 0.01, 10, 40), m, [ex, ey, z]);
    else {
      const W = 0.16, H = 0.13, b = 0.02;
      part(head, RB(W, b, 0.022, 0.008), m, [ex, ey + H / 2, z]); part(head, RB(W, b, 0.022, 0.008), m, [ex, ey - H / 2, z]);
      part(head, RB(b, H, 0.022, 0.008), m, [ex - W / 2 + b / 2, ey, z]); part(head, RB(b, H, 0.022, 0.008), m, [ex + W / 2 - b / 2, ey, z]);
    }
    // pata: tubo que sale de la orilla del armazón, dobla pegado a la esquina redondeada de la cabeza
    // y corre hacia atrás por el costado hasta meterse en la oreja
    const y = ey + 0.04, V = (x, yy, zz) => new THREE.Vector3(s * x, yy, zz);
    const curva = new THREE.CatmullRomCurve3([V(0.18, y, z), V(0.255, y, 0.3), V(0.302, y, 0.243), V(0.316, y, 0.15), V(0.317, y - 0.01, 0.03)]);
    part(head, new THREE.TubeGeometry(curva, 24, 0.009, 8, false), m);
  }
  part(head, RB(0.06, 0.018, 0.022, 0.008), m, [0, ey + 0.04, z + 0.03]);                   // puente, apoyado en la nariz
}

function drawHumanFace(R, st) {
  const g = R.face.g, o = R.o; g.fillStyle = o.skinHex; g.fillRect(0, 0, 256, 256);
  if (o.rubor == null) { g.fillStyle = 'rgba(255,120,120,0.22)'; rr(g, 30, 150, 40, 18, 9); rr(g, 186, 150, 40, 18, 9); }
  else {  // cachetes más rosados y redondos (rubor = intensidad 0–1)
    g.fillStyle = `rgba(255,95,125,${o.rubor})`;
    for (const x of [48, 208]) { g.beginPath(); g.ellipse(x, 162, 25, 15, 0, 0, 7); g.fill(); }
  }
  if (o.pecas) {  // pecas en las mejillas y el puente de la nariz
    g.fillStyle = o.pecasHex ?? 'rgba(125,62,30,0.5)';
    for (const [x, y, r] of [[40, 152, 3.2], [52, 160, 2.6], [36, 166, 2.4], [62, 150, 2.2], [48, 145, 2.0], [100, 160, 2.0], [110, 168, 1.8]])
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s < 0 ? x : 256 - x, y, r, 0, 7); g.fill(); }
  }
  // eyes
  const ey = 112, eh = 44 * (1 - st.blink) * (1 - st.lid * 0.5), px = st.lookX * 9, py = st.lookY * 6;
  const k = o.ojos ?? 1, ew = 40 * k, ekh = eh * k, pw = 18 * k, ph = Math.min(ekh, 26 * k);  // k: tamaño de ojos (1 = normal)
  for (const ex0 of [64, 152]) {
    const ex = ex0 + 20 - ew / 2;
    const ext = ex0 < 128 ? -1 : 1, xo = ext < 0 ? ex : ex + ew;  // lado exterior del ojo (para las pestañas)
    if (eh < 5) {
      g.fillStyle = '#1a1210'; rr(g, ex, ey + 18, ew, 6, 3);
      if (o.pestanas) { g.strokeStyle = '#1a1210'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(xo, ey + 21); g.lineTo(xo + ext * 8, ey + 25); g.stroke(); }
      continue;
    }
    if (o.ojosRedondos) {  // ojos redondos con pupila grande y dos brillos
      const ecx = ex + ew / 2, ecy = ey + 22, pr = 12 * k, prh = Math.min(ekh / 2, 14 * k);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ecx, ecy, ew / 2, ekh / 2, 0, 0, 7); g.fill();
      g.save(); g.beginPath(); g.ellipse(ecx, ecy, ew / 2, ekh / 2, 0, 0, 7); g.clip();
      g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(ecx + px, ecy + py + 2, pr, prh, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ecx + px + 4 * k, ecy + py - 4 * k, 4.5 * k, 0, 7); g.fill();
      g.beginPath(); g.arc(ecx + px - 5 * k, ecy + py + 7 * k, 2 * k, 0, 7); g.fill(); g.restore();
    } else {
      g.fillStyle = '#ffffff'; rr(g, ex, ey + 22 - ekh / 2, ew, ekh, 10 * k);
      g.fillStyle = '#1a1210'; rr(g, ex + 11 * k + px, ey + 22 - ph / 2 + py, pw, ph, 7 * k);
      g.fillStyle = '#ffffff'; rr(g, ex + 13 * k + px, ey + 22 - ph / 2 + py + 3 * k, 6 * k, 6 * k, 3 * k);
    }
    if (o.pestanas) {  // párpado marcado (línea fina arriba) y dos pestañas en la esquina exterior
      const top = ey + 22 - ekh / 2;
      g.fillStyle = '#1a1210'; rr(g, ex + 2, top - 1.5, ew - 4, 3.5, 1.75);
      g.strokeStyle = '#1a1210'; g.lineWidth = 3.5; g.lineCap = 'round';
      for (const [dx, dy, lx, ly] of [[0, 3, 9, -5], [-6, 9, 10, -1]]) { g.beginPath(); g.moveTo(xo - ext * (6 + dx), top + dy - 2); g.lineTo(xo + ext * lx * 0.9, top + dy + ly - 2); g.stroke(); }
    }
  }
  // brows
  // cejas: suben solas si los ojos son más grandes; cejaAlta (px) las sube más; cejaCurva las dibuja en arco
  g.fillStyle = o.browHex;
  const by0 = ey - 10 - (k !== 1 ? 22 * (k - 1) : 0) - (o.cejaAlta ?? 0);
  for (const [ex, s] of [[64, -1], [152, 1]]) {
    g.save(); g.translate(ex + 20, by0 - st.browY * 120); g.rotate(s * st.browTilt);
    if (o.cejaCurva) { g.strokeStyle = o.browHex; g.lineWidth = o.browThick; g.lineCap = 'round'; g.beginPath(); g.moveTo(-21, 2); g.quadraticCurveTo(0, -14, 21, 2); g.stroke(); }
    else rr(g, -24, -6, 48, o.browThick, 5);
    g.restore();
  }
  if (!o.beard) drawMouth(g, 128, 198, o.bocaAncha ? { ...st, ancho: o.bocaAncha } : st, '#5a1c16', o.skinHex);
  R.face.t.needsUpdate = true;
  if (o.beard) {
    const b = R.beard.g; b.fillStyle = o.beardHex; b.fillRect(0, 0, 256, 128);
    b.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 60; i++) b.fillRect((i * 53) % 256, (i * 29) % 128, 4, 4);
    b.fillStyle = o.beardHex; rr(b, 70, 22, 116, 16, 8);  // mustache
    drawMouth(b, 128, 62, st, '#4a1712', o.beardHex);
    R.beard.t.needsUpdate = true;
  }
}
// cartoon mouth: line -> rounded rect opening; shapes 0 closed,1 small,2 mid,3 wide,4 'o',5 bostezo; smile bends the line
function drawMouth(g, cx, cy, st, inner, bg) {
  const shp = st.mouth, a = st.ancho ?? 1;  // ancho: boca más amplia (1 = normal)
  if (shp === 0) {
    g.strokeStyle = inner; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
    g.moveTo(cx - 30 * a, cy - st.smile * 8); g.quadraticCurveTo(cx, cy + st.smile * 12 * a, cx + 30 * a, cy - st.smile * 8); g.stroke(); return;
  }
  if (shp === 5) {  // bostezo: boca muy abierta y alta, con la lengua abajo
    g.fillStyle = inner; g.beginPath(); g.ellipse(cx, cy + 4, 21 * a, 29, 0, 0, 7); g.fill();
    g.fillStyle = '#c8574d'; g.beginPath(); g.ellipse(cx, cy + 22, 13 * a, 8, 0, 0, 7); g.fill(); return;
  }
  const W_ = [0, 46, 58, 64, 30][shp] * a, H_ = [0, 12, 24, 36, 30][shp];
  g.fillStyle = inner; rr(g, cx - W_ / 2, cy - H_ / 2, W_, H_, Math.min(10, H_ / 2));
  if (shp >= 2) { g.fillStyle = '#f2ede6'; rr(g, cx - W_ / 2 + 5, cy - H_ / 2 + 2, W_ - 10, 6, 3); }
  if (shp >= 2 && shp !== 4) { g.fillStyle = '#c8574d'; rr(g, cx - W_ / 4, cy + H_ / 2 - 9, W_ / 2, 7, 4); }
}



// ---------- Claude v5: mascota flotante de silueta orgánica ----------
// Las geometrías se generan proceduralmente: no se requieren modelos externos.
function makeClaude() {
  const root = joint(scene);
  const body = joint(root, [0, 0.42, 0]);
  const orange = new THREE.MeshStandardMaterial({ color: 0xf18a42, roughness: 0.68, metalness: 0 });
  const face = faceCanvas(512, 512);
  const front = new THREE.MeshStandardMaterial({ map: face.t, roughness: 0.68, metalness: 0 });
  const W = 0.60, H = 0.54, D = 0.40;
  // Superelipsoide: caja suave, con mayor volumen en la zona superior.
  // UV proyectadas sobre la propia superficie; no hay una pantalla ni un plano flotante.
  const geo = new THREE.SphereGeometry(1, 96, 64);
  const pos = geo.attributes.position, uv = geo.attributes.uv, normals = geo.attributes.normal;
  const power = 0.53, sp = x => Math.sign(x) * Math.pow(Math.abs(x), power);
  const gp = 2 / power - 1;
  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i), sy = pos.getY(i), sz = pos.getZ(i);
    const X = sp(sx), Y = sp(sy), Z = sp(sz), taper = 1 + 0.12 * Y;
    const x = W / 2 * X * taper, y = H / 2 * Y, z = D / 2 * Z;
    pos.setXYZ(i, x, y, z);
    uv.setXY(i, 0.5 + x / (W * 1.12), 0.5 + y / H);
    // Gradiente analítico de la superficie: evita costuras de iluminación en los polos.
    const nx = Math.sign(X) * Math.pow(Math.abs(X), gp) / (W / 2 * taper);
    const ny = (Math.sign(Y) * Math.pow(Math.abs(Y), gp) - 0.12 * Math.pow(Math.abs(X), gp + 1) / taper) / (H / 2);
    const nz = Math.sign(Z) * Math.pow(Math.abs(Z), gp) / (D / 2);
    const n = Math.hypot(nx, ny, nz) || 1;
    normals.setXYZ(i, nx / n, ny / n, nz / n);
  }
  // Frente y reverso usan el mismo color; sólo el frente lleva el rostro.
  const old = geo.index.array, frontIdx = [], backIdx = [];
  for (let i = 0; i < old.length; i += 3) {
    const a = old[i], b = old[i+1], c = old[i+2];
    (pos.getZ(a) + pos.getZ(b) + pos.getZ(c) >= 0 ? frontIdx : backIdx).push(a,b,c);
  }
  geo.setIndex(frontIdx.concat(backIdx)); geo.clearGroups();
  geo.addGroup(0, frontIdx.length, 0); geo.addGroup(frontIdx.length, backIdx.length, 1);
  geo.computeBoundingSphere();
  const shell = part(body, geo, [front, orange]);

  // Barrido de sección elíptica variable: copetes y brazos suaves, con punta afinada.
  function sweep(curve, profile, depth = 0.85) {
    const rings = 44, sides = 32, verts = [], indices = [];
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, p = curve.getPoint(t), tangent = curve.getTangent(t).normalize();
      const side = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      const other = new THREE.Vector3().crossVectors(tangent, side).normalize();
      const r = Math.max(0.00035, profile(t));
      for (let j = 0; j < sides; j++) {
        const a = j / sides * Math.PI * 2;
        const q = p.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(other, Math.sin(a) * r * depth);
        verts.push(q.x, q.y, q.z);
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + (j + 1) % sides, c = a + sides, d = b + sides;
      indices.push(a,b,c,b,d,c);
    }
    // Tapas pequeñas; el extremo inicial queda normalmente dentro del cuerpo.
    const p0 = curve.getPoint(0), p1 = curve.getPoint(1), cap0 = verts.length / 3;
    verts.push(p0.x,p0.y,p0.z,p1.x,p1.y,p1.z);
    for (let j = 0; j < sides; j++) {
      const next = (j+1)%sides; indices.push(cap0,next,j,cap0+1,rings*sides+j,rings*sides+next);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts,3));
    g.setIndex(indices); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
  const V = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const bezier = (a,b,c,d) => new THREE.CubicBezierCurve3(V(...a),V(...b),V(...c),V(...d));
  const ant = joint(body, [0, 0.22, -0.015]); // el antiguo joint de antena anima ahora el copete
  const mainCurl = bezier([-0.04,-0.015,0],[0.145,0.01,0],[0.125,0.155,0],[-0.045,0.195,0]);
  const smallCurl = bezier([-0.09,-0.015,-0.047],[-0.08,0.045,-0.047],[-0.14,0.085,-0.047],[-0.175,0.09,-0.047]);
  part(ant, sweep(mainCurl, t => 0.083 * Math.pow(1-t,0.54) * (0.88+0.32*Math.sin(Math.PI*t)), 0.73), orange);
  part(ant, sweep(smallCurl, t => 0.046 * Math.pow(1-t,0.45), 0.78), orange);

  const arms = {}, legs = {}, hands = {};
  const armMat = new THREE.MeshStandardMaterial({ color: 0xed8240, roughness: 0.68 });
  for (const s of [-1, 1]) {
    const a = joint(body, [s * 0.267, -0.082, 0.02]);
    // Brazo en coordenadas locales, orientado inicialmente hacia abajo.
    const curve = bezier([0,0,0],[s*0.036,-0.04,0],[s*0.055,-0.09,0.013],[s*0.022,-0.143,0.026]);
    part(a, sweep(curve, t => 0.039 + 0.007*Math.sin(Math.PI*t), 0.95), armMat);
    const hand = joint(a, [s*0.022,-0.142,0.026]);
    const fist = part(hand, new THREE.SphereGeometry(0.056,32,24), orange); fist.scale.set(1.04,1.11,0.97);
    const thumb = part(hand, new THREE.SphereGeometry(0.027,24,18), orange, [-s*0.038,-0.006,0.022]); thumb.scale.set(0.87,1.16,0.90);
    arms[s] = a; hands[s] = hand;
    legs[s] = joint(root, [s*0.1,0.24,0]); legs[s].visible = false;
  }
  // Compatibilidad con controladores anteriores: estas piezas no se muestran.
  const hardware = joint(body); hardware.visible = false;
  const glow = part(hardware,new THREE.SphereGeometry(0.01),new THREE.MeshStandardMaterial({emissive:0xff8a4a}));
  const jet = part(hardware,new THREE.CylinderGeometry(0.075,0.075,0.012,28),new THREE.MeshStandardMaterial({emissive:0xff7a3c})); jet.visible=false;
  const cone = part(hardware,new THREE.ConeGeometry(0.07,0.22,24),new THREE.MeshBasicMaterial({transparent:true,opacity:0})); cone.visible=false;
  const jetLight = new THREE.PointLight(0xff8a4a,0); jetLight.visible=false; hardware.add(jetLight);
  const drop = part(body,new THREE.SphereGeometry(0.022,24,18),new THREE.MeshPhysicalMaterial({color:0x9ed8f4,roughness:0.2}),[0.252,0.15,0.16]);
  drop.scale.set(0.75,1.35,0.75); drop.visible=false;
  const C = {root,body,face,arms,legs,ant,glow,drop,jet,cone,jetLight,shell,hands};
  poseClaude(C,'neutral'); return C;
}

// Rostro dinámico sobre la geometría curva. Conserva los ocho estados y los visemas 0–4.
function drawClaudeFace(C, st = {}) {
  const g = C.face.g, W = 512, H = 512;
  const emo = st.emo || (st.happy > 0.5 ? 'happy' : 'neutral');
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const blink = clamp(st.blink || 0,0,1), lookX = clamp(st.lookX || 0,-1,1), lookY = clamp(st.lookY || 0,-1,1);
  g.fillStyle='#f18a42'; g.fillRect(0,0,W,H);
  // Mancha cálida muy suave, fundida con el naranja de los laterales.
  g.save(); g.translate(256,256); g.scale(1,1.04);
  const panel = g.createRadialGradient(0,-15,30,0,0,224);
  panel.addColorStop(0,'#ffac64'); panel.addColorStop(0.58,'#fba15a'); panel.addColorStop(0.84,'#f49249'); panel.addColorStop(1,'#f18a42');
  g.fillStyle=panel; g.fillRect(-256,-260,512,520); g.restore();
  const ink='#4a2b20', mouthInk='#6f211d';
  g.lineCap='round'; g.lineJoin='round';
  const ellipse=(x,y,rx,ry,fill)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();};
  const curve=(x1,y1,x2,y2,x3,y3,color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(x2,y2,x3,y3);g.stroke();};
  const eyes=[151,361];
  for (const [i,x] of eyes.entries()) {
    const s=i===0?-1:1;
    const y=237 + (emo==='thinking'?-8:0);
    let eyeH=67, eyeW=53;
    if(emo==='surprised'){eyeH=76;eyeW=57;}
    if(emo==='deadpan'){eyeH=30;eyeW=53;}
    if(emo==='embarrassed'){eyeH=46;eyeW=48;}
    if(emo==='proud'){eyeH=57;}
    const closed=blink>0.92 || (emo==='happy' && st.squint===true);
    if(emo==='excited' && st.squint===true && blink<0.92){
      g.strokeStyle=ink;g.lineWidth=15;g.beginPath();g.moveTo(x-s*31,y-24);g.lineTo(x+s*26,y);g.lineTo(x-s*31,y+24);g.stroke();
    } else if(closed){curve(x-39,y+3,x,y+(emo==='happy'?-45:10),x+39,y+3,ink,12);}
    else {
      const h=Math.max(4,eyeH*(1-blink));
      ellipse(x,y,eyeW+4,h+5,ink); ellipse(x,y+2,eyeW,h,'#fff4e7');
      // Recorte para que la pupila no rebase el párpado al parpadear.
      g.save();g.beginPath();g.ellipse(x,y+2,eyeW,h,0,0,Math.PI*2);g.clip();
      const dx=lookX*13+(emo==='thinking'?11:emo==='embarrassed'?-9:5);
      const dy=-lookY*12+(emo==='thinking'?-23:emo==='embarrassed'?11:0);
      const pr=emo==='surprised'?25:35, ph=emo==='surprised'?36:52;
      const iris=g.createLinearGradient(x,y-h,x,y+h);iris.addColorStop(0,'#352017');iris.addColorStop(1,'#68412d');
      ellipse(x+dx,y+dy,pr,ph,iris);
      ellipse(x+dx+10,y+dy-20,10,13,'#fff9ed');ellipse(x+dx-13,y+dy+24,4,5,'#f5ddc2');
      g.restore();
    }
    // Cejas curvas gruesas, elevadas o inclinadas según la emoción.
    const by=147+(emo==='surprised'?-22:emo==='deadpan'?15:0)-clamp(st.browY||0,-0.3,0.3)*30;
    const tilt=(emo==='embarrassed'?-s*0.28:emo==='thinking'?(i===0?-0.20:0.16):0)+s*(st.browTilt||0);
    g.save();g.translate(x,by);g.rotate(tilt);g.fillStyle=ink;
    g.beginPath();g.moveTo(-43,10);g.bezierCurveTo(-37,-36,33,-36,43,8);g.bezierCurveTo(44,17,34,17,29,10);g.bezierCurveTo(10,-9,-13,-9,-29,12);g.bezierCurveTo(-35,22,-45,20,-43,10);g.fill();g.restore();
  }
  // Rubor redondeado; se intensifica cuando se avergüenza.
  g.fillStyle=emo==='embarrassed'?'#ee857d':'#ffba9c';
  rr(g,90,322,68,30,10);rr(g,354,322,68,30,10);
  const cx=256,cy=340,m=clamp(Math.round(st.mouth||0),0,4);
  function openMouth(w,h,smiling=false,teeth=false){
    g.save();g.translate(cx,cy);g.beginPath();
    if(smiling){g.moveTo(-w/2,-h*0.40);g.quadraticCurveTo(0,-h*0.23,w/2,-h*0.40);g.bezierCurveTo(w*0.48,h*0.10,w*0.27,h*0.67,0,h*0.67);g.bezierCurveTo(-w*0.28,h*0.67,-w*0.48,h*0.10,-w/2,-h*0.40);g.closePath();}
    else {g.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);}
    const grad=g.createLinearGradient(0,-h/2,0,h/2);grad.addColorStop(0,'#641c18');grad.addColorStop(1,'#96332a');g.fillStyle=grad;g.fill();g.clip();
    if(h>28)ellipse(0,h*0.47,w*0.47,h*0.36,'#e96d61');
    if(teeth&&h>30){g.fillStyle='#fff2df';rr(g,-w*0.44,-h*0.41,w*0.88,h*0.17,5);}
    g.restore();
  }
  if(m>0){const widths=[0,58,83,100,43],heights=[0,17,43,75,48];openMouth(widths[m],heights[m],m!==4,m>=2&&m!==4);}
  else if(emo==='excited'){openMouth(95,102,true);}
  else if(emo==='surprised'){openMouth(51,63);}
  else if(emo==='proud'){openMouth(82,65,true,true);}
  else if(emo==='deadpan'){curve(cx-26,cy,cx,cy,cx+26,cy,mouthInk,9);}
  else if(emo==='embarrassed'){g.strokeStyle=mouthInk;g.lineWidth=8;g.beginPath();g.moveTo(cx-27,cy+4);for(let i=1;i<=4;i++)g.lineTo(cx-27+i*13.5,cy+(i%2?-7:4));g.stroke();}
  else if(emo==='thinking'){
    curve(cx-17,cy,cx+6,cy-12,cx+22,cy,mouthInk,7);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+(st.t||0)*4;g.globalAlpha=0.2+0.8*i/7;ellipse(cx+Math.cos(a)*21,400+Math.sin(a)*21,4,4,ink);}g.globalAlpha=1;
  } else {curve(cx-34,cy-6,cx,cy+28*(st.smile??0.75),cx+34,cy-6,mouthInk,10);}
  C.face.t.needsUpdate=true; C.drop.visible=emo==='embarrassed';
}

function poseClaude(C, emo = 'neutral') {
  C.body.scale.set(1,1,1); C.body.position.y=0.42; C.body.rotation.set(0,0,0);
  C.ant.rotation.set(0,0,0); C.glow.material.emissiveIntensity=1.6;
  for(const s of [-1,1]){C.arms[s].rotation.set(0,0,s*0.33);C.legs[s].rotation.set(0,0,0);}
  if(emo==='happy'){for(const s of [-1,1])C.arms[s].rotation.z=s*0.85;C.body.rotation.z=-0.04;}
  if(emo==='excited'){for(const s of [-1,1])C.arms[s].rotation.set(-0.12,0,s*2.35);C.body.position.y=0.49;C.body.scale.set(0.98,1.035,0.98);C.ant.rotation.z=-0.08;}
  if(emo==='surprised'){for(const s of [-1,1])C.arms[s].rotation.z=s*1.9;C.body.scale.set(0.96,1.07,0.97);C.ant.rotation.z=-0.18;}
  if(emo==='deadpan'){C.body.scale.set(1.045,0.95,1.03);C.ant.rotation.z=0.1;}
  if(emo==='thinking'){C.arms[1].rotation.set(-1.05,-0.3,-0.7);C.ant.rotation.z=0.18;C.body.rotation.z=0.09;}
  if(emo==='embarrassed'){for(const s of [-1,1])C.arms[s].rotation.set(-0.75,0,-s*0.40);C.body.scale.set(1.015,0.95,1.015);C.body.rotation.x=0.08;C.ant.rotation.z=0.16;}
  if(emo==='proud'){for(const s of [-1,1])C.arms[s].rotation.z=s*1.35;C.body.scale.set(1.025,1.025,1.025);C.body.rotation.x=-0.1;}
  drawClaudeFace(C,{emo,mouth:0,t:0.3});
}

// ---------- Bocina inteligente (tipo 'bocina'): domo bajo de tela con base y botón blancos ----------
// Su cara es solo luz: una barra al frente del domo que cambia de forma según el estado (ver drawBocina).
// Opciones: color (tela, número), telaHex (la misma, texto), luzHex (color de la luz), radio (m).
// La raíz queda a la altura de la base: ponla encima de la mesa (root.position.y = altura de la mesa).
const ESTADOS_BOCINA = ['apagada', 'escuchando', 'procesando', 'hablando', 'feliz', 'confundida', 'pedido'];
function makeBocina(o = {}) {
  const root = joint(scene); const B = { root, o };
  const R0 = o.radio ?? 0.16, HY = 0.68, BASE = 0.032;
  const telaHex = o.telaHex ?? '#72cdb0', luzHex = o.luzHex ?? '#7dffd8';
  B.luzHex = luzHex;
  // tela tejida (textura con trama fina)
  const tc = faceCanvas(256, 256), tg = tc.g;
  tg.fillStyle = telaHex; tg.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) {
    tg.fillStyle = ((x + y) / 4) % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,40,30,0.10)'; tg.fillRect(x, y, 3, 3);
  }
  tc.t.wrapS = tc.t.wrapT = THREE.RepeatWrapping; tc.t.repeat.set(6, 3); tc.t.needsUpdate = true;
  const tela = new THREE.MeshStandardMaterial({ map: tc.t, roughness: 0.95, bumpMap: tc.t, bumpScale: 0.6 });
  const blanco = new THREE.MeshPhysicalMaterial({ color: 0xf5f5f0, roughness: 0.35, clearcoat: 0.5 });
  part(root, new THREE.CylinderGeometry(R0 * 1.03, R0 * 1.06, BASE, 64), blanco, [0, BASE / 2, 0]);
  part(root, new THREE.CylinderGeometry(R0 * 1.035, R0 * 1.035, 0.006, 64), mat(0xd9dcd6, 0.5), [0, BASE + 0.001, 0]);
  const domo = part(root, new THREE.SphereGeometry(R0, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), tela, [0, BASE, 0]); domo.scale.set(1, HY, 1);
  const boton = part(root, new THREE.CylinderGeometry(R0 * 0.3, R0 * 0.32, 0.016, 48), blanco, [0, BASE + R0 * HY - 0.004, 0]);
  part(root, new THREE.CylinderGeometry(R0 * 0.12, R0 * 0.12, 0.004, 32), mat(0xe4e6e0, 0.4), [0, BASE + R0 * HY + 0.0055, 0]);
  // cara de luz: una franja de esfera apenas más grande que el domo. Su textura base es una zona de tela más oscura
  // (para que la luz contraste) y la luz se dibuja en el mapa emisivo, que se redibuja cada cuadro.
  B.cara = faceCanvas(512, 256);
  const fondo = faceCanvas(512, 256), fg = fondo.g;
  fg.clearRect(0, 0, 512, 256); fg.filter = 'blur(14px)'; fg.fillStyle = o.zonaHex ?? 'rgba(28,92,78,0.78)'; rr(fg, 60, 44, 392, 168, 84); fg.filter = 'none'; fondo.t.needsUpdate = true;
  const caraM = new THREE.MeshStandardMaterial({ map: fondo.t, transparent: true, roughness: 0.9, emissive: 0xffffff, emissiveMap: B.cara.t, emissiveIntensity: 1.5,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const franja = new THREE.Mesh(new THREE.SphereGeometry(R0 * 1.004, 64, 24, Math.PI / 2 - 0.8, 1.6, 0.74, 0.86), caraM);
  franja.position.y = BASE; franja.scale.set(1, HY, 1); franja.renderOrder = 2; root.add(franja);
  // resplandor alrededor (sprite aditivo) y una luz menta muy suave que tiñe la mesa
  const hc = faceCanvas(128, 128), hg = hc.g, grad = hg.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,0.45)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  hg.fillStyle = grad; hg.fillRect(0, 0, 128, 128); hc.t.needsUpdate = true;
  B.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: hc.t, color: new THREE.Color(luzHex), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  B.halo.scale.set(R0 * 3.2, R0 * 2.2, 1); B.halo.position.set(0, BASE + R0 * 0.35, 0); root.add(B.halo);
  B.luz = new THREE.PointLight(new THREE.Color(luzHex), 0.05, R0 * 8, 2); B.luz.position.set(0, BASE + R0 * 0.4, R0 * 1.3); root.add(B.luz);
  Object.assign(B, { domo, boton, franja, R0, BASE, altura: BASE + R0 * HY });
  drawBocina(B, { estado: 'apagada', t: 0 });
  return B;
}

// Dibuja la cara de luz. st: { estado, env (volumen 0–1 al hablar), t (segundos), brillo (0–1) }
function drawBocina(B, st = {}) {
  const g = B.cara.g, W = 512, H = 256, cx = 256, cy = 128, col = B.luzHex, t = st.t || 0;
  const estado = ESTADOS_BOCINA.includes(st.estado) ? st.estado : 'apagada';
  g.clearRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);  // negro = no suma luz
  g.save(); g.shadowColor = col; g.shadowBlur = 22; g.lineCap = 'round'; g.lineJoin = 'round';
  const barra = (alpha, x = cx - 150, w = 300, h = 26) => { g.globalAlpha = alpha; g.fillStyle = col; rr(g, x, cy - h / 2, w, h, h / 2); };
  const trazo = (alpha, ancho, dibujar) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = ancho; g.beginPath(); dibujar(); g.stroke(); };
  if (estado === 'apagada') barra(0.06);
  else if (estado === 'escuchando') barra(0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 4.2)));
  else if (estado === 'procesando') {
    barra(0.25);
    const k = (t * 1.5) % 1, x = cx - 150 + k * 300;  // una luz que recorre la barra de izquierda a derecha
    g.save(); g.beginPath(); g.roundRect(cx - 150, cy - 13, 300, 26, 13); g.clip();
    const gr = g.createLinearGradient(x - 90, 0, x + 30, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.65, col); gr.addColorStop(0.9, '#ffffff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - 90, cy - 13, 120, 26); g.restore();
  } else if (estado === 'hablando') {
    const e = Math.max(0, Math.min(1, st.env || 0)), n = 11;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5, perfil = Math.cos(u * Math.PI) * 0.8 + 0.2;
      const h = 20 + e * 150 * perfil * (0.75 + 0.25 * Math.sin(t * 23 + i * 1.7));
      g.globalAlpha = 0.6 + 0.4 * e; g.fillStyle = col; rr(g, cx - 150 + i * (300 / (n - 1)) - 9, cy - h / 2, 18, h, 9);
    }
  } else if (estado === 'feliz') trazo(1, 26, () => { g.moveTo(cx - 140, cy - 34); g.quadraticCurveTo(cx, cy + 74, cx + 140, cy - 34); });
  else if (estado === 'confundida') {
    trazo(0.9, 20, () => { for (let x = -150; x <= 70; x += 4) { const y = cy + Math.sin((x + 150) / 220 * Math.PI * 3) * 16; x === -150 ? g.moveTo(cx + x, y) : g.lineTo(cx + x, y); } });
    g.globalAlpha = 1; g.fillStyle = col; g.font = 'bold 150px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx + 140, cy + 6);
  } else if (estado === 'pedido') trazo(1, 30, () => { g.moveTo(cx - 80, cy + 2); g.lineTo(cx - 20, cy + 60); g.lineTo(cx + 95, cy - 62); });
  g.restore(); B.cara.t.needsUpdate = true;
  const brillo = st.brillo ?? (estado === 'apagada' ? 0.05 : 0.5);
  B.halo.material.opacity = 0.04 + brillo * 0.32; B.luz.intensity = brillo * 0.35;
  B.franja.material.emissiveIntensity = 1.5 * (st.tenue ?? 1);   // tenue (opcional, 0–1): la cara de luz más apagada
}

// ---------- audífonos (accesorio opcional) ----------
// makeAudifonos({ color, para: R }): diadema y dos copas, de caricatura y sin marcas, a la medida de la cabeza de R:
// las copas van sobre las orejas (miden el peinado y los lentes a esa altura) y la diadema libra la coronilla; en total,
// poco más ancho que la cabeza. Hay UN solo par por personaje: si se vuelve a pedir (por ejemplo, cuando el reproductor
// reinicia la coreografía al regresar en el tiempo), devuelve el mismo, no crea otro. Viven sueltos en la escena: la
// coreografía los pone cada cuadro con sujetar(aud.root, anclaA, anclaB, k) entre dos anclas: aud.ancla (puestos en la
// cabeza de R), aud.agarre(Q, s) (en la mano s de cualquier personaje Q, tomados de la diadema) o cualquier Object3D.
// Si nadie los usa, no existen: los personajes de siempre no cambian.
function medidasCabeza(R) {
  const h = R.head; h.updateWorldMatrix(true, true);
  const inv = h.matrixWorld.clone().invert(), cajas = [], m = new THREE.Matrix4();
  h.traverse(o => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); cajas.push(o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld))); });
  return cajas;   // cajas de cada pieza de la cabeza, en coordenadas de la cabeza (cubo de 0.62: x ±0.31, y 0–0.62)
}
function makeAudifonos({ color = 0xff6b4a, acolchado = 0xf6f2ea, para } = {}) {
  if (para.audifonos) { para.audifonos.material.color.setHex(color); return para.audifonos; }
  const y0 = 0.3, cajas = medidasCabeza(para);                                    // y0: altura de las orejas (coordenadas de la cabeza)
  // a los lados: lo más ancho a la altura de las orejas (oreja, pelo largo, patitas de los lentes); arriba: el casquete de pelo
  // (las piezas anchas), sin contar chongos ni mechones parados, que quedan por encima o se asoman
  const lado = Math.max(0.33, ...cajas.filter(b => b.min.y < y0 + 0.12 && b.max.y > y0 - 0.12).map(b => Math.max(-b.min.x, b.max.x)));
  const coronilla = Math.max(0.62, ...cajas.filter(b => b.max.x - b.min.x > 0.4).map(b => b.max.y));
  const R0 = 0.13, G = 0.09, a = lado + G / 2 + 0.005, alto = coronilla - y0 + 0.05;   // copas de 26 cm sobre cada oreja
  const root = new THREE.Group(); scene.add(root);
  const m = mat(color, 0.4), mc = mat(acolchado, 0.85), brillo = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35);
  // la diadema: un arco casi cuadrado (superelipse), para que libre las esquinas de la cabeza de bloque en vez de atravesarlas
  const arco = []; for (let i = 0; i <= 40; i++) { const u = Math.PI * i / 40, c = Math.cos(u), sn = Math.sin(u); arco.push(new THREE.Vector3(Math.sign(c) * Math.abs(c) ** 0.5 * a, sn ** 0.5 * alto, 0)); }
  part(root, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arco), 80, 0.035, 12), m);
  for (const s of [-1, 1]) {
    const copa = part(root, new THREE.CylinderGeometry(R0, R0, G, 36), m, [s * a, 0, 0]); copa.rotation.z = Math.PI / 2;
    const cojin = part(root, new THREE.CylinderGeometry(R0 * 0.85, R0 * 0.95, 0.03, 32), mc, [s * (a - G / 2 - 0.01), 0, 0]); cojin.rotation.z = Math.PI / 2;
    const tapa = part(root, new THREE.CylinderGeometry(R0 * 0.62, R0 * 0.62, 0.015, 28), mat(brillo, 0.3), [s * (a + G / 2 + 0.006), 0, 0]); tapa.rotation.z = Math.PI / 2;
  }
  const esc = (para.escala ?? 1) * (para.o.cabeza ?? 1); root.scale.setScalar(esc);
  const ancla = new THREE.Object3D(); ancla.position.set(0, y0, -0.02); ancla.rotation.x = -0.15; para.head.add(ancla);   // la diadema, apenas hacia atrás
  // agarre en la mano s de Q: la diadema en la palma y las copas colgando (una sola ancla por mano)
  const agarres = new Map();
  const agarre = (Q, s = 1) => {
    const k = Q.arms[s].wr; if (agarres.has(k)) return agarres.get(k);
    const o = new THREE.Object3D(); o.rotation.z = Math.PI; o.position.set(0, -0.08 - alto * esc / (Q.escala ?? 1), 0.04); k.add(o); agarres.set(k, o); return o;
  };
  return (para.audifonos = { root, ancla, agarre, material: m });
}
// sujetar(obj, a, b, k): pone obj (suelto en la escena) entre dos anclas: en a con k = 0, en b con k = 1 (posición y giro).
const _pa = new THREE.Vector3(), _pb = new THREE.Vector3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _s = new THREE.Vector3();
function sujetar(obj, a, b = null, k = 0) {
  a.updateWorldMatrix(true, false); a.matrixWorld.decompose(_pa, _qa, _s);
  if (b && k > 0) { b.updateWorldMatrix(true, false); b.matrixWorld.decompose(_pb, _qb, _s); _pa.lerp(_pb, k); _qa.slerp(_qb, k); }
  obj.position.copy(_pa); obj.quaternion.copy(_qa);
}
  return { makeHuman, drawHumanFace, drawMouth, makeClaude, drawClaudeFace, poseClaude, makeBocina, drawBocina, ESTADOS_BOCINA, RB, mat, part, joint, faceCanvas, rr, makeAudifonos, sujetar };
}
