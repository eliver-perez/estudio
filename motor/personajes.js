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
  // Proporciones opcionales: piernas (largo, 1 = normal), cuelloLargo (metros de más o de menos), cabezaForma [ancho, alto, fondo].
  const L = o.piernas ?? 1, Ly = (v) => L === 1 ? v : v * L, cl = o.cuelloLargo ?? 0, forma = o.cabezaForma;
  if (L !== 1) { R.cadera = 0.72 * L; R.muslo = 0.36 * L; }
  R.alturaCabeza = o.piernas || o.cuelloLargo || forma ? esc * (0.72 * L + 0.02 + 0.64 + 0.05 + cl + 0.31 * cab * (forma ? forma[1] : 1))
    : esc * (0.72 + 0.02 + 0.64 + 0.05 + 0.31 * cab);
  const hips = joint(root, [0, R.cadera ?? 0.72, 0]); R.hips = hips;
  const pants = o.polvo ? telaMat(o.pants, { polvo: true }) : mat(o.pants), shoe = mat(o.shoe, 0.7), skin = mat(o.skin, 0.55);
  const shirt = o.estampado || o.polvo ? telaMat(o.shirt, { ...o.estampado, polvo: o.polvo }) : mat(o.shirt, 0.7);
  R.legs = {};
  for (const s of [-1, 1]) {
    const hj = joint(hips, [s * o.legX, 0, 0]);
    part(hj, RB(o.legW, Ly(0.38), o.legW + 0.02, 0.05), pants, [0, Ly(-0.17), 0]);
    const kj = joint(hj, [0, Ly(-0.36), 0]);
    const pie = (dy) => L === 1 ? -0.36 + dy : -0.36 * L + dy;   // alturas desde la suela (la suela, en -0.36 × largo)
    part(kj, RB(o.legW - 0.01, Ly(0.3), o.legW + 0.01, 0.05), o.short ? skin : pants, [0, Ly(-0.13), 0]);
    part(kj, RB(o.legW + 0.03, 0.1, 0.32, 0.04), shoe, [0, L === 1 ? -0.31 : pie(0.05), 0.05]);
    if (o.short || o.calcetas != null) part(kj, RB(o.legW + 0.005, 0.07, o.legW + 0.025, 0.02), mat(o.calcetas ?? 0xf4f4f2, 0.8), [0, pie(0.125), 0]);
    if (o.botas) {   // botas de trabajo: caña hasta el tobillo y suela oscura
      part(kj, RB(o.legW + 0.035, 0.13, o.legW + 0.05, 0.04), shoe, [0, pie(0.145), 0]);
      part(kj, RB(o.legW + 0.05, 0.03, 0.335, 0.012), mat(o.suela ?? 0x3a2a1e, 0.8), [0, pie(0.015), 0.05]);
    }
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
  ropaTorso(R, spine, hips, o, shirt);
  // arms
  R.arms = {};
  for (const s of [-1, 1]) {
    const sh = joint(spine, [s * (o.torsoW / 2 + 0.085), 0.56, 0]);
    const brazo = part(sh, RB(0.17, 0.32, 0.18, 0.05), o.sleeveLong ? shirt : shirt, [0, -0.12, 0]);
    if (o.cuff) part(sh, RB(0.18, 0.04, 0.19, 0.015), mat(o.cuff, 0.5), [0, -0.27, 0]);
    const el = joint(sh, [0, -0.28, 0]);
    const ante = part(el, RB(0.145, 0.27, 0.155, 0.05), o.mangaLarga ? shirt : skin, [0, -0.12, 0]);
    if (o.brazoGrueso) { brazo.scale.set(o.brazoGrueso, 1, o.brazoGrueso); ante.scale.set(o.brazoGrueso, 1, o.brazoGrueso); }   // brazos más gruesos (1 = normal)
    if (o.mangaLarga) part(el, RB(0.155, 0.035, 0.165, 0.012), o.puno != null ? mat(o.puno, 0.6) : shirt, [0, -0.235, 0]);   // puño de la manga larga
    const wr = joint(el, [0, -0.26, 0]);
    part(wr, RB(0.15, 0.15, 0.15, 0.05), skin, [0, -0.06, 0.005]);
    R.arms[s] = { sh, el, wr };
    if (o.reloj != null && s === (o.relojLado ?? -1)) {   // reloj de pulsera (en la muñeca izquierda si no se dice otra)
      const banda = part(el, RB(0.16, 0.04, 0.17, 0.015), mat(o.reloj, 0.4), [0, -0.225, 0]);
      const caratula = part(el, RB(0.025, 0.075, 0.075, 0.012), mat(o.relojCara ?? 0xe8eef2, 0.25), [s * 0.083, -0.225, 0.0]);
      caratula.material.emissive = new THREE.Color(o.relojCara ?? 0xe8eef2); caratula.material.emissiveIntensity = 0.15;
      R.reloj = [banda, caratula];   // para quitárselo a media escena: for (const m of R.reloj) m.visible = false
    }
  }
  enManos(R, o);
  // head
  const neck = joint(spine, [0, 0.64, 0]); R.neck = neck;
  if (cl) part(neck, RB(0.18, Math.max(0.03, 0.08 + cl), 0.18, 0.015), skin, [0, Math.max(0.03, 0.08 + cl) / 2 - 0.02, 0]);   // cuello más largo o más corto
  else part(neck, RB(0.18, 0.08, 0.18, 0.03), skin, [0, 0.02, 0]);
  if (o.cuello != null) {  // cuello de playera polo: banda alrededor del cuello y dos solapas al frente
    const cm = mat(o.cuello, 0.7);
    part(spine, RB(0.3, 0.06, 0.28, 0.025), cm, [0, 0.655, 0]);
    for (const s of [-1, 1]) { const f = part(spine, RB(0.11, 0.075, 0.025, 0.012), cm, [s * 0.065, 0.62, o.torsoD / 2 + 0.005]); f.rotation.z = s * 0.45; }
  }
  const head = joint(neck, [0, cl ? 0.05 + cl : 0.05, 0]); R.head = head;
  if (forma) head.scale.set(cab * forma[0], cab * forma[1], cab * forma[2]);   // cabeza más ancha, más alta o más angosta
  else if (cab !== 1) head.scale.setScalar(cab);
  R.face = faceCanvas(256, 256);
  const fm = new THREE.MeshStandardMaterial({ map: R.face.t, roughness: 0.55 });
  const coronilla = o.peinado === 'calvo' ? skin : mat(o.hair, 0.8);   // calvo: la tapa de la cabeza es piel
  const hm = new THREE.Mesh(RB(0.62, 0.62, 0.6, o.redondez ?? 0.1), [skin, skin, coronilla, skin, fm, skin]);   // redondez: 0.04 cuadrada, 0.17 redonda
  hm.position.y = 0.31; hm.castShadow = hm.receiveShadow = true; head.add(hm); R.cabezaMalla = hm;
  if (o.mandibula) part(head, RB(o.mandibula, 0.24, 0.585, 0.05), skin, [0, 0.12, -0.005]);   // mandíbula marcada (su ancho, ~0.66)
  if (o.nariz) nariz(head, o);
  else part(head, RB(0.09, 0.1, 0.08, 0.03), mat(o.nose, 0.55), [0, 0.27, 0.32]);
  if (o.orejas) for (const s of [-1, 1]) {   // orejas más grandes (1 = normal), un poco separadas de la cabeza
    const k = o.orejas, e = part(head, RB(0.05, 0.12 * k, 0.09 * k, 0.02), skin, [s * (0.325 + 0.05 * (k - 1)), 0.3, -0.01]); e.rotation.y = s * 0.75 * (k - 1);
  } else for (const s of [-1, 1]) part(head, RB(0.05, 0.12, 0.09, 0.02), skin, [s * 0.32, 0.3, 0]);
  if (o.aretes != null) for (const s of [-1, 1]) {   // aretes chicos en el lóbulo
    const a = part(head, new THREE.SphereGeometry(0.019, 16, 12), new THREE.MeshStandardMaterial({ color: o.aretes, roughness: 0.25, metalness: 0.6 }), [s * 0.347, 0.238, 0.012]);
    a.castShadow = false;
  }
  if (o.peinado) peinado(head, o);
  else part(head, RB(0.64, 0.14, 0.5, 0.05), mat(o.hair, 0.85), [0, 0.5, -0.08]);
  if (o.lentes === 'sol') R.lentesSol = lentesSol(head, o);
  else if (o.lentes) lentes(head, o);
  if (o.banda != null) part(head, RB(0.645, 0.075, 0.625, 0.03), mat(o.banda, 0.85), [0, 0.5, 0]);   // banda en la frente (un anillo alrededor de la cabeza)
  if (o.gorra) R.gorra = gorra(head, o.gorra);
  if (o.beard) {
    R.beard = faceCanvas(256, 128);
    const bm = new THREE.MeshStandardMaterial({ map: R.beard.t, roughness: 0.9 }), bs = mat(o.beardC, 0.9);
    const b = new THREE.Mesh(RB(0.66, 0.27, 0.64, 0.08), [bs, bs, bs, bs, bm, bs]); b.position.set(0, 0.1, 0.005); b.castShadow = true; head.add(b);
  }
  // hard hat
  const hat = joint(head, [0, 0.6, 0]); R.hat = hat;  // sin casco queda vacío (la animación lo sigue usando)
  if (o.casco === 'moto') R.cascoMoto = cascoMoto(R, head, o);
  else if (o.casco !== false) {
    const hc = new THREE.MeshPhysicalMaterial({ color: o.hat, roughness: 0.3, clearcoat: 0.6 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hc); dome.scale.set(1, 0.62, 1.04); dome.castShadow = true; hat.add(dome);
    part(hat, RB(0.76, 0.04, 0.82, 0.02), hc, [0, 0.005, 0.05]);
    part(hat, RB(0.07, 0.03, 0.6, 0.012), hc, [0, 0.205, 0]);
  }
  if (o.audifonos) {   // audífonos puestos desde el principio (hijos de la cabeza); para quitárselos: scene.attach(R.audifonos.root) y sujetar()
    const a = makeAudifonos({ ...o.audifonos, para: R });
    a.ancla.add(a.root); a.root.position.set(0, 0, 0); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1);
  }
  return R;
}

// Peinados hechos de bloques redondeados, en coordenadas de la cabeza (cubo de 0.62: x ±0.31, y 0–0.62, z ±0.30).
function peinado(head, o) {
  const hm = mat(o.hair, 0.85);
  const P = (w, h, d, pos, rot = [0, 0, 0], r = 0.05, m = hm) => { const x = part(head, RB(w, h, d, r), m, pos); x.rotation.set(...rot); return x; };
  const tipo = o.peinado;
  if (PEINADOS_NUEVOS[tipo]) return PEINADOS_NUEVOS[tipo](P, hm, head, o);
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

// ---------- ropa, accesorios y peinados opcionales (mundo taquería y los que vengan) ----------
// Ninguno se construye si el personaje no lo pide: los personajes de siempre salen idénticos.
const azar = (semilla) => { let s = semilla >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };   // determinista
const hexDe = (c) => '#' + new THREE.Color(c).getHexString();
const mezclaColor = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
const frenteDe = (o, y) => o.torsoD / 2 + (o.belly && y < 0.4 ? 0.045 : 0);   // el frente del torso a esa altura (con panza, más adelante)

// Tela con estampado: { tipo: 'cuadros', colores: [franja, línea] } · { tipo: 'lunares', color, radio } · { tipo: 'rayas', color, rayas, ancho }
// (rayas verticales sobre el color de la camisa) · polvo: true (manchas de cemento)
function telaMat(color, op = {}) {
  const c = faceCanvas(256, 256), g = c.g, rnd = azar(op.semilla ?? 7);
  g.fillStyle = hexDe(color); g.fillRect(0, 0, 256, 256);
  if (op.tipo === 'cuadros') {
    const [a, b] = op.colores ?? ['#222222', '#e8dcc0'];
    g.globalAlpha = 0.5; g.fillStyle = a; for (let i = 0; i < 256; i += 64) { g.fillRect(i, 0, 30, 256); g.fillRect(0, i, 256, 30); }
    g.globalAlpha = 0.55; g.fillStyle = b; for (let i = 0; i < 256; i += 64) { g.fillRect(i + 44, 0, 5, 256); g.fillRect(0, i + 44, 256, 5); }
    g.globalAlpha = 1;
  } else if (op.tipo === 'rayas') {   // rayas verticales (jersey): op.color de la raya, op.rayas por cada 256 px de tela, op.ancho (0–1 del periodo)
    const n = op.rayas ?? 8, P = 256 / n, a = P * (op.ancho ?? 0.42);
    g.fillStyle = op.color ?? '#1b2a4a'; for (let i = 0; i < n; i++) g.fillRect(i * P + (P - a) / 2, 0, a, 256);
  } else if (op.tipo === 'lunares') {
    g.fillStyle = op.color ?? '#ffffff';
    for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 * 16; x < 256; x += 32) { g.beginPath(); g.arc(x + 8, y + 8, op.radio ?? 5, 0, 7); g.fill(); }
  }
  if (op.polvo) {   // polvo de cemento: manchas grandes y deslavadas, y salpicado fino
    for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(214,210,200,${0.08 + rnd() * 0.1})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 20 + rnd() * 26, 12 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(228,224,214,${0.3 + rnd() * 0.45})`; const w = 1 + rnd() * 2.2; g.fillRect(rnd() * 256, rnd() * 256, w, w); }
  }
  c.t.wrapS = c.t.wrapT = THREE.RepeatWrapping; c.t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: c.t, roughness: op.polvo ? 0.9 : 0.72 });
}

// Lo que va sobre el torso y la cadera: cadena, cuello en V (jersey), corbata, gafete, capucha, mandil, falda y mochila.
function ropaTorso(R, spine, hips, o, shirt) {
  const D = o.torsoD / 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (o.cuelloV) {   // cuello en V de jersey: [color de afuera, color de adentro]; adentro del V se ve la piel
    const [ca, cb] = o.cuelloV, ma = mat(ca, 0.55), mb = mat(cb, 0.55);
    part(spine, RB(0.3, 0.055, 0.28, 0.025), ma, [0, 0.655, 0]);
    const tri = new THREE.Shape([new THREE.Vector2(-0.095, 0.632), new THREE.Vector2(0.095, 0.632), new THREE.Vector2(0, 0.5)]);
    const piel = new THREE.Mesh(new THREE.ShapeGeometry(tri), mat(o.skin, 0.55)); piel.position.z = D + 0.004; spine.add(piel);
    for (const s of [-1, 1]) {
      const a = part(spine, RB(0.032, 0.17, 0.018, 0.006), ma, [s * 0.068, 0.567, D + 0.008]); a.rotation.z = -s * 0.64;
      const b = part(spine, RB(0.016, 0.15, 0.018, 0.005), mb, [s * 0.052, 0.567, D + 0.011]); b.rotation.z = -s * 0.64;
    }
  }
  if (o.cadena != null) {   // cadena delgada alrededor del cuello, que cae sobre el pecho
    const pts = [V(-0.13, 0.648, -0.02), V(-0.13, 0.645, D - 0.07), V(-0.12, 0.612, D - 0.014), V(-0.07, 0.53, D + 0.011), V(0, 0.495, D + 0.013),
      V(0.07, 0.53, D + 0.011), V(0.12, 0.612, D - 0.014), V(0.13, 0.645, D - 0.07), V(0.13, 0.648, -0.02), V(0, 0.652, -0.11)];
    part(spine, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.0105, 8, true), new THREE.MeshStandardMaterial({ color: o.cadena, roughness: 0.28, metalness: 0.65 }));
  }
  if (o.corbata != null) {   // corbata: nudo, hoja y punta
    const m = mat(o.corbata, 0.5), z = frenteDe(o, 0.3) + 0.012;
    part(spine, RB(0.07, 0.06, 0.03, 0.012), m, [0, 0.605, D + 0.014]);
    part(spine, RB(0.085, 0.3, 0.018, 0.008), m, [0, 0.43, z]);
    part(spine, RB(0.06, 0.06, 0.018, 0.005), m, [0, 0.28, z]).rotation.z = Math.PI / 4;
  }
  if (o.gafete != null) {   // gafete de trabajo con pinza, del lado izquierdo del pecho
    const x = -o.torsoW * 0.27, z = D + 0.008;
    part(spine, RB(0.095, 0.125, 0.012, 0.01), mat(0xf6f6f2, 0.5), [x, 0.44, z]);
    part(spine, RB(0.095, 0.03, 0.014, 0.008), mat(o.gafete, 0.5), [x, 0.49, z + 0.001]);
    part(spine, RB(0.035, 0.04, 0.014, 0.006), mat(0xb9c4cc, 0.5), [x, 0.425, z + 0.002]);
  }
  if (o.capucha) {   // capucha doblada detrás del cuello, cordones al frente y bolsa de canguro
    part(spine, RB(o.torsoW * 0.8, 0.15, 0.2, 0.07), shirt, [0, 0.615, -D + 0.015]);
    const cord = mat(o.cordones ?? 0xf2f0ea, 0.6);
    for (const s of [-1, 1]) part(spine, RB(0.016, 0.15, 0.016, 0.006), cord, [s * 0.065, 0.5, D + 0.01]);
    const bolsa = o.estampado ? shirt : mat(mezclaColor(o.shirt, 0x000000, 0.12), 0.72);
    part(spine, RB(o.torsoW * 0.6, 0.15, 0.024, 0.02), bolsa, [0, 0.14, frenteDe(o, 0.14) + 0.006]);
  }
  if (o.mandil != null) {   // mandil: peto en el pecho, tiras al cuello, cinta en la cintura y faldón
    const m = mat(o.mandil, 0.82), F = frenteDe(o, 0.3);
    part(spine, RB(o.torsoW * 0.64, 0.42, 0.02, 0.01), m, [0, 0.31, F + 0.008]);
    for (const s of [-1, 1]) part(spine, RB(0.03, 0.12, 0.015, 0.005), m, [s * 0.11, 0.565, D + 0.004]);
    part(spine, RB(o.torsoW + 0.02, 0.035, o.torsoD + 0.02, 0.012), m, [0, 0.085, 0]);
    // faldón: cuelga de la cintura y sigue al muslo que va más adelante; abajo de la rodilla cuelga derecho (ver animHuman)
    const ancho = Math.min(o.torsoW * 0.82, 2 * o.legX + o.legW + 0.12);
    const f = joint(hips, [0, 0.12, Math.max(F, (o.legW + 0.02) / 2) + 0.014]);
    part(f, RB(ancho, 0.38, 0.02, 0.01), m, [0, -0.19, 0]);
    const d = joint(f, [0, -0.38, 0]); part(d, RB(ancho, 0.12, 0.02, 0.01), m, [0, -0.055, 0]);
    (R.faldones ??= []).push({ j: f, doblez: d, modo: 'min' });
  }
  if (o.falda) {   // falda o vestido: cono suave alrededor de las piernas, que se dobla sobre los muslos al sentarse
    const fa = o.falda, m = fa.color != null ? mat(fa.color, 0.75) : shirt.clone(), largo = fa.largo ?? 0.42;
    const rx = o.legX + o.legW / 2 + 0.05, rz = (o.legW + 0.02) / 2 + 0.06;
    const geo = new THREE.CylinderGeometry(1, 1.32, largo, 28, 1, true); geo.translate(0, -largo / 2, 0);
    const j = joint(hips, [0, 0.07, 0]);
    const cono = part(j, geo, m); cono.scale.set(rx, 1, rz); cono.material.side = THREE.DoubleSide;
    (R.faldones ??= []).push({ j, modo: 'media' });
  }
  if (o.mochila) {   // mochila a la espalda: 'escolar' (con bolsa al frente) o 'termica' (caja de reparto); tirantes por los hombros
    const mo = o.mochila, m = mat(mo.color, 0.7), m2 = mat(mo.detalle ?? mezclaColor(mo.color, 0x000000, 0.35), 0.75);
    if (mo.tipo === 'termica') {
      const W = 0.52, H = 0.52, P = 0.42, y = 0.37, z = -(D + P / 2 + 0.01);
      part(spine, RB(W, H, P, 0.05), m, [0, y, z]);
      part(spine, RB(W + 0.012, 0.045, P + 0.012, 0.02), m2, [0, y + H / 2 - 0.07, z]);                 // cierre de la tapa
      part(spine, RB(W + 0.008, 0.03, P + 0.008, 0.012), mat(0xdfe4e8, 0.3), [0, y - 0.1, z]);          // franja reflejante
      part(spine, RB(0.2, 0.05, 0.03, 0.015), m2, [0, y + H / 2 + 0.012, z]);                          // asa
    } else {
      const W = 0.42, H = 0.46, P = 0.22, y = 0.36, z = -(D + P / 2 + 0.005);
      part(spine, RB(W, H, P, 0.06), m, [0, y, z]);
      part(spine, RB(W * 0.74, 0.18, 0.07, 0.03), m2, [0, y - 0.09, z - P / 2 - 0.02]);
    }
    for (const s of [-1, 1]) {
      part(spine, RB(0.065, 0.035, o.torsoD - 0.04, 0.012), m2, [s * 0.13, 0.643, -0.02]);
      const dg = part(spine, RB(0.065, 0.1, 0.03, 0.012), m2, [s * 0.13, 0.6, D - 0.03]); dg.rotation.x = -0.75;
      const bajo = o.belly ? 0.42 : 0.3;
      part(spine, RB(0.06, 0.57 - bajo, 0.02, 0.008), m2, [s * 0.13, (0.57 + bajo) / 2, D + 0.006]);
    }
  }
}

// Cosas en la mano: celular, botella de agua, bolsa y paquete de tortillas (estos dos cuelgan derechos, ver animHuman). R.celular,
// R.botella, R.bolsa y R.tortillas
// quedan a la mano de la coreografía (por ejemplo, .visible = false).
function enManos(R, o) {
  const mano = (v) => (v === -1 || v?.lado === -1 ? -1 : 1);
  if (o.celular != null) {
    const g = joint(R.arms[mano(o.celular)].wr, [0, -0.1, 0.045]);
    part(g, RB(0.08, 0.155, 0.016, 0.014), mat(o.celular?.color ?? 0x1c1d22, 0.35));
    const p = part(g, RB(0.068, 0.135, 0.004, 0.008), new THREE.MeshStandardMaterial({ color: 0x0c1626, emissive: 0x7cc4ff, emissiveIntensity: 0.6, roughness: 0.3 }), [0, 0, 0.009]);
    p.castShadow = false; g.rotation.x = -0.25; R.celular = g;
  }
  if (o.botella != null) {
    const g = joint(R.arms[mano(o.botella)].wr, [0, -0.07, 0.02]); g.rotation.x = Math.PI / 2 - 0.25;
    part(g, new THREE.CylinderGeometry(0.042, 0.042, 0.2, 20), new THREE.MeshPhysicalMaterial({ color: o.botella?.color ?? 0x8fd3ff, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.72 }), [0, 0.02, 0]);
    part(g, new THREE.CylinderGeometry(0.045, 0.045, 0.06, 20), mat(o.botella?.etiqueta ?? 0x2f80ed, 0.5), [0, 0.0, 0]);
    part(g, new THREE.CylinderGeometry(0.026, 0.03, 0.04, 16), mat(o.botella?.tapa ?? 0xf4f4f2, 0.4), [0, 0.14, 0]);
    R.botella = g;
  }
  if (o.bolsa != null) {   // bolsa grande colgada de la mano, de lado (la cara ancha mira hacia afuera)
    const b = o.bolsa, g = joint(R.arms[mano(b)].wr, [0, -0.085, 0.0]), m = mat(b.color ?? 0xc9963f, 0.6);
    part(g, RB(0.15, 0.3, 0.4, 0.05), m, [0, -0.26, 0]);
    part(g, RB(0.155, 0.05, 0.405, 0.02), mat(b.detalle ?? mezclaColor(b.color ?? 0xc9963f, 0x000000, 0.3), 0.6), [0, -0.16, 0]);
    for (const dz of [-0.07, 0.07]) { const a = part(g, new THREE.TorusGeometry(0.075, 0.012, 8, 20, Math.PI), m, [0, -0.115, dz]); a.rotation.y = Math.PI / 2; a.scale.set(1, 1.2, 1); }
    (R.colgantes ??= []).push(g); R.bolsa = g;
  }
  if (o.tortillas != null) {   // paquete de tortillas envuelto en papel de estraza, agarrado del centro (queda derecho, de canto)
    const b = o.tortillas, g = joint(R.arms[mano(b)].wr, [0, -0.1, 0.0]), papel = mat(b.color ?? 0xa97a45, 0.85);
    const disco = (r, h) => new THREE.CylinderGeometry(r, r, h, 28);
    const p = part(g, disco(0.105, 0.075), papel, [0, -0.05, 0]); p.rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) { const d = part(g, disco(0.085, 0.006), mat(mezclaColor(b.color ?? 0xa97a45, 0x000000, 0.15), 0.9), [sx * 0.039, -0.05, 0]); d.rotation.z = Math.PI / 2; }   // los dobleces del papel
    const cinta = part(g, new THREE.TorusGeometry(0.106, 0.005, 6, 32), mat(b.cinta ?? 0xf2efe6, 0.7), [0, -0.05, 0]); cinta.rotation.y = Math.PI / 2;
    (R.colgantes ??= []).push(g); R.tortillas = g;
  }
}

// Lentes de sol deportivos: armazón envolvente y mica de espejo de colores. R.lentesSol es el grupo (se pueden quitar con .visible).
function lentesSol(head, o) {
  const g = new THREE.Group(); head.add(g);
  const marco = mat(o.lentesC ?? 0x17171b, 0.35), ey = 0.29, z = 0.334;
  const c = faceCanvas(128, 64), x = c.g, gr = x.createLinearGradient(0, 0, 128, 64);
  gr.addColorStop(0, o.micaA ?? '#ff3b2f'); gr.addColorStop(0.55, o.micaB ?? '#ff9f1c'); gr.addColorStop(1, o.micaC ?? '#2f6fe0');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 64);
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(20, 0); x.lineTo(44, 0); x.lineTo(24, 64); x.lineTo(0, 64); x.fill(); c.t.needsUpdate = true;
  const mica = new THREE.MeshPhysicalMaterial({ map: c.t, roughness: 0.1, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  for (const s of [-1, 1]) {
    const l = part(g, RB(0.165, 0.118, 0.022, 0.04), mica, [s * 0.126, ey, z]); l.rotation.y = s * 0.12;
    const V = (xx, yy, zz) => new THREE.Vector3(s * xx, yy, zz), y = ey + 0.045;
    part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.2, y, z - 0.01), V(0.262, y, 0.29), V(0.304, y, 0.24), V(0.317, y, 0.15), V(0.318, y - 0.01, 0.03)]), 24, 0.012, 8, false), marco);
  }
  part(g, RB(0.43, 0.028, 0.034, 0.012), marco, [0, ey + 0.063, z + 0.004]);   // barra de arriba
  part(g, RB(0.05, 0.028, 0.02, 0.008), marco, [0, ey + 0.035, z + 0.03]);     // puente sobre la nariz
  return g;
}

// Gorra: { color, visera (color), alReves: true }. R.gorra es el grupo.
function gorra(head, op) {
  const g = new THREE.Group(); head.add(g);
  const m = mat(op.color, 0.78), mv = mat(op.visera ?? op.color, 0.7);
  part(g, RB(0.685, 0.17, 0.665, 0.075), m, [0, 0.645, -0.005]);
  part(g, RB(0.09, 0.035, 0.09, 0.016), mv, [0, 0.733, -0.005]);
  part(g, RB(0.5, 0.03, 0.26, 0.014), mv, [0, 0.578, 0.43]).rotation.x = 0.1;
  if (op.alReves) g.rotation.y = Math.PI;
  return g;
}

// Casco de moto abierto (casco: 'moto', color hat): copa, nuca y laterales sobre las orejas; la cara queda libre.
// Visera transparente: R.visera.rotation.x = -1.15 la deja levantada (así viene, visera: 1) y 0 la baja frente a la cara.
function cascoMoto(R, head, o) {
  const g = new THREE.Group(); head.add(g);
  const m = new THREE.MeshPhysicalMaterial({ color: o.hat ?? 0xf2f2f2, roughness: 0.32, clearcoat: 0.7 });
  const forro = mat(0x1e1e24, 0.85);
  part(g, RB(0.8, 0.26, 0.78, 0.125), m, [0, 0.64, -0.02]);
  part(g, RB(0.8, 0.56, 0.2, 0.09), m, [0, 0.38, -0.31]);
  for (const s of [-1, 1]) {
    part(g, RB(0.11, 0.5, 0.48, 0.07), m, [s * 0.345, 0.38, -0.15]);
    part(g, RB(0.02, 0.44, 0.05, 0.008), forro, [s * 0.3, 0.37, 0.07]);                       // orilla acolchada junto a la cara
    part(g, new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), mat(0x2a2a30, 0.4), [s * 0.404, 0.44, 0.0]).rotation.z = Math.PI / 2;   // botón de la visera
    part(g, RB(0.018, 0.22, 0.018, 0.006), forro, [s * 0.3, 0.1, 0.02]).rotation.x = 0.35;     // barbiquejo
  }
  if (o.cascoFranja != null) part(g, RB(0.81, 0.05, 0.79, 0.025), mat(o.cascoFranja, 0.4), [0, 0.6, -0.02]);
  const piv = joint(g, [0, 0.44, 0]);
  const vis = part(piv, RB(0.66, 0.36, 0.022, 0.05), new THREE.MeshPhysicalMaterial({ color: o.viseraC ?? 0xa9cfee, roughness: 0.05, transparent: true, opacity: 0.38, clearcoat: 1 }), [0, 0, 0.425]);
  vis.castShadow = false;
  piv.rotation.x = -1.15 * (o.visera ?? 1);
  R.visera = piv;
  return g;
}

// Nariz: 'ancha' | 'larga' | 'chica' | 'redonda' (color: nose; una nariz roja es solo otro color)
function nariz(head, o) {
  const m = mat(o.nose, 0.55);
  if (o.nariz === 'redonda') { const b = part(head, new THREE.SphereGeometry(0.062, 24, 16), m, [0, 0.25, 0.322]); b.scale.set(1.05, 0.95, 0.85); return; }
  const [w, h, d, y] = { ancha: [0.13, 0.085, 0.085, 0.258], larga: [0.075, 0.155, 0.105, 0.245], chica: [0.062, 0.065, 0.06, 0.27] }[o.nariz] ?? [0.09, 0.1, 0.08, 0.27];
  part(head, RB(w, h, d, 0.028), m, [0, y, 0.28 + d / 2]);
}

// Peinados nuevos (no tocan los de siempre). P(w, h, d, pos, rot, r, material) pone un bloque en la cabeza.
const PEINADOS_NUEVOS = {
  // rapado: arriba muy corto y los lados rebajados (un tono entre el pelo y la piel)
  rapado: (P, hm, head, o) => {
    const fade = mat(mezclaColor(o.hair, o.skin, o.rapadoMezcla ?? 0.5), 0.9);
    P(0.636, 0.24, 0.56, [0, 0.47, -0.035], [0, 0, 0], 0.09, fade);
    P(0.648, 0.1, 0.618, [0, 0.618, -0.006], [0, 0, 0], 0.045);
    P(0.44, 0.04, 0.05, [0, 0.582, 0.296], [0, 0, 0], 0.018);          // línea del pelo al frente
  },
  // calvo: la coronilla es piel; queda pelo en la nuca y en los lados, y dos pelitos parados al frente
  calvo: (P) => {
    P(0.66, 0.3, 0.1, [0, 0.4, -0.27]);
    for (const s of [-1, 1]) P(0.06, 0.2, 0.44, [s * 0.325, 0.44, -0.05], [0, 0, 0], 0.025);
    P(0.025, 0.07, 0.025, [-0.02, 0.655, 0.16], [0.2, 0, 0.25], 0.01); P(0.025, 0.06, 0.025, [0.015, 0.65, 0.17], [0.2, 0, -0.3], 0.01);
  },
  // chongo: raya en medio, pelo hasta las orejas y un chongo arriba atrás
  chongo: (P, hm, head) => {
    P(0.67, 0.13, 0.65, [0, 0.6, -0.005], [0, 0, 0], 0.06);
    P(0.66, 0.4, 0.1, [0, 0.42, -0.27]);
    for (const s of [-1, 1]) P(0.05, 0.27, 0.5, [s * 0.326, 0.46, -0.04], [0, 0, 0], 0.02);
    P(0.32, 0.09, 0.07, [-0.15, 0.565, 0.3], [0, 0, 0.13], 0.035); P(0.32, 0.09, 0.07, [0.15, 0.565, 0.3], [0, 0, -0.13], 0.035);
    const b = part(head, new THREE.SphereGeometry(0.17, 28, 20), hm, [0, 0.74, -0.15]); b.scale.set(1, 0.82, 1);
  },
  // hongo: corte de casquete con fleco recto
  hongo: (P) => {
    P(0.69, 0.15, 0.67, [0, 0.6, 0], [0, 0, 0], 0.07);
    P(0.69, 0.42, 0.11, [0, 0.43, -0.29]);
    for (const s of [-1, 1]) P(0.07, 0.28, 0.6, [s * 0.34, 0.49, 0], [0, 0, 0], 0.03);
    P(0.68, 0.12, 0.08, [0, 0.525, 0.31], [0, 0, 0], 0.04);
  },
  // coleta: cola de caballo con liga (color monoC) y fleco de lado
  coleta: (P, hm, head, o) => {
    P(0.67, 0.13, 0.65, [0, 0.6, -0.005], [0, 0, 0], 0.06);
    P(0.66, 0.38, 0.1, [0, 0.43, -0.27]);
    for (const s of [-1, 1]) P(0.05, 0.24, 0.48, [s * 0.325, 0.47, -0.05], [0, 0, 0], 0.02);
    P(0.42, 0.1, 0.07, [-0.1, 0.565, 0.3], [0, 0, 0.16], 0.035); P(0.26, 0.08, 0.07, [0.2, 0.585, 0.3], [0, 0, -0.05], 0.03);
    part(head, new THREE.CylinderGeometry(0.065, 0.065, 0.05, 20), mat(o.monoC ?? 0xff5d73, 0.5), [0, 0.55, -0.35]).rotation.x = Math.PI / 2;
    P(0.16, 0.42, 0.13, [0, 0.36, -0.42], [0.3, 0, 0], 0.06);
  },
};

// Ojeras y arrugas (arrugas: 'ojos' patas de gallo, 'frente' líneas en la frente, 'todas')
function marcasCara(g, o, OJOS, ey, k) {
  g.lineCap = 'round';
  for (const [i, ex0] of OJOS.entries()) {
    const cx = ex0 + 20, ext = i ? 1 : -1, y = ey + 22;
    if (o.ojeras) { g.strokeStyle = 'rgba(105,55,95,0.38)'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 17 * k, y + 24 * k); g.quadraticCurveTo(cx, y + 33 * k, cx + 17 * k, y + 24 * k); g.stroke(); }
    if (o.arrugas === 'ojos' || o.arrugas === 'todas') {
      const xo = cx + ext * (20 * k + 5); g.strokeStyle = 'rgba(90,45,30,0.42)'; g.lineWidth = 2.6;
      for (const [dx, dy] of [[12, -7], [14, 0], [11, 7]]) { g.beginPath(); g.moveTo(xo, y + dy * 0.3); g.lineTo(xo + ext * dx, y + dy); g.stroke(); }
    }
  }
  if (o.arrugas === 'frente' || o.arrugas === 'todas') {
    g.strokeStyle = 'rgba(90,45,30,0.35)'; g.lineWidth = 3;
    for (const y of [50, 63]) { g.beginPath(); g.moveTo(84, y + 3); g.quadraticCurveTo(128, y - 4, 172, y + 3); g.stroke(); }
  }
}

// Vello dibujado en la cara: bigote: 'ligero' | 'grueso' y perilla: true (color barbaHex, o el de las cejas)
const BARBA_DIAS = new Map();
function velloCara(g, o, st) {
  if (o.barbaDias) {   // barba de días: puntitos en la quijada, el bigote y la barbilla (siempre los mismos)
    let pts = BARBA_DIAS.get(o);
    if (!pts) {
      const rnd = azar(31); pts = [];
      while (pts.length < 900) { const x = 14 + rnd() * 228, y = 150 + rnd() * 106; if (y > 172 || x < 52 || x > 204) pts.push([x, y, 1 + rnd() * 1.6]); }
      BARBA_DIAS.set(o, pts);
    }
    g.fillStyle = o.barbaHex ?? o.browHex; g.globalAlpha = o.barbaDias === true ? 0.32 : o.barbaDias;
    for (const [x, y, r] of pts) g.fillRect(x, y, r, r);
    g.globalAlpha = 1;
  }
  g.fillStyle = o.barbaHex ?? o.browHex;
  if (o.bigote === 'grueso') {   // bigote de herradura: tupido y con las puntas hacia abajo
    rr(g, 84, 166, 88, 20, 9); rr(g, 80, 172, 17, 30, 8); rr(g, 159, 172, 17, 30, 8);
  } else if (o.bigote) { g.globalAlpha = 0.85; rr(g, 101, 176, 54, 7, 3.5); rr(g, 97, 179, 10, 8, 4); rr(g, 149, 179, 10, 8, 4); g.globalAlpha = 1; }
  if (o.perilla) {   // perilla delgada: bajo el labio y en la barbilla
    rr(g, 120, 213, 16, 7, 3);
    g.beginPath(); g.moveTo(111, 226); g.quadraticCurveTo(128, 219, 145, 226); g.lineTo(138, 244); g.quadraticCurveTo(128, 248, 118, 244); g.closePath(); g.fill();
  }
}

// Atuendos del elenco: spec.atuendos = { jersey: {…}, sol: {…} }. conAtuendo(spec, 'jersey') o (spec, ['jersey', 'sol'])
// devuelve la ficha con esos cambios encima (un valor null quita la opción). Lo usa player.html con episodio.json → atuendos.
function conAtuendo(spec, nombres) {
  let o = { ...spec };
  for (const n of [].concat(nombres ?? [])) {
    const a = spec.atuendos?.[n];
    if (!a) throw new Error(`Atuendo desconocido «${n}» (hay: ${Object.keys(spec.atuendos ?? {}).join(', ') || 'ninguno'})`);
    o = { ...o, ...a };
  }
  return o;
}

// cara roja: la cabeza, la mandíbula y las orejas (un material propio, que se crea la primera vez) se tiñen como la cara
const ROJO_PIEL = new THREE.Color(0xd8342a);
function pielRoja(R, k) {
  const hm = R.cabezaMalla; if (!hm) return;
  if (!R._pielRoja) {
    const base = hm.material[0], m = base.clone(); R._pielRoja = { m, base: base.color.clone() };
    R.head.traverse((o) => {   // la cabeza, la mandíbula y las orejas (no las manos ni el cuello)
      if (!o.isMesh) return;
      if (Array.isArray(o.material)) o.material = o.material.map((x) => x === base ? m : x); else if (o.material === base) o.material = m;
    });
  }
  R._pielRoja.m.color.copy(R._pielRoja.base).lerp(ROJO_PIEL, 0.62 * Math.min(1, k));
}
// gotas de sudor de caricatura: aparecen más mientras más sudor, resbalan y se desvanecen (dependen solo de t)
const GOTAS = [[30, 58], [222, 66], [58, 34], [196, 40], [24, 118], [230, 126], [92, 28], [164, 30]];
function gotasSudor(g, k, t) {
  const n = Math.ceil(Math.min(1, k) * GOTAS.length);
  for (let i = 0; i < n; i++) {
    const [x, y0] = GOTAS[i], u = (t * 0.55 + i * 0.37) % 1, y = y0 + u * 46, a = Math.min(1, u * 5) * (1 - Math.max(0, (u - 0.75) * 4)), r = 6 + (i % 3);
    g.globalAlpha = a; g.fillStyle = 'rgba(200,236,255,0.95)'; g.strokeStyle = 'rgba(70,130,180,0.9)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x, y - r * 1.6); g.quadraticCurveTo(x + r, y + r * 0.2, x, y + r); g.quadraticCurveTo(x - r, y + r * 0.2, x, y - r * 1.6); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * 0.3, y, r * 0.28, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function drawHumanFace(R, st) {
  const g = R.face.g, o = R.o; g.fillStyle = o.skinHex; g.fillRect(0, 0, 256, 256);
  // rojo (0–1, opcional): la cara se pone roja (salsa que pica, coraje, vergüenza); también los lados de la cabeza
  if (st.rojo > 0 || R._pielRoja) pielRoja(R, st.rojo ?? 0);
  if (st.rojo > 0) { g.fillStyle = `rgba(222,44,34,${0.62 * Math.min(1, st.rojo)})`; g.fillRect(0, 0, 256, 256); }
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
  // parpado: párpado base (0–1, ojos entrecerrados); ojosY: altura (px, + abajo); ojosSep: separación (px, − juntos); pupila: tamaño
  const lid = o.parpado != null ? Math.max(st.lid, o.parpado) : st.lid;
  const ey = o.ojosY ? 112 + o.ojosY : 112, eh = 44 * (1 - st.blink) * (1 - lid * 0.5), px = st.lookX * 9, py = st.lookY * 6;
  const k = o.ojos ?? 1, ew = 40 * k, ekh = eh * k, pw = o.pupila ? 18 * k * o.pupila : 18 * k, ph = Math.min(ekh, o.pupila ? 26 * k * o.pupila : 26 * k);  // k: tamaño de ojos (1 = normal)
  const po = o.pupila ? 20 * k - pw / 2 : 11 * k;
  const OJOS = o.ojosSep ? [64 - o.ojosSep, 152 + o.ojosSep] : [64, 152];
  if (o.ojeras || o.arrugas) marcasCara(g, o, OJOS, ey, k);
  for (const ex0 of OJOS) {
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
      g.fillStyle = '#1a1210'; rr(g, ex + (o.pupila ? po : 11 * k) + px, ey + 22 - ph / 2 + py, pw, ph, 7 * k);
      g.fillStyle = '#ffffff'; rr(g, ex + (o.pupila ? po + 2 * k : 13 * k) + px, ey + 22 - ph / 2 + py + 3 * k, 6 * k, 6 * k, 3 * k);
    }
    if (o.pestanas) {  // párpado marcado (línea fina arriba) y dos pestañas en la esquina exterior
      const top = ey + 22 - ekh / 2;
      g.fillStyle = '#1a1210'; rr(g, ex + 2, top - 1.5, ew - 4, 3.5, 1.75);
      g.strokeStyle = '#1a1210'; g.lineWidth = 3.5; g.lineCap = 'round';
      for (const [dx, dy, lx, ly] of [[0, 3, 9, -5], [-6, 9, 10, -1]]) { g.beginPath(); g.moveTo(xo - ext * (6 + dx), top + dy - 2); g.lineTo(xo + ext * lx * 0.9, top + dy + ly - 2); g.stroke(); }
    }
    if (o.ojosCaidos) {   // ojos caídos: el párpado tapa la esquina de afuera, en diagonal
      const top = ey + 22 - ekh / 2, a = xo - ext * ew * 0.6;
      g.fillStyle = o.skinHex; g.beginPath(); g.moveTo(xo + ext * 3, top - 3); g.lineTo(a, top - 3); g.lineTo(xo + ext * 3, top + ekh * 0.5); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,20,15,0.6)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, top - 1); g.lineTo(xo + ext * 1, top + ekh * 0.48); g.stroke();
    }
  }
  // brows
  // cejas: suben solas si los ojos son más grandes; cejaAlta (px) las sube más; cejaCurva las dibuja en arco
  g.fillStyle = o.browHex;
  const by0 = ey - 10 - (k !== 1 ? 22 * (k - 1) : 0) - (o.cejaAlta ?? 0);
  // cejaTilt: inclinación base (+ preocupadas, − enojadas); cejaLargo: largo (1 = normal); cejaUnida: casi unidas al centro
  for (const [ex, s] of [[OJOS[0], -1], [OJOS[1], 1]]) {
    g.save(); g.translate(ex + 20, by0 - st.browY * 120); g.rotate(o.cejaTilt ? s * (st.browTilt + o.cejaTilt) : s * st.browTilt);
    if (o.cejaCurva) { g.strokeStyle = o.browHex; g.lineWidth = o.browThick; g.lineCap = 'round'; g.beginPath(); g.moveTo(-21, 2); g.quadraticCurveTo(0, -14, 21, 2); g.stroke(); }
    else if (o.cejaLargo) rr(g, -24 * o.cejaLargo, -6, 48 * o.cejaLargo, o.browThick, 5);
    else rr(g, -24, -6, 48, o.browThick, 5);
    g.restore();
  }
  if (o.cejaUnida) { g.globalAlpha = 0.7; rr(g, OJOS[0] + 40, by0 - st.browY * 120 - 4, OJOS[1] - OJOS[0] - 40, o.browThick * 0.55, 3); g.globalAlpha = 1; }
  if (o.lunar) { g.fillStyle = '#3b2418'; g.beginPath(); g.arc(o.lunar[0], o.lunar[1], 4.2, 0, 7); g.fill(); }
  if (o.bigote || o.perilla || o.barbaDias) velloCara(g, o, st);
  // bocaY: altura de la boca (px); labios: grosor de los labios (1 = normal); dientones: dos dientes de enfrente con la boca cerrada
  const bocaY = o.bocaY ? 198 + o.bocaY : 198;
  if (!o.beard) drawMouth(g, 128, bocaY, o.bocaAncha || o.labios ? { ...st, ancho: o.bocaAncha ?? 1, labios: o.labios } : st, '#5a1c16', o.skinHex);
  if (o.dientones && st.mouth === 0) {
    const y = bocaY + st.smile * 10 + 1; g.fillStyle = '#fbf8f0'; g.strokeStyle = '#5a1c16'; g.lineWidth = 2;
    for (const x of [115, 129]) { g.beginPath(); g.roundRect(x, y, 12, 14, 2); g.fill(); g.stroke(); }
  }
  if (st.sudor > 0) gotasSudor(g, st.sudor, st.t ?? 0);   // sudor (0–1, opcional): gotas que resbalan por la frente y las sienes
  R.face.t.needsUpdate = true;
  if (o.beard) {
    const b = R.beard.g; b.fillStyle = o.beardHex; b.fillRect(0, 0, 256, 128);
    b.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 60; i++) b.fillRect((i * 53) % 256, (i * 29) % 128, 4, 4);
    b.fillStyle = o.beardHex; rr(b, 70, 22, 116, 16, 8);  // mustache
    drawMouth(b, 128, 62, st, '#4a1712', o.beardHex);
    R.beard.t.needsUpdate = true;
  }
}
// cartoon mouth: line -> rounded rect opening; shapes 0 closed,1 small,2 mid,3 wide,4 'o',5 bostezo,6 mueca,7 silbido,8 trompita; smile bends the line
function drawMouth(g, cx, cy, st, inner, bg) {
  const shp = st.mouth, a = st.ancho ?? 1;  // ancho: boca más amplia (1 = normal)
  if (shp === 0) {
    g.strokeStyle = inner; g.lineWidth = st.labios ? 7 * st.labios : 7; g.lineCap = 'round'; g.beginPath();
    g.moveTo(cx - 30 * a, cy - st.smile * 8); g.quadraticCurveTo(cx, cy + st.smile * 12 * a, cx + 30 * a, cy - st.smile * 8); g.stroke();
    if (st.labios) {   // labios gruesos: el de abajo más claro, abultado
      g.strokeStyle = 'rgba(170,70,70,0.45)'; g.lineWidth = 5 * st.labios; g.beginPath();
      g.moveTo(cx - 20 * a, cy - st.smile * 6 + 5 * st.labios); g.quadraticCurveTo(cx, cy + st.smile * 12 * a + 8 * st.labios, cx + 20 * a, cy - st.smile * 6 + 5 * st.labios); g.stroke();
    }
    return;
  }
  if (shp === 5) {  // bostezo: boca muy abierta y alta, con la lengua abajo
    g.fillStyle = inner; g.beginPath(); g.ellipse(cx, cy + 4, 21 * a, 29, 0, 0, 7); g.fill();
    g.fillStyle = '#c8574d'; g.beginPath(); g.ellipse(cx, cy + 22, 13 * a, 8, 0, 0, 7); g.fill(); return;
  }
  if (shp === 6) {  // mueca («ups»): dientes apretados, boca ancha y chueca hacia abajo
    g.save(); g.translate(cx, cy + 2); g.rotate(-0.06);
    g.fillStyle = inner; rr(g, -37 * a, -14, 74 * a, 28, 9);
    g.fillStyle = '#f2ede6'; rr(g, -33 * a, -10, 66 * a, 20, 6);
    g.strokeStyle = inner; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-33 * a, 0); g.lineTo(33 * a, 0);
    for (const x of [-16, 0, 16]) { g.moveTo(x * a, -10); g.lineTo(x * a, 10); } g.stroke(); g.restore(); return;
  }
  if (shp === 7) {  // silbido («yo no fui»): una o chiquita, corrida a un lado
    g.fillStyle = inner; g.beginPath(); g.ellipse(cx + 10, cy, 9, 11, 0, 0, 7); g.fill(); return;
  }
  if (shp === 8) {  // trompita (beso): labios gruesos y fruncidos en un óvalo chico, con un hoyito al centro y pliegues
    const L = st.labios ?? 1;
    g.fillStyle = '#c4444a'; g.beginPath(); g.ellipse(cx, cy + 2, 17 * L, 15 * L, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,190,190,0.55)'; g.beginPath(); g.ellipse(cx - 3, cy - 4, 8 * L, 4.5 * L, -0.3, 0, 7); g.fill();
    g.fillStyle = inner; g.beginPath(); g.ellipse(cx, cy + 2, 4.5, 5.5, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(90,28,22,0.6)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
    for (const ang of [-2.2, -1.57, -0.95, 0.95, 1.57, 2.2]) { g.moveTo(cx + Math.cos(ang) * 7, cy + 2 + Math.sin(ang) * 7); g.lineTo(cx + Math.cos(ang) * 13 * L, cy + 2 + Math.sin(ang) * 12 * L); }
    g.stroke(); return;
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
  const esc = (para.escala ?? 1) * (para.o.cabeza ?? 1), f = para.o.cabezaForma;
  if (f) root.scale.set(esc * f[0], esc * f[1], esc * f[2]); else root.scale.setScalar(esc);   // a la medida de la cabeza (también si no es cúbica)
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
  return { makeHuman, drawHumanFace, drawMouth, makeClaude, drawClaudeFace, poseClaude, makeBocina, drawBocina, ESTADOS_BOCINA, RB, mat, part, joint, faceCanvas, rr, makeAudifonos, sujetar, conAtuendo };
}
