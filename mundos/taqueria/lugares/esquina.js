// Lugar «esquina» del mundo taquería: el puesto de tacos al vapor «Tacos Nene» en una esquina de banqueta, al aire libre.
// Convención: los clientes miran hacia -z (al puesto) y la cámara del plano general está en la calle (+z). El puesto está en el
// origen (2.94 m de ancho): su mostrador da a la banqueta (z ≈ 0) y su pared del fondo (negra, por dentro) está en z = -2.12,
// pegada a la bodega gris (fachada en z = -2.25). Visto desde la banqueta, a la izquierda está la plancha y junto a ella la
// entrada lateral (en la pared izquierda, de z = -0.95 hacia el fondo; es la única entrada); a la derecha, la vaporera de cinco insertos. Es una caja
// sin alas; el costado derecho tiene abajo su panel con letrero de menú y arriba una barra de acero, por fuera, para comer parados. Quien atiende se para detrás del mostrador (z ≈ -1.25) mirando a +z; adentro caben dos. La banqueta está en y = 0
// (ahí se paran los personajes) y la calle 16 cm más abajo. La calle de enfrente corre a lo largo de x (z de 3.9 a 11); la
// lateral se va a lo lejos por la izquierda (x < -6.8), con tráileres y una pipa estacionados.
// Horas: dia (mañana, luz de desayuno), tarde (sol bajo y cálido) y lluvia (nublado, calle mojada, charcos y gotas).
// La coreografía llama a esquina.actualizar(t) en cada cuadro (tele, tablets, vapor, humo, lluvia y salsa derramada).
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearAyudantes } from '../../../motor/lugares.js';
import { dibujarFutbol, golesHasta, FESTEJO } from '../../../motor/futbol.js';
import { dibujarTelenovela as telenovela } from '../../../motor/telenovela.js';

export function construirEsquina({ THREE, RoundedBoxGeometry, Sky, scene, renderer }) {
const raiz = new THREE.Group(); scene.add(raiz);
const { M, add, rbox, canvasTex, rnd } = crearAyudantes({ THREE, RoundedBoxGeometry }, 41);
const grupo = (parent = raiz, pos = [0, 0, 0], ry = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; parent.add(g); return g; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const CALLE_Y = -0.16, MOSTRADOR_Y = 0.95, FACHADA_Z = -2.25, ESQ_X = -3.7;

// ---------- luz: sol con sombras, cielo y luz de ambiente (cada hora cambia lo que es de toda la escena) ----------
const sol = new THREE.DirectionalLight(0xfff0d8, 3.4);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.025; sol.shadow.radius = 2;
sol.shadow.camera.near = 1; sol.shadow.camera.far = 90; raiz.add(sol, sol.target);
const hemi = new THREE.HemisphereLight(0xcfe0f5, 0x8a7a66, 0.9); raiz.add(hemi);
const cielo = new Sky(); cielo.scale.setScalar(1000); raiz.add(cielo);
const pmrem = new THREE.PMREMGenerator(renderer);
function entornoCielo(dir, turb, ray) {
  const s = new THREE.Scene(), k = new Sky(); k.scale.setScalar(1000); s.add(k);
  const u = k.material.uniforms; u.turbidity.value = turb; u.rayleigh.value = ray; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.85; u.sunPosition.value.copy(dir);
  return pmrem.fromScene(s).texture;
}
const HORAS = {
  dia: { dir: V3(-0.55, 0.62, 0.56).normalize(), color: 0xfff0d8, sol: 3.3, exp: 0.6, hemi: [0xcfe0f5, 0x8a7a66, 0.95], niebla: 0xd6dde4, turb: 3.5, ray: 1.4, env: 0.85 },
  tarde: { dir: V3(0.78, 0.26, 0.5).normalize(), color: 0xffbd80, sol: 3.0, exp: 0.62, hemi: [0xf2d6b8, 0x7a5f48, 0.8], niebla: 0xe3cdb5, turb: 6, ray: 2.6, env: 0.75 },
};
for (const h of Object.values(HORAS)) h.entorno = entornoCielo(h.dir, h.turb, h.ray);
const entornoLluvia = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const fondoLluvia = new THREE.Color(0x8e959c);

// ---------- texturas ----------
const concretoTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#bab5ab'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const c = 150 + rnd() * 70; g.fillStyle = `rgba(${c},${c - 4},${c - 12},0.25)`; const s = 2 + rnd() * 8; g.fillRect(rnd() * w, rnd() * h, s, s); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${90 + rnd() * 40},${85 + rnd() * 30},${70 + rnd() * 30},${0.06 + rnd() * 0.1})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 90, 20 + rnd() * 60, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,66,60,0.55)'; g.lineWidth = 3; for (const x of [0, 512]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
  for (let k = 0; k < 16; k++) {   // grietas: caminos quebrados que se ramifican
    let x = rnd() * w, y = rnd() * h, a = rnd() * 6.3; g.strokeStyle = `rgba(55,50,44,${0.45 + rnd() * 0.35})`; g.lineWidth = 1.5 + rnd() * 2; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 18; s++) { a += (rnd() - 0.5) * 1.1; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); } g.stroke();
  }
}, [0.25, 0.25]);
const asfaltoTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#5c5e61'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const c = 60 + rnd() * 70; g.fillStyle = `rgba(${c},${c},${c + 3},0.35)`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${110 + rnd() * 30},${110 + rnd() * 30},${110 + rnd() * 30},0.18)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 120, 30 + rnd() * 80, rnd() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 30; k++) {
    let x = rnd() * w, y = rnd() * h, a = rnd() * 6.3; g.strokeStyle = `rgba(28,28,30,${0.5 + rnd() * 0.4})`; g.lineWidth = 1.5 + rnd() * 2.5; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 22; s++) { a += (rnd() - 0.5) * 1.4; x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); } g.stroke();
  }
}, [110, 110]);
const pinturaTex = canvasTex(512, 64, (g, w, h) => {   // orilla amarilla desgastada
  g.fillStyle = '#d8b13c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${150 + rnd() * 30},${146 + rnd() * 30},${136 + rnd() * 20},${0.5 + rnd() * 0.5})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 26, 3 + rnd() * 12, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,70,40,${rnd() * 0.25})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, [3, 1]);
const bodegaTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9c9f9d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { const c = 140 + rnd() * 60; g.fillStyle = `rgba(${c},${c + 2},${c},0.18)`; const s = 3 + rnd() * 10; g.fillRect(rnd() * w, rnd() * h, s, s); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${70 + rnd() * 30},${72 + rnd() * 30},${70 + rnd() * 30},${0.05 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 50, 15 + rnd() * 40, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 22; i++) { const x = rnd() * w, y = rnd() * h * 0.5, l = 100 + rnd() * 300; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(60,62,60,0.18)'); gr.addColorStop(1, 'rgba(60,62,60,0)'); g.fillStyle = gr; g.fillRect(x, y, 6 + rnd() * 14, l); }
  g.fillStyle = 'rgba(70,68,62,0.25)'; g.fillRect(0, h * 0.9, w, h * 0.1);
}, [1, 1]);
const blockTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#8f908d'; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 8; f++) for (let c = 0; c < 4; c++) {
    const x = c * 128 + (f % 2) * 64, y = f * 64, t = 150 + rnd() * 30;
    for (const xx of [x, x - 512]) { g.fillStyle = `rgb(${t},${t + 1},${t - 3})`; g.fillRect(xx + 3, y + 3, 122, 58); }
  }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,90,86,${rnd() * 0.2})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, [75, 1.6]);   // bloques de 40 × 20 cm

// ---------- suelo: banqueta (con orilla amarilla y esquina redondeada), calles y la banqueta de enfrente ----------
const aceraM = M(0xffffff, 0.9, { map: concretoTex }), calleM = M(0xffffff, 0.95, { map: asfaltoTex }), pinturaM = M(0xffffff, 0.8, { map: pinturaTex });
const FRENTE_Z = 3.8, LATERAL_X = -6.8, RC = 2.2;   // orillas de la banqueta y radio de la esquina
{
  const s = new THREE.Shape(); s.moveTo(22, -FACHADA_Z); s.lineTo(22, -FRENTE_Z); s.lineTo(LATERAL_X + RC, -FRENTE_Z);
  s.absarc(LATERAL_X + RC, -(FRENTE_Z - RC), RC, -Math.PI / 2, -Math.PI, true); s.lineTo(LATERAL_X, 60); s.lineTo(ESQ_X, 60); s.lineTo(ESQ_X, -FACHADA_Z); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: -CALLE_Y, bevelEnabled: false, curveSegments: 24 }); geo.rotateX(-Math.PI / 2);
  const acera = add(geo, aceraM, raiz, [0, CALLE_Y, 0]); acera.castShadow = false;
  // orilla pintada de amarillo: tramos de bordillo que siguen el contorno
  const tramo = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), b = add(new THREE.BoxGeometry(l, 0.19, 0.17), pinturaM, raiz, [(x0 + x1) / 2, CALLE_Y + 0.085, (z0 + z1) / 2]); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); b.castShadow = false; };
  tramo(LATERAL_X + RC, FRENTE_Z - 0.085, 22, FRENTE_Z - 0.085);
  for (let i = 0; i < 12; i++) { const a0 = Math.PI / 2 + i / 12 * Math.PI / 2, a1 = Math.PI / 2 + (i + 1) / 12 * Math.PI / 2, r = RC - 0.085, cx = LATERAL_X + RC, cz = FRENTE_Z - RC;
    tramo(cx + Math.cos(a0) * r, cz + Math.sin(a0) * r, cx + Math.cos(a1) * r, cz + Math.sin(a1) * r); }
  tramo(LATERAL_X + 0.085, FRENTE_Z - RC, LATERAL_X + 0.085, -60);
}
const calle = add(new THREE.PlaneGeometry(700, 700), calleM, raiz, [0, CALLE_Y, 0], [-Math.PI / 2, 0, 0]); calle.castShadow = false;
// banqueta de enfrente (con su orilla) y la barda de block gris
add(new THREE.BoxGeometry(120, 0.16, 2.4), aceraM, raiz, [0, CALLE_Y + 0.08, 12.2]).castShadow = false;
add(new THREE.BoxGeometry(120, 0.19, 0.17), pinturaM, raiz, [0, CALLE_Y + 0.085, 11.08]).castShadow = false;
add(new THREE.BoxGeometry(120, 2.6, 0.2), M(0xffffff, 0.95, { map: blockTex }), raiz, [0, 1.3, 13.4]);
for (let x = -58; x <= 58; x += 4) add(new THREE.BoxGeometry(0.28, 2.75, 0.3), M(0x9c9d99, 0.95), raiz, [x, 1.37, 13.4]);   // castillos de la barda
// banqueta del otro lado de la calle lateral
add(new THREE.BoxGeometry(2.2, 0.16, 120), aceraM, raiz, [-14.6, CALLE_Y + 0.08, -40]).castShadow = false;
// pasto saliendo de las grietas y de la orilla
const pastoM = M(0x6f8f3a, 0.9), pastoGeo = new THREE.ConeGeometry(0.035, 0.16, 4);
function mata(x, z, n = 9, r = 0.12) { const g = grupo(raiz, [x, 0, z]); for (let i = 0; i < n; i++) { const b = add(pastoGeo, pastoM, g, [(rnd() - 0.5) * r * 2, 0.06, (rnd() - 0.5) * r], [(rnd() - 0.5) * 0.8, 0, (rnd() - 0.5) * 0.8], [1, 0.6 + rnd() * 0.9, 1]); b.castShadow = false; } }
for (const [x, z, n] of [[0.6, 3.6, 14], [-1.6, 3.62, 8], [2.4, 3.64, 10], [-5.9, 3.1, 12], [-6.6, 0.6, 9], [-2.2, 2.3, 6], [1.2, 1.9, 5], [3.9, 2.8, 6], [5.6, 3.6, 12], [-6.55, -4, 10]]) mata(x, z, n);

// ---------- la bodega gris detrás del puesto: muro liso con manchas, ventanas altas con reja y cortina metálica ----------
const bodegaM = M(0xffffff, 0.92, { map: bodegaTex });
const bodega = add(new THREE.BoxGeometry(26, 6.8, 22), bodegaM, raiz, [ESQ_X + 13, 3.4, FACHADA_Z - 11]);
bodega.material.map.repeat.set(3, 1);
const vidrioM = M(0x2a3138, 0.25, { metalness: 0.3 }), rejaM = M(0x2b2b2d, 0.5, { metalness: 0.4 });
function ventanaAlta(parent, x, y, ancho = 1.6, alto = 0.9) {   // ventana alta con reja (en el plano local, mirando a +z)
  add(rbox(ancho + 0.12, alto + 0.12, 0.06, 0.01), M(0x8a8c8a, 0.8), parent, [x, y, 0.02]);
  add(new THREE.PlaneGeometry(ancho, alto), vidrioM, parent, [x, y, 0.055]);
  for (let i = 1; i < 8; i++) add(new THREE.BoxGeometry(0.025, alto, 0.025), rejaM, parent, [x - ancho / 2 + i * ancho / 8, y, 0.09]);
  for (const yy of [-alto / 3, alto / 3]) add(new THREE.BoxGeometry(ancho, 0.025, 0.025), rejaM, parent, [x, y + yy, 0.09]);
}
const fachada = grupo(raiz, [0, 0, FACHADA_Z]);
for (const x of [5.0, 8.5]) ventanaAlta(fachada, x, 4.6);
const lado = grupo(raiz, [ESQ_X, 0, 0], -Math.PI / 2);   // la fachada lateral (mira a -x): su eje x local va hacia -z
for (const x of [6.5, 10, 13.5]) ventanaAlta(lado, x, 4.7);
{ // cortina metálica en la fachada lateral
  const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8d9196'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(40,44,48,0.35)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y + 3, w, 1); } }, [1, 3]);
  add(new THREE.PlaneGeometry(3.2, 3.1), M(0xffffff, 0.5, { map: t, metalness: 0.45 }), lado, [9.5, 1.55, 0.03]);
  add(rbox(3.5, 0.35, 0.3, 0.05), M(0x7d8186, 0.5, { metalness: 0.4 }), lado, [9.5, 3.28, 0.15]);
}
// tubo, registro eléctrico y un rollo de cable colgado en la fachada (como en la foto)
add(new THREE.CylinderGeometry(0.04, 0.04, 6.6, 10), M(0x6f7376, 0.6), fachada, [-2.9, 3.3, 0.08]);
add(rbox(0.4, 0.5, 0.15, 0.02), M(0x8c8f8f, 0.6), fachada, [3.2, 2.3, 0.08]);
add(new THREE.TorusGeometry(0.16, 0.012, 6, 28), M(0xf0f0ec, 0.6), fachada, [1.5, 4.9, 0.06]);
add(new THREE.CylinderGeometry(0.006, 0.006, 1.4, 6), M(0xf0f0ec, 0.6), fachada, [1.5, 5.75, 0.06]);

// ---------- postes, cables y fondo de la ciudad ----------
const maderaM = M(0x6e5a44, 0.95), cableM = M(0x161616, 0.7), metalPosteM = M(0x8a8f94, 0.45, { metalness: 0.5 });
function cable(a, b, caida = 0.6, r = 0.011) {
  const m = a.clone().lerp(b, 0.5); m.y -= caida;
  add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 24, r, 5), cableM, raiz).castShadow = false;
}
{ // poste de madera en la esquina con cables enredados
  const P = [-6.2, 2.55], top = 8.6;
  add(new THREE.CylinderGeometry(0.11, 0.15, top, 10), maderaM, raiz, [P[0], top / 2, P[1]]);
  add(new THREE.BoxGeometry(1.8, 0.1, 0.1), maderaM, raiz, [P[0], top - 0.5, P[1]]);
  for (const dx of [-0.75, 0, 0.75]) add(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 8), M(0xd9d4c4, 0.4), raiz, [P[0] + dx, top - 0.39, P[1]]);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 14), M(0x7b8085, 0.5, { metalness: 0.3 }), raiz, [P[0] + 0.32, top - 1.4, P[1]]);
  for (let i = 0; i < 6; i++) { const t = add(new THREE.TorusGeometry(0.22 + rnd() * 0.12, 0.012, 5, 22), cableM, raiz, [P[0] + (rnd() - 0.5) * 0.2, 5.4 + i * 0.12, P[1] + 0.12], [rnd() * 0.8, rnd() * 3, rnd() * 0.6]); t.castShadow = false; }
  const cima = V3(P[0], top - 0.42, P[1]);
  cable(cima.clone().add(V3(-0.75, 0, 0)), V3(-6.2, 7.9, -40), 1.4); cable(cima.clone().add(V3(0.75, 0, 0)), V3(14, 8.2, 2.9), 1.2);
  cable(cima, V3(ESQ_X + 0.05, 6.2, FACHADA_Z + 0.05), 0.5); cable(cima.clone().add(V3(0, -0.3, 0)), V3(1.5, 5.7, FACHADA_Z + 0.06), 0.9);
  cable(cima.clone().add(V3(0.75, -0.1, 0)), V3(3, 8.4, 12.6), 1.0); cable(V3(P[0], 5.5, P[1]), V3(P[0] - 0.3, 5.0, -18), 1.6, 0.015);
}
function posteLuz(x, z, dirX, dirZ, alto = 7.2) {   // poste de luz con brazo curvo
  add(new THREE.CylinderGeometry(0.07, 0.11, alto, 10), metalPosteM, raiz, [x, alto / 2, z]);
  const c = new THREE.CubicBezierCurve3(V3(x, alto - 0.3, z), V3(x, alto + 0.6, z), V3(x + dirX * 0.9, alto + 0.75, z + dirZ * 0.9), V3(x + dirX * 1.9, alto + 0.45, z + dirZ * 1.9));
  add(new THREE.TubeGeometry(c, 20, 0.05, 8), metalPosteM, raiz);
  const lam = add(rbox(0.55, 0.12, 0.26, 0.04), M(0x6f7478, 0.4), raiz, [x + dirX * 2.05, alto + 0.38, z + dirZ * 2.05]); lam.rotation.y = Math.atan2(dirX, dirZ) + Math.PI / 2;
}
posteLuz(-6.5, -12, -1, 0); posteLuz(9.5, 3.55, 0, 1); posteLuz(-1.5, 11.2, 0, -1); posteLuz(-6.5, -36, -1, 0);
// vehículos estacionados (genéricos, sin marcas)
const llantaGeo = new THREE.CylinderGeometry(1, 1, 1, 18); llantaGeo.rotateZ(Math.PI / 2);
const llantaM = M(0x1d1d1f, 0.85), vidrioAutoM = M(0x26323d, 0.15, { metalness: 0.4 });
function llantas(g, pares, r, ancho, sep) { for (const z of pares) for (const s of [-1, 1]) add(llantaGeo, llantaM, g, [s * sep, r, z], [0, 0, 0], [ancho, r, r]); }
function auto(x, z, giro, color, pickup = false) {
  const g = grupo(raiz, [x, CALLE_Y, z], giro), m = M(color, 0.35, { metalness: 0.25 });
  add(rbox(1.75, 0.65, 4.3, 0.12), m, g, [0, 0.62, 0]);
  if (pickup) { add(rbox(1.7, 0.6, 1.7, 0.12), m, g, [0, 1.2, 0.55]); add(rbox(1.5, 0.5, 1.55, 0.08), vidrioAutoM, g, [0, 1.22, 0.55]); }
  else { add(rbox(1.6, 0.6, 2.2, 0.18), m, g, [0, 1.18, -0.15]); add(rbox(1.62, 0.44, 1.9, 0.12), vidrioAutoM, g, [0, 1.2, -0.15]); }
  for (const s of [-1, 1]) add(rbox(0.25, 0.12, 0.05, 0.02), M(0xf3f0e0, 0.2, { emissive: 0x222222 }), g, [s * 0.6, 0.72, 2.16]);
  llantas(g, [-1.35, 1.35], 0.33, 0.22, 0.78);
}
auto(7.5, 5.1, Math.PI / 2, 0xb7bcc2); auto(-3.5, 9.9, -Math.PI / 2, 0x7d2a2a, true); auto(-8.0, -7.5, Math.PI, 0x4b5f78); auto(-12.6, 4.2, 0, 0xd8d6cf);
function trailer(x, z, color, pipa = false) {   // tractocamión con caja (o con tanque, si es pipa)
  const g = grupo(raiz, [x, CALLE_Y, z]), cab = M(color, 0.4, { metalness: 0.2 });
  add(rbox(2.4, 2.4, 2.1, 0.2), cab, g, [0, 1.85, 5.6]); add(rbox(2.2, 1.0, 1.6, 0.15), cab, g, [0, 1.25, 7.3]);
  add(rbox(2.2, 0.8, 0.06, 0.05), vidrioAutoM, g, [0, 2.4, 6.66]); add(new THREE.BoxGeometry(1.0, 0.3, 14), M(0x2a2a2c, 0.7), g, [0, 0.75, -1]);
  if (pipa) { const t = add(new THREE.CylinderGeometry(1.15, 1.15, 9.5, 24), M(0xc9ccd0, 0.25, { metalness: 0.75 }), g, [0, 2.15, -1.2]); t.rotation.x = Math.PI / 2; }
  else add(rbox(2.5, 2.8, 11, 0.06), M(0xe8e6e1, 0.7), g, [0, 2.4, -1.4]);
  llantas(g, [7.0, 4.6, -5.0, -6.2], 0.5, 0.35, 1.0);
}
trailer(-11.6, -18, 0x9b2f2f); trailer(-11.6, -34, 0x3e5c8a, true); trailer(-11.6, -52, 0xd9d9d4);
function arbol(x, z, s = 1) {
  const g = grupo(raiz, [x, 0, z]); add(new THREE.CylinderGeometry(0.13 * s, 0.2 * s, 2.6 * s, 8), M(0x5a4634, 0.95), g, [0, 1.3 * s, 0]);
  const hoja = M(0x5f7d3a, 0.9), geo = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 7; i++) add(geo, hoja, g, [(rnd() - 0.5) * 2.2 * s, (2.9 + rnd() * 1.5) * s, (rnd() - 0.5) * 2.2 * s], [rnd(), rnd(), rnd()], [(1 + rnd() * 0.6) * s, (0.85 + rnd() * 0.4) * s, (1 + rnd() * 0.6) * s]);
}
arbol(-5.4, -11, 1.15); arbol(-15, -24, 1.3); arbol(7, 16.5, 1.4); arbol(-12, 17, 1.2);
// edificios de departamentos al fondo
function edificio(x, z, w, h, d, color) {
  const t = canvasTex(256, 512, (g, W, H) => { g.fillStyle = color; g.fillRect(0, 0, W, H); for (let y = 16; y < H - 10; y += 42) for (let xx = 14; xx < W - 20; xx += 40) { g.fillStyle = rnd() < 0.3 ? '#5b6772' : '#3d4853'; g.fillRect(xx, y, 26, 24); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(xx - 3, y + 26, 32, 3); } });
  t.repeat.set(w / 12, h / 24);
  const b = add(new THREE.BoxGeometry(w, h, d), M(0xffffff, 0.85, { map: t }), raiz, [x, h / 2, z]); b.castShadow = false;
}
edificio(-30, -70, 22, 34, 16, '#cfc8bd'); edificio(-6, -95, 18, 46, 18, '#b9bec4'); edificio(22, -75, 26, 26, 16, '#d8cfc2');
edificio(-26, 34, 20, 22, 14, '#d5cbbb'); edificio(4, 40, 24, 30, 16, '#c4c8cc'); edificio(30, 30, 16, 18, 14, '#d9d2c6'); edificio(-48, -20, 14, 24, 30, '#cbc4b8');
// cerros a lo lejos (siluetas, tipo Monterrey)
const cerroGeo = (() => { const g = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;   // lomas con crestas irregulares
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x); p.setY(i, y * (0.75 + 0.25 * Math.sin(a * 5) + 0.15 * Math.sin(a * 13 + 1))); } g.computeVertexNormals(); return g; })();
for (let i = 0; i < 26; i++) {
  const ang = (i / 26) * Math.PI * 2 + rnd() * 0.15, dist = 420 + rnd() * 140, h = 70 + rnd() * 110, r = 90 + rnd() * 80;
  const c = add(cerroGeo, M(new THREE.Color().setHSL(0.6, 0.1, 0.33 + rnd() * 0.05), 1), raiz, [Math.sin(ang) * dist, -12, Math.cos(ang) * dist], [0, rnd() * 3, 0], [r * 1.4, h, r * 0.7]);
  c.castShadow = c.receiveShadow = false;
}

// ---------- el puesto «Tacos Nene» ----------
// letreros (canvas): logo de taco caricaturizado, «TACOS AL VAPOR», menú, «AL VAPOR» arriba y «Tacos Nene» en cursiva roja por dentro
const AMARILLO = '#f5c518', ROJO = '#e3262b', NEGRO = '#151515';
function logo(g, cx, cy, r) {
  g.save(); g.fillStyle = AMARILLO; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = NEGRO; g.stroke();
  g.fillStyle = '#e8a03a'; g.beginPath(); g.arc(cx, cy + r * 0.12, r * 0.5, Math.PI, 0); g.closePath(); g.fill();          // el taco (media luna dorada)
  g.fillStyle = '#7a4a26'; g.fillRect(cx - r * 0.42, cy + r * 0.06, r * 0.84, r * 0.09);                                      // relleno
  g.strokeStyle = '#a8641f'; g.lineWidth = r * 0.04; g.beginPath(); g.arc(cx, cy + r * 0.12, r * 0.5, Math.PI, 0); g.stroke();
  g.fillStyle = NEGRO; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * 0.15, cy - r * 0.1, r * 0.055, 0, 7); g.fill(); }   // carita
  g.strokeStyle = NEGRO; g.lineWidth = r * 0.04; g.beginPath(); g.arc(cx, cy - r * 0.02, r * 0.12, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = NEGRO; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${r * 0.27}px "Arial Black", Impact, sans-serif`; g.fillText('TACOS', cx, cy - r * 0.6);
  g.font = `900 ${r * 0.26}px "Arial Black", Impact, sans-serif`; g.fillText('NENE', cx, cy + r * 0.52);
  g.font = `bold ${r * 0.12}px Arial, sans-serif`; g.fillText('MAÍZ Y HARINA', cx, cy + r * 0.78); g.restore();
}
function titulo(g, txt, x, y, size, color = ROJO, borde = AMARILLO, align = 'left') {
  g.save(); g.font = `900 ${size}px "Arial Black", Impact, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * 0.16; g.strokeStyle = borde; g.strokeText(txt, x, y); g.fillStyle = color; g.fillText(txt, x, y); g.restore();
}
function menu(g, x, y, size, paso) {
  g.save(); g.fillStyle = AMARILLO; g.font = `900 ${size}px "Arial Black", Impact, sans-serif`; g.textBaseline = 'middle';
  ['DESHEBRADA', 'CHICHARRÓN', 'DESHEBRADA C/ PAPA', 'FRIJOL'].forEach((t, i) => { g.beginPath(); g.arc(x, y + i * paso, size * 0.22, 0, 7); g.fill(); g.fillText(t, x + size * 0.5, y + i * paso); });
  g.restore();
}
const texFrente = canvasTex(1250, 400, (g, w, h) => {
  g.fillStyle = NEGRO; g.fillRect(0, 0, w, h); g.fillStyle = AMARILLO; g.fillRect(0, 0, 420, h);
  logo(g, 210, 190, 150);
  titulo(g, 'TACOS AL VAPOR', 840, 62, 72, ROJO, AMARILLO, 'center');
  menu(g, 520, 150, 44, 54);
  g.fillStyle = '#ffffff'; g.font = 'bold 26px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('PEDIDOS PARA TODO TIPO DE EVENTOS', 840, 375);
});
const texArriba = canvasTex(1100, 150, (g, w, h) => {
  g.fillStyle = NEGRO; g.fillRect(0, 0, w, h); g.strokeStyle = AMARILLO; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  titulo(g, 'AL VAPOR', 470, 78, 104, '#f3ead0', NEGRO, 'center'); logo(g, 960, 75, 62);
});
const texLado = canvasTex(400, 820, (g, w, h) => {
  g.fillStyle = AMARILLO; g.fillRect(0, 0, w, h);
  titulo(g, 'TACOS', w / 2, 80, 110, ROJO, NEGRO, 'center'); logo(g, w / 2, 300, 150);
  titulo(g, 'AL VAPOR', w / 2, 510, 70, NEGRO, AMARILLO, 'center');
  for (let i = 0; i < 4; i++) { g.fillStyle = '#e8a03a'; g.beginPath(); g.arc(70 + i * 88, 660, 40, Math.PI, 0); g.fill(); g.fillStyle = '#7a4a26'; g.fillRect(36 + i * 88, 654, 68, 8); }
  g.fillStyle = NEGRO; g.font = 'bold 30px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('MAÍZ Y HARINA', w / 2, 760);
});
const texCursiva = canvasTex(900, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#e02b2b'; g.font = 'italic bold 150px "Brush Script MT", "Snell Roundhand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,60,60,0.6)'; g.shadowBlur = 12; g.fillText('Tacos Nene', w / 2, h / 2 + 10);
});
const manchasPizarron = [];   // los borrones de gis (se guardan para poder volver a dibujar el pizarrón con pizarron.escribir)
function dibujarPizarron(g, w, h) {
  g.fillStyle = '#1f2523'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (const [x, y] of manchasPizarron) g.fillRect(x, y, 60, 4);
  g.fillStyle = '#f2f2ea'; g.font = 'bold 40px "Chalkboard SE", "Marker Felt", "Comic Sans MS", cursive'; g.textAlign = 'center'; g.fillText('HOY HAY', w / 2, 60);
  g.font = '30px "Chalkboard SE", "Marker Felt", "Comic Sans MS", cursive'; ['deshebrada', 'chicharrón', 'con papa', 'frijol'].forEach((t, i) => g.fillText(t, w / 2, 112 + i * 44));
}
const texPizarron = canvasTex(400, 300, (g, w, h) => { for (let i = 0; i < 40; i++) manchasPizarron.push([rnd() * w, rnd() * h]); dibujarPizarron(g, w, h); });
const texTarjetas = canvasTex(220, 160, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6db5'; g.fillRect(0, 0, w, 44);
  g.fillStyle = '#ffffff'; g.font = 'bold 26px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('Aceptamos', w / 2, 31);
  g.fillStyle = '#222'; g.fillText('tarjetas', w / 2, 76);
  ['#3c8d5a', '#d8a531', '#7a5cc8'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(18 + i * 66, 100, 54, 38, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(24 + i * 66, 108, 14, 10); });
});

const puesto = grupo(raiz, [0, 0, 0]);
const negroM = M(0x1b1b1d, 0.55, { metalness: 0.25 }), aceroM = M(0xcfc9c0, 0.28, { metalness: 0.85 }), aceroOscM = M(0x968f86, 0.38, { metalness: 0.8 });   // acero un poco cálido (no azul)
const X0 = -1.47, X1 = 1.47, ZF = -2.12, ZM = 0.08, ALTO = 2.55;   // ancho (2.94 m), fondo, frente del mostrador y alto del techo (el más alto del elenco, con gorra, mide ~2.4 m)
// visto desde la banqueta: a la izquierda la plancha y, junto a ella, la entrada lateral (de PUERTA_Z hacia el fondo); a la
// derecha la vaporera de insertos. Adentro caben dos personas sin encimarse.
const PUERTA_Z = -0.95;
// estructura: pared del fondo, techo, postes, pared izquierda (con la entrada lateral atrás y el letrero alto adelante) y frente del mostrador con su letrero
add(new THREE.BoxGeometry(X1 - X0, ALTO, 0.05), negroM, puesto, [0, ALTO / 2, ZF]);
add(new THREE.BoxGeometry(X1 - X0 + 0.1, 0.06, ZM - ZF + 0.15), negroM, puesto, [0, ALTO + 0.03, (ZM + ZF) / 2]);
for (const x of [X0, X1]) for (const z of [ZF, ZM - 0.02]) add(new THREE.BoxGeometry(0.06, ALTO, 0.06), negroM, puesto, [x, ALTO / 2, z]);
add(new THREE.BoxGeometry(0.05, ALTO, ZM - PUERTA_Z), negroM, puesto, [X0, ALTO / 2, (ZM + PUERTA_Z) / 2]);
add(new THREE.BoxGeometry(0.06, 0.12, PUERTA_Z - ZF), negroM, puesto, [X0, ALTO - 0.06, (PUERTA_Z + ZF) / 2]);   // el dintel de la entrada lateral
add(new THREE.PlaneGeometry(0.9, 1.85), M(0xffffff, 0.6, { map: texLado }), puesto, [X0 - 0.03, 1.05, (ZM + PUERTA_Z) / 2], [0, -Math.PI / 2, 0]);
add(new THREE.BoxGeometry(0.05, MOSTRADOR_Y - 0.1, ZM - ZF), negroM, puesto, [X1, (MOSTRADOR_Y - 0.1) / 2 + 0.1, (ZM + ZF) / 2]);
add(new THREE.BoxGeometry(X1 - X0, MOSTRADOR_Y - 0.12, 0.05), negroM, puesto, [0, (MOSTRADOR_Y - 0.12) / 2 + 0.1, ZM]);
add(new THREE.PlaneGeometry(X1 - X0 - 0.04, 0.8), M(0xffffff, 0.55, { map: texFrente }), puesto, [0, 0.5, ZM + 0.027]);
add(new THREE.BoxGeometry(X1 - X0 - 0.1, 0.05, 0.7), negroM, puesto, [0, 0.07, -0.42]);   // repisa de abajo, dentro del mueble del mostrador
// letrero «AL VAPOR» arriba del techo y alero abatible al frente, con sus soportes
add(new THREE.BoxGeometry(X1 - X0 + 0.2, 0.38, 0.06), negroM, puesto, [0, ALTO + 0.24, ZM + 0.05]);
add(new THREE.PlaneGeometry(X1 - X0 + 0.16, 0.35), M(0xffffff, 0.5, { map: texArriba }), puesto, [0, ALTO + 0.24, ZM + 0.085]);
// el alero sube un poco hacia afuera (no baja): debajo cabe con holgura el personaje más alto
const ALERO_Y = ALTO + 0.02, ALERO_INCL = 0.12, ALERO_L = 0.95;
const alero = grupo(puesto, [0, ALERO_Y, ZM + 0.08]); alero.rotation.x = -ALERO_INCL;
add(new THREE.BoxGeometry(X1 - X0 + 0.3, 0.04, ALERO_L), negroM, alero, [0, 0, ALERO_L / 2]);
for (const x of [X0 + 0.1, X1 - 0.1]) {   // soportes: del poste al alero, por encima de la altura de las cabezas
  const a = V3(x, ALTO - 0.12, ZM), d = 0.62, b = V3(x, ALERO_Y + Math.sin(ALERO_INCL) * d - 0.02, ZM + 0.08 + Math.cos(ALERO_INCL) * d);
  const s = add(new THREE.BoxGeometry(0.03, 0.03, a.distanceTo(b)), negroM, puesto, [x, (a.y + b.y) / 2, (a.z + b.z) / 2]); s.rotation.x = -Math.atan2(b.y - a.y, b.z - a.z);
}
// costado derecho (mira a la calle lateral; no es entrada): abajo, el panel del carrito con su propio letrero de menú (el mismo
// del frente); arriba, abierto, con una barra de acero a lo largo de TODO el costado, a la altura del mostrador, donde los
// clientes comen parados (puntos.barra)
add(new THREE.PlaneGeometry(ZM - ZF - 0.06, 0.8), M(0xffffff, 0.55, { map: texFrente }), puesto, [X1 + 0.027, 0.5, (ZM + ZF) / 2], [0, Math.PI / 2, 0]);
const BARRA = { x0: X1 + 0.025, x1: X1 + 0.33, z0: ZF + 0.04, z1: ZM + 0.02 };
add(new THREE.BoxGeometry(BARRA.x1 - BARRA.x0, 0.04, BARRA.z1 - BARRA.z0), aceroM, puesto, [(BARRA.x0 + BARRA.x1) / 2, MOSTRADOR_Y, (BARRA.z0 + BARRA.z1) / 2]);
add(new THREE.BoxGeometry(0.015, 0.03, BARRA.z1 - BARRA.z0), aceroM, puesto, [BARRA.x1, MOSTRADOR_Y + 0.025, (BARRA.z0 + BARRA.z1) / 2]);   // la cejita de la orilla

// mostrador de acero: cubierta con el hueco de la vaporera, vaporera de insertos (derecha) y plancha negra (izquierda)
const vaporera = { tapas: [], x0: 0.08, x1: 1.32, z0: -0.76, z1: -0.22, n: 5 };
{ const XA = X0 - 0.02, XB = X1 + 0.02, ZA = -0.82, ZB = ZM;   // la cubierta, en cuatro piezas alrededor del hueco de la vaporera
  for (const [x0, x1, z0, z1] of [[XA, vaporera.x0, ZA, ZB], [vaporera.x1, XB, ZA, ZB], [vaporera.x0, vaporera.x1, ZA, vaporera.z0], [vaporera.x0, vaporera.x1, vaporera.z1, ZB]])
    add(new THREE.BoxGeometry(x1 - x0, 0.04, z1 - z0), aceroM, puesto, [(x0 + x1) / 2, MOSTRADOR_Y, (z0 + z1) / 2]); }
// vaporera: un baño maría con cinco insertos hondos de acero (con tacos al vapor adentro), cada uno con su tapa y su agarradera;
// las tapas giran sobre su orilla de atrás (vaporera.abrir(i, k))
const tacoVaporTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e2b56e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#d9a65c' : '#ecc584'; g.fillRect(0, i * 14 + 2, w, 9); } });
{ const VD = vaporera.z1 - vaporera.z0, w = (vaporera.x1 - vaporera.x0) / vaporera.n, HONDO = 0.16;
  add(new THREE.BoxGeometry(vaporera.x1 - vaporera.x0, 0.008, VD), aceroOscM, puesto, [(vaporera.x0 + vaporera.x1) / 2, MOSTRADOR_Y - HONDO - 0.02, (vaporera.z0 + vaporera.z1) / 2]);
  for (let i = 0; i < vaporera.n; i++) {
    const cx = vaporera.x0 + w * (i + 0.5), wi = w - 0.018, di = VD - 0.02, yc = MOSTRADOR_Y + 0.02 - HONDO / 2;
    for (const sz of [-1, 1]) add(new THREE.BoxGeometry(wi, HONDO, 0.006), aceroM, puesto, [cx, yc, (vaporera.z0 + vaporera.z1) / 2 + sz * di / 2]);   // paredes del inserto
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.006, HONDO, di), aceroM, puesto, [cx + sx * wi / 2, yc, (vaporera.z0 + vaporera.z1) / 2]);
    add(new THREE.BoxGeometry(wi + 0.014, 0.008, di + 0.014), aceroOscM, puesto, [cx, MOSTRADOR_Y + 0.022, (vaporera.z0 + vaporera.z1) / 2]).scale.set(1, 1, 1);   // la ceja del inserto
    add(new THREE.BoxGeometry(wi - 0.01, 0.05, di - 0.01), M(0xffffff, 0.7, { map: tacoVaporTex }), puesto, [cx, MOSTRADOR_Y - 0.06, (vaporera.z0 + vaporera.z1) / 2]);   // los tacos al vapor, acostados en hileras
    const piv = grupo(puesto, [cx, MOSTRADOR_Y + 0.03, vaporera.z0 + 0.012]);
    add(rbox(wi + 0.008, 0.012, di + 0.006, 0.005), aceroM, piv, [0, 0, di / 2]);   // la tapa
    const asa = grupo(piv, [0, 0.006, di / 2]);   // la agarradera, al centro de la tapa
    add(new THREE.BoxGeometry(0.07, 0.012, 0.022), aceroM, asa, [0, 0.032, 0]); for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.01, 0.03, 0.022), aceroM, asa, [sx * 0.03, 0.015, 0]);
    vaporera.tapas.push(piv);
  } }
const plancha = { x0: -1.42, x1: -0.5, z0: -0.76, z1: -0.2, y: MOSTRADOR_Y + 0.045 };   // pegada a la pared izquierda (la de la entrada)
add(new THREE.BoxGeometry(plancha.x1 - plancha.x0, 0.05, plancha.z1 - plancha.z0), M(0x1c1c1e, 0.45, { metalness: 0.6 }), puesto, [(plancha.x0 + plancha.x1) / 2, MOSTRADOR_Y + 0.02, (plancha.z0 + plancha.z1) / 2]);
for (const [w, d, x, z] of [[plancha.x1 - plancha.x0, 0.02, 0, plancha.z0], [plancha.x1 - plancha.x0, 0.02, 0, plancha.z1], [0.02, plancha.z1 - plancha.z0, plancha.x0, 0], [0.02, plancha.z1 - plancha.z0, plancha.x1, 0]])
  add(new THREE.BoxGeometry(w, 0.05, d), M(0x2a2a2c, 0.5, { metalness: 0.5 }), puesto, [x || (plancha.x0 + plancha.x1) / 2, MOSTRADOR_Y + 0.06, z || (plancha.z0 + plancha.z1) / 2]);
{ const x0 = plancha.x0, asa = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(x0 + 0.18, MOSTRADOR_Y + 0.04, plancha.z0 - 0.01), V3(x0 + 0.23, MOSTRADOR_Y + 0.1, plancha.z0 - 0.09), V3(x0 + 0.65, MOSTRADOR_Y + 0.1, plancha.z0 - 0.09), V3(x0 + 0.7, MOSTRADOR_Y + 0.04, plancha.z0 - 0.01)]), 24, 0.013, 8);
  add(asa, M(0x2a2a2c, 0.4, { metalness: 0.5 }), puesto); }
// tacos doblados en la plancha (media luna; el color cambia con plancha.tostado(k))
// taco: tortilla doblada en media luna (13 cm), con grosor, orillas suaves y la orilla de afuera un poco ondulada. Queda
// acostado: el doblez a lo largo de x (en z = 0) y la orilla abierta hacia -z; su cara de arriba está en y = 0.011.
const TACO_R = 0.065;
const tacoGeo = (() => {
  const sh = new THREE.Shape(); sh.moveTo(-TACO_R, 0);
  for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 - i / 40), r = TACO_R * (1 + 0.035 * Math.sin(a * 11)); sh.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.98); }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3, curveSegments: 24 });
  g.translate(0, 0, -0.006); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (2 * TACO_R) + 0.5, uv.getY(i) / (2 * TACO_R) + 0.5);
  return g;
})();
const tacoTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = rnd() < 0.75 ? `rgba(185,105,35,${0.12 + rnd() * 0.25})` : `rgba(255,240,200,${rnd() * 0.35})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 3, 0, 7); g.fill(); } });   // manchitas doradas de la plancha
const tacoM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, map: tacoTex });
const tacosPlancha = new THREE.InstancedMesh(tacoGeo, tacoM, 24); tacosPlancha.castShadow = tacosPlancha.receiveShadow = true; puesto.add(tacosPlancha);
{ const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let f = 0; f < 4; f++) for (let c = 0; c < 6; c++) {
    e.set(-0.16, Math.PI / 2 + (rnd() - 0.5) * 0.3, 0); q.setFromEuler(e);
    m4.compose(V3(plancha.x0 + 0.09 + c * 0.138 + (f % 2) * 0.035, plancha.y + 0.012 + f * 0.003, plancha.z0 + 0.1 + f * 0.125), q, V3(1, 1, 1)); tacosPlancha.setMatrixAt(k++, m4);
  } }
const COLOR_TACO = [[0, new THREE.Color('#f0d39a')], [0.5, new THREE.Color('#e5973a')], [0.75, new THREE.Color('#a8561c')], [1, new THREE.Color('#2a1a12')]];
const colorTaco = (k, out) => { for (let i = 1; i < COLOR_TACO.length; i++) if (k <= COLOR_TACO[i][0]) { const [a, ca] = COLOR_TACO[i - 1], [b, cb] = COLOR_TACO[i]; return out.copy(ca).lerp(cb, (k - a) / (b - a)); } return out.copy(COLOR_TACO.at(-1)[1]); };
let tostadoActual = -1;
function tostado(k) {   // 0 crudos, 0.5 dorados (los de siempre), 1 carbonizados
  k = Math.max(0, Math.min(1, k)); if (Math.abs(k - tostadoActual) < 1e-4) return; tostadoActual = k;
  const c = new THREE.Color(); for (let i = 0; i < 24; i++) { colorTaco(Math.min(1, k + (((i * 37) % 11) / 11 - 0.5) * 0.1), c); tacosPlancha.setColorAt(i, c); }
  tacosPlancha.instanceColor.needsUpdate = true;
}
tostado(0.5);
// plancha.posTaco(i) → [x, y, z] del taco i (0–23; fila f = i / 6, de atrás hacia adelante; columna c = i % 6, de izquierda a
// derecha) · plancha.quitar(i, si): lo quita de la plancha (alguien lo levantó) o lo regresa
const _mTaco = new THREE.Matrix4(), _pTaco = new THREE.Vector3();
let matsTaco = null;
const posTaco = (i) => { tacosPlancha.getMatrixAt(i, _mTaco); _pTaco.setFromMatrixPosition(_mTaco); return [_pTaco.x, _pTaco.y, _pTaco.z]; };
function quitarTaco(i, si = true) {
  if (!matsTaco) { if (!si) return; matsTaco = Array.from({ length: 24 }, (_, k) => { const m = new THREE.Matrix4(); tacosPlancha.getMatrixAt(k, m); return m; }); }
  const m = si ? _mTaco.copy(matsTaco[i]).scale(V3(1e-4, 1e-4, 1e-4)) : matsTaco[i];
  tacosPlancha.setMatrixAt(i, m); tacosPlancha.instanceMatrix.needsUpdate = true;
}

// ---------- cosas del mostrador ----------
// torre de charolas de unicel, servilletero, saleros, botellas exprimibles, molcajete, cubetas y botellas de vidrio
const unicelTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = 'rgba(150,150,140,0.35)'; g.fillRect(0, y, w, 1); } });
const unicelM = M(0xe4e4e0, 0.85, { map: unicelTex }), blancoM = M(0xe8e8e4, 0.8);
const ZL = -0.07, SERVIR = [-0.32, 0.0];   // la fila de las salsas, del lado de los clientes, y el lugar libre al frente donde se sirven las charolas
add(rbox(0.24, 0.55, 0.19, 0.03), unicelM, puesto, [1.32, MOSTRADOR_Y + 0.295, ZL - 0.04]);   // en la esquina derecha: no tapa a nadie
{ const g = grupo(puesto, [-0.86, MOSTRADOR_Y + 0.02, ZL]); add(new THREE.BoxGeometry(0.16, 0.02, 0.1), aceroM, g, [0, 0, 0]); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.16, 0.12, 0.008), aceroM, g, [0, 0.06, s * 0.05]); add(new THREE.BoxGeometry(0.15, 0.13, 0.09), blancoM, g, [0, 0.075, 0]); }
for (const [x, c] of [[-0.7, 0xd12f2f], [-0.63, 0x2f6fd1]]) { add(new THREE.CylinderGeometry(0.028, 0.03, 0.09, 14), M(c, 0.4), puesto, [x, MOSTRADOR_Y + 0.065, ZL]); add(new THREE.CylinderGeometry(0.024, 0.028, 0.025, 14), M(0xf2f2f2, 0.3, { metalness: 0.5 }), puesto, [x, MOSTRADOR_Y + 0.12, ZL]); }
const salsas = { botellas: [] };
const COLORES_SALSA = [0xc0221a, 0xf2c230, 0x4f9a3a, 0xe8742a];
[[0.0, 0], [0.09, 1], [0.45, 2], [0.54, 3]].forEach(([x, i]) => {
  const g = grupo(puesto, [x, MOSTRADOR_Y + 0.02, ZL]);
  add(new THREE.CylinderGeometry(0.038, 0.042, 0.19, 16), new THREE.MeshPhysicalMaterial({ color: COLORES_SALSA[i], roughness: 0.3, clearcoat: 0.6 }), g, [0, 0.095, 0]);
  add(new THREE.ConeGeometry(0.03, 0.06, 14), M(0xf2f0e6, 0.4), g, [0, 0.22, 0]); add(new THREE.CylinderGeometry(0.004, 0.006, 0.04, 6), M(0xf2f0e6, 0.4), g, [0, 0.27, 0]);
  salsas.botellas.push({ g, x, color: COLORES_SALSA[i] });
});
let piedraM;   // la piedra del molcajete (también la usa el molcajete «de la casa»)
{ // molcajete de piedra volcánica con salsa verde y su tejolote
  const piedra = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#3d3b3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(20,20,20,0.6)' : 'rgba(110,105,100,0.4)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 2, 0, 7); g.fill(); } }, [3, 2]);
  const pm = piedraM = M(0xffffff, 0.95, { map: piedra }), g = grupo(puesto, [0.27, MOSTRADOR_Y + 0.02, ZL - 0.01]);
  const perfil = [[0, 0.06], [0.09, 0.06], [0.125, 0.1], [0.13, 0.15], [0.115, 0.15], [0.1, 0.105], [0, 0.095]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(perfil, 24), pm, g); add(new THREE.CircleGeometry(0.108, 24), M(0x8ea33a, 0.35), g, [0, 0.138, 0], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; add(new THREE.CylinderGeometry(0.022, 0.016, 0.07, 8), pm, g, [Math.cos(a) * 0.07, 0.03, Math.sin(a) * 0.07]); }
  const tej = add(new THREE.CylinderGeometry(0.025, 0.035, 0.13, 12), pm, g, [0.02, 0.18, 0]); tej.rotation.z = 0.3;
}
// cubetas metálicas con: repollo con tomate, salsa roja guisada, cebolla con piña y chiles en vinagre (con pinzas y cucharas de colores)
function relleno(fondo, motas) { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = fondo; g.fillRect(0, 0, w, h); for (const [c, n, s] of motas) for (let i = 0; i < n; i++) { g.fillStyle = c; g.fillRect(rnd() * w, rnd() * h, s * (0.6 + rnd()), s * (0.6 + rnd())); } }); }
const cubetas = [
  { x: -1.15, tex: relleno('#d9e8c2', [['#8fbf5a', 90, 10], ['#f4f6ea', 60, 8], ['#d6342b', 40, 9]]), util: 0x2f6fd1 },
  { x: 0.74, tex: relleno('#b5401f', [['#8d2d16', 70, 7], ['#d96a2c', 40, 5]]), util: 0xd12f2f },
  { x: 0.97, tex: relleno('#f1eee4', [['#f4f2ea', 80, 10], ['#9a4f9e', 25, 8], ['#f3c43a', 45, 9]]), util: 0xf07a2a },
  { x: 1.16, tex: relleno('#a9b84a', [['#4f8a2a', 60, 12], ['#f06a2a', 35, 10], ['#f2f0e0', 40, 9]]), util: 0x2f6fd1, z: -0.1, r: 0.075 },
];
for (const c of cubetas) {
  const r = c.r ?? 0.1, g = grupo(puesto, [c.x, MOSTRADOR_Y + 0.02, c.z ?? ZL - 0.01]);
  add(new THREE.CylinderGeometry(r, r * 0.86, 0.13, 22, 1, true), new THREE.MeshStandardMaterial({ color: 0x9da3a9, roughness: 0.32, metalness: 0.8, side: THREE.DoubleSide }), g, [0, 0.065, 0]);
  add(new THREE.TorusGeometry(r, 0.006, 6, 24), aceroM, g, [0, 0.13, 0], [Math.PI / 2, 0, 0]);
  add(new THREE.CircleGeometry(r * 0.97, 22), M(0xffffff, 0.6, { map: c.tex }), g, [0, 0.11, 0], [-Math.PI / 2, 0, 0]);
  const u = add(new THREE.BoxGeometry(0.018, 0.2, 0.008), M(c.util, 0.4), g, [r * 0.3, 0.19, 0]); u.rotation.z = -0.5;
}
const refrescoM = new THREE.MeshPhysicalMaterial({ color: 0x3a1a10, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 });
for (const [x, z] of [[1.38, -0.5], [-1.38, -0.12]]) {   // botellas de vidrio de refresco, sin etiqueta
  const perfil = [[0, 0], [0.032, 0], [0.034, 0.12], [0.026, 0.17], [0.014, 0.22], [0.014, 0.25], [0, 0.25]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(perfil, 16), refrescoM, puesto, [x, MOSTRADOR_Y + 0.02, z]);
}
// pinzas metálicas sobre la vaporera y el trapo verde
for (const s of [-1, 1]) { const p = add(new THREE.BoxGeometry(0.02, 0.006, 0.26), aceroM, puesto, [0.71 + s * 0.012, MOSTRADOR_Y + 0.08, -0.5], [0, 0.4, s * 0.05]); p.castShadow = false; }
add(new THREE.DodecahedronGeometry(0.07, 1), M(0x8bbf4a, 0.95), puesto, [-0.1, MOSTRADOR_Y + 0.04, -0.14], [0.3, 0.6, 0.1], [1.3, 0.35, 0.9]);

// ---------- por dentro: «Tacos Nene» en cursiva roja, pizarrón, letrero de tarjetas, cámara domo, focos y tele chica ----------
const dentro = grupo(puesto, [0, 0, ZF + 0.03]);
add(new THREE.PlaneGeometry(1.4, 0.34), new THREE.MeshStandardMaterial({ map: texCursiva, transparent: true, emissive: 0xff2a2a, emissiveMap: texCursiva, emissiveIntensity: 0.25, roughness: 0.6 }), dentro, [-0.4, 2.05, 0.01]);
add(rbox(0.58, 0.45, 0.03, 0.01), M(0xf2f2ee, 0.5), dentro, [-0.95, 1.45, 0.0]);
add(new THREE.PlaneGeometry(0.52, 0.39), M(0xffffff, 0.85, { map: texPizarron }), dentro, [-0.95, 1.45, 0.02]);
// pizarron.escribir(texto, k, { y, tamano, color }): escribe con gis una línea nueva abajo del menú (k de 0 a 1: lo escrito, de
// izquierda a derecha); pizarron.punta(k) → [x, y, z] del mundo donde va el gis en k (para llevar ahí la mano con P.mano);
// pizarron.gis(Q, s, k) pone un gis blanco en la mano s de Q, con la punta hacia el pizarrón; pizarron.gis(null) lo oculta;
// pizarron.borrar() lo deja como siempre. Sin usarlo, el pizarrón no cambia.
const pizarron = (() => {
  const PW = 0.52, PH = 0.39, CX = -0.95, CY = 1.45, CZ = ZF + 0.03 + 0.02, W = 400, H = 300;
  const cv = texPizarron.image, g = cv.getContext('2d');
  let ultimo = '', medida = { x0: 0, x1: 0, y: 0 };
  const gisG = new THREE.Group(); gisG.visible = false; raiz.add(gisG);
  add(new THREE.CylinderGeometry(0.0075, 0.0075, 0.065, 8), M(0xf6f4ec, 0.9), gisG, [0, 0, 0.03], [Math.PI / 2, 0, 0]).castShadow = false;
  const _w = new THREE.Vector3(), _p = new THREE.Vector3();
  function escribir(texto, k = 1, { y = 289, tamano = 34, color = '#ffe27a' } = {}) {
    const clave = `${texto}|${k.toFixed(3)}|${y}|${tamano}|${color}`; if (clave === ultimo) return; ultimo = clave;
    dibujarPizarron(g, W, H);
    g.font = `bold ${tamano}px "Chalkboard SE", "Marker Felt", "Comic Sans MS", cursive`; g.textAlign = 'left';
    const tw = g.measureText(texto).width, x0 = (W - tw) / 2; medida = { x0, x1: x0 + tw, y };
    if (k > 0) { g.save(); g.beginPath(); g.rect(0, y - tamano * 1.2, x0 + tw * Math.min(1, k), tamano * 1.6); g.clip(); g.fillStyle = color; g.fillText(texto, x0, y); g.restore(); }
    texPizarron.needsUpdate = true;
  }
  return {
    escribir,
    borrar() { if (ultimo) { ultimo = ''; dibujarPizarron(g, W, H); texPizarron.needsUpdate = true; } },
    punta(k = 0) { const x = medida.x0 + (medida.x1 - medida.x0) * Math.min(1, Math.max(0, k)), y = medida.y - 10;
      return [CX + (x / W - 0.5) * PW, CY + (0.5 - y / H) * PH, CZ]; },
    gis(Q, s = 1, k = 0) {
      if (!Q) { gisG.visible = false; return; }
      gisG.visible = true; Q.arms[s].wr.localToWorld(_w.set(0, -0.07, 0));
      const [px, py, pz] = this.punta(k); _p.set(px, py, pz);
      gisG.position.copy(_w); gisG.lookAt(_p);
    },
  };
})();
add(new THREE.PlaneGeometry(0.22, 0.16), M(0xffffff, 0.6, { map: texTarjetas }), dentro, [-0.42, 1.4, 0.01]);
// cámara domo: en la esquina alta del fondo a la derecha, lejos de las cabezas
{ const c = grupo(dentro, [1.32, 2.36, 0.06]); add(new THREE.SphereGeometry(0.075, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xf4f4f2, 0.3), c, [0, 0, 0], [Math.PI, 0, 0]); add(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 18), M(0xf4f4f2, 0.3), c, [0, 0.01, 0]); add(new THREE.SphereGeometry(0.03, 12, 8), M(0x101014, 0.1), c, [0, -0.05, 0.03]); }
const focos = [];
for (const x of [-0.75, 0.75]) {   // focos colgando, arriba y atrás de las cabezas
  add(new THREE.CylinderGeometry(0.005, 0.005, 0.22, 5), cableM, puesto, [x, ALTO - 0.11, -1.7]);
  const f = add(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffd590, emissiveIntensity: 2.2 }), puesto, [x, ALTO - 0.25, -1.7]); f.castShadow = false;
  const luz = new THREE.PointLight(0xffd59a, 1.6, 4.5, 1.6); luz.position.set(x, ALTO - 0.3, -1.6); puesto.add(luz); focos.push(luz);
}
const luzComida = new THREE.SpotLight(0xffc488, 0, 3.2, 0.55, 0.7, 1.3); luzComida.position.set(0.1, 2.25, 0.7); luzComida.target.position.set(0.35, MOSTRADOR_Y, -0.45);
puesto.add(luzComida, luzComida.target);
// tele chica arriba a la derecha (genérica, sin marca): tele.programa('show' | 'futbol') y la actualiza esquina.actualizar(t)
const teleC = document.createElement('canvas'); teleC.width = 256; teleC.height = 150; const tg = teleC.getContext('2d');
const teleTex = new THREE.CanvasTexture(teleC); teleTex.colorSpace = THREE.SRGBColorSpace;
{ const g = grupo(dentro, [0.55, 1.62, 0.1]); add(new THREE.BoxGeometry(0.05, 0.05, 0.12), negroM, g, [0, 0, -0.06]);
  add(rbox(0.66, 0.4, 0.05, 0.015), M(0x0e0e10, 0.3), g, [0, 0, 0.02]);
  add(new THREE.PlaneGeometry(0.61, 0.355), new THREE.MeshStandardMaterial({ map: teleTex, emissive: 0xffffff, emissiveMap: teleTex, emissiveIntensity: 0.9, roughness: 0.3 }), g, [0, 0, 0.047]); }
// tele.programa('telenovela', { desde }): la telenovela empieza en el segundo «desde» (antes, lo que estaba). tele.luz(k): el
// resplandor de la pantalla sobre quien la ve (k 0–1; cambia de color y de fuerza con cada plano). La luz se crea la primera vez.
// tele.programa('futbol', { jugadas: [{ t, gol }], colores, marcador, festejo, repeticiones }): el partido de motor/futbol.js
// (sin opciones, un partido con toques en medio campo). tele.goles(t): cuántos goles lleva el equipo local hasta ese segundo.
const FUT_T = { jugadas: [] };
const tele = { modo: 'show', desde: 0, programa(m, { desde = 0, ...fut } = {}) { tele.modo = m; tele.desde = desde; if (m === 'futbol') Object.assign(FUT_T, { jugadas: [] }, fut); } };
tele.goles = (t) => golesHasta(FUT_T.jugadas, t);
let luzTele = null, luzTeleK = 0;
const colorTele = new THREE.Color(0xffffff);
let brilloTele = 1;
tele.luz = (k) => {
  if (!luzTele) { if (!(k > 0)) return; luzTele = new THREE.PointLight(0xffffff, 0, 3.6, 1.4); luzTele.position.set(0.55, 1.55, ZF + 0.5); luzTele.castShadow = false; puesto.add(luzTele); }
  luzTeleK = Math.max(0, k);
};
// la telenovela está en motor/telenovela.js; aquí solo se tiñe la luz de la tele con su plano
function dibujarTelenovela(g, W, H, u) {
  const { hue, brillo } = telenovela(g, W, H, u);
  colorTele.setHSL(((hue - 15) % 360) / 360, 0.75, 0.6); brilloTele = brillo;
}
function dibujarTele(t) {
  const W = 256, H = 150, g = tg;
  if (luzTele) { colorTele.set(0xc68ad8); brilloTele = 1; }
  if (tele.modo === 'telenovela' && t >= tele.desde) dibujarTelenovela(g, W, H, t - tele.desde);
  else if (tele.modo === 'futbol') {   // el partido (motor/futbol.js); la luz, verde de cancha, destella con cada gol
    dibujarFutbol(g, W, H, t, FUT_T);
    const gol = FUT_T.jugadas.find(j => j.gol && t >= j.t + 0.45 && t < j.t + FESTEJO);
    colorTele.set(0x9fdca0).lerp(new THREE.Color(gol ? 0xfff0a0 : 0xffffff), 0.5); brilloTele = gol ? 1.25 + 0.25 * Math.sin((t - gol.t) * 18) : 0.9 + 0.1 * Math.sin(t * 7.3);
  } else {   // programa de concurso: presentador de caricatura y luces de colores
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#5b2a8c'); gr.addColorStop(1, '#d6457a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { g.fillStyle = `hsla(${(i * 50 + t * 80) % 360},90%,65%,0.6)`; g.beginPath(); g.arc(20 + i * 36, 18, 7, 0, 7); g.fill(); }
    const x = 128 + Math.sin(t * 1.2) * 30; g.fillStyle = '#f0c090'; g.fillRect(x - 16, 52, 32, 32); g.fillStyle = '#222'; g.fillRect(x - 16, 48, 32, 8); g.fillStyle = '#2a5fc0'; g.fillRect(x - 22, 84, 44, 50);
    g.fillStyle = '#111'; g.fillRect(x - 8, 62, 4, 4); g.fillRect(x + 4, 62, 4, 4); g.fillRect(x - 6, 74 + Math.abs(Math.sin(t * 9)) * 3, 12, 3);
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, H - 22, W, 22); g.fillStyle = '#ffd34d'; g.font = 'bold 13px Arial'; g.fillText('¡GANA HOY!', 10 + (t * 30) % 60, H - 7);
  }
  teleTex.needsUpdate = true;
  if (luzTele) { luzTele.color.copy(colorTele); luzTele.intensity = 0.8 * luzTeleK * brilloTele; }
}

// ---------- tablets de pedidos en una repisa de la pared del fondo, a la derecha de la tele (se ven desde afuera): tablets.sonar(i, t0, dura) las ilumina en ese momento ----------
const COLOR_TABLET = ['#16a39a', '#7b4fc4', '#e8742a'];
const REPISA = { x: 1.15, y: 1.05 };   // repisa de acero en la pared del fondo, a la derecha de la tele, arriba de la altura del mostrador
add(new THREE.BoxGeometry(0.4, 0.025, 0.4), aceroM, puesto, [REPISA.x, REPISA.y, ZF + 0.225]);
for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.14, 0.3), aceroOscM, puesto, [REPISA.x + sx * 0.17, REPISA.y - 0.08, ZF + 0.18]);   // ménsulas
const tablets = { lista: [], eventos: [] };
for (let i = 0; i < 3; i++) {
  const c = document.createElement('canvas'); c.width = 160; c.height = 112; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const g = grupo(puesto, [REPISA.x, REPISA.y + 0.015 + i * 0.11, ZF + 0.33 - i * 0.1], 0);   // en la repisa, mirando hacia afuera   // gradilla escalonada: cada una más alta y más atrás
  add(new THREE.BoxGeometry(0.22, 0.02 + i * 0.11, 0.16), M(0x2a2a2e, 0.5), g, [0, -(i * 0.11) / 2 + 0.01, -0.03]);
  const t = grupo(g, [0, 0.1, 0]); t.rotation.x = -0.3;
  add(rbox(0.24, 0.17, 0.014, 0.012), M(0x111114, 0.3), t);
  const pant = add(new THREE.PlaneGeometry(0.215, 0.148), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.3, roughness: 0.2 }), t, [0, 0, 0.008]);
  pant.castShadow = false;
  const luz = new THREE.PointLight(new THREE.Color(COLOR_TABLET[i]), 0, 1.6, 2); luz.position.set(0, 0.05, 0.25); t.add(luz);
  tablets.lista.push({ g, c, g2: c.getContext('2d'), tex, pant, luz, ultimo: null });
}
// sonar(i, t0, dura): la tablet i suena e ilumina desde t0 durante dura segundos (se puede llamar varias veces; no se repite)
tablets.sonar = (i, t0, dura = 3) => { if (!tablets.eventos.some(e => e.i === i && e.t0 === t0)) tablets.eventos.push({ i, t0, dura }); };
tablets.limpiar = () => { tablets.eventos.length = 0; };
function dibujarTablet(i, t) {
  const T = tablets.lista[i], ev = tablets.eventos.find(e => e.i === i && t >= e.t0 && t < e.t0 + e.dura);
  const k = ev ? (t - ev.t0) : -1, parpadeo = ev ? 0.5 + 0.5 * Math.sin(k * 12) : 0, estado = ev ? Math.floor(parpadeo * 4) : 'quieta';
  if (T.ultimo === estado) return; T.ultimo = estado;
  const g = T.g2, W = 160, H = 112, col = COLOR_TABLET[i];
  if (!ev) {   // pantalla de espera: el color de la tablet, tenue, con renglones de pedidos
    g.fillStyle = '#14181c'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.globalAlpha = 0.55; g.fillRect(0, 0, W, 18); g.globalAlpha = 0.3;
    for (let r = 0; r < 4; r++) g.fillRect(10, 28 + r * 20, 100 - r * 12, 10); g.globalAlpha = 1;
    T.pant.material.emissiveIntensity = 0.35; T.luz.intensity = 0;
  } else {     // «¡NUEVO PEDIDO!»: fondo de su color que parpadea, una campana y un botón
    g.fillStyle = col; g.fillRect(0, 0, W, H); g.fillStyle = `rgba(255,255,255,${0.15 + parpadeo * 0.3})`; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, 40, 18, Math.PI, 0); g.lineTo(W / 2 + 22, 52); g.lineTo(W / 2 - 22, 52); g.closePath(); g.fill(); g.beginPath(); g.arc(W / 2, 56, 5, 0, 7); g.fill();
    g.font = 'bold 17px Arial'; g.textAlign = 'center'; g.fillText('¡NUEVO PEDIDO!', W / 2, 80);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.roundRect(40, 88, 80, 18, 9); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 11px Arial'; g.fillText('ACEPTAR', W / 2, 101); g.textAlign = 'left';
    T.pant.material.emissiveIntensity = 0.9 + parpadeo * 0.5; T.luz.intensity = 0.6 + parpadeo * 0.8;
  }
  T.tex.needsUpdate = true;
}

// ---------- a un lado: tanque de gas, garrafón, banquito, hielera roja, mesas y sillas rojas de plástico ----------
const rojoPlastM = M(0xd62a24, 0.45);
{ const g = grupo(raiz, [-2.35, 0, -2.05]); add(new THREE.CylinderGeometry(0.18, 0.18, 0.95, 18), M(0xe9ebec, 0.4, { metalness: 0.3 }), g, [0, 0.5, 0]);
  add(new THREE.SphereGeometry(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe9ebec, 0.4, { metalness: 0.3 }), g, [0, 0.97, 0]); add(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12, 1, true), M(0x9aa0a6, 0.4, { metalness: 0.5 }), g, [0, 1.17, 0]);
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8), M(0xb08d2a, 0.3, { metalness: 0.8 }), g, [0, 1.12, 0]); }
{ const perfil = [[0, 0], [0.12, 0], [0.135, 0.04], [0.135, 0.34], [0.09, 0.42], [0.04, 0.45], [0.04, 0.5], [0, 0.5]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(perfil, 20), new THREE.MeshPhysicalMaterial({ color: 0x5f93c9, roughness: 0.15, transparent: true, opacity: 0.8, clearcoat: 1 }), raiz, [-1.95, 0, -0.75]);
  add(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), M(0x2f6fd1, 0.4), raiz, [-1.95, 0.515, -0.75]); }
{ const g = grupo(raiz, [-1.95, 0, -0.15]); add(new THREE.CylinderGeometry(0.16, 0.15, 0.04, 16), M(0x1d1d20, 0.5), g, [0, 0.42, 0]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78, l = add(new THREE.BoxGeometry(0.035, 0.42, 0.035), M(0x1d1d20, 0.5), g, [Math.cos(a) * 0.12, 0.21, Math.sin(a) * 0.12]); l.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1); } }
{ const g = grupo(raiz, [-2.85, 0, -1.95], 0.2); add(rbox(0.62, 0.42, 0.4, 0.05), rojoPlastM, g, [0, 0.26, 0]); add(rbox(0.64, 0.07, 0.42, 0.03), M(0xf2f2ee, 0.5), g, [0, 0.5, 0]); add(new THREE.BoxGeometry(0.2, 0.03, 0.04), M(0xf2f2ee, 0.5), g, [0, 0.55, 0]);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 10), M(0x222222, 0.6), g, [s * 0.24, 0.04, 0.16], [0, 0, Math.PI / 2]); }
const ASIENTO = 0.44, MESA_Y = 0.72;
function silla(x, z, giro) {   // silla roja de plástico (giro: hacia dónde mira quien se sienta)
  const g = grupo(raiz, [x, 0, z], giro);
  add(rbox(0.42, 0.04, 0.42, 0.04), rojoPlastM, g, [0, ASIENTO - 0.02, 0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = add(new THREE.CylinderGeometry(0.018, 0.024, ASIENTO, 8), rojoPlastM, g, [sx * 0.18, ASIENTO / 2, sz * 0.18]); l.rotation.set(sz * 0.06, 0, -sx * 0.06); }
  const r = add(rbox(0.42, 0.42, 0.035, 0.05), rojoPlastM, g, [0, ASIENTO + 0.25, -0.22]); r.rotation.x = -0.18;
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.03, 0.16, 0.08), rojoPlastM, g, [s * 0.15, ASIENTO + 0.6, -0.27]);
  return { g, pos: [x + Math.sin(giro) * 0.04, z + Math.cos(giro) * 0.04], giro, alto: ASIENTO };
}
function mesa(x, z) {
  const g = grupo(raiz, [x, 0, z]); add(rbox(0.74, 0.04, 0.74, 0.03), rojoPlastM, g, [0, MESA_Y, 0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = add(new THREE.CylinderGeometry(0.02, 0.026, MESA_Y, 8), rojoPlastM, g, [sx * 0.3, MESA_Y / 2, sz * 0.3]); l.rotation.set(sz * 0.05, 0, -sx * 0.05); }
  return g;
}
const MESAS = [[-2.9, 1.15], [-4.55, -0.3]];
const sillas = [];
MESAS.forEach(([x, z], m) => { mesa(x, z); for (const [dx, dz] of [[-0.62, 0], [0.62, 0], [0, 0.62]]) { const s = silla(x + dx, z + dz, Math.atan2(-dx, -dz)); s.mesa = m; sillas.push(s); } });
// sombrillas azules grandes, una de cada lado, con su poste
const BORDE_SOMBRILLA = ALTO + 0.55;   // arriba del letrero «AL VAPOR» (su orilla de arriba está en ALTO + 0.43): no toca el puesto
function sombrilla(x, z) {
  const g = grupo(raiz, [x, 0, z]), azul = new THREE.MeshStandardMaterial({ color: 0x2f6bb3, roughness: 0.7, side: THREE.DoubleSide }), B = BORDE_SOMBRILLA;
  add(new THREE.CylinderGeometry(0.025, 0.025, B + 0.36, 8), M(0x2a2a2c, 0.4, { metalness: 0.5 }), g, [0, (B + 0.36) / 2, 0]);
  add(new THREE.CylinderGeometry(0.22, 0.25, 0.08, 16), M(0x3a3a3c, 0.7), g, [0, 0.04, 0]);
  add(new THREE.ConeGeometry(1.45, 0.5, 8, 1, true), azul, g, [0, B + 0.39, 0]);
  add(new THREE.CylinderGeometry(1.45, 1.45, 0.14, 8, 1, true), azul, g, [0, B + 0.07, 0]);
  add(new THREE.CylinderGeometry(1.455, 1.455, 0.025, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6, side: THREE.DoubleSide }), g, [0, B, 0]);
  return g;
}
sombrilla(-1.95, 0.85); sombrilla(2.75, 0.75);

// ---------- charolas de unicel con tacos (servidas) ----------
// charolas.colocar(i, x, y, z, giro) · charolas.enMano(i, Q, s) (cada cuadro: en la mano s de Q, derecha) · charolas.ocultar(i)
const COBERTURA = [['#f4f2ea', '#8fbf5a'], ['#f4f2ea', '#c0221a'], ['#8fbf5a', '#d6342b'], ['#f4f2ea', '#4f9a3a'], ['#9a4f9e', '#f4f2ea'], ['#8fbf5a', '#f3c43a']];
const papelM = M(0xf2efe6, 0.9), tacoServidoM = new THREE.MeshStandardMaterial({ color: new THREE.Color('#e9852c'), roughness: 0.3, map: tacoTex });
const charolas = { lista: [] };
for (let i = 0; i < 6; i++) {
  const g = new THREE.Group(); g.visible = false; raiz.add(g);
  add(rbox(0.24, 0.018, 0.17, 0.008), unicelM, g, [0, 0.009, 0]);
  for (const [w, d, x, z] of [[0.24, 0.012, 0, 0.079], [0.24, 0.012, 0, -0.079], [0.012, 0.17, 0.114, 0], [0.012, 0.17, -0.114, 0]]) add(rbox(w, 0.035, d, 0.004), unicelM, g, [x, 0.022, z]);
  add(new THREE.BoxGeometry(0.2, 0.002, 0.2), papelM, g, [0.01, 0.02, -0.005], [0, 0.6, 0.03]);
  const mt = tacoServidoM.clone(); g.userData.mat = mt; g.userData.tacos = [];   // material propio: cada charola cambia sola (maíz ↔ harina)
  for (let k = 0; k < 5; k++) {   // cinco tacos (una orden surtida) encimados de izquierda a derecha, cada uno recargado en el anterior, dentro de la charola
    const tg = grupo(g, [-0.038 + k * 0.0345, 0.029 + (k ? 0.008 : 0), 0]);   // de -0.108 a 0.108: dentro de las paredes tg.rotation.z = k ? -0.38 : 0;
    const t = grupo(tg); t.rotation.y = Math.PI / 2;   // el doblez a lo largo de la charola (z) y la orilla abierta hacia la izquierda
    add(tacoGeo, mt, t).castShadow = true;
    for (let p = 0; p < 9; p++) {   // trocitos de cebolla, repollo o salsa sobre la cara de arriba
      const c = COBERTURA[i][p % 2], a = Math.PI * (0.15 + rnd() * 0.7), r = TACO_R * (0.25 + rnd() * 0.55);
      const z = add(new THREE.BoxGeometry(0.006 + rnd() * 0.004, 0.003, 0.005 + rnd() * 0.004), M(new THREE.Color(c), 0.6), t, [Math.cos(a) * r, 0.0125, -Math.sin(a) * r], [0, rnd() * 3, 0]);
      z.castShadow = false;
    }
    tg.userData.y0 = tg.position.y; g.userData.tacos.push(tg);
  }
  charolas.lista.push(g);
}
// charolas.tacos(i, { fuera, harina }): fuera = [k0, k1, k2, k3, k4] (0 en su lugar … 1 fuera: el taco sube, se encoge y desaparece;
// de 1 a 0, cae en su lugar), harina = 0 maíz (naranja dorado) … 1 harina (blanco dorado); mientras cambia, los tacos se
// inflan un instante para que se note en cámara. En la charola (una orden surtida), de izquierda a derecha: deshebrada, deshebrada, chicharrón, con papa y frijol.
const MAIZ = new THREE.Color('#e9852c'), HARINA = new THREE.Color('#f4e6c6'), cl01 = (x) => Math.max(0, Math.min(1, x));
charolas.tacos = (i, { fuera = [], harina = 0 } = {}) => {
  const { tacos, mat } = charolas.lista[i].userData, h = cl01(harina), pop = 1 + 0.2 * Math.sin(Math.PI * h);
  mat.color.copy(MAIZ).lerp(HARINA, h);
  tacos.forEach((tg, k) => { const f = cl01(fuera[k] ?? 0); tg.visible = f < 0.999; tg.position.y = tg.userData.y0 + 0.12 * f; tg.scale.setScalar(Math.max(0.001, (1 - f) * pop)); });
};
charolas.colocar = (i, x, y, z, giro = 0) => { const g = charolas.lista[i]; g.visible = true; g.position.set(x, y, z); g.rotation.set(0, giro, 0); };
charolas.ocultar = (i) => { for (const [k, g] of charolas.lista.entries()) if (i == null || i === k) g.visible = false; };
const _mano = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
charolas.enMano = (i, Q, s = 1, { minY } = {}) => {   // la charola en la palma, derecha (no se ladea con la muñeca), mirando a donde mira Q
  const g = charolas.lista[i]; g.visible = true; Q.arms[s].wr.getWorldPosition(_mano); Q.root.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ');
  g.position.set(_mano.x + Math.sin(_e.y) * 0.08, _mano.y - 0.1 * (Q.escala ?? 1), _mano.z + Math.cos(_e.y) * 0.08); g.rotation.set(0, _e.y, 0);
  if (minY != null && g.position.y < minY) g.position.y = minY;   // por ejemplo, que no atraviese el mostrador
};

// ---------- salsa que se cae: salsas.derrame(t, t0, { botella }) (cada cuadro) ----------
const charcoSalsa = add(new THREE.CircleGeometry(1, 24), M(0xc0221a, 0.25), puesto, [0, MOSTRADOR_Y + 0.023, ZL], [-Math.PI / 2, 0, 0]); charcoSalsa.visible = false; charcoSalsa.castShadow = false;
const gotasSalsa = Array.from({ length: 5 }, () => { const m = add(new THREE.SphereGeometry(0.012, 8, 6), M(0xc0221a, 0.3), puesto); m.visible = false; m.scale.y = 1.6; return m; });
salsas.derrame = (t, t0, { botella = 0 } = {}) => {
  const B = salsas.botellas[botella], u = t - t0;
  for (const b of salsas.botellas) if (b !== B) b.g.rotation.set(0, 0, 0);
  if (u < 0) { B.g.rotation.set(0, 0, 0); B.g.position.set(B.x, MOSTRADOR_Y + 0.02, ZL); charcoSalsa.visible = false; for (const d of gotasSalsa) d.visible = false; return; }
  const caer = Math.min(1, u / 0.32), rebote = u > 0.32 && u < 0.6 ? Math.sin((u - 0.32) / 0.28 * Math.PI) * 0.12 : 0;   // se va de lado hacia los clientes
  B.g.rotation.set(caer * caer * Math.PI / 2 - rebote, 0, 0); B.g.position.set(B.x, MOSTRADOR_Y + 0.02 + caer * 0.035, ZL);
  const crece = Math.max(0, Math.min(1, (u - 0.25) / 1.3)), r = 0.02 + 0.11 * Math.sqrt(crece);
  charcoSalsa.visible = crece > 0; charcoSalsa.material.color.setHex(B.color); charcoSalsa.position.set(B.x + 0.01, MOSTRADOR_Y + 0.023, ZL + 0.06 + r * 0.4); charcoSalsa.scale.set(r * 1.25, r, 1);
  gotasSalsa.forEach((d, k) => {   // ya en la orilla, gotea al frente del mostrador
    const v = u - 1.0 - k * 0.37; d.visible = v > 0; if (!d.visible) return;
    const f = (v % 1.85) / 1.85; d.material.color.setHex(B.color); d.position.set(B.x + ((k * 7) % 5 - 2) * 0.015, MOSTRADOR_Y - f * f * 0.95, ZM + 0.08);
  });
};

// ---------- vapor (vaporera), humo (plancha pasada) y lluvia: partículas deterministas (solo dependen de t) ----------
const nube = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sprites = (n, color) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nube, color, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; puesto.add(s); return s; });
const vapor = sprites(30, 0xffffff), humo = sprites(26, 0x3b3733);
const abiertas = vaporera.tapas.map(() => 0);
vaporera.abrir = (i, k) => { if (!vaporera.tapas[i]) return; abiertas[i] = Math.max(0, Math.min(1, k)); vaporera.tapas[i].rotation.x = -abiertas[i] * 1.75; };
// vaporera.vapor(k) (opcional, cada cuadro o una vez): cuánto vapor sale. 1 = el de siempre; 0.1 = un hilito (vaporera fría);
// más de 1 (hasta ~3) = una nube enorme que sale de todos los insertos y sube por encima del puesto.
let vaporK = 1, nubeVapor = null;
vaporera.vapor = (k) => { vaporK = Math.max(0, k); };
function animarVapor(t) {
  vapor.forEach((s, j) => {
    const fuente = j % vaporera.n, fuerza = (0.32 + abiertas[fuente] * 0.68) * Math.min(1, vaporK), rate = 0.45 + (j % 5) * 0.06, f = (t * rate + j * 0.137) % 1;
    const w = (vaporera.x1 - vaporera.x0) / vaporera.n, x = vaporera.x0 + w * (fuente + 0.5) + Math.sin(j * 2.1 + t * 0.8) * 0.06 * (1 + f);
    s.visible = fuerza > 0.05; s.position.set(x, MOSTRADOR_Y + 0.08 + f * (0.5 + abiertas[fuente] * 0.6), -0.48 + Math.cos(j * 1.3) * 0.08 + f * 0.1);
    const tam = (0.1 + f * 0.34) * (0.7 + abiertas[fuente] * 0.7); s.scale.set(tam, tam, 1); s.material.opacity = Math.sin(Math.PI * f) * 0.6 * fuerza;
  });
  // la nube grande (vaporera.vapor(k) con k > 1): se crea la primera vez que se pide
  if (vaporK > 1 && !nubeVapor) nubeVapor = sprites(40, 0xffffff);
  if (nubeVapor) {
    const e = Math.min(1, Math.max(0, (vaporK - 1) / 2));
    nubeVapor.forEach((s, j) => {
      const f = (t * (0.32 + (j % 5) * 0.05) + j * 0.161) % 1, fuente = j % vaporera.n, w = (vaporera.x1 - vaporera.x0) / vaporera.n;
      s.visible = e > 0.01;
      s.position.set(vaporera.x0 + w * (fuente + 0.5) + Math.sin(j * 1.9 + t * 0.6) * 0.18 * (0.3 + f), MOSTRADOR_Y + 0.1 + f * 1.9 * (0.5 + 0.5 * e), -0.5 + Math.cos(j * 1.1) * 0.12 + f * 0.25);
      const tam = (0.25 + f * 0.9) * (0.6 + 0.4 * e); s.scale.set(tam, tam, 1); s.material.opacity = Math.sin(Math.PI * f) * 0.75 * e;
    });
  }
  const k = Math.max(0, Math.min(1, (tostadoActual - 0.72) / 0.28));
  humo.forEach((s, j) => {
    const f = (t * (0.38 + (j % 4) * 0.05) + j * 0.173) % 1; s.visible = k > 0.01;
    s.position.set(plancha.x0 + 0.57 + ((j * 0.37) % 1) * 0.15 + Math.sin(t + j) * 0.04 * f, plancha.y + 0.04 + f * 1.0 * (0.6 + k * 0.6), plancha.z0 + 0.2 + ((j * 0.61) % 1) * 0.3);
    const tam = 0.12 + f * 0.3; s.scale.set(tam, tam, 1); s.material.opacity = Math.sin(Math.PI * f) * 0.7 * k;
  });
}
// ---------- humareda (opcional): plancha.humareda(k), k de 0 a ~1.5 ----------
// Humo gris y espeso que sube de la plancha hasta el techo y se extiende por debajo de él, de su lado (no sale por el frente).
// Se suma al humo de siempre (el de plancha.tostado). Se crea la primera vez que se pide.
let humaredaK = 0, humareda = null;   // (sube del centro de la plancha, en una columna delgada, y se abre bajo el techo de ese lado)
function animarHumareda(t) {
  if (!humareda) { if (!(humaredaK > 0)) return; humareda = sprites(46, 0x5e5853); }
  const k = humaredaK, alto = ALTO - 0.18 - plancha.y;
  humareda.forEach((s, j) => {
    // sube en columna desde la plancha hasta el techo y ahí se extiende hacia el frente, siempre arriba de las cabezas
    const f = (t * (0.16 + (j % 5) * 0.025) + j * 0.217) % 1, sube = Math.min(1, f / 0.55), sale = Math.max(0, f - 0.55) / 0.45;
    const techo = ALTO - 0.12;
    s.visible = k > 0.01;
    // arriba se abre bajo el techo de su lado: hacia la pared de la plancha y hacia el fondo, sin salirse por el frente
    s.position.set(plancha.x0 + 0.57 + ((j * 0.41) % 1) * 0.15 + Math.sin(t * 0.7 + j) * 0.04 * f - sale * 0.55 * (0.4 + ((j * 0.53) % 1) * 0.6),
      Math.min(techo, plancha.y + 0.05 + sube * (techo - plancha.y) * (0.6 + 0.4 * Math.min(1, k))) - sale * 0.04,
      plancha.z0 + 0.3 + ((j * 0.67) % 1) * 0.22 - sube * 0.1 - sale * 0.7 * ((j * 0.3) % 1));
    const tam = (0.14 + Math.min(f, 0.55) * 0.36 + sale * 0.3) * (0.75 + 0.25 * Math.min(1.5, k)); s.scale.set(tam, tam, 1);   // delgada a la altura de las cabezas; arriba se abre
    s.material.opacity = Math.sin(Math.PI * f) * 0.38 * Math.min(1, k);
  });
}

// ---------- taco carbonizado en la mano (cruje y se desmorona) ----------
// tacoQuemado.actualizar(t, { Q, s, toma, cruje }) en cada cuadro: desde «toma» el taco negro está en la mano s de Q, de canto
// (se ve la media luna); en «cruje» se aplasta un instante y se rompe en pedazos y migajas negras que caen al piso (o al
// mostrador), con una nubecita de polvo, y en la palma queda un puñito de polvo. Antes de «toma», no se ve. El taco de la
// plancha se quita aparte, con plancha.quitar(i). tacoQuemado.ocultar(). Se crea la primera vez que se usa.
const hsh = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const sueloEn = (x, z) => x > plancha.x0 && x < plancha.x1 && z > plancha.z0 && z < plancha.z1 ? plancha.y + 0.006
  : x > X0 && x < X1 && z > -0.82 && z < ZM ? MOSTRADOR_Y + 0.025 : 0.004;
let tq = null;
const _tqP = new THREE.Vector3(), _tqQ = new THREE.Quaternion(), _tqE = new THREE.Euler(), _tqM = new THREE.Matrix4(), _tqR = new THREE.Quaternion(), _tqS = new THREE.Vector3(), _tqV = new THREE.Vector3();
function crearTacoQuemado() {
  const negro = new THREE.MeshStandardMaterial({ color: 0x24170f, roughness: 0.95, map: tacoTex }), migaM = new THREE.MeshStandardMaterial({ color: 0x17100c, roughness: 1 });
  const taco = new THREE.Mesh(tacoGeo, negro); taco.castShadow = true; puesto.add(taco);
  const pedazos = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.019, 0), negro, 9);
  const migas = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.0065, 0), migaM, 140);
  const palma = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.011, 0), migaM, 26);
  for (const m of [pedazos, migas, palma]) { m.frustumCulled = false; m.castShadow = true; puesto.add(m); }
  return { taco, pedazos, migas, palma, polvo: sprites(9, 0x38322d), origen: null };
}
function caida(i, k, p0, yaw, tau, { vel = 1, g = 9.8, giro = 8 }) {   // dónde va la pieza i (semilla k) τ segundos después de soltarse
  const lat = (hsh(i, k) - 0.5) * 0.09, adel = (hsh(i, k + 1) - 0.5) * 0.06, sube = hsh(i, k + 2) * 0.05;
  const cx = Math.cos(yaw), sx = Math.sin(yaw);   // derecha de quien lo tiene (+x local) y adelante (+z local)
  const x0 = p0.x + lat * cx + adel * sx, z0 = p0.z - lat * sx + adel * cx, y0 = p0.y + sube;
  const vl = (hsh(i, k + 3) - 0.5) * 0.7 * vel, va = (hsh(i, k + 4) - 0.2) * 0.45 * vel, vy = hsh(i, k + 5) * 0.5 * vel;
  const vx = vl * cx + va * sx, vz = -vl * sx + va * cx;
  let suelo = sueloEn(x0 + vx * 0.4, z0 + vz * 0.4);
  const tL = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, y0 - suelo))) / g;
  suelo = sueloEn(x0 + vx * tL, z0 + vz * tL);
  const tc = Math.min(tau, tL);
  _tqV.set(x0 + vx * tc, Math.max(suelo, y0 + vy * tc - 0.5 * g * tc * tc), z0 + vz * tc);
  _tqE.set(tc * giro * (hsh(i, k + 6) - 0.5), tc * giro * hsh(i, k + 7), 0); _tqR.setFromEuler(_tqE);
  return _tqV;
}
const tacoQuemado = {
  ocultar() { if (!tq) return; tq.taco.visible = tq.pedazos.visible = tq.migas.visible = tq.palma.visible = false; for (const s of tq.polvo) s.visible = false; },
  actualizar(t, { Q, s = 1, toma, cruje }) {
    if (!tq) tq = crearTacoQuemado();
    if (t < toma) { tq.origen = null; tacoQuemado.ocultar(); return; }
    Q.root.updateMatrixWorld(true);
    const pm = Q.arms[s].wr.localToWorld(_tqP.set(0, -0.07, 0)).add(_tqS.set(0, 0.1, 0));   // parado encima del puño, tomado de la orilla
    Q.root.getWorldQuaternion(_tqQ); _tqE.setFromQuaternion(_tqQ, 'YXZ'); const yaw = _tqE.y;
    const u = t - cruje, ROMPE = 0.12;
    if (u < 0) tq.origen = null; else if (!tq.origen) tq.origen = { p: pm.clone(), yaw };
    tq.taco.visible = u < ROMPE;
    if (tq.taco.visible) {
      const ap = u >= 0 ? Math.sin(Math.PI * u / ROMPE) : 0;   // se aplasta al crujir
      tq.taco.position.copy(pm).add(_tqS.set(0, 0.005, 0)); tq.taco.rotation.set(Math.PI / 2 - 0.15, yaw + 1.1, 0, 'YXZ'); tq.taco.scale.set(1 + 0.1 * ap, 1, 1 - 0.18 * ap);
    }
    const rota = u >= ROMPE, O = tq.origen;
    tq.pedazos.visible = tq.migas.visible = tq.palma.visible = rota;
    for (const sp of tq.polvo) sp.visible = false;
    if (!rota) return;
    const tau = u - ROMPE;
    for (let i = 0; i < 9; i++) {
      const p = caida(i, 1, O.p, O.yaw, tau, { vel: 1, giro: 9 }), e = 0.55 + hsh(i, 9) * 0.9;
      tq.pedazos.setMatrixAt(i, _tqM.compose(p, _tqR, _tqS.set(e * 1.2, e * 0.7, e)));
    }
    for (let i = 0; i < 140; i++) {   // migajas: se van soltando durante casi un segundo
      const suelta = hsh(i, 20) * 0.9, tt = tau - suelta;
      const p = tt < 0 ? _tqV.copy(pm).add(_tqS.set((hsh(i, 21) - 0.5) * 0.05, 0, (hsh(i, 22) - 0.5) * 0.05)) : caida(i, 23, O.p, O.yaw, tt, { vel: 0.35, g: 5 + hsh(i, 30) * 4.8, giro: 14 });
      if (tt < 0) _tqR.identity();
      const e = tt < 0 ? 0 : 0.6 + hsh(i, 31) * 0.9;
      tq.migas.setMatrixAt(i, _tqM.compose(p, _tqR, _tqS.set(e, e, e)));
    }
    for (let i = 0; i < 26; i++) {   // el polvo que se queda en la palma: un montoncito encima del puño
      const a = hsh(i, 40) * 6.283, r = Math.sqrt(hsh(i, 41)) * 0.05;
      const p = _tqV.copy(pm).add(_tqS.set(Math.cos(a) * r, -0.035 + (1 - r / 0.05) * 0.02 + hsh(i, 42) * 0.01, Math.sin(a) * r));
      _tqR.identity(); const e = 0.7 + hsh(i, 43) * 0.8;
      tq.palma.setMatrixAt(i, _tqM.compose(p, _tqR, _tqS.set(e, e * 0.7, e)));
    }
    for (const m of [tq.pedazos, tq.migas, tq.palma]) m.instanceMatrix.needsUpdate = true;
    tq.polvo.forEach((sp, j) => {   // nubecita de polvo negro que sale al romperse
      const f = (tau - j * 0.05) / 1.1; if (f < 0 || f > 1) return;
      sp.visible = true; sp.position.set(O.p.x + (hsh(j, 50) - 0.5) * 0.18 * f, O.p.y - 0.02 + (hsh(j, 51) - 0.6) * 0.25 * f, O.p.z + (hsh(j, 52) - 0.5) * 0.18 * f);
      const e = 0.03 + 0.13 * f; sp.scale.set(e, e, 1); sp.material.opacity = 0.35 * Math.sin(Math.PI * f) * (1 - 0.4 * f);
    });
  },
};

// lluvia: gotas (segmentos), charcos que brillan y piso mojado (solo con la hora «lluvia»)
const NG = 2200, lluviaGeo = new THREE.BufferGeometry(), lluviaPos = new Float32Array(NG * 6), gotas = [];
for (let i = 0; i < NG; i++) gotas.push([-10 + rnd() * 20, rnd() * 11, -2.2 + rnd() * 16, 8 + rnd() * 3]);
lluviaGeo.setAttribute('position', new THREE.BufferAttribute(lluviaPos, 3));
const lluvia = new THREE.LineSegments(lluviaGeo, new THREE.LineBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0.45 })); lluvia.frustumCulled = false; lluvia.visible = false; raiz.add(lluvia);
const charcoM = new THREE.MeshStandardMaterial({ color: 0x7c8792, roughness: 0.05, metalness: 0.35, envMapIntensity: 1.2 });
const charcos = grupo(raiz); charcos.visible = false;
for (const [x, z, r, y] of [[1.2, 2.6, 0.7, 0.003], [-1.4, 3.0, 0.5, 0.003], [3.6, 1.9, 0.6, 0.003], [-5.2, 0.8, 0.55, 0.003], [0.4, 5.2, 1.3, CALLE_Y + 0.003], [-3, 6.8, 1.1, CALLE_Y + 0.003], [4.5, 7.5, 1.5, CALLE_Y + 0.003], [-8.5, 0, 1.2, CALLE_Y + 0.003], [-0.5, 1.5, 0.35, 0.003]]) {
  const s = new THREE.Shape(); for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, rr = r * (0.75 + rnd() * 0.4); k ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6); }
  const m = add(new THREE.ShapeGeometry(s), charcoM, charcos, [x, y, z], [-Math.PI / 2, 0, rnd() * 3]); m.castShadow = false;
}
const anillos = Array.from({ length: 16 }, (_, k) => { const m = add(new THREE.RingGeometry(0.8, 1, 20), new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0 }), charcos, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.castShadow = false; m.userData.k = k; return m; });
const CHARCOS_ANILLOS = [[1.2, 2.6], [-1.4, 3.0], [3.6, 1.9], [0.4, 5.2], [-3, 6.8], [4.5, 7.5], [-0.5, 1.5]];
let horaLluvia = false;
function animarLluvia(t) {
  if (!horaLluvia) return;
  for (let i = 0; i < NG; i++) { const [x, y0, z, v] = gotas[i], y = ((y0 - t * v) % 11 + 11) % 11 + CALLE_Y; const o = i * 6; lluviaPos[o] = x; lluviaPos[o + 1] = y; lluviaPos[o + 2] = z; lluviaPos[o + 3] = x + 0.03; lluviaPos[o + 4] = y + 0.32; lluviaPos[o + 5] = z + 0.02; }
  lluviaGeo.attributes.position.needsUpdate = true;
  for (const a of anillos) { const k = a.userData.k, f = (t * 1.3 + k * 0.29) % 1, [cx, cz] = CHARCOS_ANILLOS[k % CHARCOS_ANILLOS.length], n = Math.floor(t * 1.3 + k * 0.29);
    const cy = cz > 3.9 ? CALLE_Y : 0; a.position.set(cx + Math.sin(n * 12.9 + k) * 0.3, cy + 0.006, cz + Math.cos(n * 7.3 + k) * 0.2); a.scale.setScalar(0.02 + f * 0.09); a.material.opacity = (1 - f) * 0.55; }
}

// ---------- moto de reparto (genérica, sin marcas): dos, una por repartidor ----------
// moto.colocar(x, z, giro) · moto.recorrido(t, [[t, x, z, giro], …]) (llegar, estacionarse, irse) · moto.asiento() → { pos, alto, giro }
function crearMoto(color) {
  const root = grupo(raiz), m = M(color, 0.35, { metalness: 0.2 }), negro = M(0x1c1c1f, 0.6), cromo = M(0xc9cdd1, 0.25, { metalness: 0.85 });
  const ruedas = [];
  for (const z of [-0.6, 0.62]) {
    const r = grupo(root, [0, 0.27, z]); add(new THREE.TorusGeometry(0.21, 0.065, 10, 24), negro, r, [0, 0, 0], [0, Math.PI / 2, 0]);
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), cromo, r, [0, 0, 0], [0, 0, Math.PI / 2]); for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(0.07, 0.025, 0.24), negro, r, [0, 0, 0], [k * Math.PI / 3, 0, 0]); ruedas.push(r);
  }
  add(rbox(0.36, 0.34, 0.72, 0.1), m, root, [0, 0.55, -0.32]);                  // cuerpo de atrás
  add(rbox(0.32, 0.11, 0.66, 0.05), negro, root, [0, 0.76, -0.26]);              // asiento
  add(rbox(0.3, 0.06, 0.42, 0.02), negro, root, [0, 0.3, 0.16]);                 // piso para los pies
  const escudo = add(rbox(0.44, 0.62, 0.1, 0.06), m, root, [0, 0.68, 0.46]); escudo.rotation.x = -0.25;
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), cromo, root, [0, 0.62, 0.6], [-0.3, 0, 0]);
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 8), cromo, root, [0, 1.02, 0.5], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 8), negro, root, [s * 0.3, 1.02, 0.5], [0, 0, Math.PI / 2]); add(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), cromo, root, [s * 0.22, 1.12, 0.5], [0, 0, s * 0.3]); add(rbox(0.08, 0.05, 0.015, 0.01), negro, root, [s * 0.26, 1.21, 0.5]); }
  add(rbox(0.2, 0.14, 0.12, 0.04), m, root, [0, 1.0, 0.6]);
  add(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c8, emissiveIntensity: 0.8 }), root, [0, 1.0, 0.67], [Math.PI / 2, 0, 0]);
  add(rbox(0.12, 0.05, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: 0xc81e1e, emissive: 0x7a0a0a, emissiveIntensity: 0.6 }), root, [0, 0.62, -0.69]);
  add(new THREE.BoxGeometry(0.3, 0.025, 0.3), negro, root, [0, 0.86, -0.56]);   // parrilla
  const M0 = { root, ruedas };
  M0.colocar = (x, z, giro = 0) => { root.position.set(x, 0, z); root.rotation.y = giro; };
  M0.recorrido = (t, pts) => {   // puntos [[t, x, z, giro], …]: va de uno a otro con aceleración suave; las llantas giran con la distancia
    let p = pts[0], dist = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[1] - a[1], b[2] - a[2]);
      if (t >= b[0]) { dist += L; p = b; continue; }
      if (t > a[0]) { const u = (t - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); dist += L * e; p = [t, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e]; }
      break;
    }
    M0.colocar(p[1], p[2], p[3]); for (const r of ruedas) r.rotation.x = dist / 0.27;
  };
  M0.asiento = () => { const g = root.rotation.y; return { pos: [root.position.x - Math.sin(g) * 0.2, root.position.z - Math.cos(g) * 0.2], alto: 0.81, giro: g }; };
  return M0;
}
const motos = [crearMoto(0x16a39a), crearMoto(0x7b4fc4), crearMoto(0xe8742a)];   // la naranja (2) es la del tercer repartidor
motos[0].colocar(4.6, 2.5, -Math.PI / 2 + 0.25); motos[1].root.visible = false; motos[2].root.visible = false;

// ---------- molcajete «de la casa» (salsa roja, la que sí pica) y una cuchara: ocultos hasta que la coreografía los usa ----------
// molcajeteCasa.colocar(x, y, z, giro) (y = la superficie) · molcajeteCasa.enMano(Q, s) (cada cuadro: agarrado del borde, derecho) ·
// molcajeteCasa.ocultar() · cuchara.enMano(Q, s, { salsa, alMolcajete }) (cada cuadro: en el puño, la punta al frente; salsa 0–1 =
// lo que trae; alMolcajete true = la punta hacia abajo, metida en la salsa) · cuchara.ocultar()
const _mm = new THREE.Vector3(), _qm = new THREE.Quaternion(), _em = new THREE.Euler();
const molcajeteCasa = (() => {
  const g = new THREE.Group(); g.visible = false; raiz.add(g);
  const perfil = [[0, 0.06], [0.09, 0.06], [0.125, 0.1], [0.13, 0.15], [0.115, 0.15], [0.1, 0.105], [0, 0.095]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(perfil, 24), piedraM, g); add(new THREE.CircleGeometry(0.108, 24), M(0xa3170f, 0.3), g, [0, 0.138, 0], [-Math.PI / 2, 0, 0]);
  for (const [x, z, c] of [[0.03, 0.02, 0x5a0a06], [-0.04, -0.01, 0xd8341e], [0.0, -0.05, 0x5a0a06], [-0.02, 0.05, 0xe0502a]]) add(new THREE.CircleGeometry(0.014, 10), M(c, 0.3), g, [x, 0.1395, z], [-Math.PI / 2, 0, 0]);   // semillas y trozos de chile
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; add(new THREE.CylinderGeometry(0.022, 0.016, 0.07, 8), piedraM, g, [Math.cos(a) * 0.07, 0.03, Math.sin(a) * 0.07]); }
  const tej = add(new THREE.CylinderGeometry(0.025, 0.035, 0.13, 12), piedraM, g, [0.02, 0.18, 0]); tej.rotation.z = 0.3;
  return {
    g,
    colocar(x, y, z, giro = 0) { g.visible = true; g.position.set(x, y, z); g.rotation.set(0, giro, 0); },
    enMano(Q, s = 1) { g.visible = true; Q.arms[s].wr.getWorldPosition(_mm); Q.root.getWorldQuaternion(_qm); _em.setFromQuaternion(_qm, 'YXZ');
      g.position.set(_mm.x + Math.sin(_em.y) * 0.1, _mm.y - 0.16, _mm.z + Math.cos(_em.y) * 0.1); g.rotation.set(0, _em.y, 0); },
    ocultar() { g.visible = false; },
  };
})();
const cuchara = (() => {
  const g = new THREE.Group(); g.visible = false; raiz.add(g);
  const metal = M(0xc9cdd1, 0.25, { metalness: 0.85 });
  add(rbox(0.022, 0.01, 0.17, 0.004), metal, g, [0, 0, 0.05]);                                   // mango
  const cab = add(new THREE.SphereGeometry(0.032, 14, 8), metal, g, [0, 0.004, 0.16]); cab.scale.set(1, 0.32, 1.35);   // cabeza
  const salsa = add(new THREE.SphereGeometry(0.03, 12, 8), M(0xa3170f, 0.3), g, [0, 0.018, 0.16]); salsa.scale.set(1, 0.55, 1.25);
  return {
    g,
    enMano(Q, s = 1, { salsa: k = 0, alMolcajete = false } = {}) {
      g.visible = true; Q.arms[s].wr.getWorldPosition(_mm); Q.root.getWorldQuaternion(_qm); _em.setFromQuaternion(_qm, 'YXZ');
      g.position.set(_mm.x, _mm.y - 0.06, _mm.z); g.rotation.set(alMolcajete ? 0.7 : -0.35, _em.y, 0, 'YXZ');
      salsa.visible = k > 0.02; salsa.scale.set(k, 0.55 * k, 1.25 * k);
    },
    ocultar() { g.visible = false; },
  };
})();

// ---------- camión de pasajeros (genérico, sin marcas) y su parada: ocultos hasta que la coreografía los usa ----------
// camion.colocar(x, z, giro, recorrido) (giro 0 = el frente hacia +z; -π/2 = va hacia -x; recorrido = metros andados, para que
// giren las llantas) · camion.ocultar() · parada.colocar(x, z, giro) (poste con letrero «PARADA», en la banqueta) · parada.ocultar().
// El carril de enfrente del puesto va por z ≈ 7.4 (entre los autos estacionados).
const camion = (() => {
  const g = new THREE.Group(); g.visible = false; raiz.add(g);
  const L = 11, W = 2.5, ALT = 2.9, Y0 = 0.45;
  const pintura = M(0xf1efe8, 0.5), franja = M(0x1f8a70, 0.45), negro = M(0x1d1d1f, 0.7), vidrio = M(0x2b3a46, 0.12, { metalness: 0.4 });
  add(rbox(W, ALT, L, 0.18), pintura, g, [0, Y0 + ALT / 2, 0]);                                               // carrocería
  for (const s of [-1, 1]) {
    add(rbox(0.03, 0.95, L - 2.4, 0.02), vidrio, g, [s * (W / 2 + 0.005), Y0 + 1.85, -0.55]);                   // ventanas
    for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.04, 0.95, 0.07), pintura, g, [s * (W / 2 + 0.01), Y0 + 1.85, -0.55 - (L - 2.4) / 2 + (i + 0.5) * (L - 2.4) / 5 + (L - 2.4) / 10]);   // marcos
    add(new THREE.BoxGeometry(0.03, 0.22, L - 0.4), franja, g, [s * (W / 2 + 0.005), Y0 + 1.1, 0]);             // franja verde
    add(new THREE.BoxGeometry(0.03, 0.08, L - 0.4), franja, g, [s * (W / 2 + 0.005), Y0 + 0.6, 0]);
  }
  add(rbox(W - 0.2, 1.25, 0.04, 0.04), vidrio, g, [0, Y0 + 1.8, L / 2 + 0.005]);                                 // parabrisas
  add(rbox(W - 0.3, 0.3, 0.05, 0.02), M(0x14161a, 0.5), g, [0, Y0 + ALT - 0.22, L / 2 + 0.01]);                  // letrero de ruta
  const ruta = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#14161a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb020'; c.font = 'bold 24px Arial'; c.textAlign = 'center'; c.fillText('RUTA 7  CENTRO', w / 2, 25); });
  add(new THREE.PlaneGeometry(W - 0.4, 0.24), new THREE.MeshStandardMaterial({ map: ruta, emissive: 0xffffff, emissiveMap: ruta, emissiveIntensity: 0.6 }), g, [0, Y0 + ALT - 0.22, L / 2 + 0.04]);
  add(rbox(W - 0.1, 0.3, 0.1, 0.04), negro, g, [0, Y0 + 0.2, L / 2 + 0.02]);                                     // defensa
  for (const s of [-1, 1]) add(rbox(0.3, 0.14, 0.05, 0.02), M(0xf3f0e0, 0.2, { emissive: 0x333333 }), g, [s * 0.85, Y0 + 0.5, L / 2 + 0.03]);
  add(rbox(0.04, 1.9, 1.0, 0.02), vidrio, g, [W / 2 + 0.01, Y0 + 1.1, L / 2 - 1.2]);                              // puerta (lado derecho)
  const ruedas = [];
  for (const z of [L / 2 - 2.0, -L / 2 + 2.3]) for (const s of [-1, 1]) {
    const r = grupo(g, [s * (W / 2 - 0.2), 0.5, z]); add(llantaGeo, llantaM, r, [0, 0, 0], [0, 0, 0], [0.32, 0.5, 0.5]);
    add(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 12), M(0x9aa0a6, 0.3, { metalness: 0.7 }), r, [0, 0, 0], [0, 0, Math.PI / 2]);
    add(new THREE.BoxGeometry(0.35, 0.06, 0.42), negro, r, [0, 0, 0]); ruedas.push(r);
  }
  return {
    g,
    colocar(x, z, giro = 0, recorrido = 0) { g.visible = true; g.position.set(x, CALLE_Y, z); g.rotation.set(0, giro, 0); for (const r of ruedas) r.rotation.x = recorrido / 0.5; },
    ocultar() { g.visible = false; },
  };
})();
const parada = (() => {
  const g = new THREE.Group(); g.visible = false; raiz.add(g);
  add(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 10), M(0x8d939a, 0.35, { metalness: 0.7 }), g, [0, 1.3, 0]);
  const letrero = canvasTex(128, 160, (c, w, h) => {
    c.fillStyle = '#1f8a70'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#fff'; c.fillRect(30, 30, 68, 50); c.fillStyle = '#1f8a70'; c.fillRect(38, 38, 52, 20); c.fillRect(36, 72, 14, 14); c.fillRect(78, 72, 14, 14);   // camioncito
    c.fillStyle = '#fff'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('PARADA', w / 2, 128);
  });
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(0.5, 0.62), M(0xffffff, 0.5, { map: letrero }), g, [0, 2.25, s * 0.012], [0, s > 0 ? 0 : Math.PI, 0]);
  add(new THREE.BoxGeometry(0.52, 0.64, 0.02), M(0x6f757c, 0.4, { metalness: 0.6 }), g, [0, 2.25, 0]);
  return {
    g,
    colocar(x, z, giro = 0) { g.visible = true; g.position.set(x, 0, z); g.rotation.set(0, giro, 0); },
    ocultar() { g.visible = false; },
  };
})();

// ---------- piso mojado (lluvia) ----------
const SECO = { acera: aceraM.color.clone(), calle: calleM.color.clone(), ra: aceraM.roughness, rc: calleM.roughness };
function mojado(si) {
  horaLluvia = si; lluvia.visible = si; charcos.visible = si;
  aceraM.color.copy(SECO.acera).multiplyScalar(si ? 0.72 : 1); calleM.color.copy(SECO.calle).multiplyScalar(si ? 0.7 : 1);
  aceraM.roughness = si ? 0.42 : SECO.ra; calleM.roughness = si ? 0.35 : SECO.rc;
}
function aplicarHora(h) {
  const H = HORAS[h]; cielo.visible = true; mojado(false);
  const u = cielo.material.uniforms; u.turbidity.value = H.turb; u.rayleigh.value = H.ray; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.85; u.sunPosition.value.copy(H.dir);
  scene.background = null; scene.environment = H.entorno; scene.environmentIntensity = H.env; scene.fog = new THREE.Fog(H.niebla, 90, 720);
  renderer.toneMappingExposure = H.exp; sol.color.setHex(H.color); sol.intensity = H.sol; sol.castShadow = true; dirSol.copy(H.dir);
  hemi.color.setHex(H.hemi[0]); hemi.groundColor.setHex(H.hemi[1]); hemi.intensity = H.hemi[2];
  for (const f of focos) f.intensity = h === 'tarde' ? 2.2 : 1.6;
}
const dirSol = HORAS.dia.dir.clone();

return {
  raiz, vaporera, plancha: { tostado, ...plancha, posTaco, quitar: quitarTaco, humareda(k) { humaredaK = k; } }, tacoQuemado, luzComida(k) { luzComida.intensity = 30 * k; }, salsas, charolas, tablets, tele, motos, moto: motos[0], sillas, molcajeteCasa, cuchara, camion, parada, pizarron,
  // cada cuadro: tele, tablets, vapor, humo, lluvia
  actualizar(t) { dibujarTele(t); for (let i = 0; i < 3; i++) dibujarTablet(i, t); animarVapor(t); animarHumareda(t); animarLluvia(t); },
  puntos: {
    // dónde se para quien atiende (detrás del mostrador, mirando a +z), el ayudante y el lugar junto a las tablets
    taquero: [0.7, -1.25], ayudante: [-0.95, -1.25], tablets: [1.0, -1.35],
    // clientes parados frente al mostrador (mirando a -z) y la orilla del mostrador del lado de ellos
    clientes: [[-0.85, 0.62], [0.05, 0.62], [0.8, 0.62], [1.95, 0.62]], orillaMostrador: ZM, alturaMostrador: MOSTRADOR_Y + 0.02, servir: SERVIR,
    plancha: [(plancha.x0 + plancha.x1) / 2, (plancha.z0 + plancha.z1) / 2], vaporera: [(vaporera.x0 + vaporera.x1) / 2, (vaporera.z0 + vaporera.z1) / 2],
    tele: [0.55, 1.62, ZF + 0.13],
    // la barra del costado derecho, para comer parados: cada lugar { pos, giro (mira hacia el puesto), charola: [x, z] }
    barra: [-0.3, -0.95, -1.6].map((z) => ({ pos: [BARRA.x1 + 0.36, z], giro: -Math.PI / 2, charola: [(BARRA.x0 + BARRA.x1) / 2, z] })),
    alturaBarra: MOSTRADOR_Y + 0.02, entrada: [X0 - 0.05, (ZF + PUERTA_Z) / 2], puerta: { x: X0, z0: ZF, z1: PUERTA_Z }, mostrador: { x0: X0, x1: X1, z0: -0.82, z1: ZM }, fondo: ZF, mesas: MESAS, alturaMesa: MESA_Y, alturaAsiento: ASIENTO,
    // dónde se estaciona una moto (en la calle, junto a la orilla) y la orilla de la banqueta
    estacionamiento: [4.6, 4.5], orillaBanqueta: FRENTE_Z, calleY: CALLE_Y,
  },
  horas: {
    dia() { aplicarHora('dia'); },
    tarde() { aplicarHora('tarde'); },
    lluvia() {   // nublado: sin sol directo, cielo gris, piso mojado, charcos y gotas
      aplicarHora('dia'); cielo.visible = false; scene.background = fondoLluvia; scene.environment = entornoLluvia; scene.environmentIntensity = 0.55;
      scene.fog = new THREE.Fog(0x8e959c, 25, 260); renderer.toneMappingExposure = 0.95;
      sol.intensity = 0.55; sol.color.setHex(0xdde6f0); sol.castShadow = false; hemi.color.setHex(0xd5dde6); hemi.groundColor.setHex(0x5d5f62); hemi.intensity = 1.5;
      for (const f of focos) f.intensity = 2.4;
      mojado(true);
    },
  },
  // cada cuadro: la cámara de sombras sigue a lo que se ve (cerca, más detalle; lejos, toda la esquina)
  actualizarLuz(posCamara, puntoMirado) {
    const d = posCamara.distanceTo(puntoMirado), lejos = d > 6;
    sol.target.position.set(lejos ? 0 : puntoMirado.x, 0, lejos ? 0.5 : puntoMirado.z);
    const s = lejos ? 9 : 3.2; Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s });
    sol.position.copy(dirSol).multiplyScalar(40).add(sol.target.position); sol.shadow.camera.updateProjectionMatrix();
  },
};
}
