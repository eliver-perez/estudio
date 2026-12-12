// Lugar «dormitorio» del mundo casa: el cuarto de los niños. Set de sitcom igual que la sala (muro de fondo, muros laterales
// y techo; el frente abierto hacia la cámara), construido en x = origenX para que su luz no se mezcle con la de la sala.
// Convención: los personajes miran hacia +z (la cámara). Muro del fondo en z = -3.0.
// Distribución (mirando desde la cámara): cama del niño a la izquierda y de la niña a la derecha, con la cabecera contra el
// muro del fondo; entre las dos, el buró con la lamparita y la otra bocina de Alexia; arriba del buró, la ventana.
// A la derecha, la puerta al pasillo (abierta). A la izquierda, el baúl de juguetes, una pelota y un librero.
// Horas: noche (lamparita prendida, luz de luna azulada y la luz del pasillo) y dia (luz cálida de ventana, lámpara apagada).
// Todas las coordenadas que devuelve (puntos y camas) ya son del mundo, con el desplazamiento incluido.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearAyudantes } from '../../../motor/lugares.js';

export function construirDormitorio({ THREE, RoundedBoxGeometry, scene, renderer, origenX = 60 }) {
const { M, add, rbox, canvasTex, rnd } = crearAyudantes({ THREE, RoundedBoxGeometry }, 41);
const OX = origenX;
const raiz = new THREE.Group(); raiz.position.x = OX; scene.add(raiz);
const W = (x, z) => [OX + x, z];   // local → mundo

// ---------- medidas ----------
const X0 = -3.0, X1 = 3.0, ZF = -3.0, ZFRENTE = 8, ALTO = 2.8;
const PUERTA = { x0: 1.95, x1: 2.8, alto: 2.1 };
const CAMA = { largo: 1.78, ancho: 0.96, colchon: 0.48 };      // colchon = altura de la parte de arriba del colchón
const CAMAS_X = { izquierda: -1.08, derecha: 1.08 };
const BURO = { x: 0, z: ZF + 0.24, ancho: 0.6, fondo: 0.42, alto: 0.52 };
const VENTANA = { cx: 0, cy: 1.72, w: 1.05, h: 0.9 };
const grupo = (x = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; raiz.add(g); return g; };

// ---------- luces (las prenden y apagan las horas) ----------
const fondoNoche = new THREE.Color(0x0b1020), fondoDia = new THREE.Color(0x2b231d);
const pmrem = new THREE.PMREMGenerator(renderer);
const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const hemi = new THREE.HemisphereLight(0xfff0dc, 0x7a5a40, 1.1); raiz.add(hemi);
const dirLuz = new THREE.Vector3(-0.42, 1, 0.62).normalize();   // entra por el frente abierto, alta y a la izquierda (como en la sala)
const key = new THREE.DirectionalLight(0xffe3bf, 2.0);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
key.shadow.camera.near = 0.5; key.shadow.camera.far = 30; raiz.add(key, key.target);
const LAMPARA = [BURO.x - 0.17, BURO.alto, BURO.z - 0.04];
// la luz va un poco al frente de la pantalla: así ilumina las almohadas sin quemar la pared de junto (se nota en los close-ups)
const luzLampara = new THREE.PointLight(0xffb060, 0, 4.2, 1.0); luzLampara.position.set(LAMPARA[0] - 0.12, LAMPARA[1] + 0.3, LAMPARA[2] + 0.3); raiz.add(luzLampara);
const luzPasillo = new THREE.PointLight(0xffc27a, 0, 4.5, 1.5); luzPasillo.position.set((PUERTA.x0 + PUERTA.x1) / 2, 1.85, ZF + 0.35); raiz.add(luzPasillo);
const luzVentana = new THREE.PointLight(0xdcecff, 0, 4, 1.8); luzVentana.position.set(VENTANA.cx, VENTANA.cy, ZF + 0.4); raiz.add(luzVentana);

// ---------- piso de madera clara ----------
const pisoTex = canvasTex(1024, 1024, (g, w, h) => {
  const filas = 8, hf = h / filas;
  for (let f = 0; f < filas; f++) {
    let x = -rnd() * 300;
    while (x < w) {
      const largo = 240 + rnd() * 260, tono = 0.92 + rnd() * 0.16;
      g.fillStyle = `rgb(${Math.round(196 * tono)},${Math.round(150 * tono)},${Math.round(104 * tono)})`; g.fillRect(x, f * hf, largo, hf);
      for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(110,70,40,${0.07 + rnd() * 0.09})`; g.lineWidth = 1 + rnd() * 2; const yy = f * hf + rnd() * hf; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + largo * 0.3, yy + (rnd() - 0.5) * 10, x + largo * 0.7, yy + (rnd() - 0.5) * 10, x + largo, yy); g.stroke(); }
      g.fillStyle = 'rgba(80,50,28,0.5)'; g.fillRect(x, f * hf, 3, hf);
      x += largo;
    }
    g.fillStyle = 'rgba(80,50,28,0.45)'; g.fillRect(0, f * hf, w, 3);
  }
}, [6, 6]);
add(new THREE.PlaneGeometry(20, 20), M(0xffffff, 0.55, { map: pisoTex }), raiz, [0, 0, 2], [-Math.PI / 2, 0, 0]).castShadow = false;

// ---------- muros (papel tapiz azul cielo con estrellitas y nubes), techo y zoclo ----------
const tapiz = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b9d3ee'; g.fillRect(0, 0, w, h);
  const estrella = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const nube = (x, y, s) => { g.fillStyle = 'rgba(255,255,255,0.55)'; for (const [dx, dy, r] of [[0, 0, 16], [16, -8, 18], [34, 0, 15], [17, 6, 16]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * 128 + (j % 2) * 64 + 20, y = j * 128 + 30;
    estrella(x, y, 13, '#fff3b8'); nube(x + 50, y + 62, 0.9);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x + 95, y + 18, 3, 0, 7); g.fill();
  }
}, [4, 2.2]);
const muroFondo = M(0xffffff, 0.9, { map: tapiz }), muroLado = M(0xc9dcf1, 0.9), blanco = M(0xf7f3ea, 0.5);
const muro = (x0, x1, y0, y1) => {
  const m = add(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.14), muroFondo.clone(), raiz, [(x0 + x1) / 2, (y0 + y1) / 2, ZF - 0.07]);
  const t = tapiz.clone(); t.repeat.set(4 * (x1 - x0) / (X1 - X0), 2.2 * (y1 - y0) / ALTO); t.offset.set(4 * (x0 - X0) / (X1 - X0), 2.2 * y0 / ALTO); t.needsUpdate = true; m.material.map = t;
  return m;
};
muro(X0, VENTANA.cx - VENTANA.w / 2, 0, ALTO); muro(VENTANA.cx + VENTANA.w / 2, PUERTA.x0, 0, ALTO); muro(PUERTA.x1, X1, 0, ALTO);
muro(VENTANA.cx - VENTANA.w / 2, VENTANA.cx + VENTANA.w / 2, 0, VENTANA.cy - VENTANA.h / 2);
muro(VENTANA.cx - VENTANA.w / 2, VENTANA.cx + VENTANA.w / 2, VENTANA.cy + VENTANA.h / 2, ALTO);
muro(PUERTA.x0, PUERTA.x1, PUERTA.alto, ALTO);
for (const [x, s] of [[X0, 1], [X1, -1]]) add(new THREE.BoxGeometry(0.14, ALTO, ZFRENTE - ZF), muroLado, raiz, [x - s * 0.07, ALTO / 2, (ZF + ZFRENTE) / 2]);
const techoM = M(0xf4f1ea, 0.95, { emissive: 0x6a5a48, emissiveIntensity: 0.55 });
add(new THREE.PlaneGeometry(X1 - X0, ZFRENTE - ZF), techoM, raiz, [0, ALTO, (ZF + ZFRENTE) / 2], [Math.PI / 2, 0, 0]).castShadow = false;
add(rbox(PUERTA.x0 - X0, 0.1, 0.03, 0.01), blanco, raiz, [(X0 + PUERTA.x0) / 2, 0.05, ZF + 0.015]);   // zoclo
add(rbox(X1 - PUERTA.x1, 0.1, 0.03, 0.01), blanco, raiz, [(X1 + PUERTA.x1) / 2, 0.05, ZF + 0.015]);
for (const [x, s] of [[X0, 1], [X1, -1]]) add(rbox(0.03, 0.1, ZFRENTE - ZF, 0.01), blanco, raiz, [x + s * 0.015, 0.05, (ZF + ZFRENTE) / 2]);
add(rbox(X1 - X0, 0.07, 0.06, 0.01), blanco, raiz, [0, ALTO - 0.035, ZF + 0.03]);                        // moldura del techo

// ---------- ventana (de noche: cielo oscuro con luna y estrellas; de día: cielo y árboles) ----------
const vidrioNoche = canvasTex(512, 440, (g, w, h) => {
  const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#0d1838'); c.addColorStop(1, '#25386a'); g.fillStyle = c; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,250,220,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.8, 1 + rnd() * 2.2, 0, 7); g.fill(); }
  g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(w * 0.7, h * 0.3, 52, 0, 7); g.fill();                     // luna en cuarto creciente
  g.fillStyle = '#16244c'; g.beginPath(); g.arc(w * 0.7 + 26, h * 0.3 - 14, 46, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = '#0a1226'; g.beginPath(); g.arc(rnd() * w, h - 10 + rnd() * 20, 40 + rnd() * 40, 0, 7); g.fill(); }
});
const vidrioDia = canvasTex(512, 440, (g, w, h) => {
  const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#a8d8f6'); c.addColorStop(0.7, '#e8f5fb'); c.addColorStop(1, '#fff4dc'); g.fillStyle = c; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(${80 + rnd() * 30},${150 + rnd() * 30},${90 + rnd() * 30},0.9)`; g.beginPath(); g.arc(rnd() * w, h - 20 + rnd() * 30, 30 + rnd() * 40, 0, 7); g.fill(); }
});
const vidrioM = new THREE.MeshBasicMaterial({ map: vidrioNoche });
{
  const { cx, cy, w: VW, h: VH } = VENTANA;
  add(new THREE.PlaneGeometry(VW, VH), vidrioM, raiz, [cx, cy, ZF - 0.04]).castShadow = false;
  const marco = M(0xffffff, 0.4);
  for (const y of [-VH / 2, VH / 2]) add(rbox(VW + 0.12, 0.07, 0.1), marco, raiz, [cx, cy + y, ZF + 0.02]);
  for (const x of [-VW / 2, 0, VW / 2]) add(rbox(0.07, VH, 0.1), marco, raiz, [cx + x, cy, ZF + 0.02]);
  add(rbox(VW, 0.04, 0.06), marco, raiz, [cx, cy + 0.06, ZF + 0.01]);
  add(rbox(VW + 0.24, 0.05, 0.16), marco, raiz, [cx, cy - VH / 2 - 0.05, ZF + 0.07]);   // repisa
  const tela = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#5f8fd0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.75)'; for (let y = 10; y < h; y += 28) for (let x = (y / 28 % 2) * 14 + 6; x < w; x += 28) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,0.12)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } });
  for (const s of [-1, 1]) add(rbox(0.32, 1.3, 0.06, 0.03), M(0xffffff, 0.95, { map: tela }), raiz, [cx + s * (VW / 2 + 0.13), cy - 0.08, ZF + 0.12]);
  add(new THREE.CylinderGeometry(0.018, 0.018, VW + 0.7, 12), M(0x6b4a32, 0.4), raiz, [cx, cy + VH / 2 + 0.12, ZF + 0.12], [0, 0, Math.PI / 2]);
}

// ---------- puerta al pasillo (abierta hacia afuera) y el pasillo detrás ----------
const pasilloTex = canvasTex(512, 512, (g, w, h) => {
  const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#f2d9b0'); c.addColorStop(1, '#c99a6a'); g.fillStyle = c; g.fillRect(0, 0, w, h);
  g.fillStyle = '#a4774f'; g.fillRect(0, h * 0.8, w, h * 0.2);
  g.fillStyle = 'rgba(255,240,200,0.55)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.05, w * 0.3, h * 0.08, 0, 0, 7); g.fill();
});
const pasilloM = new THREE.MeshBasicMaterial({ map: pasilloTex, color: 0xffffff });
add(new THREE.PlaneGeometry(2.6, 3), pasilloM, raiz, [(PUERTA.x0 + PUERTA.x1) / 2, 1.5, ZF - 1.2]).castShadow = false;
{
  const marco = M(0xf7f3ea, 0.45);
  add(rbox(0.09, PUERTA.alto + 0.09, 0.2, 0.02), marco, raiz, [PUERTA.x0 - 0.045, (PUERTA.alto + 0.09) / 2, ZF + 0.02]);
  add(rbox(0.09, PUERTA.alto + 0.09, 0.2, 0.02), marco, raiz, [PUERTA.x1 + 0.045, (PUERTA.alto + 0.09) / 2, ZF + 0.02]);
  add(rbox(PUERTA.x1 - PUERTA.x0 + 0.27, 0.09, 0.2, 0.02), marco, raiz, [(PUERTA.x0 + PUERTA.x1) / 2, PUERTA.alto + 0.045, ZF + 0.02]);
  const bis = new THREE.Group(); bis.position.set(PUERTA.x1 - 0.02, 0, ZF - 0.06); bis.rotation.y = -1.25; raiz.add(bis);
  const ancho = PUERTA.x1 - PUERTA.x0 - 0.04;
  add(rbox(ancho, PUERTA.alto - 0.02, 0.05, 0.015), M(0xf2efe6, 0.5), bis, [-ancho / 2, (PUERTA.alto - 0.02) / 2, 0]);
  add(new THREE.SphereGeometry(0.03, 16, 12), M(0xd8b04a, 0.25, { metalness: 0.8 }), bis, [-ancho + 0.08, 1.0, 0.05]);
}

// ---------- camas: cabecera contra el muro del fondo, pies hacia la cámara ----------
function cobijaTex(base, motivo, col) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = col;
    for (let y = 16; y < h; y += 42) for (let x = ((y / 42) % 2) * 21 + 10; x < w; x += 42) {
      if (motivo === 'estrella') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 10; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
      else { g.beginPath(); g.moveTo(x, y + 8); g.bezierCurveTo(x - 12, y - 2, x - 6, y - 10, x, y - 3); g.bezierCurveTo(x + 6, y - 10, x + 12, y - 2, x, y + 8); g.fill(); }   // corazón
    }
  }, [2, 2]);
}
const camas = {};
function cama(lado, colorCabecera, cobijaM) {
  const x = CAMAS_X[lado], g = grupo(x, ZF), madera = M(colorCabecera, 0.55), patas = M(0xe9e4da, 0.5);
  const { largo: L, ancho: A, colchon: C } = CAMA, z0 = 0.06;                              // z0: donde empieza el colchón (después de la cabecera)
  add(rbox(A + 0.06, 1.02, 0.07, 0.035), madera, g, [0, 0.51, 0.035]);                       // cabecera
  add(rbox(A + 0.1, 0.07, 0.09, 0.03), patas, g, [0, 1.03, 0.035]);
  add(rbox(A + 0.06, 0.58, 0.06, 0.03), madera, g, [0, 0.29, z0 + L + 0.03]);               // piecera
  add(rbox(A, 0.16, L, 0.03), madera, g, [0, 0.2, z0 + L / 2]);                             // base
  for (const sx of [-1, 1]) for (const zz of [z0 + 0.06, z0 + L - 0.06]) add(rbox(0.07, 0.14, 0.07, 0.015), patas, g, [sx * (A / 2 - 0.05), 0.07, zz]);
  add(rbox(A - 0.04, 0.2, L - 0.04, 0.05), M(0xf4f1ea, 0.85), g, [0, C - 0.1, z0 + L / 2]); // colchón con sábana
  const almZ = z0 + 0.25, zAlm = almZ + 0.1;                                                   // zAlm: donde queda la cabeza
  add(rbox(0.66, 0.13, 0.36, 0.06), M(0xffffff, 0.9), g, [0, C + 0.06, almZ]);              // almohada
  // cobija suave: una tela con orillas redondeadas que cae por los lados del colchón; con alguien acostado (tapar) toma
  // la forma de su cuerpo del pecho a los pies. Es un campo de alturas: alto(x, z) en coordenadas de la cama.
  const sabanaM = M(0xffffff, 0.9, { side: THREE.DoubleSide }); cobijaM.side = THREE.DoubleSide;
  const cobija = add(new THREE.BufferGeometry(), cobijaM, g), doblez = add(new THREE.BufferGeometry(), sabanaM, g);
  const zc1 = z0 + L + 0.01, plano = C + 0.035;
  const caida = (d, w, D) => d <= 0 ? 0 : d >= w ? D : D * (1 - Math.sqrt(1 - (d / w) * (d / w)));   // orilla redondeada
  function armar(cuerpo, zc0) {
    const alto = (xx, zz) => plano + cuerpo(xx, zz - zAlm) - caida(Math.abs(xx) - (A / 2 - 0.03), 0.1, 0.3) - caida(zz - (zc1 - 0.08), 0.08, 0.06);
    const xs = muestras(-(A / 2 + 0.07), A / 2 + 0.07, A / 2 - 0.03), zs = [];
    for (let i = 0; i <= 70; i++) zs.push(lerp(zc0, zc1, i / 70));
    cobija.geometry.dispose(); cobija.geometry = campo(xs, zs, alto);
    const za = zc0 - 0.03, zb = zc0 + 0.11, zf = [];   // doblez de la sábana: un rollo blanco sobre la orilla del pecho
    for (let i = 0; i <= 14; i++) zf.push(lerp(za, zb, i / 14));
    doblez.geometry.dispose(); doblez.geometry = campo(xs, zf, (xx, zz) => alto(xx, Math.max(zz, zc0)) + 0.006 + 0.03 * Math.sqrt(Math.sin(Math.PI * (zz - za) / (zb - za))));
  }
  armar(() => 0, almZ + 0.4);
  camas[lado] = {
    altura: C, alturaAlmohada: 0.1, almohada: W(x, ZF + zAlm), yaw: 0, pies: W(x, ZF + z0 + L),
    // tapar(R, lean): la cobija toma la forma de ese personaje acostado (con la misma postura que P.acostado; lean 0.35 por defecto).
    // tapar(null): cama tendida, sin nadie.
    tapar(R, lean = 0.35) { if (!R) return armar(() => 0, almZ + 0.4); const p = perfilAcostado(R, lean, C); armar(p.alto, zAlm + p.pecho); },
  };
}
// La figura de alguien acostado bajo la cobija (las mismas medidas que usa P.acostado en el motor): devuelve cuánto sube la cobija
// en (x, d), con d = distancia desde el centro de la cabeza hacia los pies, y en qué d empieza el pecho.
function perfilAcostado(R, lean, C) {
  const o = R.o, esc = R.escala ?? 1, cab = o.cabeza ?? 1, cadera = 0.74 * esc, cuello = R.alturaCabeza - cadera;
  const Y0 = Math.max(C + 0.1 + 0.3 * cab * esc - cuello * Math.sin(lean), C + (o.torsoD ?? 0.36) / 2 * esc);   // altura del eje del cuerpo
  const dh = cuello * Math.cos(lean), dsh = dh - 0.56 * esc * Math.cos(lean), df = dh + cadera;                 // cadera, hombros y pies
  const tD = (o.torsoD ?? 0.36) / 2 * esc, tW = (o.torsoW ?? 0.6) / 2 * esc, lW = ((o.legX ?? 0.14) + (o.legW ?? 0.2) / 2) * esc, lT = ((o.legW ?? 0.2) + 0.02) / 2 * esc;
  const suave = (a, b, u) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
  const plano = C + 0.035;
  return {
    pecho: dsh + 0.07,
    alto(xx, d) {
      const kp = suave(dh - 0.1, dh + 0.1, d);                                    // del torso a las piernas
      const torso = Y0 + Math.max(0, dh - d) * Math.tan(lean) + tD, piernas = Y0 - Math.max(0, d - dh) * Math.tan(0.25) + lT;
      const puntas = Y0 - (df - dh) * Math.tan(0.25) + 0.24 * esc;               // los zapatos apuntan hacia arriba: la cobija los tapa
      const arriba = Math.max(lerp(torso, piernas, kp), puntas * suave(df - 0.22 * esc, df - 0.1 * esc, d)) + 0.03, ancho = lerp(tW, lW, kp) + 0.02;
      const pies = 1 - suave(df + 0.04, df + 0.2, d);                             // después de los pies, la cobija vuelve a quedar plana
      const u = Math.abs(xx) / ancho, f = u <= 1 ? 1 : u >= 1.8 ? 0 : 0.5 * (1 + Math.cos(Math.PI * (u - 1) / 0.8));
      return Math.max(0, arriba - plano) * f * pies;
    },
  };
}
const lerp = (a, b, k) => a + (b - a) * k;
// Muestras en x: más juntas en las orillas, donde la tela da la vuelta.
function muestras(a, b, orilla) {
  const xs = [];
  for (let i = 0; i <= 36; i++) xs.push(lerp(-orilla, orilla, i / 36));
  for (let i = 1; i <= 14; i++) { const k = 1 - Math.cos(i / 14 * Math.PI / 2); xs.push(orilla + (b - orilla) * k); xs.unshift(-orilla + (a + orilla) * k); }
  return xs;
}
// Campo de alturas (cara de arriba hacia +y), con UV de 0 a 1.
function campo(xs, zs, alto) {
  const pos = [], uv = [], idx = [], n = xs.length;
  for (let j = 0; j < zs.length; j++) for (let i = 0; i < n; i++) {
    pos.push(xs[i], alto(xs[i], zs[j]), zs[j]); uv.push((xs[i] - xs[0]) / (xs[n - 1] - xs[0]), 1 - (zs[j] - zs[0]) / (zs[zs.length - 1] - zs[0]));
  }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const p = j * n + i; idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
cama('izquierda', 0x4f7fc0, M(0xffffff, 0.95, { map: cobijaTex('#3aa58a', 'estrella', '#ffe27a') }));
cama('derecha', 0xb48ad8, M(0xffffff, 0.95, { map: cobijaTex('#f28cb5', 'corazon', '#ffffff') }));

// ---------- buró con lamparita (aquí vive la otra bocina de Alexia) ----------
const pantallaLamparaM = M(0xfff1d6, 0.8, { emissive: 0xffc070, emissiveIntensity: 0 });
{
  const g = grupo(BURO.x, BURO.z), madera = M(0xe9e4da, 0.5), frente = M(0x8fc1e8, 0.55);
  add(rbox(BURO.ancho, 0.05, BURO.fondo, 0.02), M(0xd9c2a0, 0.5), g, [0, BURO.alto - 0.025, 0]);
  add(rbox(BURO.ancho - 0.02, BURO.alto - 0.1, BURO.fondo - 0.02, 0.02), madera, g, [0, (BURO.alto - 0.1) / 2 + 0.05, 0]);
  for (const y of [0.17, 0.36]) { add(rbox(BURO.ancho - 0.08, 0.15, 0.02, 0.01), frente, g, [0, y, BURO.fondo / 2]); add(new THREE.SphereGeometry(0.022, 14, 10), M(0xffd166, 0.3), g, [0, y, BURO.fondo / 2 + 0.02]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(rbox(0.04, 0.05, 0.04, 0.01), madera, g, [sx * (BURO.ancho / 2 - 0.04), 0.025, sz * (BURO.fondo / 2 - 0.04)]);
  // lamparita: base de cerámica, tubo y pantalla que brilla de noche
  const lx = LAMPARA[0] - BURO.x, lz = LAMPARA[2] - BURO.z;
  add(new THREE.SphereGeometry(0.065, 20, 14), M(0xffd166, 0.35), g, [lx, BURO.alto + 0.06, lz]);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), M(0xe8e2d4, 0.4), g, [lx, BURO.alto + 0.18, lz]);
  const pantalla = add(new THREE.CylinderGeometry(0.075, 0.12, 0.15, 28, 1, true), pantallaLamparaM, g, [lx, BURO.alto + 0.3, lz]);
  pantalla.material.side = THREE.DoubleSide; pantalla.castShadow = false;
}

// ---------- reloj despertador digital (opcional) ----------
// En la orilla de enfrente del buró, delante de la lamparita (no choca con la bocina de Alexia). Se construye la primera vez
// que se usa: los episodios que no lo piden quedan idénticos. reloj.mostrar('4:00', { t, parpadea, alarma }) lo prende con
// esa hora (dígitos rojos de siete segmentos; parpadea: los dígitos parpadean, con t; alarma: la campanita encendida);
// reloj.ocultar(). reloj.pantalla() → [x, y, z] del centro de su pantalla (mundo), para el close-up.
const RELOJ = { x: BURO.x - 0.17, z: BURO.z + 0.125, giro: 0.12, ancho: 0.15, alto: 0.078, fondo: 0.06 };
let relojR = null;
function armarReloj() {
  const g = grupo(RELOJ.x, RELOJ.z, RELOJ.giro); g.position.y = BURO.alto;
  const plastico = M(0x2b2e48, 0.45);
  add(rbox(RELOJ.ancho, RELOJ.alto, RELOJ.fondo, 0.018), plastico, g, [0, 0.006 + RELOJ.alto / 2, 0]);
  for (const sx of [-1, 1]) add(rbox(0.03, 0.008, 0.04, 0.003), M(0x1c1e30, 0.5), g, [sx * 0.05, 0.004, 0]);   // patitas
  add(rbox(0.05, 0.01, 0.022, 0.004), M(0xe94f64, 0.4), g, [0.035, 0.006 + RELOJ.alto + 0.004, 0]);                 // botón de «posponer»
  const lienzo = document.createElement('canvas'); lienzo.width = 256; lienzo.height = 112;
  const tex = new THREE.CanvasTexture(lienzo); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pantalla = add(new THREE.PlaneGeometry(RELOJ.ancho - 0.024, RELOJ.alto - 0.022), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), g,
    [0, 0.006 + RELOJ.alto / 2, RELOJ.fondo / 2 + 0.0015]);
  pantalla.castShadow = false;
  const luz = new THREE.PointLight(0xff3a2a, 0.06, 0.7, 2); luz.position.set(0, 0.05, 0.12); g.add(luz);   // un resplandor rojo muy tenue
  return { g, lienzo, tex, luz, clave: null };
}
// Dibuja la pantalla: segmentos apagados (fantasma) y prendidos, los dos puntos y la campanita de alarma.
const SEGMENTOS = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function pintarReloj(c, texto, prendido, alarma) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#140608'; g.fillRect(0, 0, w, h);
  const encendido = '#ff3b2f', fantasma = 'rgba(255,60,47,0.08)';
  const [hh, mm] = texto.split(':'), cifras = [hh.length > 1 ? hh[0] : null, hh[hh.length - 1], mm[0], mm[1]];
  const cw = 40, ch = 74, gr = 9, y0 = 19, xs = [34, 84, 148, 198];
  const seg = (x, y, s, col) => {
    g.fillStyle = col; const L = cw - 6, A = ch / 2 - 4;
    const r = { a: [x + 3, y, L, gr], g: [x + 3, y + ch / 2 - gr / 2, L, gr], d: [x + 3, y + ch - gr, L, gr],
      f: [x, y + 3, gr, A], b: [x + cw - gr, y + 3, gr, A], e: [x, y + ch / 2 + 1, gr, A], c: [x + cw - gr, y + ch / 2 + 1, gr, A] }[s];
    g.beginPath(); g.roundRect(r[0], r[1], r[2], r[3], 3); g.fill();
  };
  cifras.forEach((d, i) => {
    for (const s of 'abcdefg') seg(xs[i], y0, s, fantasma);
    if (d != null && prendido) for (const s of SEGMENTOS[d]) seg(xs[i], y0, s, encendido);
  });
  g.fillStyle = prendido ? encendido : fantasma;
  for (const y of [y0 + 22, y0 + 50]) { g.beginPath(); g.arc(136, y, 5, 0, 7); g.fill(); }
  if (alarma) {   // campanita arriba a la izquierda
    g.fillStyle = encendido; g.beginPath(); g.arc(14, 22, 7, Math.PI, 0); g.lineTo(21, 30); g.lineTo(7, 30); g.closePath(); g.fill();
    g.beginPath(); g.arc(14, 32, 2.5, 0, 7); g.fill();
  }
  g.globalCompositeOperation = 'lighter'; g.filter = 'blur(5px)'; g.globalAlpha = 0.45; g.drawImage(c, 0, 0);   // brillo
  g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const reloj = {
  mostrar(texto, { t = 0, parpadea = false, alarma = false } = {}) {
    relojR ??= armarReloj(); relojR.g.visible = true;
    const prendido = !parpadea || (t * 2.2) % 1 < 0.62;
    const clave = `${texto}|${prendido}|${alarma}`;
    if (relojR.clave !== clave) { relojR.clave = clave; pintarReloj(relojR.lienzo, texto, prendido, alarma); relojR.tex.needsUpdate = true; }
    relojR.luz.intensity = prendido ? 0.06 : 0.02;
  },
  ocultar() { if (relojR) relojR.g.visible = false; },
  pantalla() { return [OX + RELOJ.x, BURO.alto + 0.006 + RELOJ.alto / 2, RELOJ.z + RELOJ.fondo / 2]; },
};

// ---------- tapete redondo ----------
const tapete = canvasTex(512, 512, (g, w) => { const c = w / 2; ['#f4a261', '#fdf3e1', '#2a9d8f', '#fdf3e1', '#e9c46a', '#fdf3e1', '#e76f51'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, c - i * 34, 0, 7); g.fill(); }); });
add(new THREE.CylinderGeometry(1.15, 1.15, 0.015, 64), M(0xffffff, 0.95, { map: tapete }), raiz, [0, 0.008, -0.75]);

// ---------- juguetes: baúl, pelota, cubos con letras y librero ----------
{
  const g = grupo(-2.35, -1.25, 0.25);
  add(rbox(0.8, 0.45, 0.48, 0.04), M(0xe63946, 0.6), g, [0, 0.225, 0]);
  add(rbox(0.84, 0.08, 0.52, 0.035), M(0xffd166, 0.5), g, [0, 0.49, 0]);
  add(new THREE.SphereGeometry(0.06, 16, 12), M(0xffffff, 0.4), g, [0.3, 0.3, 0.25]);
}
add(new THREE.SphereGeometry(0.16, 32, 20), M(0x4f9de0, 0.35), raiz, [-1.75, 0.16, -0.25]);   // pelota
{
  const letra = (l, col) => M(0xffffff, 0.6, { map: canvasTex(128, 128, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffffff'; g.font = 'bold 92px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, 64, 70); }) });
  add(rbox(0.16, 0.16, 0.16, 0.02), letra('A', '#e76f51'), raiz, [-2.05, 0.08, -0.45], [0, 0.3, 0]);
  add(rbox(0.16, 0.16, 0.16, 0.02), letra('B', '#2a9d8f'), raiz, [-1.88, 0.08, -0.62], [0, -0.2, 0]);
  add(rbox(0.16, 0.16, 0.16, 0.02), letra('C', '#8f5aa6'), raiz, [-1.97, 0.24, -0.53], [0, 0.6, 0]);
}
{
  const g = grupo(X0 + 0.16, -1.9, Math.PI / 2), madera = M(0xe9e4da, 0.5);
  add(rbox(1.1, 0.04, 0.26, 0.015), madera, g, [0, 1.35, 0]); add(rbox(1.1, 0.04, 0.26, 0.015), madera, g, [0, 1.8, 0]);
  const colores = [0xe76f51, 0x2a9d8f, 0xe9c46a, 0x8f5aa6, 0x4f9de0, 0xf28cb5, 0x3aa58a];
  for (const y of [1.37, 1.82]) { let x = -0.48; for (let i = 0; i < 7; i++) { const w = 0.05 + rnd() * 0.04, hh = 0.2 + rnd() * 0.08; add(rbox(w, hh, 0.18, 0.01), M(colores[(i + (y > 1.5 ? 3 : 0)) % 7], 0.6), g, [x + w / 2, y + 0.02 + hh / 2, 0], [0, 0, i === 6 ? -0.25 : 0]); x += w + 0.012; } }
}
// dibujo de crayón enmarcado (una casita con sol)
{
  const arte = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.lineCap = 'round';
    g.fillStyle = '#ffd166'; g.beginPath(); g.arc(205, 45, 26, 0, 7); g.fill();
    g.strokeStyle = '#e76f51'; g.strokeRect(60, 95, 90, 70); g.beginPath(); g.moveTo(50, 98); g.lineTo(105, 50); g.lineTo(160, 98); g.stroke();
    g.strokeStyle = '#3aa58a'; g.beginPath(); g.moveTo(10, 180); g.lineTo(246, 178); g.stroke(); });
  add(rbox(0.56, 0.46, 0.03, 0.01), M(0xffd166, 0.5), raiz, [-2.3, 1.55, ZF + 0.02]);
  add(new THREE.PlaneGeometry(0.5, 0.4), M(0xffffff, 0.8, { map: arte }), raiz, [-2.3, 1.55, ZF + 0.04]).castShadow = false;
}

// ---------- horas ----------
const horas = {
  // Noche: lamparita prendida (luz cálida sobre las almohadas), luz de luna azulada, la luz del pasillo y la ventana oscura.
  noche() {
    renderer.toneMappingExposure = 1.0; scene.background = fondoNoche; scene.environment = entorno; scene.environmentIntensity = 0.06;
    hemi.color.set(0x6d82c4); hemi.groundColor.set(0x1e1c36); hemi.intensity = 0.62;
    key.color.set(0x9aaeff); key.intensity = 0.62;
    luzLampara.intensity = 2.9; luzPasillo.intensity = 3.4; luzVentana.intensity = 0.7; luzVentana.color.set(0x7f9cff);
    pantallaLamparaM.emissiveIntensity = 1.2; techoM.emissive.set(0x0e1226); techoM.emissiveIntensity = 0.5;
    vidrioM.map = vidrioNoche; vidrioM.needsUpdate = true; pasilloM.color.set(0xffffff);
  },
  // Día: como la sala (luz cálida de ventana alta), con la lámpara y el pasillo apagados.
  dia() {
    renderer.toneMappingExposure = 1.0; scene.background = fondoDia; scene.environment = entorno; scene.environmentIntensity = 0.35;
    hemi.color.set(0xfff0dc); hemi.groundColor.set(0x7a5a40); hemi.intensity = 1.1;
    key.color.set(0xffe3bf); key.intensity = 2.0;
    luzLampara.intensity = 0; luzPasillo.intensity = 0; luzVentana.intensity = 3.0; luzVentana.color.set(0xdcecff);
    pantallaLamparaM.emissiveIntensity = 0; techoM.emissive.set(0x6a5a48); techoM.emissiveIntensity = 0.55;
    vidrioM.map = vidrioDia; vidrioM.needsUpdate = true; pasilloM.color.set(0xd8cbb8);
  },
};

return {
  raiz, horas, camas, reloj,
  puntos: {
    buro: W(BURO.x + 0.12, BURO.z + 0.02), alturaBuro: BURO.alto,   // donde va la bocina de Alexia del cuarto
    lampara: W(LAMPARA[0], LAMPARA[2]), ventana: W(VENTANA.cx, ZF),
    puerta: W((PUERTA.x0 + PUERTA.x1) / 2, ZF), centro: W(0, -1.3), origen: W(0, 0),
  },
  // Cada cuadro: centra la cámara de sombras en lo que se ve (en coordenadas del lugar).
  actualizarLuz(posCamara, puntoMirado) {
    const lejos = posCamara.distanceTo(puntoMirado) > 5.5;
    key.target.position.set(lejos ? 0 : puntoMirado.x - OX, 0, lejos ? -1.4 : puntoMirado.z);
    Object.assign(key.shadow.camera, lejos ? { left: -5, right: 5, top: 5, bottom: -5 } : { left: -3, right: 3, top: 3, bottom: -3 });
    key.position.copy(dirLuz).multiplyScalar(12).add(key.target.position); key.shadow.camera.updateProjectionMatrix();
  },
};
}
