// Lugares de un mundo: cada lugar (sala, dormitorio, oficina…) vive en su propio archivo, mundos/<mundo>/lugares/<lugar>.js,
// y se construye separado en el espacio de los demás para que su luz no se mezcle. El set.js del mundo los junta con juntarLugares().
//
// Lo que devuelve cada lugar:
//   raiz              THREE.Group con todo el lugar, incluidas sus luces (se oculta cuando la escena pasa en otro lugar)
//   horas             { dia() {…}, noche() {…} }: cómo se ve el lugar a cada hora. Cada función pone lo que es de toda la escena
//                     (scene.background, scene.environment, renderer.toneMappingExposure…) y prende o apaga las luces del lugar.
//                     La primera hora de la lista es la de siempre (la que se usa si la escena no dice hora).
//   actualizarLuz(posCamara, puntoMirado)   opcional: se llama cada cuadro (por ejemplo, para centrar la cámara de sombras)
//   puntos, utilería…  lo que la coreografía necesita (coordenadas del mundo, ya con el desplazamiento del lugar)

export function juntarLugares(lugares, inicial = Object.keys(lugares)[0]) {
  const nombres = Object.keys(lugares);
  let actual = null, horaActual = null;
  function validar(nombre, hora) {
    const L = lugares[nombre];
    if (!L) throw new Error(`No existe el lugar «${nombre}». Lugares de este mundo: ${nombres.join(', ')}`);
    const horas = Object.keys(L.horas || {});
    if (!horas.length) throw new Error(`El lugar «${nombre}» no define horas (su luz)`);
    const h = hora ?? horas[0];
    if (!L.horas[h]) throw new Error(`El lugar «${nombre}» no tiene la hora «${h}». Horas disponibles: ${horas.join(', ')}`);
    return h;
  }
  // Muestra ese lugar, oculta los demás y aplica su luz a esa hora. No hace nada si ya está así.
  function usarLugar(nombre, hora) {
    const h = validar(nombre, hora);
    if (nombre === actual && h === horaActual) return;
    for (const n of nombres) lugares[n].raiz.visible = n === nombre;
    lugares[nombre].horas[h]();
    actual = nombre; horaActual = h;
  }
  usarLugar(inicial);
  return {
    ...lugares,                        // set.sala, set.dormitorio…: la utilería y los puntos de cada lugar
    nombresLugares: nombres,
    validarLugar: validar,
    usarLugar,
    lugarActual: () => actual,
    horaActual: () => horaActual,
    actualizarLuz(posCamara, puntoMirado) { lugares[actual].actualizarLuz?.(posCamara, puntoMirado); },
  };
}

// Ayudantes para construir lugares nuevos (los lugares viejos traen los suyos y no se tocan).
export function crearAyudantes({ THREE, RoundedBoxGeometry }, semilla = 23) {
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
  let seed = semilla; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return { M, add, rbox, canvasTex, rnd };
}
