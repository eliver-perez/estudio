// Lugar «sala» del mundo casa: la sala de una casa mexicana, cálida e interior. Es un set de sitcom: muro de fondo con puerta,
// ventana y tele; muros laterales y techo; el frente está abierto hacia la cámara. Está en el origen (x = 0).
// Convención: los personajes miran hacia +z (la cámara). El muro del fondo está en z = -3.6; la mesita de centro, al frente.
// Todo cuelga de `raiz` (para ocultar la sala cuando la escena pasa en otro lugar). Devuelve raiz, horas (su luz),
// actualizarLuz() y la utilería que la coreografía puede usar: puerta (con bisagra), cajas (ocultas) y puntos.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { dibujarFutbol } from '../../../motor/futbol.js';
import { dibujarTelenovela } from '../../../motor/telenovela.js';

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
const hemi = new THREE.HemisphereLight(0xfff0dc, 0x7a5a40, 1.15); raiz.add(hemi);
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
const muroIzq = muro(X0, PUERTA.x0, 0, ALTO); muro(PUERTA.x1, X1, 0, ALTO); muro(PUERTA.x0, PUERTA.x1, PUERTA.alto, ALTO);   // muroIzq: pasillo() lo cambia por uno con la puerta del pasillo
for (const [x, s] of [[X0, 1], [X1, -1]]) add(new THREE.BoxGeometry(0.14, ALTO, ZFRENTE - ZF), muroLado, raiz, [x - s * 0.07, ALTO / 2, (ZF + ZFRENTE) / 2]);
const techo = add(new THREE.PlaneGeometry(X1 - X0, ZFRENTE - ZF), M(0xf8f1e6, 0.95, { emissive: 0x6a5a48, emissiveIntensity: 0.55 }), raiz, [0, ALTO, (ZF + ZFRENTE) / 2], [Math.PI / 2, 0, 0]); techo.castShadow = false;
const zocloIzq = add(rbox(PUERTA.x0 - X0, 0.12, 0.03, 0.01), blanco, raiz, [(X0 + PUERTA.x0) / 2, 0.06, ZF + 0.015]);   // zoclo
add(rbox(X1 - PUERTA.x1, 0.12, 0.03, 0.01), blanco, raiz, [(X1 + PUERTA.x1) / 2, 0.06, ZF + 0.015]);
for (const [x, s] of [[X0, 1], [X1, -1]]) add(rbox(0.03, 0.12, ZFRENTE - ZF, 0.01), blanco, raiz, [x + s * 0.015, 0.06, (ZF + ZFRENTE) / 2]);
add(rbox(X1 - X0, 0.08, 0.06, 0.01), blanco, raiz, [0, ALTO - 0.04, ZF + 0.03]);                       // moldura del techo
// lámpara de techo
const plafon = add(new THREE.CylinderGeometry(0.32, 0.4, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe2b0, emissiveIntensity: 1.2 }), raiz, [0.15, ALTO - 0.05, -0.4]);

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
let vidrioM;   // horas.anochecer() le cambia el paisaje
{
  const cx = 0.15, cy = 1.85, W = 1.6, H = 1.1;
  const vidrio = canvasTex(512, 352, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#a8d8f6'); c.addColorStop(0.7, '#e8f5fb'); c.addColorStop(1, '#fff4dc');
    g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(${80 + rnd() * 30},${150 + rnd() * 30},${90 + rnd() * 30},0.9)`; g.beginPath(); g.arc(rnd() * w, h - 20 + rnd() * 30, 30 + rnd() * 40, 0, 7); g.fill(); }
  });
  vidrioM = add(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: vidrio }), raiz, [cx, cy, ZF + 0.005]); vidrioM.castShadow = false;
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
let gPlanta;   // pasillo() la recorre a la esquina
{
  const g = gPlanta = grupo(-1.45, ZF + 0.35);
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
  const marco = add(rbox(w + 0.08, h + 0.08, 0.04, 0.01), M(0x3a2a20, 0.5), raiz, [x, y, ZF + 0.02]);
  const lienzo = add(new THREE.PlaneGeometry(w, h), M(0xffffff, 0.8, { map: arte }), raiz, [x, y, ZF + 0.045]); lienzo.castShadow = false;
  return [marco, lienzo];
}
const cuadroIzq = cuadro(-1.45, 2.05, 0.46, 0.6, ['#f6e6c8', '#e76f51', '#2a9d8f', '#e9c46a']);   // pasillo() lo quita (ahí va la puerta)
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
let respaldoTele;   // sofaAlFrente(true, { respaldo }) lo hace más alto
{
  const g = sofaTele, tapiz = M(0xb5674a, 0.9), tapiz2 = M(0xc47556, 0.9), pata = M(0x4a3020, 0.5), A = 2.2 * ANCHO_TELE;
  add(rbox(A, 0.16, 0.87, 0.06), tapiz, g, [0, 0.17, -0.095]);                                                    // base
  for (const s of [-1, 1]) add(rbox(A / 2 - 0.02, 0.15, 0.52, 0.07), tapiz2, g, [s * A / 4, ASIENTO_TELE - 0.075, 0.08]);   // cojines del asiento
  respaldoTele = add(rbox(A, 0.9, 0.22, 0.07), tapiz, g, [0, 0.1 + 0.45, -0.42]);                                  // respaldo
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
// Partido de futbol (opcional): tele.programa('futbol', { jugadas: [{ t, gol }], apagar }). Toma de transmisión desde arriba de la
// tribuna: la cancha con franjas, la portería a la derecha y dos equipos sin escudos (rojo y azul), con un marcador genérico.
// Cada jugada dura 3 s y termina en el segundo t: el delantero rojo se lleva el balón, se quita a dos defensas y dispara;
// con gol: false el balón se va por encima del travesaño, con gol: true entra. Entre jugadas, toques en medio campo.
// apagar (opcional): en ese segundo la tele se apaga (un destello que se cierra en una raya y luego negro; su luz se apaga).
// También sirve con el programa de siempre: tele.programa('show', { apagar }).
const FUT = { jugadas: [], apagar: Infinity };   // el dibujo del partido está en motor/futbol.js
const NOVELA = { desde: 0, planos: undefined };   // programa('telenovela'): ver tele.programa
// la tele apagándose: un destello que se cierra en una raya y luego negro (off = segundos desde que se apagó)
function teleApagada(g, w, h, off) {
  g.fillStyle = '#050506'; g.fillRect(0, 0, w, h);
  if (off < 0.12) { const k = 1 - off / 0.12; g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, h / 2 - 1 - 40 * k, w, 2 + 80 * k); }
}
const tele = {
  modo: 'show',
  // programa('futbol', { jugadas, apagar }): ver arriba. Sin llamarlo, el programa de siempre.
  // programa('telenovela', { desde, planos, apagar }): la telenovela de motor/telenovela.js desde el segundo «desde» (antes, el
  // programa de siempre); planos: [[segundo, tipo], …] en segundos del episodio (0 los dos, 1 él, 2 ella, 3 los ojos de ella).
  programa(m, { jugadas = [], apagar = Infinity, desde = 0, planos } = {}) { tele.modo = m; FUT.jugadas = jugadas; FUT.apagar = apagar; NOVELA.desde = desde; NOVELA.planos = planos; },
  // dibuja el programa (escenas inventadas que cambian cada ~1.3 s, con un presentador de caricatura) y mueve la luz
  actualizar(t) {
    if (tele.modo === 'futbol') {
      const g = programa.getContext('2d'), w = 256, h = 144, off = t - FUT.apagar;
      if (off < 0) dibujarFutbol(g, w, h, t, FUT);
      else teleApagada(g, w, h, off);
      texPrograma.needsUpdate = true;
      luzTele.intensity = off < 0 ? 2.0 * (0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1)) : off < 0.12 ? 2.5 * (1 - off / 0.12) : 0;
      luzTele.color.set(0x9fdca0).lerp(new THREE.Color(0xffffff), 0.5);
      return;
    }
    if (tele.modo === 'telenovela' && t >= NOVELA.desde) {   // la telenovela; su luz, del color del plano, baja en cada corte
      const g = programa.getContext('2d'), off = t - FUT.apagar;
      if (off < 0) {
        const { hue, brillo } = dibujarTelenovela(g, 256, 144, t - NOVELA.desde, { planos: NOVELA.planos?.map(([s, tipo]) => [s - NOVELA.desde, tipo]) });
        luzTele.intensity = 2.0 * brillo; luzTele.color.setHSL(((hue - 15) % 360) / 360, 0.75, 0.6);
      } else { teleApagada(g, 256, 144, off); luzTele.intensity = off < 0.12 ? 2.5 * (1 - off / 0.12) : 0; }
      texPrograma.needsUpdate = true;
      return;
    }
    if (t >= FUT.apagar) {   // programa('show', { apagar }): el programa de siempre, que se apaga en ese segundo
      const off = t - FUT.apagar;
      teleApagada(programa.getContext('2d'), 256, 144, off); texPrograma.needsUpdate = true;
      luzTele.intensity = off < 0.12 ? 2.5 * (1 - off / 0.12) : 0;
      return;
    }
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
// sofaAlFrente(true): solo el sillón al frente (el de modoTele), sin la tele ni la ropa; detrás queda espacio para esconderse
// respaldo (opcional): altura del respaldo en metros (1.0 si no se dice): un sillón de respaldo alto, por ejemplo para esconderse
// enfrente de él sin que se vea desde atrás.
function sofaAlFrente(activo = true, { respaldo = RESPALDO_TELE } = {}) {
  gSofa.visible = !activo; sofaTele.visible = activo;
  respaldoTele.scale.y = (respaldo - 0.1) / 0.9; respaldoTele.position.y = 0.1 + (respaldo - 0.1) / 2;
}
function modoTele(activo = true) {
  sofaAlFrente(activo);
  for (const m of teleMuro) m.visible = !activo;
  grupoTele.visible = luzTele.visible = ropa.visible = activo;
}

// =====================================================================================================================
// Opciones de la sala que solo aparecen si un episodio las usa (sin ellas, la sala se ve exactamente igual que siempre).
// Usan su propio azar (rnd2) para no cambiar nada de lo de arriba.
// =====================================================================================================================
let seed2 = 71; const rnd2 = () => (seed2 = (seed2 * 16807) % 2147483647) / 2147483647;
const clamp01 = (k) => Math.max(0, Math.min(1, k));

// ---------- hora «anochecer»: ventana azul oscuro, dos lámparas de pie y luz cálida ----------
const fondoNoche = new THREE.Color(0x15110e);
const vidrioDia = vidrioM.material.map, afueraDia = fondoAfuera.material.map;
const vidrioNoche = canvasTex(512, 352, (g, w, h) => {
  const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#1b2550'); c.addColorStop(0.62, '#3c4f8a'); c.addColorStop(0.9, '#8a6f8f'); c.addColorStop(1, '#c98f6e');
  g.fillStyle = c; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,250,230,${0.4 + rnd2() * 0.6})`; g.beginPath(); g.arc(rnd2() * w, rnd2() * h * 0.55, 0.8 + rnd2() * 1.6, 0, 7); g.fill(); }
  g.fillStyle = '#121a2c'; for (const [x, a, b] of [[30, 90, 60], [150, 70, 46], [300, 110, 70], [430, 80, 52]]) g.fillRect(x, h - b, a, b);   // casas de enfrente
  g.fillStyle = '#ffcf7a'; for (const [x, y] of [[52, 310], [92, 314], [330, 300], [372, 304], [455, 316]]) g.fillRect(x, y, 14, 12);          // ventanas prendidas
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${18 + rnd2() * 10},${30 + rnd2() * 12},${28 + rnd2() * 10},1)`; g.beginPath(); g.arc(rnd2() * w, h - 8 + rnd2() * 20, 26 + rnd2() * 30, 0, 7); g.fill(); }
});
const afueraNoche = canvasTex(1024, 512, (g, w, h) => {
  const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#1b2550'); c.addColorStop(0.65, '#45558c'); c.addColorStop(1, '#2a2a34');
  g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2430'; g.fillRect(0, h * 0.8, w, h);
});
const lamparas = new THREE.Group(); lamparas.visible = false; raiz.add(lamparas);
const listaLamparas = [[-2.55, ZF + 0.32], [3.88, ZF + 0.42]].map(([x, z]) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); lamparas.add(g);
  const metal = M(0x3a2c22, 0.4, { metalness: 0.5 });
  add(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 28), metal, g, [0, 0.015, 0]);
  add(new THREE.CylinderGeometry(0.014, 0.014, 1.32, 10), metal, g, [0, 0.68, 0]);
  const pantalla = add(new THREE.CylinderGeometry(0.14, 0.22, 0.3, 32, 1, true), M(0xf6dfb4, 0.9, { emissive: 0xffbf73, emissiveIntensity: 0.9, side: THREE.DoubleSide }), g, [0, 1.42, 0]);
  pantalla.castShadow = false;
  const luz = new THREE.PointLight(0xffb15e, 0, 6.5, 1.5); luz.position.set(0, 1.38, 0.05); g.add(luz);
  return { g, luz, pantalla };
});
// luz de la ventana de noche (azulada, desde atrás): es la que queda en el apagón y deja ver siluetas
const luna = new THREE.DirectionalLight(0x8eaaf0, 0); luna.visible = false; luna.position.set(0.15, 2.6, -3.4); luna.target.position.set(0.15, 0.4, 2.0); raiz.add(luna, luna.target);

// ---------- apagón: luces(k), con k = 1 (prendidas) a 0 (apagadas) ----------
// Cada hora guarda cómo quedan sus luces; luces(k) las baja en esa proporción. Lo que entra por la ventana (y la luz del
// pasillo) se queda, para que en lo oscuro se distingan las siluetas.
const base = {};
function guardarBase() {
  Object.assign(base, { hemi: hemi.intensity, key: key.intensity, lampara: lampara.intensity, env: scene.environmentIntensity,
    techo: techo.material.emissiveIntensity, plafon: plafon.material.emissiveIntensity,
    lamparas: listaLamparas.map(l => [l.luz.intensity, l.pantalla.material.emissiveIntensity]) });
}
let kLuces = 1;
function luces(k) {
  k = kLuces = clamp01(k);
  hemi.intensity = base.hemi * (0.1 + 0.9 * k); key.intensity = base.key * k; lampara.intensity = base.lampara * k;
  scene.environmentIntensity = base.env * (0.12 + 0.88 * k);
  actualizarPasillo();
  techo.material.emissiveIntensity = base.techo * (0.06 + 0.94 * k); plafon.material.emissiveIntensity = base.plafon * (0.03 + 0.97 * k);
  listaLamparas.forEach((l, i) => { l.luz.intensity = base.lamparas[i][0] * k; l.pantalla.material.emissiveIntensity = base.lamparas[i][1] * (0.03 + 0.97 * k); });
}

// ---------- pasillo(true): puerta al pasillo (a los cuartos) en el muro del fondo, a la izquierda ----------
// Está entre la tele y la ventana (en el lugar de la planta y el cuadro de la izquierda). Es distinta de la de entrada: blanca,
// con dos tableros, y abre hacia el pasillo (lejos de la cámara). Detrás hay un pasillo corto con su propia luz cálida, que
// entra a la sala por la puerta cuando se abre. La tele del muro y el cuadro se quitan (el reloj se queda) y la planta se
// recorre a la esquina. El apagador está a la izquierda de la puerta.
const P2 = { x0: -2.1, x1: -1.18, alto: 2.15 }, CX2 = (P2.x0 + P2.x1) / 2;
const grupoPasillo = new THREE.Group(); grupoPasillo.visible = false; raiz.add(grupoPasillo);
{
  const muroP = (x0, x1, y0, y1) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.14), muroFondo, grupoPasillo, [(x0 + x1) / 2, (y0 + y1) / 2, ZF - 0.07]);
  muroP(X0, P2.x0, 0, ALTO); muroP(P2.x1, PUERTA.x0, 0, ALTO); muroP(P2.x0, P2.x1, P2.alto, ALTO);
  add(rbox(P2.x0 - X0, 0.12, 0.03, 0.01), blanco, grupoPasillo, [(X0 + P2.x0) / 2, 0.06, ZF + 0.015]);
  add(rbox(PUERTA.x0 - P2.x1, 0.12, 0.03, 0.01), blanco, grupoPasillo, [(P2.x1 + PUERTA.x0) / 2, 0.06, ZF + 0.015]);
  const marco = M(0xf7f3ea, 0.45);
  add(rbox(0.09, P2.alto + 0.09, 0.2, 0.02), marco, grupoPasillo, [P2.x0 - 0.045, (P2.alto + 0.09) / 2, ZF - 0.02]);
  add(rbox(0.09, P2.alto + 0.09, 0.2, 0.02), marco, grupoPasillo, [P2.x1 + 0.045, (P2.alto + 0.09) / 2, ZF - 0.02]);
  add(rbox(P2.x1 - P2.x0 + 0.27, 0.09, 0.2, 0.02), marco, grupoPasillo, [CX2, P2.alto + 0.045, ZF - 0.02]);
  add(rbox(0.08, 0.12, 0.015, 0.006), M(0xf7f3ea, 0.4), grupoPasillo, [P2.x0 - 0.2, 1.2, ZF + 0.008]);          // apagador
  add(rbox(0.022, 0.04, 0.012, 0.004), M(0xe2ddd2, 0.4), grupoPasillo, [P2.x0 - 0.2, 1.2, ZF + 0.018]);
  // el pasillo: piso (el de la sala ya pasa por debajo), muros, techo y una lámpara; los muros brillan un poco (luz cálida)
  const ZP = ZF - 0.14, FONDO_P = ZF - 1.75, IZQ_P = P2.x0 - 0.75, DER_P = P2.x1 + 1.6, ALTO_P = 2.6;
  const pared = M(0xead2a8, 0.9, { emissive: 0x6b4420, emissiveIntensity: 0.45 });
  add(new THREE.BoxGeometry(DER_P - IZQ_P, ALTO_P, 0.1), pared, grupoPasillo, [(IZQ_P + DER_P) / 2, ALTO_P / 2, FONDO_P]);
  add(new THREE.BoxGeometry(0.1, ALTO_P, ZP - FONDO_P), pared, grupoPasillo, [IZQ_P, ALTO_P / 2, (ZP + FONDO_P) / 2]);
  add(new THREE.BoxGeometry(0.1, ALTO_P, ZP - FONDO_P), pared, grupoPasillo, [DER_P, ALTO_P / 2, (ZP + FONDO_P) / 2]);
  add(new THREE.BoxGeometry(DER_P - IZQ_P, 0.1, ZP - FONDO_P), M(0xf3e6d2, 0.95, { emissive: 0x6b4420, emissiveIntensity: 0.3 }), grupoPasillo, [(IZQ_P + DER_P) / 2, ALTO_P, (ZP + FONDO_P) / 2]);
  add(rbox(0.5, 0.06, 0.26, 0.02), M(0xfff1d6, 0.5, { emissive: 0xffd08a, emissiveIntensity: 1.3 }), grupoPasillo, [CX2 + 0.2, ALTO_P - 0.08, ZF - 0.95]);   // lámpara del pasillo
  add(rbox(0.5, 0.4, 0.03, 0.01), M(0x3a2a20, 0.5), grupoPasillo, [CX2 + 0.15, 1.5, FONDO_P + 0.06]);                                                 // un cuadro
  add(new THREE.PlaneGeometry(0.42, 0.32), M(0xffffff, 0.8, { map: canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#cfe8f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5aa469'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.4, h * 0.35); g.lineTo(w * 0.7, h * 0.7); g.lineTo(w, h * 0.45); g.lineTo(w, h); g.fill(); }) }), grupoPasillo, [CX2 + 0.15, 1.5, FONDO_P + 0.08]).castShadow = false;
}
// la hoja: bisagra en la orilla izquierda; con k = 1 queda abierta hacia el pasillo
const bisagra2 = new THREE.Group(); bisagra2.position.set(P2.x0 + 0.015, 0, ZF - 0.07); grupoPasillo.add(bisagra2);
{
  const ancho = P2.x1 - P2.x0 - 0.03, pintura = M(0xfaf6ee, 0.5), tablero = M(0xefe7d8, 0.5);
  add(rbox(ancho, P2.alto - 0.015, 0.045, 0.012), pintura, bisagra2, [ancho / 2, (P2.alto - 0.015) / 2, 0]);
  for (const [y, hh] of [[0.55, 0.75], [1.55, 0.85]]) for (const sz of [-1, 1]) add(rbox(ancho - 0.24, hh, 0.012, 0.006), tablero, bisagra2, [ancho / 2, y, sz * 0.026]);
  for (const sz of [-1, 1]) add(new THREE.SphereGeometry(0.032, 20, 14), M(0xb9b9b9, 0.25, { metalness: 0.85 }), bisagra2, [ancho - 0.08, 1.0, sz * 0.05]);
}
// la luz del pasillo que entra por la puerta: un reflector detrás del muro (los muros y la hoja le hacen sombra,
// así que solo pasa por el hueco; además se apaga del todo con la puerta cerrada)
const luzPasillo = new THREE.SpotLight(0xffc27e, 0, 9, 0.62, 0.55, 1.1);
luzPasillo.position.set(CX2 + 0.25, 2.05, ZF - 1.35); luzPasillo.target.position.set(CX2 - 0.1, 0, ZF + 2.4);
luzPasillo.castShadow = true; luzPasillo.shadow.mapSize.set(1024, 1024); luzPasillo.shadow.bias = -0.0006; luzPasillo.shadow.normalBias = 0.02;
luzPasillo.shadow.camera.near = 0.3; luzPasillo.shadow.camera.far = 10;
grupoPasillo.add(luzPasillo, luzPasillo.target);
const INTENSIDAD_PASILLO = 26;
let kPuerta = 0;
function actualizarPasillo() { luzPasillo.intensity = INTENSIDAD_PASILLO * Math.min(1, kPuerta * 4) * (1 - 0.65 * kLuces); }   // con la sala prendida, casi no se nota
const puertaPasillo = { bisagra: bisagra2, abrir(k) { kPuerta = clamp01(k); bisagra2.rotation.y = kPuerta * 1.55; actualizarPasillo(); } };
puertaPasillo.abrir(0);
function pasillo(activo = true) {
  grupoPasillo.visible = activo; muroIzq.visible = zocloIzq.visible = !activo;
  for (const m of [...teleMuro, ...cuadroIzq]) m.visible = !activo;
  gPlanta.position.x = activo ? -3.6 : -1.45;
}

// ---------- montón sobre la mesita (opcional): para echar cosas suaves una encima de otra ----------
// const m = monton(): una superficie de alturas (la mesita y el piso); m.agregar(alto) la sube con lo que se pone encima
// (alto(x, z) = altura de su cara de arriba, o -Infinity donde no está) y m.alto(x, z) dice qué tan alto está todo ahí.
// Cojines y cobija se asientan sobre ella: así nada flota ni se atraviesa.
function monton({ x0 = MESA[0] - 1.0, x1 = MESA[0] + 1.0, z0 = MESA[1] - 0.9, z1 = MESA[1] + 0.7, paso = 0.02 } = {}) {
  const nx = Math.round((x1 - x0) / paso) + 1, nz = Math.round((z1 - z0) / paso) + 1, H = new Float32Array(nx * nz);
  const sobreMesa = (x, z) => Math.abs(x - MESA[0]) <= 0.55 && Math.abs(z - MESA[1]) <= 0.31;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * paso, z = z0 + j * paso; H[j * nx + i] = sobreMesa(x, z) ? ALTURA_MESA : 0; }
  const alto = (x, z) => {
    const fi = Math.max(0, Math.min(nx - 1.001, (x - x0) / paso)), fj = Math.max(0, Math.min(nz - 1.001, (z - z0) / paso)), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
    const h = (a, b) => H[b * nx + a];
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  };
  return { alto, agregar(f) { for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, a = f(x0 + i * paso, z0 + j * paso); if (a > H[k]) H[k] = a; } } };
}

// ---------- cojines sueltos (ocultos): cojines de sala cuadrados, gruesos y suaves ----------
// 0.44 × 0.44, con las orillas redondeadas y el centro abultado (0.15 de grueso en el centro, 0.08 en las orillas).
// cojines.colocar(i, x, y, z, giroX, giroY, giroZ): el cojín i, acostado, con su centro en (x, y, z) (su base queda 0.035 abajo).
//   Los giros van en ese orden: X, luego Y (rumbo) y al final Z (ladearlo, ya con su rumbo). Para cargarlo o tenerlo en el sillón.
// cojines.asentar(i, { x, z, giro, soporte, rigidez, aplasta }): calcula cómo queda echado encima de lo que hay abajo (soporte(x, z) =
//   altura de lo de abajo, por ejemplo monton().alto): se apoya en lo más alto, se recarga y se dobla un poco hacia lo más bajo
//   (rigidez: más alta = se dobla más). Devuelve alto(x, z), su cara de arriba ya con «aplasta», para echarle algo encima (monton().agregar).
// cojines.asentado(i, { sube, aplasta, dx, dz }): lo muestra asentado; sube y dx/dz lo mueven (para que caiga), aplasta (0–1) lo aplasta.
const grupoCojines = new THREE.Group(); raiz.add(grupoCojines);
const COJ_W = 0.44, COJ_ARRIBA = 0.11, COJ_ORILLA = 0.045, COJ_ABAJO = 0.035, COJ_P = 0.3, COJ_Q = 0.55;
const spow = (v, p) => Math.sign(v) * Math.abs(v) ** p;
const grosorCojin = (X, Z) => COJ_ORILLA + (COJ_ARRIBA - COJ_ORILLA) * (1 - X * X) * (1 - Z * Z);
const arribaCojin = (lx, lz) => {   // altura de la cara de arriba sobre su base (local), o -Infinity fuera del cojín
  const X = 2 * lx / COJ_W, Z = 2 * lz / COJ_W, e = Math.abs(X) ** (2 / COJ_P) + Math.abs(Z) ** (2 / COJ_P);
  return e >= 1 ? -Infinity : COJ_ABAJO + (1 - e) ** (COJ_Q / 2) * grosorCojin(X, Z);
};
const geoCojin = (() => {   // superelipsoide: cuadrado con las orillas redondas, el centro abultado arriba y casi plano abajo
  let g = new THREE.SphereGeometry(1, 48, 32); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const X = spow(pos.getX(i), COJ_P), Y = spow(pos.getY(i), COJ_Q), Z = spow(pos.getZ(i), COJ_P);
    pos.setXYZ(i, X * COJ_W / 2, Y > 0 ? Y * grosorCojin(X, Z) : Y * COJ_ABAJO, Z * COJ_W / 2);
  }
  g.computeVertexNormals(); return g;
})();
const listaCojines = [0x2a9d8f, 0xe76f51, 0xe3a32f, 0x8f5aa6, 0xf1e3c8].map(c => { const m = new THREE.Mesh(geoCojin, M(c, 0.9)); m.castShadow = m.receiveShadow = true; m.visible = false; m.rotation.order = 'ZYX'; grupoCojines.add(m); return m; });
const asentados = {};
const cojines = {
  lista: listaCojines,
  ocultar() { for (const c of listaCojines) c.visible = false; },
  colocar(i, x, y, z, rx = 0, ry = 0, rz = 0) { const c = listaCojines[i]; c.geometry = geoCojin; c.visible = true; c.position.set(x, y, z); c.rotation.set(rx, ry, rz); c.scale.set(1, 1, 1); },
  asentar(i, { x, z, giro = 0, soporte, rigidez = 3, aplasta = 1 }) {
    const cg = Math.cos(giro), sg = Math.sin(giro), mundo = (lx, lz) => [x + lx * cg + lz * sg, z - lx * sg + lz * cg];
    const muestras = [];
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const [qx, qz] = mundo(a * 0.05, b * 0.05); muestras.push([qx, qz, soporte(qx, qz)]); }
    const base = (px, pz) => { let h = soporte(px, pz); for (const [qx, qz, s] of muestras) { const d2 = (px - qx) ** 2 + (pz - qz) ** 2, v = s - rigidez * d2; if (v > h) h = v; } return h; };
    const Y0 = base(x, z), p0 = geoCojin.attributes.position, n = p0.count, abajo = new Float32Array(n), grueso = new Float32Array(n), xz = new Float32Array(n * 2);
    for (let k = 0; k < n; k++) { const [px, pz] = mundo(p0.getX(k), p0.getZ(k)); xz[2 * k] = px - x; xz[2 * k + 1] = pz - z; abajo[k] = base(px, pz) - Y0; grueso[k] = p0.getY(k) + COJ_ABAJO; }
    const geo = asentados[i]?.geo ?? geoCojin.clone();
    asentados[i] = { geo, x, z, Y0, abajo, grueso, xz, a: null };
    listaCojines[i].userData.Y0 = Y0;
    return (qx, qz) => { const dx = qx - x, dz = qz - z, t = arribaCojin(dx * cg - dz * sg, dx * sg + dz * cg); return t === -Infinity ? -Infinity : base(qx, qz) + t * aplasta; };
  },
  asentado(i, { sube = 0, aplasta = 1, dx = 0, dz = 0 } = {}) {
    const c = listaCojines[i], A = asentados[i];
    if (A.a !== aplasta) {   // aplastado: menos grueso sobre lo que tiene abajo (nunca se hunde en lo de abajo) y un poco más ancho
      const pos = A.geo.attributes.position, ancho = 1 + (1 - aplasta) * 0.3;
      for (let k = 0; k < pos.count; k++) pos.setXYZ(k, A.xz[2 * k] * ancho, A.abajo[k] + A.grueso[k] * aplasta, A.xz[2 * k + 1] * ancho);
      pos.needsUpdate = true; A.geo.computeVertexNormals(); A.geo.computeBoundingSphere(); A.a = aplasta;
    }
    c.geometry = A.geo; c.visible = true; c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.position.set(A.x + dx, A.Y0 + sube, A.z + dz);
  },
};

// ---------- cobija (oculta): doblada, o echada encima de un montón ----------
// cobija.doblada(x, y, z, giroY): doblada (0.46 × 0.12 × 0.36), y = altura de su base.
// cobija.preparar(cx, cz, soporte, { pendiente }): calcula cómo queda echada (1.45 × 0.8, centrada en cx, cz) encima de lo que
//   hay abajo (soporte(x, z), por ejemplo monton().alto): cubre lo más alto y cae por los lados con pliegues, como una sábana
//   (pendiente: qué tan rápido cae desde lo que la sostiene, más alta = tela más pesada; meseta: cuánto se queda a la altura de lo que
//   la sostiene antes de caer). Devuelve alto(x, z), su cara de arriba (para ponerle algo encima).
// cobija.cubrir({ cae }): la muestra echada; cae (m) la sube, para animarla cayendo.
const telaCobija = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f3e3c3'; g.fillRect(0, 0, w, h);
  const franjas = ['#c8553d', '#3d6f8f', '#e9a03b']; for (let i = 0; i < 8; i++) { g.fillStyle = franjas[i % 3]; g.fillRect(0, 14 + i * 31, w, i % 3 === 1 ? 10 : 6); }
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(0,0,0,${rnd2() * 0.07})`; g.fillRect(rnd2() * w, rnd2() * h, 2, 2); }
});
const mCobija = M(0xffffff, 0.95, { map: telaCobija, side: THREE.DoubleSide });
const cobijaDoblada = add(rbox(0.46, 0.12, 0.36, 0.05), mCobija, raiz); cobijaDoblada.visible = false;
const NX = 58, NZ = 32, ANCHO_C = 1.45, FONDO_C = 0.8;
const geoCobija = new THREE.PlaneGeometry(ANCHO_C, FONDO_C, NX, NZ); geoCobija.rotateX(-Math.PI / 2);
const cobijaTendida = new THREE.Mesh(geoCobija, mCobija); cobijaTendida.castShadow = cobijaTendida.receiveShadow = true; cobijaTendida.visible = false; raiz.add(cobijaTendida);
const cobija = {
  doblada(x, y, z, ry = 0) { cobijaTendida.visible = false; cobijaDoblada.visible = true; cobijaDoblada.position.set(x, y + 0.06, z); cobijaDoblada.rotation.set(0, ry, 0); },
  ocultar() { cobijaDoblada.visible = cobijaTendida.visible = false; },
  preparar(cx, cz, soporte, { pendiente = 1.5, meseta = 0.05 } = {}) {
    const muestras = [];
    for (let x = cx - ANCHO_C / 2 - 0.1; x <= cx + ANCHO_C / 2 + 0.1; x += 0.03) for (let z = cz - FONDO_C / 2 - 0.1; z <= cz + FONDO_C / 2 + 0.1; z += 0.03) muestras.push([x, z, soporte(x, z)]);
    const tendida = (px, pz) => {   // la tela se sostiene en lo más alto y cae con «pendiente» (nunca por debajo de lo que tiene abajo)
      let h = soporte(px, pz), cerca = h;
      for (const [qx, qz, s] of muestras) { const d = Math.hypot(px - qx, pz - qz), v = s - pendiente * Math.max(0, d - meseta); if (v > h) h = v; if (d < 0.3 && s > cerca) cerca = s; }   // (la tela no se mete entre puntos cercanos)
      return [Math.max(h, 0.004), cerca];
    };
    const pos = geoCobija.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const u = (k % (NX + 1)) / NX, v = Math.floor(k / (NX + 1)) / NZ;
      let x = cx + (u - 0.5) * ANCHO_C, z = cz + (v - 0.5) * FONDO_C;
      const [h, cerca] = tendida(x, z), colgada = Math.min(1, Math.max(0, (cerca - h) / 0.2));
      const ang = Math.atan2(z - cz, x - cx), pliegue = Math.sin(ang * 11 + 0.7 * Math.sin(ang * 3)) * colgada;   // pliegues que bajan por los lados
      x += Math.cos(ang) * 0.014 * pliegue; z += Math.sin(ang) * 0.014 * pliegue;
      const y = Math.max(h + 0.012 + 0.012 * pliegue, soporte(x, z) + 0.008);
      pos.setXYZ(k, x, y, z);
    }
    pos.needsUpdate = true; geoCobija.computeVertexNormals(); geoCobija.computeBoundingSphere();
    return (qx, qz) => (Math.abs(qx - cx) <= ANCHO_C / 2 && Math.abs(qz - cz) <= FONDO_C / 2 ? tendida(qx, qz)[0] + 0.016 : -Infinity);
  },
  cubrir({ cae = 0 } = {}) { cobijaDoblada.visible = false; cobijaTendida.visible = true; cobijaTendida.position.set(0, cae, 0); },
};

// ---------- decoración de cumpleaños (oculta): globos y un letrero «¡Feliz cumpleaños!» ----------
// cumple.letrero.colgar(a, b): el letrero de banderitas entre dos puntos [x, y, z] (cada extremo, donde va amarrado el
//   cordón); mide 2.97 m: si los puntos están más cerca, el cordón se pandea. Para «a medio colgar», un extremo en su clavo
//   y el otro en la mano de alguien, o colgando chueco de donde se atoró.
// cumple.ramo(i, [x, y, z], t): ramo i (0–2) de tres globos amarrados en ese punto (se mecen solos con t).
// cumple.globo(i, [x, y, z], t, centro): globo suelto i (0–3) con la punta del hilo en ese punto (por ejemplo, la mano de un niño);
//   si sube hasta el techo se queda ahí con el hilo colgando. centro (opcional): dónde flota el globo (para un globo de mano que
//   no debe atravesar cabezas; ver globoDeMano en fiesta-sorpresa); el hilo va tenso de la mano al globo.
// cumple.ocultar(): esconde todo (cada pieza se muestra al colocarla, cada cuadro).
const COLORES_GLOBO = [0xe63946, 0xf4c542, 0x3a86ff, 0x2ec4b6, 0xff6fa5, 0x9b5de5, 0xff8c42];
const grupoCumple = new THREE.Group(); raiz.add(grupoCumple);
const geoGlobo = new THREE.SphereGeometry(0.15, 28, 20), geoNudo = new THREE.ConeGeometry(0.022, 0.04, 10), geoHilo = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 5);
const mHilo = M(0xf4f1ea, 0.6), LARGO_HILO = 0.8;
function hacerGlobo(i) {
  const g = new THREE.Group(); g.visible = false; grupoCumple.add(g);
  const m = M(COLORES_GLOBO[i % COLORES_GLOBO.length], 0.32, { metalness: 0.05 });
  const b = add(geoGlobo, m, g, [0, 0, 0], [0, 0, 0], [1, 1.18, 1]); add(geoNudo, m, g, [0, -0.19, 0], [Math.PI, 0, 0]);
  const hilo = add(geoHilo, mHilo, grupoCumple); hilo.visible = false; hilo.castShadow = false;
  return { g, hilo };
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), ARRIBA = new THREE.Vector3(0, 1, 0);
function ponerHilo(hilo, a, b) {   // un hilo recto de a a b
  _a.set(...a); _b.set(...b); const d = _b.clone().sub(_a), L = d.length();
  hilo.visible = true; hilo.position.copy(_a).addScaledVector(d, 0.5); hilo.scale.set(1, Math.max(0.001, L), 1); hilo.quaternion.setFromUnitVectors(ARRIBA, d.normalize());
}
function ponerGlobo(gl, punta, centro, t, fase) {
  gl.g.visible = true; gl.g.position.set(...centro); gl.g.rotation.set(Math.sin(t * 1.3 + fase) * 0.08, fase, Math.sin(t * 1.1 + fase * 2) * 0.1);
  ponerHilo(gl.hilo, punta, [centro[0], centro[1] - 0.2, centro[2]]);
}
const ramos = [0, 1, 2].map(r => [0, 1, 2].map(j => hacerGlobo(r * 3 + j + r)));
const sueltos = [0, 1, 2, 3].map(i => hacerGlobo(i * 2 + 1));
const TECHO_GLOBO = ALTO - 0.19;
const letreroTex = canvasTex(2048, 192, (g, w, h) => {
  const texto = '¡FELIZ CUMPLEAÑOS!', n = texto.length, paso = w / n, cols = ['#e63946', '#f4a261', '#2a9d8f', '#3a86ff', '#e9c46a', '#9b5de5', '#ff6fa5'];
  g.clearRect(0, 0, w, h); g.fillStyle = '#f4f1ea'; g.fillRect(0, 6, w, 6);   // el cordón
  let k = 0;
  [...texto].forEach((ch, i) => {
    if (ch === ' ') return;
    const x0 = i * paso + 5, x1 = (i + 1) * paso - 5, col = cols[k++ % cols.length];
    g.fillStyle = col; g.beginPath(); g.moveTo(x0, 10); g.lineTo(x1, 10); g.lineTo((x0 + x1) / 2, h - 4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x0, 10, x1 - x0, 8);
    g.fillStyle = col === '#e9c46a' || col === '#f4a261' ? '#5a2a10' : '#ffffff'; g.font = 'bold 72px "Arial Rounded MT Bold", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, (x0 + x1) / 2, 64);
  });
}); letreroTex.wrapS = letreroTex.wrapT = THREE.ClampToEdgeWrapping;
const LARGO_LETRERO = 2.97, ALTO_LETRERO = 0.278, NL = 48;
const geoLetrero = new THREE.PlaneGeometry(1, 1, NL, 1);
const letreroM = new THREE.Mesh(geoLetrero, M(0xffffff, 0.85, { map: letreroTex, alphaTest: 0.5, side: THREE.DoubleSide }));
letreroM.receiveShadow = true; letreroM.castShadow = false; letreroM.visible = false; letreroM.frustumCulled = false; grupoCumple.add(letreroM);
const cumple = {
  letrero: {
    colgar(a, b) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = A.distanceTo(B);
      const pandeo = d < LARGO_LETRERO ? Math.sqrt(3 * d * (LARGO_LETRERO - d) / 8) : 0;   // arco de parábola con el largo del cordón
      const pos = geoLetrero.attributes.position;
      for (let i = 0; i <= NL; i++) {
        const u = i / NL, p = A.clone().lerp(B, u); p.y -= pandeo * 4 * u * (1 - u);
        pos.setXYZ(i, p.x, p.y, p.z); pos.setXYZ(i + NL + 1, p.x, p.y - ALTO_LETRERO, p.z);   // las banderitas cuelgan derechas
      }
      pos.needsUpdate = true; geoLetrero.computeVertexNormals(); letreroM.visible = true;
    },
  },
  ramo(i, p, t) { ramos[i].forEach((gl, j) => { const a = (j - 1) * 0.9 + i, c = [p[0] + Math.sin(a) * 0.2 + Math.sin(t * 0.9 + j + i) * 0.03, p[1] + 0.92 + 0.12 * (j % 2), p[2] + Math.cos(a) * 0.12]; ponerGlobo(gl, p, c, t, j * 2.1 + i); }); },
  globo(i, p, t, centro) {
    const gl = sueltos[i], f = i * 1.7;
    if (centro) { const c = [centro[0], Math.min(TECHO_GLOBO, centro[1]), centro[2]]; return ponerGlobo(gl, p, c, t, f); }   // centro: dónde flota (el hilo va tenso de p al globo)
    const c = [p[0] + Math.sin(t * 1.4 + f) * 0.04, Math.min(TECHO_GLOBO, p[1] + LARGO_HILO), p[2] + Math.cos(t * 1.2 + f) * 0.03];
    ponerGlobo(gl, [p[0], Math.min(p[1], c[1] - LARGO_HILO), p[2]], c, t, f);
  },
  ocultar() { letreroM.visible = false; for (const gl of [...ramos.flat(), ...sueltos]) { gl.g.visible = false; gl.hilo.visible = false; } },
};

// ---------- librero (opcional, oculto): un librero de madera con libros, alto (1.65 m) ----------
// librero.colocar(x, z, giro): lo pone de pie en (x, z) con el frente (los libros) hacia giro (0 = hacia la cámara). Tiene la
// espalda cerrada: sirve, por ejemplo, para que algo no se vea desde atrás (detrás del sillón, tapa la vista desde la puerta del pasillo).
const LIB = { w: 1.4, h: 1.65, d: 0.32 };
const grupoLibrero = new THREE.Group(); grupoLibrero.visible = false; raiz.add(grupoLibrero);
{
  const madera = M(0x7a5236, 0.6), fondoL = M(0x5e3f29, 0.75), t = 0.03;
  add(rbox(LIB.w, t, LIB.d, 0.01), madera, grupoLibrero, [0, LIB.h - t / 2, 0]);                                     // tapa
  add(rbox(LIB.w, 0.08, LIB.d, 0.01), madera, grupoLibrero, [0, 0.04, 0]);                                          // zoclo
  for (const sx of [-1, 1]) add(rbox(t, LIB.h, LIB.d, 0.01), madera, grupoLibrero, [sx * (LIB.w - t) / 2, LIB.h / 2, 0]);   // costados
  add(new THREE.BoxGeometry(LIB.w - 2 * t, LIB.h - 0.08, 0.015), fondoL, grupoLibrero, [0, LIB.h / 2 + 0.04, -LIB.d / 2 + 0.008]);   // espalda cerrada
  const repisas = [0.08, 0.47, 0.86, 1.25];
  for (const y of repisas.slice(1)) add(rbox(LIB.w - 2 * t, 0.025, LIB.d - 0.02, 0.005), madera, grupoLibrero, [0, y, 0.005]);
  const colores = [0xc8553d, 0x3d6f8f, 0xe9a03b, 0x5a8f5a, 0x8f5aa6, 0xf2e8cf, 0x2a9d8f, 0xd1495b];
  repisas.forEach((y0, r) => {   // libros de alturas y grosores distintos, alguno ladeado, y un hueco con un adorno
    let x = -LIB.w / 2 + t + 0.02; const fin = LIB.w / 2 - t - 0.02, hueco = r % 2 ? 0.35 : -0.3;
    while (x < fin - 0.03) {
      if (Math.abs(x - hueco) < 0.12) { x += 0.26; continue; }
      const g = 0.025 + rnd2() * 0.035, hL = 0.22 + rnd2() * 0.1, lad = rnd2() < 0.08 ? 0.25 : 0;
      if (x + g > fin) break;
      add(rbox(g, hL, 0.2 + rnd2() * 0.05, 0.004), M(colores[Math.floor(rnd2() * colores.length)], 0.8), grupoLibrero, [x + g / 2 + lad * 0.08, y0 + 0.013 + hL / 2 - lad * 0.02, 0.02], [0, 0, -lad]);
      x += g + 0.003 + lad * 0.12;
    }
    add(new THREE.SphereGeometry(0.06, 16, 12), M(r % 2 ? 0xd6a24a : 0x6fa8dc, 0.4), grupoLibrero, [hueco, y0 + 0.07, 0.02]);
  });
  const g = new THREE.Group(); g.position.set(0.45, LIB.h, 0); grupoLibrero.add(g);   // una planta chiquita arriba
  add(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 16), M(0xc0653a, 0.8), g, [0, 0.06, 0]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const h = add(new THREE.SphereGeometry(0.05, 10, 8), M(0x3f9150, 0.7), g, [Math.cos(a) * 0.05, 0.17 + (i % 2) * 0.04, Math.sin(a) * 0.05]); h.scale.set(0.7, 1.8, 0.5); h.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); }
}
const librero = { medidas: LIB, colocar(x, z, giro = 0) { grupoLibrero.visible = true; grupoLibrero.position.set(x, 0, z); grupoLibrero.rotation.y = giro; }, ocultar() { grupoLibrero.visible = false; } };

return {
  raiz, puerta, cajas, almohadas, tele, modoTele,
  sofaAlFrente, pasillo, puertaPasillo, luces, cojines, cobija, monton, cumple, librero,
  puntos: { mesa: MESA, alturaMesa: ALTURA_MESA, puerta: [(PUERTA.x0 + PUERTA.x1) / 2, ZF], sofa: [0.15, ZF + 0.62], tele: [-2.55, ZF + 0.3],
    alturaAsiento: 0.665,
    // con modoTele: el sillón (centro, altura del asiento, orilla de enfrente y centro de cada cojín) y la tele
    sofaTele: [0.15, SOFA_TELE], asientoTele: ASIENTO_TELE, frenteSofaTele: SOFA_TELE + FRENTE_TELE, respaldoTele: RESPALDO_TELE,
    cojinesTele: [0.15 - 0.53 * ANCHO_TELE, 0.15 + 0.53 * ANCHO_TELE], teleFrente: TELE,
    // con pasillo(): la puerta del pasillo (centro del hueco en el muro) y la altura de su dintel
    puertaPasillo: [CX2, ZF], altoPuertaPasillo: P2.alto },
  // Horas de la sala:
  //   dia        la de siempre: luz cálida de ventana alta a la izquierda
  //   anochecer  afuera ya está oscuro (ventana azul con casas y estrellas); dos lámparas de pie y el plafón dan una luz
  //              cálida, y por la ventana entra una luz azulada que se queda en el apagón (ver luces(k))
  horas: {
    dia() {
      renderer.toneMappingExposure = 1.0; scene.background = fondo; scene.environment = entorno; scene.environmentIntensity = 0.35;
      // (todo vuelve a como se construyó: así la sala de día es idéntica aunque antes se haya usado el anochecer)
      hemi.color.setHex(0xfff0dc); hemi.groundColor.setHex(0x7a5a40); hemi.intensity = 1.15;
      key.color.setHex(0xffe3bf); key.intensity = 2.1; lampara.color.setHex(0xffc98a); lampara.intensity = 9;
      luzVentana.color.setHex(0xdcecff); luzVentana.intensity = 3.5;
      techo.material.emissive.setHex(0x6a5a48); techo.material.emissiveIntensity = 0.55; plafon.material.emissiveIntensity = 1.2;
      vidrioM.material.map = vidrioDia; fondoAfuera.material.map = afueraDia;
      lamparas.visible = false; luna.visible = false;
      guardarBase();
    },
    anochecer() {
      renderer.toneMappingExposure = 1.0; scene.background = fondoNoche; scene.environment = entorno; scene.environmentIntensity = 0.1;
      hemi.color.setHex(0xffcf96); hemi.groundColor.setHex(0x3c2a20); hemi.intensity = 0.36;
      key.color.setHex(0xffbf80); key.intensity = 0.75; lampara.color.setHex(0xffb066); lampara.intensity = 6.5;
      luzVentana.color.setHex(0x6d8ad0); luzVentana.intensity = 2.0;
      techo.material.emissive.setHex(0x5a4030); techo.material.emissiveIntensity = 0.28; plafon.material.emissiveIntensity = 1.2;
      vidrioM.material.map = vidrioNoche; fondoAfuera.material.map = afueraNoche;
      lamparas.visible = true; for (const l of listaLamparas) { l.luz.intensity = 6.5; l.pantalla.material.emissiveIntensity = 0.95; }
      luna.visible = true; luna.intensity = 0.55;
      guardarBase();
    },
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
