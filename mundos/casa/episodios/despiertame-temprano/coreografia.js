// Coreografía de «Despiértame temprano» (mundo casa). Todo pasa en el dormitorio de los niños, de noche (dos escenas):
//   1 (01–04): a la hora de dormir. Los niños acostados con cara de sueño; Alexia (la del buró) programa la alarma «para
//      mañana temprano». En el buró, junto a ella, el reloj digital marca 9:30 y prende su campanita.
//   2 (05–13, después de un fundido): de madrugada. Close-up del reloj: 3:59 → 4:00 y arranca la alarma «bonita» (los dígitos
//      parpadean). La niña se sienta de golpe; otra vez el reloj, que pasa a 4:01 (ya pasó un minuto y no se calla), y los
//      papás entran en pijama por la puerta del pasillo, aturdidos. El niño, el único que pidió despertar, sigue dormido; con
//      el «¡NO!» se sienta, feliz, y la alarma se calla.
//   Remate: el reloj marca 4:02; el papá se tapa la cara, la mamá se deja caer sentada en la cama de la niña y la niña se
//   vuelve a dormir. Sin Claude.
// T('05') devuelve la línea 05 con sus tiempos: t0 (inicio del plano), aud (empieza la voz), end (termina la voz), t1 (fin del plano).
import { caminar, continuo } from '../../../../motor/fila.js';

// Rutas de los papás (coordenadas del cuarto, sin el desplazamiento x = 60): salen del pasillo, pasan frente a la cama de la
// niña y se quedan: el papá al frente, un poco a la izquierda (sin tapar al niño en los planos generales), y la mamá entre
// las camas, junto a la de la niña.
const RUTA_P = [[2.37, -3.7], [2.35, -2.6], [2.0, -0.75], [-0.25, -0.5]];
const RUTA_M = [[2.37, -3.7], [2.35, -2.6], [2.0, -0.75], [0.45, -0.75], [0.38, -1.45]];
const VEL = 1.55;
const largo = (ruta) => ruta.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ruta[i][0], p[1] - ruta[i][1]), 0);

// Los tiempos que también usa sonidos.mjs (todos salen de las líneas).
export function tiempos(T) {
  const ESC2 = T('05').t0;                         // corte a la madrugada (a la mitad del fundido de 1.2 s)
  const ALARMA = ESC2 + 1.15;                      // el reloj pasa de 3:59 a 4:00 y suena la alarma
  return {
    ESC2, ALARMA,
    ANCHO: ALARMA + 1.3,                           // corte del reloj al cuarto…
    SALTA: ALARMA + 1.65,                          // …y la niña se sienta de golpe
    RELOJ2: ALARMA + 3.05,                         // otra vez el reloj…
    MINUTO: ALARMA + 3.65,                         // …que pasa a 4:01
    ANCHO2: ALARMA + 4.55,                         // y el cuarto: entran los papás
    ENTRA_P: ALARMA + 3.2, ENTRA_M: ALARMA + 3.8,     // los papás salen del pasillo (antes no se ven)
    DESPIERTA: T('11a').end + 0.15,                // el niño se sienta (y la alarma se calla)
    REM: T('13').t1,                               // remate: corte al reloj (4:02)
    REM_ANCHO: T('13').t1 + 1.3,                   // y al cuarto
    CAMINO_P: largo(RUTA_P) / VEL, CAMINO_M: largo(RUTA_M) / VEL,   // lo que tarda cada uno en llegar a su lugar
  };
}

export default function coreografia(ctx) {
  const { THREE, LN, LINES, DUR, anim, cast, set } = ctx;
  const { ease, clamp, lerp, sp, kf, animHuman, animBocina } = anim;
  const { papa, mama, nino, nina, alexia, claude: cl } = cast;
  const V3 = (a) => new THREE.Vector3(...a);
  const T = (k) => LN[k];
  const yawTo2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const sayAt = (t) => LINES.find(l => !l.junto && t >= l.t0 && t < l.t1);
  const D = set.dormitorio;
  cl.root.visible = false;                         // Claude no sale en este episodio
  const TI = tiempos(T);
  const { ESC2, ALARMA, ANCHO, SALTA, RELOJ2, MINUTO, ANCHO2, ENTRA_P, ENTRA_M, DESPIERTA, REM, REM_ANCHO } = TI;
  const DUERME = { nino: T('04').end + 0.5, nina: T('02').end + 0.6 };   // escena 1: se quedan dormidos al terminar su línea

  // ---------- el cuarto (coordenadas del mundo: el dormitorio está en x = 60) ----------
  const OX = D.puntos.origen[0], W = (x, z) => [OX + x, z];
  const BURO = D.puntos.buro, ALTO_BURO = D.puntos.alturaBuro;
  const CAMA_N = D.camas.izquierda, CAMA_A = D.camas.derecha;
  const B = alexia.en('dormitorio'); B.root.position.set(BURO[0], ALTO_BURO, BURO[1]);
  const RELOJ = D.reloj.pantalla();
  // los papás: salen del pasillo, pasan frente a la cama de la niña y se quedan entre las camas
  const P_RUTA = RUTA_P.map(([x, z]) => W(x, z)), M_RUTA = RUTA_M.map(([x, z]) => W(x, z));
  const M_CAMA = W(0.74, -1.5);                    // remate: la mamá se sienta en la orilla de la cama de la niña
  const SIENTA_M = REM_ANCHO + 0.35, TAPA_P = REM_ANCHO + 0.2, DUERME_A = REM_ANCHO + 0.9;

  // La pijama no lleva cinturón (y acostados se asomaba por encima de la cobija): se oculta en los niños.
  for (const R of [nino, nina]) for (const m of R.spine.children) if (m.material?.color?.getHex?.() === R.o.belt && m.position.y === 0.02) m.visible = false;

  const H = (yaw0) => ({ phase: 0, yaw0, yaw: yaw0, look: yaw0 });
  const P = { papa: H(Math.PI), mama: H(Math.PI), nino: H(0), nina: H(0) };
  let frameNo = 0;

  // Centro de la cabeza de un humano (de pie, sentado o acostado), en coordenadas del mundo.
  const cabeza = (R) => { R.head.updateWorldMatrix(true, false); return R.head.localToWorld(new THREE.Vector3(0, 0.31, 0)); };
  const donde = (id) => id === 'alexia' ? BURO : (() => { const h = cabeza(cast[id]); return [h.x, h.z]; })();

  // La cobija de cada niño sigue su postura (acostado o sentado): se rehace solo cuando cambia de verdad.
  const cobija = { nino: null, nina: null };
  function taparA(id, R, cama, lean) {
    const q = Math.round(lean * 20) / 20;
    if (cobija[id] !== q) { cobija[id] = q; cama.tapar(R, q); }
  }

  function simulate(t, dt) {
    const esc2 = t >= ESC2;
    const l = sayAt(t), habla = l ? l.who : null;

    // ---------------- NIÑOS: acostados; en la escena 2 se sientan ----------------
    for (const [id, R, Pk, cama] of [['nino', nino, P.nino, CAMA_N], ['nina', nina, P.nina, CAMA_A]]) {
      Pk.acostado = cama; Pk.look = 0; Pk.arms = null; Pk.gesto = null;
      Pk.lid = 0; Pk.browY = 0; Pk.browTilt = 0; Pk.tilt = 0; Pk.smile = 0.3; Pk.nod = 0;
      let sentado = false;
      if (!esc2) Pk.cara = t < DUERME[id] ? 'sueno' : 'dormido';
      else if (id === 'nina') {
        sentado = t >= SALTA && t < DUERME_A;
        Pk.cara = !sentado ? 'dormido' : t < SALTA + 1.1 ? 'sorprendido' : 'sueno';
        if (sentado && t >= T('11c').aud - 0.15 && t < T('11c').end + 0.3) { Pk.cara = null; Pk.browTilt = -0.25; Pk.smile = -0.4; }
        const yo = donde('nina');
        if (sentado) Pk.look = habla && habla !== 'nina' ? yawTo2(yo, donde(habla)) : -0.35;
        if (sentado && t >= T('10').aud - 0.3 && t < DESPIERTA) Pk.look = yawTo2(yo, BURO);
      } else {   // el niño: dormido como tronco hasta el «¡NO!»; se sienta de golpe, feliz, y se estira
        sentado = t >= DESPIERTA;
        Pk.cara = !sentado ? 'dormido' : t < DESPIERTA + 0.5 ? 'sorprendido' : 'contento';
        if (sentado && t >= T('12').aud - 0.1 && t < T('12').end + 0.4) Pk.gesto = 'brazosArriba';
        if (sentado && t >= T('13').t0) Pk.look = yawTo2(donde('nino'), BURO);
        if (sentado) Pk.smile = 0.85;
        // «¡Buenos días!»: se estira con los brazos arriba (acostado no hay gestos automáticos: van con P.arms)
        const estira = (k) => kf(t, [[0, [-0.42, k * 0.1, 0]], [T('12').aud - 0.25, [-0.2, k * 0.2, -0.2]], [T('12').aud, [-2.85, k * 0.42, -0.25]], [T('12').end + 0.3, [-0.42, k * 0.1, 0]]]);
        if (sentado) Pk.arms = { 1: estira(1), [-1]: estira(-1) };
      }
      // sentarse en la cama: el torso sube rápido (de golpe) con un resorte; acostarse es más lento
      const lean = sp(id + 'sienta', sentado ? 5.5 : 2.2, sentado ? 0.5 : 0.8, 0.35).step(sentado ? 1.2 : 0.35, dt);
      Pk.lean = lean;
      taparA(id, R, cama, Math.min(lean, 0.75));
      if (!sentado) Pk.look = 0;   // acostado: la cabeza derecha sobre la almohada
      animHuman(R, id, t, dt, frameNo, Pk);
    }

    // ---------------- PAPÁ Y MAMÁ: solo en la escena 2 ----------------
    for (const [id, R, Pk, ruta, sale] of [['papa', papa, P.papa, P_RUTA, ENTRA_P], ['mama', mama, P.mama, M_RUTA, ENTRA_M]]) {
      R.root.visible = esc2 && t >= sale;   // hasta que salen, no están en el pasillo
      const c = caminar(ruta, sale, VEL, Math.max(t, 0));
      Pk.pos = c.pos;
      Pk.cara = null; Pk.taparseCara = null; Pk.sentado = null; Pk.sentar = null; Pk.arms = null; Pk.gesto = null; Pk.reposo = null;
      Pk.lid = 0; Pk.browY = 0; Pk.browTilt = 0; Pk.tilt = 0; Pk.nod = 0; Pk.lean = 0;
      const yo = c.pos;
      if (c.caminando) { Pk.yaw = c.rumbo; Pk.look = c.rumbo; }
      else {
        // de pie entre las camas: de tres cuartos a la cámara, mirando a quien habla (o a Alexia en el pleito)
        Pk.yaw = id === 'papa' ? 0.05 : 0.15;
        let a = habla && habla !== id ? donde(habla) : null;
        if (t >= T('10').aud - 0.3 && t < DESPIERTA) a = BURO;
        if (habla === id && id === 'mama' && l.id === '08') a = donde('papa');   // «¿Y él?»: le pregunta al papá y señala al niño
        if (t >= DESPIERTA && t < REM && !(habla && habla !== id)) a = donde('nino');
        Pk.look = a ? yawTo2(yo, a) : Pk.yaw;
      }
      if (!esc2) Pk.look = Pk.yaw;
      continuo(Pk);
      const grita = t >= T('11a').aud - 0.12 && t < T('11a').end + 0.35;
      if (id === 'papa') {
        Pk.cara = grita ? null : 'aturdido';
        if (grita) { Pk.browY = -0.03; Pk.browTilt = -0.3; Pk.smile = -0.5; }
        Pk.taparseCara = t >= TAPA_P;
        if (!c.caminando && t >= T('05').aud - 0.1 && t < T('05').end + 0.2) Pk.gesto = 'cabeza';   // «¿quién puso…?»: las manos a la cabeza
        if (t >= T('09').aud - 0.2 && t < T('09').end + 0.2) Pk.gesto = 'caidos';
      } else {
        Pk.cara = grita ? null : 'harto';
        if (grita) { Pk.browY = -0.03; Pk.browTilt = -0.3; Pk.smile = -0.5; }
        // «¿Y él?»: señala al niño con la mano izquierda
        Pk.arms = { [-1]: kf(t, [[0, [0, 0, 0]], [T('08').aud - 0.25, [0.25, -0.1, 0]], [T('08').aud - 0.05, [-1.25, -0.85, 0.05]], [T('08').end + 0.9, [0, 0, 0]]]) };
        if (t >= SIENTA_M) {   // se deja caer sentada en la orilla de la cama de la niña
          const k = ease(clamp((t - SIENTA_M) / 0.55, 0, 1));
          Pk.pos = [lerp(yo[0], M_CAMA[0], k), lerp(yo[1], M_CAMA[1], k)];
          Pk.sentado = 0.5; Pk.sentar = k; Pk.yaw = -0.9; Pk.look = -0.75; Pk.reposo = 'muslos'; Pk.lean = 0.12;
          Pk.cara = 'harto'; Pk.arms = null;
        }
      }
      animHuman(R, id, t, dt, frameNo, Pk);
    }

    // ---------------- ALEXIA (la del buró) ----------------
    const estado = kf(t, [[0, 'apagada'], [T('01').aud + 0.5, 'escuchando'], [T('03').t0 + 0.05, 'procesando'], [T('03').end + 0.05, 'feliz'],
      [T('04').end + 0.3, 'apagada'], [ALARMA, 'feliz'], [T('11a').aud, 'escuchando'], [DESPIERTA + 0.3, 'feliz']]);
    animBocina(B, 'alexia', t, dt, { estado });

    // ---------------- EL RELOJ ----------------
    const hora = kf(t, [[0, '9:30'], [ESC2, '3:59'], [ALARMA, '4:00'], [MINUTO, '4:01'], [REM, '4:02']]);
    D.reloj.mostrar(hora, { t, parpadea: t >= ALARMA && t < DESPIERTA, alarma: t >= T('03').end - 0.6 });
    frameNo++;
  }

  // ---------------- cámaras ----------------
  // Cámara frente a la cabeza de un adulto: a dist metros en la dirección yaw, un poco abajo de su cabeza.
  function frente(R, yaw, dist, side, camDy, lookDy, p, push = 0.04) {
    const h = cabeza(R), dir = V3([Math.sin(yaw), 0, Math.cos(yaw)]), sv = V3([dir.z, 0, -dir.x]);
    const pos = h.clone().addScaledVector(dir, dist * (1 - push * p)).addScaledVector(sv, side); pos.y = h.y + camDy;
    return [pos, h.clone().add(V3([0, lookDy, 0]))];
  }
  // Niño acostado: de tres cuartos y un poco desde arriba, desde el pasillo entre las camas.
  const acostadoCam = (R, lado) => (p) => { const h = cabeza(R); return [V3([h.x + lado * 0.75, h.y + 1.15, h.z + 2.2 - 0.08 * p]), h.clone().add(V3([0, -0.15, 0.35]))]; };
  // Niño sentado en la cama: a la altura de su cabeza, de tres cuartos, a ~2.6 m.
  const sentadoCam = (R, lado) => (p) => { const h = cabeza(R); return [V3([h.x + lado * 1.1, h.y + 0.05, h.z + 2.4 - 0.08 * p]), h.clone().add(V3([0, -0.12, 0]))]; };
  // Alexia y el reloj: close-up desde la altura del buró; la bocina a la derecha y el reloj a la izquierda.
  const buroCam = (p) => [V3([BURO[0] - 0.12, ALTO_BURO + 0.27, BURO[1] + 1.45 - 0.1 * p]), V3([BURO[0] - 0.12, ALTO_BURO + 0.0, BURO[1]])];
  // El reloj solo, bien de cerca.
  const relojCam = (p) => [V3([RELOJ[0] + 0.03, RELOJ[1] + 0.06, RELOJ[2] + 0.5 - 0.06 * p]), V3([RELOJ[0], RELOJ[1] - 0.02, RELOJ[2]])];
  const general = (p) => [V3([OX, 1.6, 5.0 - 0.3 * p]), V3([OX, 0.9, -1.6])];
  const SHOTS = [];
  const SH_ = (a, b, f, fov) => SHOTS.push({ a, b, f, fov });
  // --- escena 1: a la hora de dormir ---
  SH_(0, T('01').t0, general, 50);                                                          // el cuarto (título)
  SH_(T('01').t0, T('01').t1, acostadoCam(nino, 1), 40);
  SH_(T('02').t0, T('02').t1, acostadoCam(nina, -1), 40);
  SH_(T('03').t0, T('03').t1, buroCam, 40);                                                 // Alexia programa la alarma (el reloj: 9:30)
  SH_(T('04').t0, T('04').t1, acostadoCam(nino, 1), 40);
  SH_(T('04').t1, ESC2, general, 50);                                                       // los dos dormidos
  // --- escena 2: de madrugada ---
  SH_(ESC2, ANCHO, relojCam, 40);                                                           // 3:59 → 4:00
  SH_(ANCHO, RELOJ2, (p) => [V3([OX + 0.3, 1.6, 4.6 - 0.15 * p]), V3([OX + 0.35, 0.95, -1.5])], 52);   // la niña brinca
  SH_(RELOJ2, ANCHO2, relojCam, 40);                                                        // 4:00 → 4:01: y no se calla
  SH_(ANCHO2, T('05').aud - 0.15, (p) => [V3([OX + 0.3, 1.6, 4.45 - 0.15 * p]), V3([OX + 0.35, 0.95, -1.5])], 52);   // entran los papás
  SH_(T('05').aud - 0.15, T('05').t1, (p) => frente(papa, -0.45, 3.5, 0, -0.15, -0.3, p), 36);
  SH_(T('06').t0, T('06').t1, (p) => frente(mama, 0.3, 3.3, 0, -0.15, -0.3, p), 36);
  SH_(T('07').t0, T('07').t1, sentadoCam(nina, 1), 38);
  SH_(T('08').t0, T('08').t1, (p) => [V3([OX + 2.0, 1.45, 2.3 - 0.08 * p]), V3([OX - 0.02, 1.1, -1.3])], 50);   // la mamá pregunta; el papá y el niño, a la izquierda
  SH_(T('09').t0, T('09').t1, (p) => [V3([OX - 0.85, 1.3, 3.4 - 0.08 * p]), V3([OX - 0.3, 1.05, -1.3])], 52);   // el papá y, atrás, el niño dormido   // el papá y el niño dormido
  SH_(T('10').t0, T('10').t1, buroCam, 40);
  SH_(T('11a').t0, T('12').t0, (p) => [V3([OX + 2.4, 1.5, 2.5 - 0.1 * p]), V3([OX - 0.5, 0.9, -1.6])], 50);   // «¡NO!»: el niño se sienta de golpe
  SH_(T('12').t0, T('12').t1, sentadoCam(nino, -1), 38);
  SH_(T('13').t0, REM, buroCam, 40);
  // --- remate ---
  SH_(REM, REM_ANCHO, relojCam, 40);                                                        // 4:02
  SH_(REM_ANCHO, DUR + 1, general, 50);
  return { simulate, shots: SHOTS };
}
