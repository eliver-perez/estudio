// Set del mundo «obra»: parque solar en construcción (filas de paneles, maquinaria, caseta, sierra al fondo),
// con su propia luz de tarde (cielo, mapa de entorno, niebla, sol con sombras y luz hemisférica).
// Convención: +z es el SUR (de donde viene el sol). La fila i=0 es la "fila 40" (la más cercana) y es la única bien orientada.
export function construirSet({ THREE, RoundedBoxGeometry, Sky, scene, renderer }) {
// ---------- luz y ambiente ----------
renderer.toneMappingExposure = 0.55;
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 24), THREE.MathUtils.degToRad(25));
const sky = new Sky(); sky.scale.setScalar(1000); scene.add(sky);
const su = sky.material.uniforms;
su.turbidity.value = 4; su.rayleigh.value = 1.6; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.85; su.sunPosition.value.copy(sunDir);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); const sky2 = new Sky(); sky2.scale.setScalar(1000);
for (const k in su) sky2.material.uniforms[k].value = su[k].value; envScene.add(sky2);
scene.environment = pmrem.fromScene(envScene).texture; scene.environmentIntensity = 0.9;
scene.fog = new THREE.Fog(0xd3d9df, 120, 650);
const sun = new THREE.DirectionalLight(0xffe2b8, 4.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.camera.near = 1;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight(0xbcd3f0, 0x8a6a4a, 0.9));

// ---------- helpers ----------
const M = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function add(geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const rbox = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat); t.anisotropy = 8; return t;
}
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- ground ----------
const dirtTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b08a62'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) {
    const v = rnd(); g.fillStyle = v < 0.33 ? 'rgba(120,88,58,0.35)' : v < 0.66 ? 'rgba(205,176,138,0.35)' : 'rgba(150,118,84,0.4)';
    const s = 1 + rnd() * 5; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, s, s * (0.5 + rnd()), rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${90 + rnd() * 80},${80 + rnd() * 60},${70 + rnd() * 50},0.9)`; const s = 2 + rnd() * 4; g.fillRect(rnd() * w, rnd() * h, s, s * 0.8); }
}, [40, 40]);
const groundGeo = new THREE.PlaneGeometry(500, 500, 200, 200);
{ const p = groundGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const far = Math.max(0, Math.hypot(x, y + 60) - 170) / 60; p.setZ(i, Math.sin(x * 0.11) * Math.cos(y * 0.09) * 0.08 + far * far * 1.2 * (0.6 + 0.4 * Math.sin(x * 0.03 + 1))); } groundGeo.computeVertexNormals(); }
const ground = add(groundGeo, M(0xffffff, 0.95, { map: dirtTex }), scene, [0, 0, -60], [-Math.PI / 2, 0, 0]);
ground.castShadow = false;
// gravel road in front
const gravelTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b3a088'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const c = 140 + rnd() * 80; g.fillStyle = `rgba(${c},${c - 14},${c - 30},0.8)`; const s = 1 + rnd() * 3.5; g.beginPath(); g.arc(rnd() * w, rnd() * h, s, 0, 7); g.fill(); }
}, [60, 2]);
// (road removed)
// distant mountains (sierra)
for (let i = 0; i < 14; i++) {
  const r = 60 + rnd() * 50, h = 40 + rnd() * 45;
  const mt = add(new THREE.ConeGeometry(r, h, 7, 4), M(new THREE.Color().setHSL(0.07 + rnd() * 0.03, 0.18, 0.2 + rnd() * 0.05), 1, { flatShading: true, envMapIntensity: 0.2 }), scene,
    [-330 + i * 50 + rnd() * 25, h / 2 - 8, -300 - rnd() * 60], [0, rnd() * 3, 0], [1.7, 1, 0.7]); mt.castShadow = false;
}
// shrubs
const shrubGeo = new THREE.IcosahedronGeometry(0.6, 2), shrubMat = M(0x7c8a4a, 0.95);
for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 160, z = 12 + rnd() * 30; if (Math.abs(x) < 20 && z < 16) continue; add(shrubGeo, shrubMat, scene, [x, 0.2, z], [rnd(), rnd(), 0], [1 + rnd(), 0.6 + rnd() * 0.5, 1 + rnd()]); }

// ---------- solar rows ----------
const ROWS = 40, ROW_SPACING = 3.6, PANELS_PER_ROW = 22, PW = 1.05, PH = 2.0, TILT = THREE.MathUtils.degToRad(25);
const cellTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#c9ced4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#0d1d3d'; g.fillRect(8, 8, w - 16, h - 16);
  const cw = (w - 16) / 6, ch = (h - 16) / 10;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) {
    const gr = g.createLinearGradient(0, 8 + j * ch, 0, 8 + (j + 1) * ch); gr.addColorStop(0, '#1b3466'); gr.addColorStop(1, '#122650');
    g.fillStyle = gr; g.fillRect(8 + i * cw + 1.5, 8 + j * ch + 1.5, cw - 3, ch - 3);
    g.fillStyle = 'rgba(200,210,230,0.35)'; g.fillRect(8 + i * cw + cw / 2 - 0.5, 8 + j * ch + 2, 1, ch - 4);
  }
});
const panelTop = new THREE.MeshPhysicalMaterial({ map: cellTex, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
const panelSide = M(0xb8bec6, 0.35, { metalness: 0.8 }), panelBack = M(0xe7e9ec, 0.6);
const panelMats = [panelSide, panelSide, panelTop, panelBack, panelSide, panelSide];
const panelGeo = new THREE.BoxGeometry(PW, 0.04, PH);
const total = ROWS * PANELS_PER_ROW;
const panels = new THREE.InstancedMesh(panelGeo, panelMats, total); panels.castShadow = panels.receiveShadow = true;
const steel = M(0x9aa1aa, 0.4, { metalness: 0.75 });
const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 10);
const POSTS_PER_ROW = 8;
const posts = new THREE.InstancedMesh(postGeo, steel, ROWS * POSTS_PER_ROW * 2); posts.castShadow = posts.receiveShadow = true;
const railGeo = new THREE.BoxGeometry(1, 0.08, 0.08);
const rails = new THREE.InstancedMesh(railGeo, steel, ROWS * 2); rails.castShadow = true;
const dummy = new THREE.Object3D(); let pi = 0, qi = 0, ri = 0;
const rowLen = PANELS_PER_ROW * (PW + 0.03);
window.rowZ = i => -i * ROW_SPACING;  // i = 0 is "fila 40" (nearest)
for (let i = 0; i < ROWS; i++) {
  const z = rowZ(i), tilt = i === 0 ? TILT : -TILT;  // +TILT faces +z (south, toward sun)
  const yC = 1.25, L = PH / 2, zoff = Math.cos(tilt) * L, yoff = Math.sin(tilt) * L;
  for (let k = 0; k < PANELS_PER_ROW; k++) {
    dummy.position.set(-rowLen / 2 + (k + 0.5) * (PW + 0.03), yC, z); dummy.rotation.set(tilt, 0, 0); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix(); panels.setMatrixAt(pi++, dummy.matrix);
  }
  for (let k = 0; k < POSTS_PER_ROW; k++) {
    const x = -rowLen / 2 + 0.6 + k * (rowLen - 1.2) / (POSTS_PER_ROW - 1);
    for (const side of [-1, 1]) {
      const ph = yC - side * yoff * 0.8 - 0.05;
      dummy.position.set(x, ph / 2, z + side * zoff * 0.8); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, ph, 1); dummy.updateMatrix(); posts.setMatrixAt(qi++, dummy.matrix);
    }
  }
  for (const side of [-1, 1]) {
    dummy.position.set(0, yC - side * yoff * 0.5 - 0.07, z + side * zoff * 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(rowLen, 1, 1);
    dummy.updateMatrix(); rails.setMatrixAt(ri++, dummy.matrix);
  }
}
scene.add(panels, posts, rails);

// ---------- props ----------
function cone(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  add(rbox(0.38, 0.04, 0.38, 0.02), M(0x222222, 0.8), g, [0, 0.02, 0]);
  add(new THREE.ConeGeometry(0.15, 0.6, 24), M(0xff5a14, 0.5), g, [0, 0.33, 0]);
  add(new THREE.CylinderGeometry(0.09, 0.115, 0.1, 24, 1, true), M(0xf4f4f4, 0.3), g, [0, 0.38, 0]);
  return g;
}
function pallet(x, z, ry = 0, boxes = 8) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wood = M(0xb88a55, 0.85);
  for (let i = 0; i < 3; i++) add(rbox(1.15, 0.1, 0.12, 0.01), wood, g, [0, 0.05, -0.45 + i * 0.45]);
  for (let i = 0; i < 6; i++) add(rbox(0.16, 0.03, 1.1, 0.01), wood, g, [-0.48 + i * 0.19, 0.115, 0]);
  const card = M(0xc9a26b, 0.9), panelEdge = M(0x1a2b52, 0.3);
  for (let i = 0; i < boxes; i++) { add(rbox(1.08, 0.055, 2.04, 0.008), i % 2 ? card : panelEdge, g, [0, 0.16 + i * 0.058, 0.0], [0, 0, 0], [1, 1, 0.52]); }
  add(rbox(1.12, 0.03, 1.1, 0.01), card, g, [0, 0.16 + boxes * 0.058, 0]);
  return g;
}
function spool(x, z, r = 0.55) {
  const g = new THREE.Group(); g.position.set(x, r, z); g.rotation.set(0, 0.4, Math.PI / 2); scene.add(g);
  const w = M(0xa77b4a, 0.85);
  add(new THREE.CylinderGeometry(r, r, 0.06, 32), w, g, [0, 0.3, 0]); add(new THREE.CylinderGeometry(r, r, 0.06, 32), w, g, [0, -0.3, 0]);
  add(new THREE.CylinderGeometry(r * 0.75, r * 0.75, 0.56, 32), M(0x1c1c1c, 0.6), g);
  return g;
}
function tire(r, w, parent, pos, rot = [0, 0, Math.PI / 2]) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); parent.add(g);
  add(new THREE.TorusGeometry(r * 0.72, r * 0.3, 16, 32), M(0x1b1b1b, 0.9), g, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, w / (r * 0.6)]);
  add(new THREE.CylinderGeometry(r * 0.5, r * 0.5, w * 0.9, 24), M(0xd9a316, 0.5, { metalness: 0.3 }), g);
  return g;
}
// telehandler (yellow, long boom, forks lifting a pallet)
function telehandler(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const yel = M(0xf2b705, 0.45, { metalness: 0.15 }), dark = M(0x2a2d31, 0.6);
  add(rbox(1.9, 0.7, 4.2, 0.18), yel, g, [0, 0.95, 0]);
  add(rbox(0.95, 1.5, 1.3, 0.12), yel, g, [-0.45, 1.95, 0.25]);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x223344, roughness: 0.05, metalness: 0.2, transmission: 0, transparent: true, opacity: 0.55 });
  add(rbox(0.97, 1.0, 1.15, 0.06), glass, g, [-0.45, 2.15, 0.25]);
  add(rbox(0.75, 0.12, 0.8, 0.05), dark, g, [-0.45, 2.72, 0.25]);
  add(rbox(0.9, 0.7, 0.9, 0.12), yel, g, [0.45, 1.55, -1.6]);
  for (const sx of [-1, 1]) for (const sz of [-1.35, 1.35]) tire(0.62, 0.5, g, [sx * 1.0, 0.62, sz]);
  const boom = new THREE.Group(); boom.position.set(0.45, 1.6, -1.6); boom.rotation.x = -0.32; g.add(boom);
  add(rbox(0.55, 0.55, 4.6, 0.08), yel, boom, [0, 0, 2.3]);
  add(rbox(0.42, 0.42, 2.4, 0.06), M(0xdfa404, 0.45), boom, [0, 0, 4.9]);
  add(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 12), steel, boom, [0, -0.38, 1.5], [Math.PI / 2 - 0.12, 0, 0]);
  const head = new THREE.Group(); head.position.set(0, 0, 6.1); head.rotation.x = 0.32; boom.add(head);
  add(rbox(1.2, 0.9, 0.12, 0.03), dark, head, [0, -0.2, 0]);
  for (const fx of [-0.35, 0.35]) add(rbox(0.12, 0.06, 1.2, 0.02), dark, head, [fx, -0.62, 0.6]);
  const pl = pallet(0, 0, 0, 6); scene.remove(pl); head.add(pl); pl.position.set(0, -0.62, 0.62); pl.rotation.y = Math.PI / 2;
  return g;
}
// flatbed truck with panel pallets
function truck(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const white = M(0xf1f2f4, 0.35, { metalness: 0.2 }), dark = M(0x2a2d31, 0.6), glass = M(0x1d2a38, 0.08, { metalness: 0.5 });
  add(rbox(2.4, 1.9, 2.0, 0.28), white, g, [0, 1.75, 3.2]);
  add(rbox(2.3, 0.85, 0.08, 0.05), glass, g, [0, 2.2, 4.19]);
  for (const s of [-1, 1]) add(rbox(0.06, 0.75, 1.2, 0.03), glass, g, [s * 1.2, 2.15, 3.3]);
  add(rbox(2.45, 0.35, 0.2, 0.08), dark, g, [0, 0.95, 4.22]);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20), M(0xfff6d8, 0.2, { emissive: 0x332a10 }), g, [s * 0.85, 1.25, 4.23], [Math.PI / 2, 0, 0]);
  add(rbox(2.5, 0.25, 6.2, 0.05), dark, g, [0, 1.0, -0.9]);
  add(rbox(2.5, 0.12, 6.2, 0.03), M(0x6b6f75, 0.6, { metalness: 0.5 }), g, [0, 1.17, -0.9]);
  for (const sz of [3.1, -1.6, -3.0]) for (const s of [-1, 1]) tire(0.55, 0.42, g, [s * 1.05, 0.55, sz]);
  for (const pz of [0.9, -0.9, -2.7]) { const p = pallet(0, 0, 0, 8); scene.remove(p); g.add(p); p.position.set(0, 1.23, pz); p.rotation.y = Math.PI / 2; }
  return g;
}
// site cabin
function cabin(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  add(rbox(6, 2.6, 2.6, 0.08), M(0xe9e4d8, 0.6), g, [0, 1.5, 0]);
  add(rbox(6.2, 0.12, 2.8, 0.04), M(0x8a8f96, 0.5, { metalness: 0.4 }), g, [0, 2.86, 0]);
  add(rbox(0.9, 2.0, 0.08, 0.03), M(0x4f6b8a, 0.5), g, [-1.8, 1.2, 1.31]);
  for (const wx of [0.2, 1.9]) add(rbox(1.2, 0.8, 0.08, 0.03), M(0x23384f, 0.08, { metalness: 0.4 }), g, [wx, 1.75, 1.31]);
  for (const sx of [-2.6, 2.6]) add(rbox(0.3, 0.3, 2.4, 0.03), M(0x777777, 0.8), g, [sx, 0.15, 0]);
  const sign = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#1f6f3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText('PARQUE SOLAR', w / 2, 80); c.font = '40px DejaVu Sans'; c.fillText('obra en proceso', w / 2, 132); });
  add(new THREE.PlaneGeometry(2.4, 0.75), M(0xffffff, 0.5, { map: sign }), g, [0.95, 2.45, 1.32]);
  return g;
}
// caution tape on posts
function tapeLine(a, b) {
  const pa = new THREE.Vector3(...a), pb = new THREE.Vector3(...b);
  for (const p of [pa, pb]) add(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 10), M(0xdedede, 0.5), scene, [p.x, 0.5, p.z]);
  const tex = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let i = -2; i < 12; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 16, 0); c.fill(); } });
  const len = pa.distanceTo(pb); tex.repeat.set(len * 2, 1);
  const tp = add(new THREE.PlaneGeometry(len, 0.08), M(0xffffff, 0.5, { map: tex, side: THREE.DoubleSide }), scene, [(pa.x + pb.x) / 2, 0.88, (pa.z + pb.z) / 2], [0, -Math.atan2(pb.z - pa.z, pb.x - pa.x), 0]);
}

telehandler(3.6, 3.4, Math.PI - 0.45);
truck(-5.0, 3.0, Math.PI / 2 + 0.1);
cabin(-11, 7.5, 0.45);
pallet(2.3, 5.6, 0.2); pallet(-2.4, 5.4, -0.15, 6); pallet(5.8, 6.4, 0.6, 9);
spool(-4.8, 9.0); spool(-5.8, 9.6, 0.45);
for (const [cx, cz] of [[-6, 10.2], [-3, 10.2], [3, 10.2], [6, 10.2], [12, 10.2]]) cone(cx, cz);
tapeLine([-13, 1.6], [-13, 9.0]); tapeLine([13, 1.6], [13, 9.0]);
// toolbox + hard hats on the pallet area
add(rbox(0.6, 0.3, 0.3, 0.05), M(0xd62828, 0.4, { metalness: 0.3 }), scene, [2.6, 0.15, 8.6], [0, 0.4, 0]);
  return {
    rowZ: window.rowZ,
    // Cada cuadro: centra la cámara de sombras del sol en lo que se ve. En la toma aérea (cámara alta) cubre todo el parque.
    actualizarLuz(posCamara, puntoMirado) {
      const far = posCamara.y > 8;
      sun.target.position.set(far ? 0 : puntoMirado.x, 0, far ? -20 : puntoMirado.z);
      Object.assign(sun.shadow.camera, far ? { left: -80, right: 80, top: 80, bottom: -80, far: 300 } : { left: -10, right: 10, top: 10, bottom: -10, far: 160 });
      sun.position.copy(sunDir).multiplyScalar(far ? 150 : 60).add(sun.target.position); sun.shadow.camera.updateProjectionMatrix();
    },
  };
}
