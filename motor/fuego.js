// Llamarada de caricatura por la boca (salsa que pica, coraje…), para cualquier humano de cualquier mundo.
// const fuego = llamarada(THREE, R): una por personaje (si se vuelve a llamar con el mismo R devuelve la misma: el reproductor
// vuelve a correr la coreografía cuando el tiempo regresa y no debe duplicarse). En cada cuadro, después de animHuman:
//   fuego.actualizar(t, k)   k = 0 (nada) … 1 (llamarada completa, ~1.1 m); con valores chicos, bocanaditas.
// Sale de la boca hacia donde mira la cabeza (si echa la cabeza hacia atrás, sube), con una luz naranja que ilumina la cara.
// Solo depende de t: se puede adelantar o regresar.
const CACHE = new WeakMap();
let textura = null;

function crearTextura(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function llamarada(THREE, R) {
  if (CACHE.has(R)) return CACHE.get(R);
  textura ??= crearTextura(THREE);
  const escena = R.root.parent, N = 26;
  const grupo = new THREE.Group(); escena.add(grupo);
  const AMARILLO = new THREE.Color(0xffc23a), NARANJA = new THREE.Color(0xff6a10), ROJO = new THREE.Color(0xd8281a), HUMO = new THREE.Color(0x3a3430);
  const chispas = Array.from({ length: N }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    s.visible = false; grupo.add(s); return s;
  });
  let luz = null;
  const boca = new THREE.Vector3(), dir = new THREE.Vector3(), arriba = new THREE.Vector3(), lado = new THREE.Vector3(), q = new THREE.Quaternion();
  const F = {
    actualizar(t, k = 0) {
      k = Math.max(0, Math.min(1.2, k));
      if (k <= 0.01) { for (const s of chispas) s.visible = false; if (luz) luz.intensity = 0; return; }
      R.head.updateWorldMatrix(true, false);
      boca.set(0, 0.17, 0.36); R.head.localToWorld(boca);
      R.head.getWorldQuaternion(q);
      dir.set(0, 0.08, 1).applyQuaternion(q).normalize(); arriba.set(0, 1, 0).applyQuaternion(q); lado.crossVectors(dir, arriba).normalize();
      const largo = 0.3 + 1.1 * k;
      chispas.forEach((s, j) => {
        const f = (t * (2.6 + (j % 5) * 0.25) + j * 0.137) % 1;   // vida de cada llamita: sale, crece, sube y se apaga
        const abre = 0.02 + f * f * 0.24 * (0.6 + k);   // angosta en la boca, se abre al final
        s.position.copy(boca).addScaledVector(dir, f * largo)
          .addScaledVector(lado, Math.sin(j * 2.3 + t * 9) * abre).addScaledVector(arriba, Math.cos(j * 1.7 + t * 7) * abre * 0.6)
          .y += f * f * 0.25;
        const tam = (0.07 + f * 0.32) * (0.55 + 0.45 * Math.min(1, k)); s.scale.set(tam, tam, 1);
        const c = s.material.color;
        if (f < 0.35) c.copy(AMARILLO).lerp(NARANJA, f / 0.35); else if (f < 0.75) c.copy(NARANJA).lerp(ROJO, (f - 0.35) / 0.4); else c.copy(ROJO).lerp(HUMO, (f - 0.75) / 0.25);
        s.material.opacity = Math.sin(Math.PI * Math.min(1, f * 1.15)) * Math.min(1, k * 1.4);
        s.visible = true;
      });
      if (!luz) { luz = new THREE.PointLight(0xff8a2a, 0, 3, 1.6); luz.castShadow = false; grupo.add(luz); }
      luz.position.copy(boca).addScaledVector(dir, 0.3); luz.intensity = 2.2 * Math.min(1, k) * (0.85 + 0.15 * Math.sin(t * 31));
    },
  };
  CACHE.set(R, F);
  return F;
}
