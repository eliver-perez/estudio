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

function makeHuman(o) {
  const root = joint(scene); const R = { root, o };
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
  const head = joint(neck, [0, 0.05, 0]); R.head = head;
  R.face = faceCanvas(256, 256);
  const fm = new THREE.MeshStandardMaterial({ map: R.face.t, roughness: 0.55 });
  const hm = new THREE.Mesh(RB(0.62, 0.62, 0.6, 0.1), [skin, skin, mat(o.hair, 0.8), skin, fm, skin]);
  hm.position.y = 0.31; hm.castShadow = hm.receiveShadow = true; head.add(hm);
  part(head, RB(0.09, 0.1, 0.08, 0.03), mat(o.nose, 0.55), [0, 0.27, 0.32]);
  for (const s of [-1, 1]) part(head, RB(0.05, 0.12, 0.09, 0.02), skin, [s * 0.32, 0.3, 0]);
  part(head, RB(0.64, 0.14, 0.5, 0.05), mat(o.hair, 0.85), [0, 0.5, -0.08]);
  if (o.beard) {
    R.beard = faceCanvas(256, 128);
    const bm = new THREE.MeshStandardMaterial({ map: R.beard.t, roughness: 0.9 }), bs = mat(o.beardC, 0.9);
    const b = new THREE.Mesh(RB(0.66, 0.27, 0.64, 0.08), [bs, bs, bs, bs, bm, bs]); b.position.set(0, 0.1, 0.005); b.castShadow = true; head.add(b);
  }
  // hard hat
  const hat = joint(head, [0, 0.6, 0]); R.hat = hat;
  const hc = new THREE.MeshPhysicalMaterial({ color: o.hat, roughness: 0.3, clearcoat: 0.6 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hc); dome.scale.set(1, 0.62, 1.04); dome.castShadow = true; hat.add(dome);
  part(hat, RB(0.76, 0.04, 0.82, 0.02), hc, [0, 0.005, 0.05]);
  part(hat, RB(0.07, 0.03, 0.6, 0.012), hc, [0, 0.205, 0]);
  return R;
}

function drawHumanFace(R, st) {
  const g = R.face.g, o = R.o; g.fillStyle = o.skinHex; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,120,120,0.22)'; rr(g, 30, 150, 40, 18, 9); rr(g, 186, 150, 40, 18, 9);
  // eyes
  const ey = 112, eh = 44 * (1 - st.blink) * (1 - st.lid * 0.5), px = st.lookX * 9, py = st.lookY * 6;
  for (const ex of [64, 152]) {
    if (eh < 5) { g.fillStyle = '#1a1210'; rr(g, ex, ey + 18, 40, 6, 3); continue; }
    g.fillStyle = '#ffffff'; rr(g, ex, ey + 22 - eh / 2, 40, eh, 10);
    g.fillStyle = '#1a1210'; rr(g, ex + 11 + px, ey + 22 - Math.min(eh, 26) / 2 + py, 18, Math.min(eh, 26), 7);
    g.fillStyle = '#ffffff'; rr(g, ex + 13 + px, ey + 22 - Math.min(eh, 26) / 2 + py + 3, 6, 6, 3);
  }
  // brows
  g.fillStyle = o.browHex;
  for (const [ex, s] of [[64, -1], [152, 1]]) {
    g.save(); g.translate(ex + 20, ey - 10 - st.browY * 120); g.rotate(s * st.browTilt); rr(g, -24, -6, 48, o.browThick, 5); g.restore();
  }
  if (!o.beard) drawMouth(g, 128, 198, st, '#5a1c16', o.skinHex);
  R.face.t.needsUpdate = true;
  if (o.beard) {
    const b = R.beard.g; b.fillStyle = o.beardHex; b.fillRect(0, 0, 256, 128);
    b.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 60; i++) b.fillRect((i * 53) % 256, (i * 29) % 128, 4, 4);
    b.fillStyle = o.beardHex; rr(b, 70, 22, 116, 16, 8);  // mustache
    drawMouth(b, 128, 62, st, '#4a1712', o.beardHex);
    R.beard.t.needsUpdate = true;
  }
}
// cartoon mouth: line -> rounded rect opening; shapes 0 closed,1 small,2 mid,3 wide,4 'o'; smile bends the line
function drawMouth(g, cx, cy, st, inner, bg) {
  const shp = st.mouth;
  if (shp === 0) {
    g.strokeStyle = inner; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
    g.moveTo(cx - 30, cy - st.smile * 8); g.quadraticCurveTo(cx, cy + st.smile * 12, cx + 30, cy - st.smile * 8); g.stroke(); return;
  }
  const W_ = [0, 46, 58, 64, 30][shp], H_ = [0, 12, 24, 36, 30][shp];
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

  return { makeHuman, drawHumanFace, drawMouth, makeClaude, drawClaudeFace, poseClaude, RB, mat, part, joint, faceCanvas, rr };
}
