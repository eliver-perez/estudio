// Brazos de los humanos: poses de reposo, gestos según el tono de la línea, asimetría y follow-through.
// Lo usa animHuman() (motor/animacion.js); las coreografías solo ponen P.arms, P.reposo y P.gesto.
//
// Reposo: cuando la coreografía no le pide nada a un brazo (sin P.arms, [0, 0, 0], una anticipación chica o, sentado,
// un brazo bajo y quieto como el «regazo»), el brazo va a la pose de reposo: P.reposo ?? elenco.reposo ?? 'sueltos'.
// Cada pose dice DÓNDE QUEDA LA PALMA (en el costado de la cadera, en la cintura, en el muslo, en el otro brazo…) y un
// IK de dos huesos saca los ángulos: así la mano toca el cuerpo con cualquier escala, de pie, sentado o inclinado.
//   De pie:  'sueltos' (a los lados, codos un poco doblados) · 'cintura' (manos en la cintura) · 'cruzados'
//            · 'entrelazadas' (manos juntas al frente)
//   Sentado: 'muslos' (manos en los muslos) · 'regazo' (juntas en el regazo) · 'cruzados' · 'respaldo' (un brazo sobre
//            el respaldo: P.reposoLado = 1 o -1, 1 por defecto; P.respaldo = alto del respaldo sobre el asiento, 0.4 por
//            defecto) · 'descansabrazos' (el antebrazo sobre el descansabrazos: el personaje debe estar sentado junto a él;
//            P.descansabrazos = su alto sobre el asiento, 0.24 por defecto)
//   Las de pie se traducen solas al sentarse (sueltos y cintura → muslos, entrelazadas → regazo) y al revés.
// Gestos por tono: mientras el personaje habla y la coreografía deja libre un brazo, el gesto sale del tag de textoVoz
// ([shouting] → mano en la boca o brazo arriba, [curious] → se encoge de hombros, [annoyed] → cruzados o cintura,
// [excited]/[happy] → brazos arriba o aplauso, [sleepy] → se talla un ojo, [relieved] → exhala y bajan los hombros,
// sin tag → gesto suave con una mano que sigue el ritmo de la voz). P.gesto = 'nombre' fuerza un gesto (con los brazos
// libres) y P.gesto = false los apaga.
export function crearBrazos({ THREE, LINES, EPI, sp, SP, envAt, clamp, lerp }) {
  // ---------- tags de cada línea (textoVoz): [{ tag, at }] con at = fracción de la línea donde empieza ----------
  const TONOS = {};
  for (const l of EPI?.lineas ?? []) {
    if (!l.textoVoz) continue;
    const total = Math.max(1, l.textoVoz.replace(/\[[^\]]*\]/g, '').trim().length), re = /\[([^\]]+)\]/g, lista = [];
    let m, ult = 0, letras = 0;
    while ((m = re.exec(l.textoVoz))) { letras += l.textoVoz.slice(ult, m.index).trim().length; lista.push({ tag: m[1].trim().toLowerCase(), at: clamp(letras / total, 0, 1) }); ult = m.index + m[0].length; }
    TONOS[l.id] = lista;
  }
  const TAG_GESTO = {
    shouting: 'gritar', yelling: 'gritar', shouts: 'gritar', screaming: 'gritar',
    curious: 'curioso', confused: 'curioso', questioning: 'curioso', puzzled: 'curioso', wondering: 'curioso',
    annoyed: 'molesto', angry: 'molesto', frustrated: 'molesto', irritated: 'molesto', exasperated: 'molesto', stern: 'molesto',
    excited: 'festejar', happy: 'festejar', joyful: 'festejar', enthusiastic: 'festejar', laughs: 'festejar', laughing: 'festejar',
    sleepy: 'sueno', tired: 'sueno', yawning: 'sueno', yawns: 'sueno', drowsy: 'sueno',
    relieved: 'alivio', sighs: 'alivio', sigh: 'alivio', exhales: 'alivio',
    confident: 'seguro', proud: 'seguro', shy: 'timido', innocent: 'timido', sheepish: 'timido', nervous: 'timido',
    whispers: 'secreto', whispering: 'secreto', panicked: 'alarma', scared: 'alarma', alarmed: 'alarma', distracted: 'nada',
  };
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return ((h >>> 0) % 10007) / 10007; };

  // ---------- IK de dos huesos (hombro → codo → palma), en coordenadas del torso ----------
  // Devuelve [hombroX, hombroZ, codo, giro] en las mismas unidades que P.arms (el giro es la rotación del brazo sobre su eje).
  const L1 = 0.28, L2 = 0.32, ALCANCE = 0.57;   // hombro→codo; codo→centro de la palma; hasta dónde llega la palma sin estirar del todo
  const _v = new THREE.Vector3(), _u = new THREE.Vector3(), _p = new THREE.Vector3(), _U = new THREE.Vector3(), _F = new THREE.Vector3();
  const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'XZY');
  const marco = (R, en, s) => en === 'cabeza' ? R.head : en === 'muslo' ? R.legs[s].hj : R.spine;
  function ik(R, s, obj) {
    _v.set(obj.p[0], obj.p[1], obj.p[2]);
    if (obj.en === 'mundo') R.spine.worldToLocal(_v);   // 'mundo': p es un punto de la escena (P.mano)
    else if (obj.en !== 'local') {   // 'local': p ya está en coordenadas del torso
      marco(R, obj.en, obj.lado ?? s).localToWorld(_v);
      if (obj.yMundo != null) _v.y = obj.yMundo;   // una altura fija en el mundo (por ejemplo, el respaldo del sillón)
      R.spine.worldToLocal(_v);
    }
    _v.sub(R.arms[s].sh.position);
    const d = clamp(_v.length(), 0.14, L1 + L2 - 1e-3), u = _u.copy(_v).normalize();
    const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const doblez = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    _p.set(obj.polo[0], obj.polo[1], obj.polo[2]); _p.addScaledVector(u, -_p.dot(u));          // hacia dónde apunta el codo
    if (_p.lengthSq() < 1e-6) _p.set(0, 0, -1).addScaledVector(u, -u.z);
    _p.normalize();
    _U.copy(u).multiplyScalar(cosA).addScaledVector(_p, sinA);                                    // hombro → codo
    _F.copy(u).multiplyScalar(d).addScaledVector(_U, -L1).normalize();                            // codo → palma
    _y.copy(_U).negate();
    _z.copy(_F).addScaledVector(_U, -_F.dot(_U)); if (_z.lengthSq() < 1e-8) _z.copy(_p).negate(); _z.normalize();   // el antebrazo dobla hacia +z
    _x.crossVectors(_y, _z);
    _e.setFromRotationMatrix(_m.makeBasis(_x, _y, _z), 'XZY');
    return [_e.x, _e.z - s * 0.08, -doblez + 0.12, _e.y];
  }

  // ---------- que la mano no se meta en su propia cabeza, torso o panza ----------
  // Si los ángulos que pide la coreografía (o un gesto) dejan la palma adentro del cuerpo, la palma se saca a la superficie
  // más cercana (la cara, el pecho, la panza o un costado) y el IK rehace el brazo con el codo hacia donde ya iba.
  const MANO = 0.075, _q = new THREE.Quaternion(), _e2 = new THREE.Euler(0, 0, 0, 'XZY'), _h = new THREE.Vector3(), _c = new THREE.Vector3();
  function manoFK(R, s, G) {   // la palma (_h) y el codo (_c) con esos ángulos, en coordenadas del torso
    _e2.set(G[0], G[3] ?? 0, s * 0.08 + G[1]); _q.setFromEuler(_e2);
    const a = -0.12 + G[2], sh = R.arms[s].sh.position;
    _h.set(0, -L1 - L2 * Math.cos(a), -L2 * Math.sin(a)).applyQuaternion(_q).add(sh);
    _c.set(0, -L1, 0).applyQuaternion(_q).add(sh);
  }
  const dentro = (p, c, h, r) => { const q = [Math.abs(p.x - c[0]) - h[0], Math.abs(p.y - c[1]) - h[1], Math.abs(p.z - c[2]) - h[2]];
    return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) < r; };
  // saca el punto p (coordenadas de la caja) por el frente o por el costado, lo que quede más cerca
  function sacar(p, c, h, r, frente) {
    const dz = c[2] + h[2] + r - p.z, dx = c[0] + h[0] + r - Math.abs(p.x - c[0]);
    if (frente && dz <= dx + 0.04) p.z += dz; else p.x += Math.sign(p.x - c[0] || 1) * dx;
  }
  function sinAtravesar(R, s, G) {
    const m = medidas(R), cab = R.o.cabeza ?? 1, holgura = 0.02;
    manoFK(R, s, G);
    let movida = false;
    const torso = [[0, 0.32, 0], [m.W / 2, 0.32, m.D / 2]], panza = R.o.belly ? [[0, 0.2, m.D / 2 - 0.02], [(m.W - 0.08) / 2, 0.18, 0.06]] : null;
    for (const [c, h] of panza ? [panza, torso] : [torso]) if (dentro(_h, c, h, MANO - holgura)) { sacar(_h, c, h, MANO + 0.01, true); movida = true; }
    R.spine.localToWorld(_h); R.head.worldToLocal(_h);
    const cc = [0, 0.31, 0], hh = [0.31, 0.31, 0.3];
    let cara = false;
    if (dentro(_h, cc, hh, (MANO - holgura) / cab)) { sacar(_h, cc, hh, (MANO + 0.01) / cab, _h.z > -0.1); movida = cara = true; }
    R.head.localToWorld(_h); R.spine.worldToLocal(_h);
    if (!movida) return G;
    // el codo: hacia donde ya apuntaba; si la mano va a la cara, abajo y hacia afuera (así el antebrazo no cruza la cabeza)
    const polo = cara ? [s * 0.5, -1, 0.9] : (_c.sub(R.arms[s].sh.position), [_c.x, _c.y, _c.z]);
    return ik(R, s, { en: 'local', p: [_h.x, _h.y, _h.z], polo });
  }

  // dónde quedan los labios y la superficie de la cara enfrente de ellos, medidos con las piezas reales de la cabeza (en sus
  // coordenadas): la boca está dibujada a ~0.17 de altura; lo que sobresale a esa altura (nariz, mandíbula, bigote) empuja
  // el frente. Devuelve la palma: frente + media mano + un margen chico. Se mide una vez por personaje.
  const _mi = new THREE.Matrix4(), _mm = new THREE.Matrix4();
  function frenteBoca(R) {
    if (R._frenteBoca) return R._frenteBoca;
    const h = R.head; h.updateWorldMatrix(true, true); _mi.copy(h.matrixWorld).invert();
    const Y = 0.17; let z = 0.3;
    h.traverse(o => { if (!o.isMesh || !o.visible) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox.clone().applyMatrix4(_mm.multiplyMatrices(_mi, o.matrixWorld));
      if (b.min.y < Y + 0.07 && b.max.y > Y - 0.07 && Math.abs((b.min.x + b.max.x) / 2) < 0.2) z = Math.max(z, b.max.z); });
    const esc = h.scale.z || 1;   // la mano mide lo mismo aunque la cabeza esté escalada
    return (R._frenteBoca = { y: Y, z: z + (MANO + 0.012) / esc });
  }

  // mezcla dos objetivos de IK por la POSICIÓN de la palma (mezclar ángulos haría que la mano cruzara el cuerpo)
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  function punto(R, s, obj, out) {
    out.set(obj.p[0], obj.p[1], obj.p[2]); if (obj.en === 'local') return out;
    marco(R, obj.en, obj.lado ?? s).localToWorld(out); if (obj.yMundo != null) out.y = obj.yMundo; return R.spine.worldToLocal(out);
  }
  function mezclaPoses(R, s, A, B, k) {
    punto(R, s, A, _a).lerp(punto(R, s, B, _b), k);
    const m = medidas(R), c = [0, 0.32, 0], h = [m.W / 2, 0.32, m.frente];   // que el camino rodee el torso (y la panza)
    if (dentro(_a, c, h, MANO)) sacar(_a, c, h, MANO + 0.01, true);
    return { en: 'local', p: [_a.x, _a.y, _a.z], polo: A.polo.map((v, i) => lerp(v, B.polo[i], k)), muneca: lerp(A.muneca ?? 0, B.muneca ?? 0, k) };
  }

  // ---------- poses de reposo: dónde queda la palma ----------
  const medidas = (R) => R._medidas ??= (() => { const o = R.o; return { W: o.torsoW, D: o.torsoD, frente: o.torsoD / 2 + (o.belly ? 0.07 : 0), r: (o.legW + 0.02) / 2, legX: o.legX }; })();
  const REPOSO = {
    sueltos: (R, s) => { const { W } = medidas(R); return { en: 'spine', p: [s * (W / 2 + 0.07), 0.0, 0.1], polo: [s * 0.25, 0.2, -1], muneca: -0.15 }; },
    cintura: (R, s) => { const { W } = medidas(R); return { en: 'spine', p: [s * (W / 2 + 0.06), 0.13, 0.03], polo: [s, 0.15, -0.55], muneca: 0.25 }; },
    // cruzados: los antebrazos uno sobre otro frente al pecho; cada mano llega hasta donde alcanza hacia el otro lado
    // (con brazos cortos y torso ancho, casi al centro)
    cruzados: (R, s) => { const { W, frente } = medidas(R), arriba = s === (R.o.zurdo ? -1 : 1);
      const y = (R.o.belly ? 0.08 : 0) + (arriba ? 0.36 : 0.3), z = frente + (arriba ? 0.17 : 0.08), hx = W / 2 + 0.085;   // con panza, encima de ella
      const dx = Math.sqrt(Math.max(0, ALCANCE * ALCANCE - (0.56 - y) ** 2 - z * z));
      return { en: 'spine', p: [s * Math.max(hx - dx, -(W / 2 - 0.05)), y, z], polo: [s * 0.45, -1, -0.15], muneca: 0 }; },
    // entrelazadas: las manos juntas al frente, tan abajo como alcancen (los de panza, frente a la panza)
    entrelazadas: (R, s) => { const { W, frente } = medidas(R), dx = W / 2 + 0.01, dz = frente + 0.1;
      if (R.o.belly) return { en: 'spine', p: [s * 0.075, 0.42, dz], polo: [s, -0.6, -0.3], muneca: 0.1 };   // con panza: las manos encima de ella
      return { en: 'spine', p: [s * 0.075, Math.max(-0.03, 0.56 - Math.sqrt(Math.max(0.01, ALCANCE * ALCANCE - dx * dx - dz * dz))), dz], polo: [s, -0.25, -0.5], muneca: 0.1 }; },
    // sentado, la palma va sobre el muslo, delante de la panza (los de panza, casi en la rodilla)
    muslos: (R, s) => { const { r, frente } = medidas(R), panza = R.o.belly;   // con alguien pegado, los codos hacia atrás, no afuera
      return { en: 'muslo', p: [s * (panza ? 0.1 : R._apretado ? 0 : 0.02), -Math.min(0.33, frente + 0.1), r + 0.07],
        polo: R._apretado ? [s * 0.3, 0, -1] : panza ? [s, 0.35, -0.3] : [s, 0, -0.6], muneca: 0.2 }; },
    regazo: (R, s) => { const { r, legX, frente } = medidas(R); if (R.o.belly) return REPOSO.muslos(R, s);   // con panza no alcanza el centro del regazo
      return { en: 'muslo', p: [-s * (legX - 0.075), -Math.min(0.32, frente + 0.08), r + 0.07], polo: [s * 0.8, 0, -1], muneca: 0.15 }; },
    respaldo: (R, s, P) => (P.reposoLado ?? 1) === s && P.sentado != null ? (() => { const { W, D } = medidas(R);   // la mano sobre el respaldo (P.respaldo: su alto sobre el asiento)
      return { en: 'spine', p: [s * (W / 2 + 0.36), 0.5, -(D / 2 + 0.24)], yMundo: P.sentado + (P.respaldo ?? 0.4) + 0.07, polo: [s * 0.3, -1, 0.2], muneca: 0.5 }; })() : REPOSO.muslos(R, s),
    descansabrazos: (R, s, P) => { const { W } = medidas(R);   // el antebrazo sobre el descansabrazos (P.descansabrazos: su alto sobre el asiento)
      return { en: 'spine', p: [s * (W / 2 + 0.13), 0.3, 0.2], yMundo: P.sentado == null ? undefined : P.sentado + (P.descansabrazos ?? 0.24) + 0.07, polo: [s * 0.15, -0.6, -1], muneca: 0.1 }; },
  };
  const DE_PIE = { muslos: 'sueltos', regazo: 'entrelazadas', respaldo: 'sueltos', descansabrazos: 'sueltos' };
  const SENTADO = { sueltos: 'muslos', cintura: 'muslos', entrelazadas: 'regazo' };
  const DOS_MANOS = { cruzados: 'cintura', entrelazadas: 'sueltos', regazo: 'muslos' };   // si un brazo está ocupado, el otro hace esto
  const VISTOS = new Map();   // los humanos animados (para no abrir los codos si alguien está pegado)
  function apretado(R) {
    const esc = R.escala ?? 1, p = R.root.position;
    for (const Q of VISTOS.values()) if (Q !== R && Q.root.visible && Math.hypot(Q.root.position.x - p.x, Q.root.position.z - p.z) < 0.5 * (R.o.torsoW * esc + Q.o.torsoW * (Q.escala ?? 1)) + 0.5) return true;
    return false;
  }
  function poseReposo(R, P, sentado, unBrazo) {
    let nombre = P.reposo ?? R.o.reposo ?? 'sueltos';
    if (!REPOSO[nombre]) throw new Error(`Pose de reposo desconocida «${nombre}» (usa ${Object.keys(REPOSO).join(', ')})`);
    nombre = sentado ? (SENTADO[nombre] ?? nombre) : (DE_PIE[nombre] ?? nombre);
    if (unBrazo && DOS_MANOS[nombre]) nombre = DOS_MANOS[nombre];
    R._apretado = apretado(R);
    if (nombre === 'cintura' && R._apretado) nombre = 'sueltos';   // con los codos abiertos le pegaría a quien tiene al lado
    return nombre;
  }

  // ¿La coreografía deja este brazo en reposo? [0,0,0] (o nada), una anticipación chica hacia atrás, o un brazo bajo y quieto
  // estando sentado (el «regazo» con las manos flotando) o acostado (los brazos sobre la cobija).
  function enReposo(G, sentado, acostado) {
    if (!G) return { si: true, atras: 0 };
    const [x, z, el] = G;
    if (Math.abs(x) < 1e-6 && Math.abs(z) < 1e-6 && Math.abs(el) < 1e-6) return { si: true, atras: 0 };
    if (Math.abs(el) < 1e-6 && x > 0 && x <= 0.35 && Math.abs(z) <= 0.15) return { si: true, atras: x };   // anticipación
    if (acostado) return { si: false };
    if (sentado && x >= -0.8 && x <= 0.4 && Math.abs(z) <= 0.25 && el >= -1.0 && el <= 0.05) return { si: true, atras: 0 };
    return { si: false };
  }

  // ---------- gestos (con un brazo o con los dos) ----------
  // Cada gesto da, para el brazo s, un objetivo de IK ({ en, p, polo }) o de ángulos ({ ang: [x, z, codo, giro] }), o null
  // si ese brazo se queda en reposo. «dos»: necesita los dos brazos libres (si no, se usa «solo» con el brazo libre).
  const ang = (a, muneca = 0) => ({ ang: a, muneca });
  const GESTOS = {
    suave: { brazos: (R, s, c) => { if (s !== c.main) return null; const { W, frente } = medidas(R), b = c.env;
      return { en: 'spine', p: [s * (W / 2 - 0.02), 0.24 + 0.07 * b, frente + 0.2 + 0.04 * b], polo: [s * 0.7, -1, -0.3], muneca: -0.2 - 0.25 * b }; } },
    curioso: { brazos: (R, s) => { const { W, frente } = medidas(R); return { en: 'spine', p: [s * (W / 2 + 0.17), 0.19, frente + 0.17], polo: [s * 0.3, -1, -0.5], muneca: -0.45 }; },
      cuerpo: { hombros: 0.05, tilt: 0.1 } },
    // a la cara: el codo abajo y al frente, para que el antebrazo suba por delante del pecho y no entre por la barbilla
    boca: { brazos: (R, s, c) => s === c.main ? { en: 'cabeza', p: [s * 0.21, 0.16, 0.44], polo: [s * 0.6, -1, 0.9], muneca: -0.3 } : null },
    megafono: { dos: true, brazos: (R, s) => ({ en: 'cabeza', p: [s * 0.2, 0.15, 0.44], polo: [s * 0.6, -1, 0.9], muneca: -0.3 }), solo: 'boca' },
    brazoArriba: { brazos: (R, s, c) => s === c.main ? ang([-2.85, s * 0.28, -0.55, 0], -0.2) : null },
    brazosArriba: { dos: true, brazos: (R, s) => ang([-2.55, s * 0.5, -0.45, 0], -0.2), solo: null },
    aplauso: { dos: true, solo: null, brazos: (R, s, c) => { const { frente } = medidas(R), u = c.t - c.a, abre = u < 1.1 ? Math.abs(Math.sin(u * Math.PI * 3.2)) : 0.15;
      return { en: 'spine', p: [s * (0.075 + 0.1 * abre), 0.42, frente + 0.24], polo: [s, -0.6, -0.3], muneca: 0 }; } },
    ojo: { brazos: (R, s, c) => s === c.main ? { en: 'cabeza', p: [s * 0.12 + 0.018 * Math.sin(c.t * 9), 0.27 + 0.015 * Math.cos(c.t * 9), 0.39], polo: [s * 0.5, -1, 0.9], muneca: -0.2 } : null,
      cuerpo: { hombros: 0.04, nod: 0.24 } },   // la cabeza baja a buscar la mano (con brazos cortos, si no, no alcanza)
    secreto: { brazos: (R, s, c) => s === c.main ? { en: 'cabeza', p: [s * 0.27, 0.19, 0.38], polo: [s, -1, 0.6], muneca: -0.2 } : null },
    alarma: { dos: true, solo: 'alarma1', brazos: (R, s) => ang([-1.55, s * 0.55, -1.25, 0], -0.4), cuerpo: { hombros: 0.04 } },
    alarma1: { brazos: (R, s, c) => s === c.main ? ang([-1.55, s * 0.55, -1.25, 0], -0.4) : null },
    cintura: { brazos: (R, s) => REPOSO.cintura(R, s) },
    cruzados: { dos: true, solo: 'cintura', brazos: (R, s) => REPOSO.cruzados(R, s) },
    entrelazadas: { dos: true, solo: null, brazos: (R, s) => REPOSO.entrelazadas(R, s) },
    // ver el reloj: el antebrazo del reloj (R.o.relojLado, izquierdo por defecto) cruza frente al pecho y la cabeza baja a verlo
    reloj: { brazos: (R, s) => { const lado = R.o.relojLado ?? -1; if (s !== lado) return null; const { frente } = medidas(R);
      return { en: 'spine', p: [s * 0.02, 0.4, frente + 0.2], polo: [s, -0.35, -0.2], muneca: 0.15 }; }, cuerpo: { nod: 0.45, tilt: 0.04 } },
    // ver el celular: la mano del celular (R.o.celular: 1 o -1) frente al pecho y la cabeza baja a la pantalla
    celular: { brazos: (R, s) => { const lado = R.o.celular === -1 || R.o.celular?.lado === -1 ? -1 : 1; if (s !== lado) return null; const { frente } = medidas(R);
      return { en: 'spine', p: [s * 0.09, 0.32, frente + 0.33], polo: [s, -0.9, -0.2], muneca: 0.1 }; }, cuerpo: { nod: 0.5 } },
    // desesperación: las dos manos a los lados de la cabeza (con un brazo ocupado, solo una)
    cabeza: { dos: true, solo: 'cabeza1', brazos: (R, s) => ({ en: 'cabeza', p: [s * 0.4, 0.42, 0.02], polo: [s, 0.1, -0.4], muneca: -0.3 }), cuerpo: { hombros: 0.05 } },
    cabeza1: { brazos: (R, s, c) => s === c.main ? { en: 'cabeza', p: [s * 0.4, 0.42, 0.02], polo: [s, 0.1, -0.4], muneca: -0.3 } : null },
    // pensar: la mano en la barbilla
    barbilla: { brazos: (R, s, c) => s === c.main ? { en: 'cabeza', p: [s * 0.03, 0.05, 0.37], polo: [s * 0.5, -1, 0.9], muneca: -0.35 } : null, cuerpo: { tilt: 0.08 } },
    // «shhh»: la mano frente a los labios, apoyada en la superficie de la cara (nariz, mandíbula y bigote incluidos), nunca adentro
    shh: { brazos: (R, s, c) => { if (s !== c.main) return null; const b = frenteBoca(R); return { en: 'cabeza', p: [s * 0.02, b.y, b.z], polo: [s * 0.6, -1, 0.9], muneca: -0.3 }; } },
    // el dedo en alto («nomás doraditos, ¿eh?»): la mano arriba, a un lado de la cabeza y un poco al frente
    dedo: { brazos: (R, s, c) => s === c.main ? { en: 'cabeza', p: [s * 0.26, 0.4, 0.38], polo: [s, -1, 0.2], muneca: -0.5 } : null },
    // suplicar («¡perdóname!»): las palmas juntas frente al pecho, con un temblorcito de ruego; la cabeza un poco ladeada
    suplicar: { dos: true, solo: 'suave', brazos: (R, s, c) => { const { frente } = medidas(R), u = Math.sin((c.t - c.a) * 7) * 0.012;
      return { en: 'spine', p: [s * 0.05, 0.52 + u, frente + 0.16], polo: [s, -1, 0.1], muneca: -1.0 }; }, cuerpo: { tilt: 0.1, nod: 0.06 } },
    caidos: { brazos: () => null, cuerpo: { hombros: -0.03 } },
    alivio: { brazos: () => null, cuerpo: { alivio: true } },
    nada: { brazos: () => null },
  };
  // Del tono al gesto (con variación: la misma emoción no siempre sale igual). Sentado, algunos cambian.
  function gestoDeTono(tono, h, sentado) {
    switch (tono) {
      case 'gritar': return h < 0.3 ? 'megafono' : h < 0.65 || sentado ? 'boca' : 'brazoArriba';
      case 'molesto': return h < 0.5 || sentado ? 'cruzados' : 'cintura';
      case 'festejar': return h < 0.55 ? 'brazosArriba' : 'aplauso';
      case 'sueno': return h < 0.65 ? 'ojo' : 'caidos';
      case 'seguro': return sentado ? 'nada' : 'cintura';
      case 'timido': return sentado ? 'nada' : 'entrelazadas';
      case 'alivio': case 'curioso': case 'secreto': case 'alarma': case 'nada': case 'suave': return tono;
      default: return 'suave';
    }
  }
  // Con un brazo ocupado por la coreografía solo se agregan gestos discretos de una mano.
  const DE_UNA_MANO = new Set(['curioso', 'boca', 'ojo', 'secreto', 'shh', 'dedo', 'cintura', 'caidos', 'alivio', 'nada', 'reloj', 'celular', 'barbilla']);

  // El tono activo de quien habla: { nombre, a, b, h } (a–b: el tramo de la línea con ese tag).
  function tonoEn(who, t) {
    const l = LINES.find(l => l.who === who && t >= l.aud - 0.35 && t < l.end + 0.15);
    if (!l) return null;
    const tags = TONOS[l.id] ?? [], dur = l.end - l.aud;
    if (!tags.length) return { tono: 'suave', a: l.aud, b: l.end, id: l.id, i: 0 };
    let i = 0; for (let k = 1; k < tags.length; k++) if (t >= l.aud + tags[k].at * dur - 0.15) i = k;
    const a = i === 0 ? l.aud : l.aud + tags[i].at * dur, b = i + 1 < tags.length ? l.aud + tags[i + 1].at * dur : l.end;
    return { tono: TAG_GESTO[tags[i].tag] ?? 'suave', a, b, id: l.id, i };
  }

  // ---------- estado por personaje (se reinicia con el kit) ----------
  const EST = {};
  const igual = (a, b) => a === b || (!!a && !!b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);
  const TAPA = { 1: [-2.2, -0.72, 0.08] };   // P.taparseCara: el brazo derecho queda ocupado (la izquierda, en reposo)…
  const TAPA_IK = { en: 'cabeza', p: [0.07, 0.27, 0.39], polo: [0.5, -1, 0.9], muneca: -0.35 };   // …con la palma sobre la cara

  // Calcula y aplica los brazos de R. ctx: { amp (caminar), ph (fase), ks (sentado 0–1), acostado, tapa (0–1) }.
  function animarBrazos(R, who, t, dt, P, ctx) {
    const E = EST[who] ??= { hist: { 1: [], [-1]: [] }, ult: {}, quieto: { 1: 0, [-1]: 0 }, var: { 1: [0, 0, 0], [-1]: [0, 0, 0] }, lag: 2, elHist: { 1: [], [-1]: [] } };
    const { amp, ph, ks, acostado, tapa } = ctx, sentado = ks > 0.5;
    R.root.updateMatrixWorld(true);
    const dom = R.o.zurdo ? -1 : 1;
    // 1) lo que pide la coreografía, con el brazo secundario un poco atrasado (2 a 4 cuadros) y variación chica por gesto
    const crudo = {};
    for (const s of [1, -1]) {
      const G = P.taparseCara ? TAPA[s] ?? null : (P.arms && P.arms[s]) || null;
      if (!igual(G, E.ult[s])) {
        if (E.quieto[s] >= 3 && G) {   // un gesto nuevo (no una animación continua): variación y retraso nuevos
          const h = hash(who + s + Math.round(t * 30));
          E.var[s] = [(h - 0.5) * 0.08, (hash('z' + h) - 0.5) * 0.06, (hash('c' + h) - 0.5) * 0.12];
          if (s === dom) E.lag = 2 + Math.floor(hash('l' + h) * 3);
        }
        E.quieto[s] = 0; E.ult[s] = G;
      } else E.quieto[s]++;
      E.hist[s].unshift(G); if (E.hist[s].length > 6) E.hist[s].pop();
      crudo[s] = s === dom || P.taparseCara ? G : E.hist[s][Math.min(E.lag, E.hist[s].length - 1)];
    }
    // 2) ¿reposo o gesto de la coreografía?
    const rep = { 1: enReposo(crudo[1], sentado, acostado), [-1]: enReposo(crudo[-1], sentado, acostado) };
    for (const s of [1, -1]) if (P.mano?.[s]) rep[s] = { si: false, atras: 0 };   // P.mano: ese brazo lo ocupa la coreografía
    for (const s of [1, -1]) if (rep[s].atras && E.quieto[s] > 12) rep[s].atras = 0;   // una anticipación que se queda puesta ya no es anticipación
    // 3) gesto automático según el tono (o el que fuerce P.gesto)
    let gesto = null, gc = null;
    const forzado = !!P.gesto && P.gesto !== 'auto' && P.gesto !== 'ninguno';
    if (!acostado || P.gesto) {
      if (forzado) { gesto = P.gesto; gc = { a: -1e9, b: 1e9, h: hash(who + gesto) }; }
      else if (P.gesto !== false && P.gesto !== 'ninguno') {
        const tn = tonoEn(who, t);
        if (tn) { const h = hash(who + tn.id + tn.i); gesto = gestoDeTono(tn.tono, h, sentado); gc = { a: tn.a, b: tn.b, h }; }
      }
    }
    if (gesto && !GESTOS[gesto]) throw new Error(`Gesto desconocido «${gesto}» (usa ${Object.keys(GESTOS).join(', ')})`);
    let cuerpo = null;
    const objetivoGesto = {};
    if (gesto && !acostado) {
      let nombreG = gesto, g = GESTOS[gesto];
      const libres = [1, -1].filter(s => rep[s].si);
      if (libres.length < 2) {
        if (g.dos) { nombreG = g.solo; g = nombreG ? GESTOS[nombreG] : null; }
        if (g && !forzado && !DE_UNA_MANO.has(nombreG)) g = null;   // con un brazo ocupado, solo gestos discretos
      }
      if (g && libres.length) {
        cuerpo = g.cuerpo ?? null;
        const main = libres.includes(gc.h > 0.72 ? -dom : dom) ? (gc.h > 0.72 ? -dom : dom) : libres[0];
        const activo = t >= gc.a - 0.15 && t < gc.b + 0.12, antes = t >= gc.a - 0.32 && t < gc.a - 0.15;
        for (const s of libres) {
          const retraso = s === main ? 0 : 0.06 + 0.08 * gc.h;   // el segundo brazo acompaña con retraso
          const on = t >= gc.a - 0.15 + retraso && t < gc.b + 0.12 + retraso * 0.5;
          const ob = on ? g.brazos(R, s, { main, t, a: gc.a, env: envAt(who, t) }) : null;
          if (ob) objetivoGesto[s] = { ob, escala: s === main ? 1 : 0.92 };
          else if (antes && g.brazos(R, s, { main, t, a: gc.a, env: 0 })) objetivoGesto[s] = { atras: 0.2 };   // anticipación
        }
        if (!activo) cuerpo = null;
      }
    }
    // 4) objetivos finales por brazo → resortes (el hombro inicia; el codo y la muñeca siguen con retraso y se asientan)
    VISTOS.set(who, R);
    const libreEnReposo = (s) => rep[s].si && !objetivoGesto[s]?.ob;
    const nombre = poseReposo(R, P, sentado, libreEnReposo(1) !== libreEnReposo(-1));   // con un solo brazo libre, sin poses de dos manos
    const caminar = clamp(amp * 1.6, 0, 1);
    let hombros = cuerpo?.hombros ?? 0;
    if (cuerpo?.alivio) hombros = t < gc.a ? 0.03 : -0.04;   // inhala… y exhala: los hombros bajan
    const hy = sp(who + 'hombros', 1.6, 0.7).step(hombros, dt);
    for (const s of [1, -1]) {
      let G, muneca = 0, enGesto = false;
      const og = objetivoGesto[s];
      const mm = P.mano?.[s];
      if (mm) {   // P.mano = { 1: { punto: [x, y, z], polo, muneca } }: la palma a ese punto de la escena (IK)
        R.spine.updateWorldMatrix(true, false);
        G = sinAtravesar(R, s, ik(R, s, { en: 'mundo', p: mm.punto ?? mm, polo: mm.polo ?? [s * 0.6, -1, -0.2] })); muneca = mm.muneca ?? 0;
      } else if (P.taparseCara && TAPA[s]) { G = sinAtravesar(R, s, ik(R, s, TAPA_IK)); muneca = TAPA_IK.muneca; enGesto = true; }
      else if (og && og.ob) {
        G = og.ob.ang ? og.ob.ang.slice() : ik(R, s, og.ob); muneca = og.ob.muneca ?? 0; enGesto = true;
        if (og.escala !== 1) { G[0] *= og.escala; G[1] *= og.escala; }
        G = sinAtravesar(R, s, G);
      } else if (acostado && rep[s].si) {
        G = [-0.42, s * 0.1, -0.05, 0];
      } else if (rep[s].si) {
        let pose = REPOSO[nombre](R, s, P);
        if (caminar > 0) pose = mezclaPoses(R, s, pose, REPOSO[sentado ? 'muslos' : 'sueltos'](R, s, P), caminar);   // al caminar, los brazos se sueltan para balancearse
        G = ik(R, s, pose); muneca = pose.muneca ?? 0;
        const atras = rep[s].atras + (og?.atras ?? 0);
        if (atras) { G[0] += atras * 0.8; G[2] += atras * 0.3; }   // anticipación: un poco hacia atrás antes del gesto
      } else {
        const v = E.var[s];
        G = [crudo[s][0] + v[0], crudo[s][1] + v[1] * s, crudo[s][2] + v[2], crudo[s][3] ?? 0];
        muneca = crudo[s][2] * 0.3;
        if (!acostado) G = sinAtravesar(R, s, G);
      }
      if (ctx.desplome) {   // desplome (animHuman): los antebrazos sobre la superficie, a los lados de la cabeza
        const D = ik(R, s, { en: 'cabeza', p: [s * 0.5, 0.22, 0.12], polo: [s, 0.3, -0.6], muneca: 0.2 });
        for (let i = 0; i < 4; i++) G[i] = lerp(G[i] ?? 0, D[i], ctx.desplome);
        muneca = lerp(muneca, 0.2, ctx.desplome); enGesto = true;
      }
      const libre = rep[s].si && !enGesto;
      (R.brazosEstado ??= {})[s] = enGesto ? 'gesto' : rep[s].si ? (acostado ? 'acostado' : 'reposo') : 'coreografia';   // para las herramientas de revisión
      const arm = R.arms[s];
      arm.sh.rotation.order = 'XZY';
      arm.sh.position.y = 0.56 - tapa * 0.045 + hy;
      const swing = Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 0.45 * amp * sp(who + 'swk' + s, 3, 0.9).step(libre ? 1 : 0.3, dt);
      // (en el primer cuadro los resortes arrancan ya en su pose: nada de brazos que vienen de [0, 0, 0] atravesando el cuerpo)
      const shx = sp(who + 'shx' + s, 2.1, 0.55, G[0]).step(G[0], dt), shz = sp(who + 'shz' + s, 2.1, 0.55, G[1]).step(G[1], dt), tw = sp(who + 'tw' + s, 2.0, 0.62, G[3]).step(G[3], dt);
      const eh = E.elHist[s]; eh.unshift(G[2]); if (eh.length > 3) eh.pop();
      const elx = sp(who + 'el' + s, 2.0, 0.42, G[2]).step(eh[eh.length - 1], dt);    // el codo sigue al hombro con ~2 cuadros de retraso
      arm.sh.rotation.set(swing + shx, tw, s * (0.08 + 0.02 * Math.sin(t * 2.2)) + shz);
      arm.el.rotation.x = -0.25 * amp - 0.12 + elx;
      arm.wr.rotation.x = sp(who + 'wr' + s, 2.6, 0.38).step(muneca - SP[who + 'shx' + s].v * 0.05, dt);   // la mano se arrastra tantito
    }
    // lo que el gesto le hace al cuerpo (inclinar la cabeza, exhalar): animHuman lo suma en el cuadro siguiente
    const alivio = cuerpo?.alivio;
    return { tilt: sp(who + 'gtilt', 1.8, 0.7).step(cuerpo?.tilt ?? 0, dt), lean: sp(who + 'glean', 1.4, 0.7).step(alivio ? (t < gc.a ? -0.02 : 0.04) : 0, dt),
      nod: sp(who + 'gnod', 1.4, 0.7).step((alivio && t >= gc.a ? 0.06 : 0) + (cuerpo?.nod ?? 0), dt) };
  }
  return { animarBrazos, REPOSO, GESTOS, TONOS, tonoEn };
}
