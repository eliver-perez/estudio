// Lugar «sala» del mundo casa: la sala de una casa mexicana, cálida e interior. Es un set de sitcom: muro de fondo con puerta,
// ventana y tele; muros laterales y techo; el frente está abierto hacia la cámara. Está en el origen (x = 0).
// Convención: los personajes miran hacia +z (la cámara). El muro del fondo está en z = -3.6; la mesita de centro, al frente.
// Todo cuelga de `raiz` (para ocultar la sala cuando la escena pasa en otro lugar). Devuelve raiz, horas (su luz),
// actualizarLuz() y la utilería que la coreografía puede usar: puerta (con bisagra), cajas (ocultas) y puntos.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function construirSala({ THREE, RoundedBoxGeometry, scene, renderer }) {
const raiz = new THREE.Group(); scene.add(raiz);
// ---------- medidas del cuarto ----------
const X0 = -4.2, X1 = 4.2, ZF = -3.6, ZFRENTE = 10, ALTO = 3.2;
const PUERTA = { x0: 1.82, x1: 2.78, alto: 2.2 };
const MESA = [0.15, 0.3], ALTURA_MESA = 0.45;

// ---------- luz interior cálida ----------
// (exposición, fondo y entorno son de toda la escena: se ponen en horas.dia(), cuando la sala entra a escena)
const fondo = new THREE.Color(0x2b231d);
const pmrem = new THREE.PMREMGenerator(renderer);
const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
raiz.add(new THREE.HemisphereLight(0xfff0dc, 0x7a5a40, 1.15));
const dirLuz = new THREE.Vector3(-0.42, 1, 0.62).normalize();   // como la luz de una ventana alta a la izquierda
const key = new THREE.DirectionalLight(0xffe3bf, 2.1);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
key.shadow.camera.near = 0.5; key.shadow.camera.far = 30; raiz.add(key, key.target);
const lampara = new THREE.PointLight(0xffc98a, 9, 12, 1.6); lampara.position.set(0.15, 2.95, -0.4); raiz.add(lampara);
const luzVentana = new THREE.PointLight(0xdcecff, 3.5, 5, 1.8); luzVentana.position.set(0.15, 1.9, -3.1); raiz.add(luzVentana);

// ---------- ayudantes ----------
const M = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function add(geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const rbox = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat); t.anisotropy = 8; return t;
}
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grupo = (x = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; raiz.add(g); return g; };

// ---------- piso de madera ----------
const pisoTex = canvasTex(1024, 1024, (g, w, h) => {
  const filas = 8, hf = h / filas;
  for (let f = 0; f < filas; f++) {
    let x = -rnd() * 300;
    while (x < w) {
      const largo = 260 + rnd() * 240, tono = 0.9 + rnd() * 0.2;
      g.fillStyle = `rgb(${Math.round(176 * tono)},${Math.round(122 * tono)},${Math.round(78 * tono)})`; g.fillRect(x, f * hf, largo, hf);
      for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(90,55,30,${0.08 + rnd() * 0.1})`; g.lineWidth = 1 + rnd() * 2; const yy = f * hf + rnd() * hf; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + largo * 0.3, yy + (rnd() - 0.5) * 10, x + largo * 0.7, yy + (rnd() - 0.5) * 10, x + largo, yy); g.stroke(); }
      g.fillStyle = 'rgba(60,35,20,0.55)'; g.fillRect(x, f * hf, 3, hf);
      x += largo;
    }
    g.fillStyle = 'rgba(60,35,20,0.5)'; g.fillRect(0, f * hf, w, 3);
  }
}, [6, 6]);
const piso = add(new THREE.PlaneGeometry(24, 24), M(0xffffff, 0.55, { map: pisoTex }), raiz, [0, 0, 2], [-Math.PI / 2, 0, 0]); piso.castShadow = false;

// ---------- muros, techo y zoclo ----------
const muroFondo = M(0xeec894, 0.9), muroLado = M(0xf3e1c2, 0.9), blanco = M(0xf7f3ea, 0.5);
const muro = (x0, x1, y0, y1, mat = muroFondo) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.14), mat, raiz, [(x0 + x1) / 2, (y0 + y1) / 2, ZF - 0.07]);
muro(X0, PUERTA.x0, 0, ALTO); muro(PUERTA.x1, X1, 0, ALTO); muro(PUERTA.x0, PUERTA.x1, PUERTA.alto, ALTO);
for (const [x, s] of [[X0, 1], [X1, -1]]) add(new THREE.BoxGeometry(0.14, ALTO, ZFRENTE - ZF), muroLado, raiz, [x - s * 0.07, ALTO / 2, (ZF + ZFRENTE) / 2]);
const techo = add(new THREE.PlaneGeometry(X1 - X0, ZFRENTE - ZF), M(0xf8f1e6, 0.95, { emissive: 0x6a5a48, emissiveIntensity: 0.55 }), raiz, [0, ALTO, (ZF + ZFRENTE) / 2], [Math.PI / 2, 0, 0]); techo.castShadow = false;
add(rbox(PUERTA.x0 - X0, 0.12, 0.03, 0.01), blanco, raiz, [(X0 + PUERTA.x0) / 2, 0.06, ZF + 0.015]);   // zoclo
add(rbox(X1 - PUERTA.x1, 0.12, 0.03, 0.01), blanco, raiz, [(X1 + PUERTA.x1) / 2, 0.06, ZF + 0.015]);
for (const [x, s] of [[X0, 1], [X1, -1]]) add(rbox(0.03, 0.12, ZFRENTE - ZF, 0.01), blanco, raiz, [x + s * 0.015, 0.06, (ZF + ZFRENTE) / 2]);
add(rbox(X1 - X0, 0.08, 0.06, 0.01), blanco, raiz, [0, ALTO - 0.04, ZF + 0.03]);                       // moldura del techo
// lámpara de techo
add(new THREE.CylinderGeometry(0.32, 0.4, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe2b0, emissiveIntensity: 1.2 }), raiz, [0.15, ALTO - 0.05, -0.4]);

// ---------- afuera (se ve por la puerta): cielo, arbustos y banqueta ----------
const exterior = canvasTex(1024, 512, (g, w, h) => {
  const cielo = g.createLinearGradient(0, 0, 0, h); cielo.addColorStop(0, '#9fd0f2'); cielo.addColorStop(0.6, '#d9eef8'); cielo.addColorStop(1, '#f4ead2');
  g.fillStyle = cielo; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgb(${70 + rnd() * 40},${130 + rnd() * 40},${70 + rnd() * 30})`; g.beginPath(); g.arc(rnd() * w, h * 0.72 + rnd() * 40, 40 + rnd() * 50, 0, 7); g.fill(); }
  g.fillStyle = '#cfc6b4'; g.fillRect(0, h * 0.82, w, h);
});
const fondoAfuera = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: exterior })); fondoAfuera.position.set(2.3, 2.4, -7.5); raiz.add(fondoAfuera);

// ---------- puerta de entrada con bisagra ----------
// La bisagra está en la orilla derecha del hueco; al abrir (k=1) la hoja gira hacia adentro de la sala.
{
  const marco = M(0xf7f3ea, 0.45);
  add(rbox(0.1, PUERTA.alto + 0.1, 0.2, 0.02), marco, raiz, [PUERTA.x0 - 0.05, (PUERTA.alto + 0.1) / 2, ZF + 0.02]);
  add(rbox(0.1, PUERTA.alto + 0.1, 0.2, 0.02), marco, raiz, [PUERTA.x1 + 0.05, (PUERTA.alto + 0.1) / 2, ZF + 0.02]);
  add(rbox(PUERTA.x1 - PUERTA.x0 + 0.3, 0.1, 0.2, 0.02), marco, raiz, [(PUERTA.x0 + PUERTA.x1) / 2, PUERTA.alto + 0.05, ZF + 0.02]);
  add(rbox(1.1, 0.03, 0.6, 0.01), M(0x7a5236, 0.9), raiz, [(PUERTA.x0 + PUERTA.x1) / 2, 0.015, ZF + 0.45]);   // tapete de entrada
}
const bisagra = new THREE.Group(); bisagra.position.set(PUERTA.x1 - 0.02, 0, ZF + 0.02); raiz.add(bisagra);
{
  const ancho = PUERTA.x1 - PUERTA.x0 - 0.04, madera = M(0x8f5a34, 0.55), oscura = M(0x7a4a2a, 0.55);
  add(rbox(ancho, PUERTA.alto - 0.02, 0.06, 0.015), madera, bisagra, [-ancho / 2, (PUERTA.alto - 0.02) / 2, 0]);
  for (const y of [0.55, 1.5]) for (const s of [-1, 1]) add(rbox(0.3, y < 1 ? 0.7 : 0.8, 0.02, 0.01), oscura, bisagra, [-ancho / 2 + s * 0.2, y, 0.035 * s * 0 + 0.035]);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.035, 20, 14), M(0xd8b04a, 0.25, { metalness: 0.8 }), bisagra, [-ancho + 0.09, 1.0, s * 0.06]);
}
const puerta = { bisagra, abrir(k) { bisagra.rotation.y = Math.max(0, Math.min(1, k)) * 1.75; } };

// ---------- ventana luminosa con cortinas (arriba del sillón) ----------
{
  const cx = 0.15, cy = 1.85, W = 1.6, H = 1.1;
  const vidrio = canvasTex(512, 352, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#a8d8f6'); c.addColorStop(0.7, '#e8f5fb'); c.addColorStop(1, '#fff4dc');
    g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(${80 + rnd() * 30},${150 + rnd() * 30},${90 + rnd() * 30},0.9)`; g.beginPath(); g.arc(rnd() * w, h - 20 + rnd() * 30, 30 + rnd() * 40, 0, 7); g.fill(); }
  });
  add(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: vidrio }), raiz, [cx, cy, ZF + 0.005]).castShadow = false;
  const marco = M(0xffffff, 0.4);
  add(rbox(W + 0.12, 0.07, 0.08), marco, raiz, [cx, cy + H / 2, ZF + 0.04]); add(rbox(W + 0.12, 0.07, 0.08), marco, raiz, [cx, cy - H / 2, ZF + 0.04]);
  for (const x of [-W / 2, 0, W / 2]) add(rbox(0.07, H, 0.08), marco, raiz, [cx + x, cy, ZF + 0.04]);
  add(rbox(W, 0.04, 0.05), marco, raiz, [cx, cy + 0.1, ZF + 0.035]);
  add(rbox(W + 0.3, 0.06, 0.2), marco, raiz, [cx, cy - H / 2 - 0.05, ZF + 0.1]);   // repisa
  const tela = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#e9c46a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,0.12)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } });
  for (const s of [-1, 1]) add(rbox(0.42, 1.75, 0.07, 0.03), M(0xffffff, 0.95, { map: tela }), raiz, [cx + s * (W / 2 + 0.16), cy - 0.12, ZF + 0.12]);
  add(new THREE.CylinderGeometry(0.02, 0.02, W + 0.9, 12), M(0x6b4a32, 0.4), raiz, [cx, cy + H / 2 + 0.14, ZF + 0.12], [0, 0, Math.PI / 2]);
}

// ---------- sillón con cojines ----------
let gSofa;   // modoTele() lo cambia por el sillón de ver la tele
{
  const g = gSofa = grupo(0.15, ZF + 0.62), tapiz = M(0xb5674a, 0.9), tapiz2 = M(0xc47556, 0.9), pata = M(0x4a3020, 0.5);
  add(rbox(2.2, 0.4, 0.95, 0.06), tapiz, g, [0, 0.3, 0]);
  for (const s of [-1, 1]) add(rbox(1.04, 0.17, 0.82, 0.07), tapiz2, g, [s * 0.53, 0.58, 0.06]);
  add(rbox(2.2, 0.6, 0.24, 0.07), tapiz, g, [0, 0.75, -0.36]);
  for (const s of [-1, 1]) add(rbox(1.0, 0.46, 0.18, 0.08), tapiz2, g, [s * 0.52, 0.86, -0.2], [-0.12, 0, 0]);
  for (const s of [-1, 1]) add(rbox(0.24, 0.66, 0.97, 0.08), tapiz, g, [s * 1.2, 0.43, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.03, 0.025, 0.1, 10), pata, g, [sx * 1.2, 0.05, sz * 0.4]);
  const cojin = (c, x, rz) => add(rbox(0.42, 0.38, 0.14, 0.07), M(c, 0.9), g, [x, 0.84, -0.04], [-0.15, 0, rz]);
  cojin(0xe3a32f, -0.72, 0.12); cojin(0x2a9d8f, 0.74, -0.1); cojin(0xf1e3c8, 0.38, 0.05);
}

// ---------- tele con su mueble ----------
let teleMuro;
{
  const g = grupo(-2.55, ZF + 0.3), madera = M(0x6b4a32, 0.55), oscuro = M(0x4e3424, 0.55);
  add(rbox(1.5, 0.48, 0.45, 0.03), madera, g, [0, 0.32, 0]);
  for (const x of [-0.37, 0.37]) { add(rbox(0.68, 0.36, 0.02, 0.01), oscuro, g, [x, 0.32, 0.23]); add(rbox(0.14, 0.03, 0.03, 0.01), M(0xc9a24a, 0.3, { metalness: 0.7 }), g, [x, 0.42, 0.25]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(rbox(0.05, 0.1, 0.05, 0.01), oscuro, g, [sx * 0.68, 0.05, sz * 0.17]);
  add(rbox(0.3, 0.04, 0.2, 0.01), M(0x222226, 0.4), g, [0, 0.58, 0]); add(rbox(0.06, 0.12, 0.04, 0.01), M(0x222226, 0.4), g, [0, 0.64, -0.02]);
  add(rbox(1.25, 0.73, 0.06, 0.02), M(0x1b1b1f, 0.35), g, [0, 1.03, -0.02]);
  const pantalla = canvasTex(256, 150, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1d2733'); gr.addColorStop(0.45, '#2c3a48'); gr.addColorStop(0.5, '#141b23'); gr.addColorStop(1, '#0d1218'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  add(new THREE.PlaneGeometry(1.17, 0.65), M(0xffffff, 0.15, { map: pantalla }), g, [0, 1.03, 0.012]).castShadow = false;
  teleMuro = g.children.slice();   // modoTele() la quita del muro (el reloj se queda)
  // reloj de pared (de ahí sale el tic-tac del ambiente)
  const reloj = canvasTex(256, 256, (c, w) => { c.fillStyle = '#fbf6ec'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#3a2a20'; for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 6); c.fillRect(-4, -110, 8, i % 3 ? 14 : 24); c.restore(); }
    c.lineCap = 'round'; c.strokeStyle = '#3a2a20'; c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + 50, 128 - 40); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 - 20, 128 - 88); c.stroke(); });
  add(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 40), M(0x6b4a32, 0.5), g, [0, 2.2, -0.27], [Math.PI / 2, 0, 0]);
  add(new THREE.CircleGeometry(0.2, 40), M(0xffffff, 0.4, { map: reloj }), g, [0, 2.2, -0.24]);
}

// ---------- planta en maceta ----------
{
  const g = grupo(-1.45, ZF + 0.35);
  add(new THREE.CylinderGeometry(0.21, 0.16, 0.4, 24), M(0xc0653a, 0.8), g, [0, 0.2, 0]);
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), M(0x4a3222, 1), g, [0, 0.39, 0]);
  const hoja = [M(0x3f9150, 0.7), M(0x2f7a3c, 0.7), M(0x56a660, 0.7)];
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + rnd() * 0.4, inc = 0.35 + rnd() * 0.5, L = 0.45 + rnd() * 0.35;
    const piv = new THREE.Group(); piv.position.set(0, 0.42, 0); piv.rotation.set(Math.cos(a) * inc, 0, Math.sin(a) * inc); g.add(piv);
    const h = add(new THREE.SphereGeometry(0.11, 16, 12), hoja[i % 3], piv, [0, L * 0.55 + 0.15, 0]); h.scale.set(0.8, L * 4.2, 0.35); h.rotation.y = a;
  }
}

// ---------- cuadros en la pared ----------
function cuadro(x, y, w, h, colores) {
  const arte = canvasTex(256, Math.round(256 * h / w), (c, cw, ch) => { c.fillStyle = colores[0]; c.fillRect(0, 0, cw, ch);
    colores.slice(1).forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(cw * (0.3 + 0.25 * i), ch * (0.65 - 0.15 * i), cw * (0.28 - 0.05 * i), 0, 7); c.fill(); }); });
  add(rbox(w + 0.08, h + 0.08, 0.04, 0.01), M(0x3a2a20, 0.5), raiz, [x, y, ZF + 0.02]);
  add(new THREE.PlaneGeometry(w, h), M(0xffffff, 0.8, { map: arte }), raiz, [x, y, ZF + 0.045]).castShadow = false;
}
cuadro(-1.45, 2.05, 0.46, 0.6, ['#f6e6c8', '#e76f51', '#2a9d8f', '#e9c46a']);
cuadro(3.45, 1.7, 0.6, 0.8, ['#fdf3e1', '#264653', '#f4a261']);

// ---------- tapete y mesita de centro (donde vive Alexia) ----------
{
  const sarape = canvasTex(512, 512, (g, w, h) => {
    const franjas = ['#d1495b', '#edae49', '#f6e7cb', '#00798c', '#f6e7cb', '#edae49', '#8f5aa6', '#f6e7cb'];
    let y = 0, i = 0; while (y < h) { const alto = i % 2 ? 18 : 46; g.fillStyle = franjas[i % franjas.length]; g.fillRect(0, y, w, alto); y += alto; i++; }
    for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  });
  add(rbox(3.0, 0.015, 2.1, 0.006), M(0xffffff, 0.95, { map: sarape }), raiz, [0.15, 0.008, -0.65]);
  const g = grupo(MESA[0], MESA[1]), madera = M(0x9a6a43, 0.5);
  add(rbox(1.1, 0.06, 0.62, 0.025), madera, g, [0, ALTURA_MESA - 0.03, 0]);
  add(rbox(0.98, 0.03, 0.5, 0.01), M(0x8a5c38, 0.6), g, [0, 0.14, 0]);   // repisa de abajo
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(rbox(0.06, ALTURA_MESA - 0.06, 0.06, 0.015), madera, g, [sx * 0.48, (ALTURA_MESA - 0.06) / 2, sz * 0.24]);
  add(rbox(0.22, 0.03, 0.16, 0.01), M(0x2a9d8f, 0.7), g, [-0.36, 0.165, 0.02], [0, 0.2, 0]);   // revistas
  add(rbox(0.2, 0.025, 0.15, 0.01), M(0xe76f51, 0.7), g, [-0.34, 0.19, 0.0], [0, -0.1, 0]);
}

// ---------- utilería: cajas de cartón genéricas (sin logotipos), ocultas por defecto ----------
const carton = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c69a62'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,60,30' : '230,200,150'},${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1); }
  g.strokeStyle = 'rgba(110,75,40,0.35)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
});
const cartonTapa = canvasTex(256, 256, (g, w, h) => {
  g.drawImage(carton.image, 0, 0); g.fillStyle = 'rgba(80,50,25,0.45)'; g.fillRect(0, h / 2 - 2, w, 4);   // unión de las solapas
  g.fillStyle = 'rgba(214,190,150,0.85)'; g.fillRect(0, h / 2 - 26, w, 52);                              // cinta canela
});
const cartonEtiqueta = canvasTex(256, 256, (g, w, h) => {
  g.drawImage(carton.image, 0, 0); g.fillStyle = '#f4f1ea'; g.fillRect(w * 0.52, h * 0.55, w * 0.36, h * 0.28);   // etiqueta de envío en blanco
  g.fillStyle = 'rgba(60,60,60,0.5)'; for (let i = 0; i < 4; i++) g.fillRect(w * 0.56, h * (0.6 + i * 0.055), w * (0.28 - i * 0.04), 4);
});
const mCarton = M(0xffffff, 0.85, { map: carton }), mTapa = M(0xffffff, 0.85, { map: cartonTapa }), mEtiqueta = M(0xffffff, 0.85, { map: cartonEtiqueta });
// [ancho, alto, fondo]: de varios tamaños; las grandes van al piso y las chicas arriba
const MEDIDAS = [[0.5, 0.4, 0.42], [0.46, 0.36, 0.4], [0.5, 0.32, 0.38], [0.44, 0.42, 0.44], [0.48, 0.3, 0.36], [0.42, 0.38, 0.4],
  [0.5, 0.35, 0.42], [0.45, 0.4, 0.38], [0.46, 0.34, 0.4], [0.44, 0.3, 0.34], [0.48, 0.38, 0.42], [0.42, 0.34, 0.38],
  [0.34, 0.26, 0.3], [0.3, 0.22, 0.28], [0.36, 0.28, 0.3], [0.28, 0.24, 0.26]];
const grupoCajas = new THREE.Group(); raiz.add(grupoCajas);
const lista = MEDIDAS.map(([w, h, d], i) => {
  const m = new THREE.Mesh(rbox(w, h, d, 0.015), [mCarton, mCarton, mTapa, mCarton, i % 3 === 0 ? mEtiqueta : mCarton, mCarton]);
  m.castShadow = m.receiveShadow = true; m.visible = false; m.userData = { w, h, d }; grupoCajas.add(m); return m;
});
// Avalancha: las cajas están amontonadas afuera, contra la puerta; al abrirla se vienen rodando hacia la sala
// y quedan regadas frente a la puerta (doce en el piso y cuatro encima). Todo depende solo de t (se puede adelantar o regresar).
const PILA = lista.map((c, i) => { const col = i % 3, niv = Math.floor(i / 3); return [PUERTA.x0 + 0.2 + col * 0.3 + (rnd() - 0.5) * 0.08, 0.2 + niv * 0.34, ZF - 0.32 - (niv % 2) * 0.12, (rnd() - 0.5) * 0.3]; });
const SLOTS = [];
for (const z of [-3.15, -2.55, -1.95]) for (const x of [1.45, 2.03, 2.61, 3.19]) SLOTS.push([x + (rnd() - 0.5) * 0.08, z + (rnd() - 0.5) * 0.08, null]);
SLOTS.push([2.05, -3.12, 1], [2.6, -3.15, 2], [2.05, -2.55, 5], [2.62, -2.52, 6]);   // las chicas, encima de otra caja
const ORDEN = [3, 0, 7, 1, 10, 2, 5, 8, 4, 11, 6, 9, 12, 13, 14, 15];               // ORDEN[k] = caja que cae en el lugar k (y en ese orden)
const vueltas = lista.map((_, i) => 1 + (i % 2));                                   // cuartos de vuelta al rodar
const altoEfectivo = (i) => { const u = lista[i].userData; return vueltas[i] % 2 ? u.d : u.h; };
// Cajas abiertas: la misma caja sin tapa, con las cuatro solapas abiertas hacia afuera (una por caja, ocultas por defecto).
const mCartonDentro = M(0x8a6238, 0.9);
const abiertas = MEDIDAS.map(([w, h, d], i) => {
  const g = new THREE.Group(); g.visible = false; grupoCajas.add(g);
  const e = 0.012, caja = (W, H, D, mat, pos) => add(rbox(W, H, D, 0.004), mat, g, pos);
  caja(w, e, d, mCartonDentro, [0, e / 2, 0]);
  for (const sz of [-1, 1]) caja(w, h, e, mCarton, [0, h / 2, sz * (d / 2 - e / 2)]);
  for (const sx of [-1, 1]) caja(e, h, d, mCarton, [sx * (w / 2 - e / 2), h / 2, 0]);
  const abre = 2.0 + 0.25 * Math.sin(i * 2.3);   // cada caja con las solapas un poco distintas
  for (const sz of [-1, 1]) { const p = new THREE.Group(); p.position.set(0, h, sz * d / 2); p.rotation.x = sz * (abre + 0.1 * sz); g.add(p); add(rbox(w - 0.01, e, d / 2, 0.004), mCarton, p, [0, 0, -sz * d / 4]); }
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * w / 2, h, 0); p.rotation.z = -sx * (abre - 0.15); g.add(p); add(rbox(w / 2, e, d - 0.01, 0.004), mCarton, p, [-sx * w / 4, 0, 0]); }
  return g;
});
const cajas = {
  grupo: grupoCajas, lista, abiertas,
  ocultar() { for (const c of lista) c.visible = false; for (const a of abiertas) a.visible = false; },
  // tono(i, color): tiñe la caja i (cartón más oscuro, para que se distinga contra el muro); tono(i, null) la regresa a su color
  tono(i, color) {
    const c = lista[i]; c.userData.base ??= c.material; c.userData.tonos ??= {};   // se reutilizan (no crea materiales cada vez)
    c.material = color == null ? c.userData.base : (c.userData.tonos[color] ??= c.userData.base.map(m => { const k = m.clone(); k.color.setHex(color); return k; }));
  },
  // y = altura de la base de la caja
  // escala (opcional): cajas más grandes (2 = el doble)
  colocar(i, x, y, z, ry = 0, rx = 0, escala = 1) { const c = lista[i]; c.visible = true; abiertas[i].visible = false; c.scale.setScalar(escala); c.position.set(x, y + c.userData.h * escala / 2, z); c.rotation.set(rx, ry, 0); },
  // la misma caja, abierta (sin tapa y con las solapas hacia afuera); y = altura de su base
  colocarAbierta(i, x, y, z, ry = 0, rx = 0, rz = 0, escala = 1) { lista[i].visible = false; const a = abiertas[i]; a.visible = true; a.scale.setScalar(escala); a.position.set(x, y, z); a.rotation.set(rx, ry, rz); },
  // tApertura: cuando se abre la puerta. Las cajas aparecen apiladas afuera y empiezan a caer 0.25 s después.
  // lugares (opcional): 16 destinos [x, z, encimaDe] en el orden en que caen (encimaDe = índice del lugar donde cae la caja de abajo, o null).
  avalancha(t, tApertura, lugares = SLOTS) {
    lista.forEach((c, i) => {
      abiertas[i].visible = false;
      c.visible = t >= tApertura - 0.3;
      if (!c.visible) return;
      const k = ORDEN.indexOf(i), slot = lugares[k], [px, py, pz, pry] = PILA[i];
      const t0 = tApertura + 0.25 + k * 0.07, dur = 0.55 + 0.04 * (k % 4), u = Math.max(0, Math.min(1, (t - t0) / dur));
      const base = slot[2] == null ? 0 : altoEfectivo(ORDEN[slot[2]]);
      const yFin = base + altoEfectivo(i) / 2;
      const yaw = pry + (slot[0] - 2.3) * 0.8;
      let y = py + (yFin - py) * u * u + 0.28 * 4 * u * (1 - u);
      const tras = t - t0 - dur; if (tras > 0) y += 0.06 * Math.exp(-tras * 7) * Math.abs(Math.sin(tras * 16));
      c.position.set(px + (slot[0] - px) * u, y, pz + (slot[1] - pz) * u);
      c.rotation.set(vueltas[i] * Math.PI / 2 * (u < 1 ? u * u * (3 - 2 * u) : 1), yaw * u + pry * (1 - u), 0);
    });
  },
};

// ---------- utilería: almohadas (las cuarenta de un pedido), ocultas por defecto ----------
// almohadas.colocar(i, x, y, z, giroY, giroX, giroZ): pone la almohada i visible (y = altura de su base si está plana).
const mAlmohada = [0xfbf8f1, 0xf2e3c9, 0xbfd8ef, 0xf5c3d3, 0xd6ebcf, 0xfbf8f1, 0xf3d7a6, 0xd9cdf0].map(c => M(c, 0.95));
const geoAlmohada = rbox(0.6, 0.17, 0.4, 0.075);
const grupoAlmohadas = new THREE.Group(); raiz.add(grupoAlmohadas);
const listaAlmohadas = Array.from({ length: 40 }, (_, i) => {
  const m = new THREE.Mesh(geoAlmohada, mAlmohada[i % mAlmohada.length]);
  m.castShadow = m.receiveShadow = true; m.visible = false; grupoAlmohadas.add(m); return m;
});
const almohadas = {
  grupo: grupoAlmohadas, lista: listaAlmohadas,
  ocultar() { for (const a of listaAlmohadas) a.visible = false; },
  colocar(i, x, y, z, ry = 0, rx = 0, rz = 0) { const a = listaAlmohadas[i]; a.visible = true; a.position.set(x, y + 0.085, z); a.rotation.set(rx, ry, rz); },
};

// ---------- modo tele (opcional): el sillón al frente y una tele frente a él ----------
// modoTele(true): el sillón se recorre al frente (z = SOFA_TELE) y deja espacio atrás, bajo la ventana, para apilar cosas;
// la tele del muro se va a un mueble bajo frente al sillón (adelante a la derecha), con la pantalla prendida, y en la
// mesita queda ropa doblada. En este modo el sillón es otro: más ancho (del tamaño de los papás) y hecho a la medida de los
// personajes para ver la tele: asiento bajo (ASIENTO_TELE) para que los adultos apoyen los pies en el piso, poco hondo para
// que se recarguen en el respaldo con la cadera en sofaTele + 0.1, y el respaldo justo abajo de sus hombros (para un brazo
// encima). Cada cuadro, tele.actualizar(t) cambia el programa y hace parpadear su luz sobre la familia.
// Sin modoTele, la sala es la de siempre.
const SOFA_TELE = -1.75, TELE = [1.9, 1.4], ANCHO_TELE = 1.3;
const ASIENTO_TELE = 0.38, FRENTE_TELE = 0.34, RESPALDO_TELE = 1.0;   // altura del asiento, orilla de enfrente (desde el centro) y altura del respaldo
const sofaTele = grupo(0.15, SOFA_TELE); sofaTele.visible = false;
{
  const g = sofaTele, tapiz = M(0xb5674a, 0.9), tapiz2 = M(0xc47556, 0.9), pata = M(0x4a3020, 0.5), A = 2.2 * ANCHO_TELE;
  add(rbox(A, 0.16, 0.87, 0.06), tapiz, g, [0, 0.17, -0.095]);                                                    // base
  for (const s of [-1, 1]) add(rbox(A / 2 - 0.02, 0.15, 0.52, 0.07), tapiz2, g, [s * A / 4, ASIENTO_TELE - 0.075, 0.08]);   // cojines del asiento
  add(rbox(A, 0.9, 0.22, 0.07), tapiz, g, [0, 0.1 + 0.45, -0.42]);                                                 // respaldo
  for (const s of [-1, 1]) add(rbox(A / 2 - 0.04, 0.5, 0.18, 0.08), tapiz2, g, [s * A / 4, ASIENTO_TELE + 0.25, -0.25], [-0.13, 0, 0]);   // cojines del respaldo
  for (const s of [-1, 1]) add(rbox(0.26, 0.52, 0.89, 0.08), tapiz, g, [s * (A / 2 + 0.13), 0.36, -0.095]);       // descansabrazos
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.03, 0.025, 0.1, 10), pata, g, [sx * (A / 2 + 0.13), 0.05, -0.095 + sz * 0.38]);
  add(rbox(0.36, 0.34, 0.13, 0.07), M(0xf1e3c8, 0.9), g, [0, ASIENTO_TELE + 0.2, -0.2], [-0.2, 0, 0.05]);         // cojines decorativos, donde no estorban
  add(rbox(0.4, 0.38, 0.14, 0.07), M(0xe3a32f, 0.9), g, [-1.2, ASIENTO_TELE + 0.21, -0.2], [-0.2, 0, 0.12]);
}
const grupoTele = new THREE.Group(); grupoTele.visible = false; raiz.add(grupoTele);
grupoTele.position.set(TELE[0], 0, TELE[1]); grupoTele.rotation.y = Math.atan2(0.15 - TELE[0], SOFA_TELE - TELE[1]);   // mira al sillón
const programa = document.createElement('canvas'); programa.width = 256; programa.height = 144;
const texPrograma = new THREE.CanvasTexture(programa); texPrograma.colorSpace = THREE.SRGBColorSpace;
{
  const madera = M(0x6b4a32, 0.55), negro = M(0x1b1b1f, 0.35);
  add(rbox(1.3, 0.42, 0.45, 0.03), madera, grupoTele, [0, 0.21, 0]);
  add(rbox(0.3, 0.04, 0.2, 0.01), M(0x222226, 0.4), grupoTele, [0, 0.44, 0]); add(rbox(0.06, 0.14, 0.04, 0.01), M(0x222226, 0.4), grupoTele, [0, 0.52, -0.02]);
  add(rbox(1.2, 0.7, 0.07, 0.02), negro, grupoTele, [0, 0.92, -0.02]);
  const p = add(new THREE.PlaneGeometry(1.12, 0.62), new THREE.MeshBasicMaterial({ map: texPrograma }), grupoTele, [0, 0.92, 0.017]); p.castShadow = false;
}
const luzTele = new THREE.PointLight(0x9fc4ff, 0, 5.5, 1.4); luzTele.visible = false; raiz.add(luzTele);
{ const d = [Math.sin(grupoTele.rotation.y), Math.cos(grupoTele.rotation.y)]; luzTele.position.set(TELE[0] + d[0] * 0.5, 0.95, TELE[1] + d[1] * 0.5); }
const ropa = new THREE.Group(); ropa.visible = false; raiz.add(ropa);   // ropa doblada sobre la mesita
[[0x6fa8dc, 0], [0xf2c14e, 0.045], [0xe76f51, 0.09], [0xf4f1ea, 0.135]].forEach(([c, y], i) => add(rbox(0.32, 0.045, 0.26, 0.015), M(c, 0.9), ropa, [-0.24 + (i % 2) * 0.015, ALTURA_MESA + 0.023 + y, MESA[1] + 0.02], [0, 0.1 * (i - 1.5), 0]));
const ESCENAS_TELE = [['#3d8bd9', '#f6c443'], ['#e85d75', '#ffe8a3'], ['#43aa8b', '#f9f7f3'], ['#7b5ea7', '#ffb86b']];
const tele = {
  // dibuja el programa (escenas inventadas que cambian cada ~1.3 s, con un presentador de caricatura) y mueve la luz
  actualizar(t) {
    const g = programa.getContext('2d'), k = Math.floor(t / 1.3), [fondo, figura] = ESCENAS_TELE[(k * 7 + 3) % 4], w = 256, h = 144;
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 5; i++) g.fillRect(((i * 61 + k * 37) % 300) - 20, 18 + i * 22, 60, 10);
    const x = 70 + ((k * 53) % 120), bote = Math.abs(Math.sin(t * 6)) * 6;
    g.fillStyle = figura; g.beginPath(); g.arc(x, 62 - bote, 20, 0, 7); g.fill(); g.fillRect(x - 22, 82 - bote, 44, 50);
    g.fillStyle = '#1b1b1f'; g.fillRect(x - 8, 56 - bote, 4, 4); g.fillRect(x + 4, 56 - bote, 4, 4);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 118, w, 26); g.fillStyle = '#fff'; g.fillRect(10 + ((t * 40) % 60), 126, 120, 8);   // cintillo
    texPrograma.needsUpdate = true;
    const parpadeo = 0.75 + 0.25 * Math.sin(t * 13.7) * Math.sin(t * 5.3) + (t % 1.3 < 0.08 ? 0.5 : 0);   // destello en cada corte
    luzTele.intensity = 2.2 * parpadeo; luzTele.color.set(fondo).lerp(new THREE.Color(0xffffff), 0.55);
  },
};
function modoTele(activo = true) {
  gSofa.visible = !activo; sofaTele.visible = activo;
  for (const m of teleMuro) m.visible = !activo;
  grupoTele.visible = luzTele.visible = ropa.visible = activo;
}

return {
  raiz, puerta, cajas, almohadas, tele, modoTele,
  puntos: { mesa: MESA, alturaMesa: ALTURA_MESA, puerta: [(PUERTA.x0 + PUERTA.x1) / 2, ZF], sofa: [0.15, ZF + 0.62], tele: [-2.55, ZF + 0.3],
    alturaAsiento: 0.665,
    // con modoTele: el sillón (centro, altura del asiento, orilla de enfrente y centro de cada cojín) y la tele
    sofaTele: [0.15, SOFA_TELE], asientoTele: ASIENTO_TELE, frenteSofaTele: SOFA_TELE + FRENTE_TELE, respaldoTele: RESPALDO_TELE,
    cojinesTele: [0.15 - 0.53 * ANCHO_TELE, 0.15 + 0.53 * ANCHO_TELE], teleFrente: TELE },
  // La sala tiene una sola luz: de día (luz cálida de ventana alta a la izquierda).
  horas: {
    dia() { renderer.toneMappingExposure = 1.0; scene.background = fondo; scene.environment = entorno; scene.environmentIntensity = 0.35; },
  },
  // Cada cuadro: centra la cámara de sombras en lo que se ve. Con la cámara lejos (plano general) cubre todo el cuarto.
  actualizarLuz(posCamara, puntoMirado) {
    const lejos = posCamara.distanceTo(puntoMirado) > 5.5;
    key.target.position.set(lejos ? 0.3 : puntoMirado.x, 0, lejos ? -1.2 : puntoMirado.z);
    Object.assign(key.shadow.camera, lejos ? { left: -6, right: 6, top: 6, bottom: -6 } : { left: -3, right: 3, top: 3, bottom: -3 });
    key.position.copy(dirLuz).multiplyScalar(12).add(key.target.position); key.shadow.camera.updateProjectionMatrix();
  },
};
}
