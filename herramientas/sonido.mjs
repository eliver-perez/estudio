// Paso 2: genera por código el ambiente, los efectos y la música (sin derechos de terceros)
// y mezcla todo con las voces en build/<mundo>/<episodio>/mezcla.wav. La música baja sola cuando alguien habla.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { episodioDesdeArgs, ffmpeg, escribirWav, leerPCM, SR, RAIZ, rel } from './comun.mjs';
import { resolverEscenas } from '../motor/escenas.js';

// ---------- síntesis básica ----------
function rngSeed(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = rngSeed(7); const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
const noise = n => Float32Array.from({ length: n }, gauss);
function biquad(x, tipo, f, Q = 0.707) {  // RBJ: 'lp' | 'bp' | 'hp'
  const w = 2 * Math.PI * f / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * Q); let b0, b1, b2;
  if (tipo === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (tipo === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al; const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const norm = (x, g = 1) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return x.map(v => v / (m || 1) * g); };
function tono(f, d, onda = 'sine', vib = 0) {
  const n = Math.floor(d * SR), y = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const fr = (typeof f === 'function' ? f(i / SR) : f) * (1 + vib * Math.sin(2 * Math.PI * 6 * i / SR)); ph += 2 * Math.PI * fr / SR; const p = (ph / (2 * Math.PI)) % 1;
    y[i] = onda === 'sine' ? Math.sin(ph) : onda === 'square' ? Math.sign(Math.sin(ph)) * 0.6 : onda === 'saw' ? 2 * p - 1 : 2 * Math.abs(2 * p - 1) - 1; }
  return y;
}
const envolvente = (x, a = 0.005, r = 0.1) => { const n = x.length, na = Math.max(1, a * SR | 0), nr = Math.min(n, r * SR | 0); return x.map((v, i) => v * Math.min(1, i / na) * (i > n - nr ? (n - i) / nr : 1)); };
const decae = (x, k) => x.map((v, i) => v * Math.exp(-i / SR * k));
function poner(buf, s, t, g = 1) { const i0 = Math.floor(t * SR); for (let i = 0; i < s.length && i0 + i < buf.length; i++) if (i0 + i >= 0) buf[i0 + i] += s[i] * g; }
const concat = (arr) => { const n = arr.reduce((a, b) => a + b.length, 0), y = new Float32Array(n); let o = 0; for (const a of arr) { y.set(a, o); o += a.length; } return y; };

// ---------- efectos con nombre ----------
const EFECTOS = {
  paso: (g = 0.35) => norm(decae(biquad(biquad(noise(0.12 * SR | 0), 'hp', 300), 'lp', 4000), 35), g),
  whoosh: (d = 1.2) => { const x = biquad(noise(d * SR | 0), 'bp', 1100, 0.6); return norm(x.map((v, i) => v * Math.sin(Math.PI * i / x.length) ** 2)); },
  blip: (notas, d = 0.07, onda = 'square') => concat(notas.map(f => envolvente(tono(f, d, onda), 0.003, 0.02))),
  womp: () => decae(tono(t => 520 - 300 * t / 0.45, 0.45, 'tri'), 3),
  boing: () => decae(tono(t => 300 + 900 * Math.sqrt(t / 0.5), 0.5, 'sine'), 4),
  clank: () => norm(decae([523, 1371, 2210, 3020].map(f => tono(f, 0.5)).reduce((a, b) => a.map((v, i) => v + b[i])), 14)),
  pajaro: () => { const d = 0.09, j = (rnd() - 0.5) * 600; return tono(t => 3800 + 1400 * Math.sin(Math.PI * t / d) + j, d).map((v, i, a) => v * Math.sin(Math.PI * i / a.length)); },
  pitidoReversa: () => envolvente(tono(1040, 0.22, 'square'), 0.004, 0.02),
  trombonTriste: () => {
    const notas = [[311, 0.42], [294, 0.42], [277, 0.42], [262, 1.3]]; const out = new Float32Array(Math.ceil(3 * SR));
    notas.forEach(([f, d], k) => { let s = tono(f, d, 'saw', k === 3 ? 0.035 : 0.02); const s2 = tono(f * 2, d, 'saw'), s3 = tono(f * 3, d, 'saw'); s = s.map((v, i) => v + s2[i] / 2 + s3[i] / 3); poner(out, envolvente(biquad(s, 'lp', 1400), 0.03, 0.12), k * 0.45); });
    return norm(out);
  },
  destello: () => { const out = new Float32Array(SR); [1568, 2093, 2637, 3136].forEach((f, k) => poner(out, decae(tono(f, 0.6), 6), k * 0.07)); return norm(out); },
  // timbre de casa: ding (mi) – dong (do), campana con parciales inarmónicos
  timbre: () => {
    const out = new Float32Array(Math.ceil(2.4 * SR));
    const campana = (f) => [[1, 1, 2.2], [2.0, 0.45, 3.5], [2.76, 0.25, 5], [5.4, 0.08, 9]].map(([m, g, k]) => decae(tono(f * m, 1.8), k).map(v => v * g)).reduce((a, b) => a.map((v, i) => v + b[i]));
    poner(out, envolvente(campana(659.25), 0.004, 0.3), 0); poner(out, envolvente(campana(523.25), 0.004, 0.3), 0.5);
    return norm(out);
  },
  // golpes sordos de cartón: varias cajas que caen y se acomodan durante d segundos
  cajasCayendo: (d = 1.6) => {
    const out = new Float32Array(Math.ceil((d + 0.6) * SR)), n = Math.round(d * 9);
    for (let k = 0; k < n; k++) {
      const t = (k / n) * d + (rnd() - 0.5) * 0.08, g = 0.5 + rnd() * 0.5;
      const golpe = decae(biquad(noise(0.18 * SR | 0), 'lp', 260 + rnd() * 160), 22);
      const cuerpo = decae(tono(70 + rnd() * 50, 0.2), 18);
      const carton = decae(biquad(noise(0.08 * SR | 0), 'bp', 700 + rnd() * 500, 1.2), 45);
      poner(out, golpe.map((v, i) => v * 1.6 + cuerpo[i] * 0.9 + (carton[i] ?? 0) * 0.5), Math.max(0, t), g);
    }
    return norm(biquad(out, 'lp', 3000));
  },
  // Alexia empieza a escuchar: tono suave que sube
  alexiaEscucha: () => { const d = 0.42, x = tono(t => 520 + 420 * (t / d) ** 0.7, d), y = tono(t => 1040 + 840 * (t / d) ** 0.7, d); return norm(envolvente(x.map((v, i) => (v + y[i] * 0.25) * Math.sin(Math.PI * i / x.length)), 0.02, 0.1)); },
  // Alexia confirma: dos notas alegres hacia arriba
  alexiaConfirma: () => { const out = new Float32Array(Math.ceil(0.7 * SR)); [[784, 0], [1175, 0.13]].forEach(([f, t]) => { const a = tono(f, 0.4), b = tono(f * 2, 0.4, 'tri'); poner(out, decae(envolvente(a.map((v, i) => v + b[i] * 0.2), 0.005, 0.05), 7), t); }); return norm(out); },
  // un cojín que cae: golpe suave y sordo, de tela
  cojin: () => {
    const golpe = decae(biquad(noise(0.3 * SR | 0), 'lp', 420), 16), cuerpo = decae(tono(t => 95 - 30 * t, 0.3), 14), tela = decae(biquad(noise(0.3 * SR | 0), 'bp', 1800, 0.8), 30);
    return norm(golpe.map((v, i) => v * 1.4 + cuerpo[i] * 0.8 + tela[i] * 0.25));
  },
  // una cobija que se extiende y cae: roce de tela (d = duración)
  cobija: (d = 0.7) => {
    const n = d * SR | 0, x = biquad(biquad(noise(n), 'bp', 2200, 0.5), 'lp', 5000), r = biquad(noise(n), 'lp', 12);
    const rm = norm(r);
    return norm(x.map((v, i) => { const u = i / n; return v * Math.sin(Math.PI * Math.min(1, u * 1.6)) ** 2 * (1 - u * 0.5) * (0.6 + 0.4 * Math.abs(rm[i])); }));
  },
  // una caja de cartón que cae encima de algo
  caja: () => {
    const golpe = decae(biquad(noise(0.25 * SR | 0), 'lp', 330), 20), cuerpo = decae(tono(82, 0.25), 16), carton = decae(biquad(noise(0.12 * SR | 0), 'bp', 900, 1.2), 40);
    return norm(biquad(golpe.map((v, i) => v * 1.6 + cuerpo[i] * 0.9 + (carton[i] ?? 0) * 0.6), 'lp', 3000));
  },
  // apagador de luz: un clic seco
  apagador: () => {
    const clic = decae(biquad(noise(0.04 * SR | 0), 'hp', 2500), 260), cuerpo = decae(tono(1900, 0.04), 200);
    return norm(clic.map((v, i) => v + cuerpo[i] * 0.4));
  },
  // un aparato que se apaga: su zumbido baja de tono y se desvanece (d = duración; f = tono inicial, 140 por defecto: un
  // refri; más agudo, por ejemplo 420, para un aparato chico) y al final un clic muy suave
  apagarse: (d = 0.9, f = 140) => {
    const zumbido = tono(u => f * (1 - 0.65 * Math.min(1, u / d) ** 0.7), d, 'saw').map((v, i) => { const u = i / SR / d; return v * (1 - u) ** 1.6; });
    const y = biquad(biquad(zumbido, 'lp', f * 6), 'hp', 50), clic = decae(biquad(noise(0.03 * SR | 0), 'hp', 2000), 300);
    const out = new Float32Array(Math.ceil((d + 0.05) * SR)); poner(out, y, 0, 1); poner(out, clic, d - 0.02, 0.12);
    return norm(out);
  },
  // puerta de cuarto que se abre: el pestillo y un rechinido corto de bisagra (d = duración del rechinido)
  puerta: (d = 0.8) => {
    const out = new Float32Array(Math.ceil((d + 0.2) * SR));
    poner(out, decae(biquad(noise(0.05 * SR | 0), 'bp', 2600, 1.5), 140), 0, 0.8);                       // pestillo
    poner(out, decae(tono(1300, 0.05, 'square'), 120), 0.008, 0.15);
    const n = d * SR | 0, f = (t) => 380 + 260 * Math.sin(Math.PI * Math.min(1, t / d)) + 40 * Math.sin(t * 37);
    const rech = biquad(tono(f, d, 'saw'), 'bp', 1500, 2).map((v, i) => v * Math.sin(Math.PI * i / n) ** 1.5 * (0.6 + 0.4 * Math.sin(i / SR * 55)));
    poner(out, rech, 0.08, 0.35);
    return norm(out);
  },
  // beso de caricatura («¡muac!»): una succión que sube de tono con los labios y el «pop» al despegarse
  beso: () => {
    const out = new Float32Array(Math.ceil(0.45 * SR)), r = rngSeed(53), ruido = (n) => Float32Array.from({ length: n }, () => r() * 2 - 1);
    const d = 0.16, mm = tono(u => 260 + 520 * Math.min(1, u / d) ** 1.4, d, 'tri').map((v, i, x) => v * Math.sin(Math.PI * i / x.length) ** 1.2);
    const succion = biquad(ruido(d * SR | 0), 'bp', 1400, 2.5).map((v, i, x) => v * Math.sin(Math.PI * i / x.length) ** 2);
    poner(out, biquad(mm, 'lp', 2400), 0, 0.55); poner(out, succion, 0, 0.25);
    poner(out, decae(biquad(ruido(0.05 * SR | 0), 'bp', 900, 1.4), 120), d - 0.01, 1.0);              // «pop»
    poner(out, decae(tono(u => 700 - 900 * u, 0.06), 70), d - 0.01, 0.5);
    return norm(out);
  },
  // puerta que se cierra: el golpe sordo de la hoja contra el marco y el clic del pestillo
  portazo: () => {
    const out = new Float32Array(Math.ceil(0.6 * SR)), r = rngSeed(31), ruido = (n) => Float32Array.from({ length: n }, () => r() * 2 - 1);
    const golpe = decae(biquad(ruido(0.3 * SR | 0), 'lp', 260), 16), cuerpo = decae(tono(68, 0.3), 13), madera = decae(biquad(ruido(0.09 * SR | 0), 'bp', 700, 1.3), 45);
    poner(out, golpe, 0, 1.5); poner(out, cuerpo, 0, 0.9); poner(out, madera, 0, 0.5);
    poner(out, decae(biquad(ruido(0.03 * SR | 0), 'hp', 2400), 220), 0.045, 0.35);   // pestillo
    return norm(biquad(out, 'lp', 3500));
  },
  // llaves que tintinean en la mano (d = cuánto dura la sacudida): choques metálicos cortos y agudos, al azar pero fijos
  llaves: (d = 0.5) => {
    const out = new Float32Array(Math.ceil((d + 0.25) * SR)), r = rngSeed(Math.round(d * 1000) + 11);
    const choque = (f) => decae([1, 2.76, 4.07, 5.4].map((m, k) => tono(f * m * (1 + (r() - 0.5) * 0.04), 0.14).map(v => v / (k + 1))).reduce((a, b) => a.map((v, i) => v + b[i])), 34 + r() * 20);
    const n = Math.max(3, Math.round(d * 16));
    for (let i = 0; i < n; i++) poner(out, choque(1800 + r() * 1700), (i / n) * d + (r() - 0.5) * 0.03 + 0.015, 0.35 + r() * 0.65);
    return norm(biquad(out, 'hp', 1200));
  },
  // golpe musical corto de fiesta: «¡ta-dá!» de metales sintetizados, un «pop» y destellos (nada reconocible)
  fiesta: () => {
    const out = new Float32Array(Math.ceil(1.8 * SR));
    const metal = (notas, d) => { const s = notas.map(f => { const a = tono(f, d, 'saw', 0.012), b = tono(f * 1.003, d, 'saw'); return a.map((v, i) => v + b[i]); }).reduce((a, b) => a.map((v, i) => v + b[i]));
      const n = s.length; return envolvente(s.map((v, i) => v * (0.55 + 0.45 * Math.exp(-i / SR * 6))), 0.008, Math.min(0.25, d * 0.5)).map((v, i) => v * (1 - 0.35 * i / n)); };
    poner(out, biquad(metal([392, 494, 587], 0.13), 'lp', 3200), 0, 0.55);
    poner(out, biquad(metal([523, 659, 784, 1047], 0.95), 'lp', 3600), 0.16, 0.7);
    poner(out, decae(biquad(noise(0.2 * SR | 0), 'bp', 1200, 0.7), 30), 0.15, 0.6);                      // pop
    [2093, 2637, 3136, 3520, 4186].forEach((f, k) => poner(out, decae(tono(f, 0.5), 7), 0.2 + k * 0.06, 0.12));
    return norm(out);
  },
};

// ---------- efectos del mundo taquería (con su propio generador al azar: no cambian el sonido de los demás mundos) ----------
const rndT = rngSeed(91);
const ruidoT = n => Float32Array.from({ length: n }, () => (rndT() + rndT() + rndT() + rndT() - 2) * 1.2);
const sumar = (...xs) => { const n = Math.max(...xs.map(x => x.length)), y = new Float32Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
// motor de moto chica: armónicos de una diente de sierra con la velocidad f(t), filtrados, y algo de ruido de escape
function motorMoto(d, f, vol) {
  const n = d * SR | 0, base = tono(f, d, 'saw'), segundo = tono(t => f(t) * 2.01, d, 'saw'), escape = biquad(ruidoT(n), 'lp', 700);
  const pulso = tono(t => f(t) / 2, d, 'sine');
  return norm(biquad(base.map((v, i) => (v + segundo[i] * 0.4 + escape[i] * 0.35) * (0.75 + 0.25 * pulso[i]) * vol(i / SR)), 'lp', 1800));
}
// llamarada de caricatura (d segundos): rugido grave de fuego con crepitar; usa su propio azar
const rndF = rngSeed(173);
Object.assign(EFECTOS, {
  llamarada: (d = 1.2) => {
    const n = d * SR | 0, ruido = Float32Array.from({ length: n }, () => rndF() * 2 - 1);
    const env = (i) => { const u = i / n; return Math.min(1, u / 0.06) * (u > 0.7 ? (1 - u) / 0.3 : 1); };
    const rugido = biquad(biquad(ruido, 'lp', 900), 'hp', 70).map((v, i) => v * env(i) * (0.8 + 0.2 * Math.sin(i / SR * 40)));
    const silbido = biquad(Float32Array.from({ length: n }, () => rndF() * 2 - 1), 'bp', 2400, 0.8).map((v, i) => v * env(i) * 0.35);
    const crepita = new Float32Array(n);
    for (let t = 0.05; t < d - 0.1; t += 0.03 + rndF() * 0.09) poner(crepita, decae(biquad(Float32Array.from({ length: 0.02 * SR | 0 }, () => rndF() * 2 - 1), 'hp', 2500), 250), t, 0.25 + rndF() * 0.3);
    return norm(sumar(rugido, silbido, crepita));
  },
});
// camión de pasajeros que pasa sin detenerse y gran soplido de vapor; usan su propio azar
const rndC = rngSeed(211), ruidoC = n => Float32Array.from({ length: n }, () => (rndC() + rndC() + rndC() + rndC() - 2) * 1.2);
Object.assign(EFECTOS, {
  // camionPasa (d segundos; el camión pasa enfrente a la mitad): motor diésel grave que se acerca, el efecto Doppler al pasar
  // (el tono baja) y se aleja; con un traqueteo de carrocería
  camionPasa: (d = 6) => {
    const n = d * SR | 0, m = d / 2;
    const f = (t) => 46 * (t < m ? 1.06 : 0.92) + 4 * Math.sin(t * 1.3) - 5 * Math.tanh((t - m) * 3) * 0.6;
    const motor = tono(f, d, 'saw'), seg = tono(t => f(t) * 2.02, d, 'saw'), ruido = biquad(ruidoC(n), 'lp', 600), viento = biquad(ruidoC(n), 'bp', 900, 0.6);
    const vol = (i) => { const t = i / SR; return 1 / (1 + ((t - m) / (d * 0.18)) ** 2); };
    const brillo = biquad(motor.map((v, i) => (v * 0.5 + seg[i] * 0.25 + ruido[i] * 0.6) * vol(i)), 'lp', 700);
    const traq = new Float32Array(n);
    for (let t = 0.1; t < d - 0.2; t += 0.09 + rndC() * 0.12) poner(traq, decae(biquad(ruidoC(0.03 * SR | 0), 'bp', 300 + rndC() * 300, 2), 90), t, 0.3 * vol(t * SR | 0));
    return norm(sumar(brillo, viento.map((v, i) => v * 0.4 * vol(i)), traq));
  },
  // vapor (d segundos): un «pssshhh» grande de vapor que sale de golpe y se va apagando
  vapor: (d = 2.5) => {
    const n = d * SR | 0, x = biquad(biquad(ruidoC(n), 'hp', 1400), 'lp', 8000), cuerpo = biquad(ruidoC(n), 'bp', 600, 0.7);
    return norm(x.map((v, i) => { const u = i / n; return (v + cuerpo[i] * 0.4) * Math.min(1, u / 0.03) * Math.pow(1 - u, 1.6); }));
  },
});
Object.assign(EFECTOS, {
  // notificación de cada tablet de pedidos (i = 0, 1, 2): un sonido distinto por tablet, genérico
  tablet: (i = 0) => {
    const out = new Float32Array(Math.ceil(1.0 * SR));
    const nota = (f, t, d, onda, g) => poner(out, decae(envolvente(tono(f, d, onda), 0.004, 0.05), 6), t, g);
    if (i % 3 === 0) { nota(1047, 0, 0.35, 'sine', 0.8); nota(1568, 0.12, 0.45, 'sine', 0.8); nota(3136, 0.12, 0.3, 'sine', 0.15); }
    else if (i % 3 === 1) { nota(1319, 0, 0.18, 'tri', 0.7); nota(1047, 0.1, 0.18, 'tri', 0.7); nota(880, 0.2, 0.4, 'tri', 0.8); }
    else { nota(1760, 0, 0.12, 'square', 0.25); nota(1760, 0.16, 0.12, 'square', 0.25); nota(2349, 0.32, 0.3, 'square', 0.22); }
    return norm(out);
  },
  // moto que llega (d segundos): se acerca acelerando, baja la velocidad, se queda en ralentí y se apaga
  motoLlega: (d = 3) => motorMoto(d, t => { const u = t / d; return u < 0.55 ? 110 - 40 * u : u < 0.85 ? 88 - 120 * (u - 0.55) : 52; },
    t => { const u = t / d; return Math.min(1, 0.15 + u * 1.6) * (u > 0.9 ? (1 - u) / 0.1 : 1); }),
  // moto que se va: arranca en ralentí, acelera y se aleja
  motoSeVa: (d = 3) => motorMoto(d, t => { const u = t / d; return u < 0.15 ? 52 : 52 + 85 * Math.min(1, (u - 0.15) / 0.5); },
    t => { const u = t / d; return Math.min(1, t / 0.15) * (u < 0.4 ? 1 : Math.max(0, 1 - (u - 0.4) / 0.6) ** 1.5); }),
  // tapa de la vaporera: «clanc» metálico chico y un soplido de vapor
  tapaVaporera: () => {
    const metal = decae([880, 2340, 3710, 5120].map((f, k) => tono(f * (1 + rndT() * 0.01), 0.5).map(v => v / (k + 1))).reduce((a, b) => a.map((v, i) => v + b[i])), 18);
    const n = 1.1 * SR | 0, vap = biquad(biquad(ruidoT(n), 'hp', 1800), 'lp', 7000).map((v, i) => v * Math.sin(Math.PI * Math.min(1, i / n * 1.3)) ** 2 * (1 - i / n));
    const out = new Float32Array(n + SR * 0.1); poner(out, norm(metal), 0, 0.8); poner(out, norm(vap), 0.05, 0.45); return norm(out);
  },
  // charola de unicel sobre el mostrador: un «toc» hueco y ligero
  charola: () => norm(sumar(decae(biquad(ruidoT(0.08 * SR | 0), 'bp', 1400, 1.5), 55), decae(tono(520, 0.08), 60).map(v => v * 0.5), decae(biquad(ruidoT(0.05 * SR | 0), 'hp', 3000), 120).map(v => v * 0.3))),
  // salsa que se cae: la botella de plástico pega en el mostrador, «splash» y unas gotas
  salsa: () => {
    const out = new Float32Array(Math.ceil(1.6 * SR));
    poner(out, norm(decae(biquad(ruidoT(0.1 * SR | 0), 'bp', 800, 1.2), 40)), 0, 0.7);
    const n = 0.35 * SR | 0, splash = biquad(ruidoT(n), 'lp', 1500).map((v, i) => v * Math.exp(-i / SR * 9) * (1 + 0.6 * Math.sin(2 * Math.PI * (60 + 140 * i / n) * i / SR)));
    poner(out, norm(splash), 0.14, 0.8);
    for (const [t, f] of [[0.6, 900], [0.85, 760], [1.15, 1000]]) poner(out, decae(tono(x => f + 600 * Math.exp(-x * 40), 0.08), 45), t, 0.25);
    return norm(out);
  },
  // cabezazo cómico contra un mostrador de acero: golpe seco y grave, un «tonc» de madera y el metal que zumba tantito
  cabezazo: () => {
    const out = new Float32Array(Math.ceil(0.9 * SR));
    poner(out, norm(decae(biquad(ruidoT(0.2 * SR | 0), 'lp', 260), 28)), 0, 0.9);
    poner(out, norm(decae(tono(x => 150 - 50 * Math.min(1, x / 0.12), 0.25), 22)), 0, 0.8);
    poner(out, norm(decae(biquad(tono(410, 0.12, 'tri'), 'lp', 1600), 45)), 0.005, 0.35);
    poner(out, norm(decae([1180, 2870, 4210].map((f, k) => tono(f, 0.8).map(v => v / (k + 1))).reduce((a, b) => a.map((v, i) => v + b[i])), 9)), 0.01, 0.08);
    return norm(out);
  },
  // un taco carbonizado que cruje y se desmorona: dos o tres chasquidos secos y luego migajas que caen (tiquitiqui que se apaga)
  crujido: (d = 1.1) => {
    const r = rngSeed(613), rn = (n) => Float32Array.from({ length: n }, () => (r() + r() + r() + r() - 2) * 1.2);
    const out = new Float32Array(Math.ceil((d + 0.3) * SR));
    [[0, 1], [0.05, 0.75], [0.11, 0.55]].forEach(([t, g]) => {
      poner(out, decae(biquad(biquad(rn(0.05 * SR | 0), 'hp', 1800), 'bp', 3200, 0.9), 70), t, g);   // ¡crac!
      poner(out, decae(biquad(rn(0.03 * SR | 0), 'lp', 700), 90), t, g * 0.5);                         // el cuerpo del crujido
    });
    for (let k = 0; k < 70; k++) {   // migajas: chasquiditos que se van espaciando
      const u = Math.pow(r(), 1.6) * d, f = 2500 + r() * 3500;
      poner(out, decae(biquad(rn(0.008 * SR | 0), 'bp', f, 2), 400), 0.12 + u, (0.25 + r() * 0.35) * (1 - u / d * 0.7));
    }
    return norm(out);
  },
  // gis en el pizarrón durante d segundos: trazos cortos que raspan (ruido agudo con su golpecito al apoyar) y algún rechinido
  gis: (d = 2.5) => {
    const r = rngSeed(4271), rn = (n) => Float32Array.from({ length: n }, () => (r() + r() + r() + r() - 2) * 1.2);
    const out = new Float32Array(Math.ceil((d + 0.2) * SR));
    for (let t = 0.02; t < d - 0.08; ) {
      const L = 0.08 + r() * 0.22, n = L * SR | 0, f = 2600 + r() * 1800;
      const raspa = biquad(biquad(rn(n), 'bp', f, 1.4), 'hp', 1500);
      for (let i = 0; i < n; i++) { const u = i / n; raspa[i] *= Math.min(1, u * 12) * Math.min(1, (1 - u) * 6) * (0.75 + 0.25 * Math.sin(2 * Math.PI * (18 + r() * 0.3) * i / SR)); }
      poner(out, raspa, t, 0.55 + r() * 0.35);
      poner(out, decae(biquad(rn(0.012 * SR | 0), 'bp', 1200, 1.2), 260), t, 0.6);                          // tac: apoya el gis
      if (r() < 0.18) { const fr = 3100 + r() * 900; poner(out, envolvente(tono(t2 => fr + 140 * Math.sin(2 * Math.PI * 9 * t2), Math.min(L, 0.12), 'tri'), 0.01, 0.04), t + 0.02, 0.12); }   // rechinido
      t += L + 0.04 + r() * 0.12;
    }
    return norm(out);
  },
  // tacos quemándose en la plancha: chisporroteo fuerte durante d segundos
  chisporroteo: (d = 1.5) => {
    const n = d * SR | 0, x = biquad(ruidoT(n), 'hp', 2500), out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = x[i] * 0.25 * Math.sin(Math.PI * i / n);
    for (let k = 0; k < d * 70; k++) poner(out, decae(biquad(ruidoT(0.01 * SR | 0), 'hp', 3000), 300), rndT() * d, 0.4 + rndT() * 0.6);
    return norm(out);
  },
});

// ---------- ambiente ----------
function ambienteObra(N, DUR, { reversa = [] } = {}) {
  const amb = new Float32Array(N);
  const viento = biquad(noise(N), 'lp', 500); const vm = norm(viento);
  for (let i = 0; i < N; i++) { const t = i / SR; amb[i] += vm[i] * 0.06 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.07 * t + 1) * Math.sin(2 * Math.PI * 0.023 * t)); }
  const ruido = norm(biquad(noise(N), 'lp', 260));
  for (let i = 0; i < N; i++) { const t = i / SR; let e = 0; [31, 62, 93, 124, 186].forEach((f, k) => e += Math.sin(2 * Math.PI * f * t + k) / (k + 1)); amb[i] += (e * (1 + 0.25 * Math.sin(2 * Math.PI * 7.5 * t)) / 2.2 + ruido[i] * 0.5) * 0.03; }
  for (const t0 of reversa) for (let k = 0; k < 4; k++) poner(amb, EFECTOS.pitidoReversa(), t0 + k * 0.48, 0.035);
  for (let t0 = 3; t0 < DUR; t0 += 3.7) poner(amb, EFECTOS.clank(), t0 + (rnd() - 0.5) * 1.6, 0.015 + rnd() * 0.015);
  for (let t0 = 5; t0 < DUR; t0 += 6.3) { const tt = t0 + (rnd() - 0.5) * 2; const n = 2 + Math.floor(rnd() * 2); for (let k = 0; k < n; k++) poner(amb, EFECTOS.pajaro(), tt + k * 0.14, 0.02); }
  return amb;
}
// Sala de casa: refrigerador muy bajo, tic-tac de reloj lejano, autos ocasionales por la ventana y pajaritos muy bajos.
function ambienteCasa(N, DUR, { pajaros = true } = {}) {
  const amb = new Float32Array(N);
  const zumbido = norm(biquad(noise(N), 'lp', 140));
  for (let i = 0; i < N; i++) { const t = i / SR; amb[i] += (Math.sin(2 * Math.PI * 60 * t) * 0.5 + Math.sin(2 * Math.PI * 120 * t) * 0.3 + Math.sin(2 * Math.PI * 180 * t) * 0.1 + zumbido[i] * 0.6) * 0.008 * (0.9 + 0.1 * Math.sin(2 * Math.PI * 0.05 * t)); }
  const tic = (f) => norm(decae(biquad(noise(0.03 * SR | 0), 'bp', f, 4), 160));
  const tics = [biquad(tic(3400), 'lp', 2500), biquad(tic(2700), 'lp', 2500)];
  for (let t0 = 0.3, k = 0; t0 < DUR; t0 += 1, k++) poner(amb, tics[k % 2], t0, 0.03);
  for (let t0 = 4 + rnd() * 3; t0 < DUR; t0 += 8 + rnd() * 6) {   // un auto que pasa afuera
    const d = 2.6 + rnd(), x = biquad(biquad(noise(d * SR | 0), 'lp', 650), 'hp', 70), n = x.length;
    poner(amb, norm(x.map((v, i) => v * Math.sin(Math.PI * i / n) ** 3)), t0, 0.035);
  }
  if (pajaros) for (let t0 = 3; t0 < DUR; t0 += 5.5 + rnd() * 3) { const n = 2 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) poner(amb, EFECTOS.pajaro(), t0 + k * 0.15, 0.007); }
  return amb;
}
// Cuarto de noche: casi silencio (un rumor muy bajo de la casa) y grillos afuera, lejos.
function ambienteNoche(N, DUR) {
  const amb = new Float32Array(N);
  const rumor = norm(biquad(noise(N), 'lp', 180));
  for (let i = 0; i < N; i++) amb[i] += rumor[i] * 0.005;
  ponerGrillos(amb, DUR, 1);
  return amb;
}
// Grillos afuera, lejos (vol: 1 = los del cuarto de noche)
function ponerGrillos(amb, DUR, vol) {
  const grillo = (f) => { const d = 0.15; return tono(f, d).map((v, i, a) => v * Math.max(0, Math.sin(2 * Math.PI * 26 * i / SR)) ** 2 * Math.sin(Math.PI * i / a.length)); };
  for (const [f, cada, g] of [[4300, 0.8, 0.018], [4750, 1.07, 0.012], [3900, 1.33, 0.008]]) {
    const s = biquad(grillo(f), 'lp', 6000);
    for (let t0 = rnd() * cada; t0 < DUR; t0 += cada * (0.9 + rnd() * 0.2)) poner(amb, s, t0, g * vol * (0.7 + rnd() * 0.3));
  }
}
// Sala al anochecer: la casa tranquila (refrigerador, reloj, algún auto lejano), sin pajaritos y con grillos muy lejos.
function ambienteAnochecer(N, DUR) {
  const amb = ambienteCasa(N, DUR, { pajaros: false });
  ponerGrillos(amb, DUR, 0.45);
  return amb;
}
// Calle de la taquería: tráfico lejano, autos y algún tráiler que pasa, pájaros, el siseo de la vaporera y el chisporroteo
// de la plancha. Con lluvia: lluvia pareja, gotas, autos sobre piso mojado y sin pájaros.
function ambienteCalle(N, DUR, { lluvia = false } = {}) {
  const amb = new Float32Array(N), r = rngSeed(lluvia ? 57 : 43);
  const rumor = norm(biquad(biquad(ruidoT(N), 'lp', 220), 'hp', 35));
  for (let i = 0; i < N; i++) { const t = i / SR; amb[i] += rumor[i] * 0.025 * (0.8 + 0.2 * Math.sin(2 * Math.PI * 0.05 * t) * Math.sin(2 * Math.PI * 0.031 * t + 1)); }
  const auto = (d, corte) => { const x = biquad(biquad(ruidoT(d * SR | 0), 'lp', corte), 'hp', 60), n = x.length; return norm(x.map((v, i) => v * Math.sin(Math.PI * i / n) ** 3)); };
  for (let t0 = 1 + r() * 3; t0 < DUR; t0 += 5 + r() * 5) poner(amb, auto(2.4 + r() * 1.4, lluvia ? 2600 : 900), t0, lluvia ? 0.05 : 0.04);
  for (let t0 = 6 + r() * 6; t0 < DUR; t0 += 16 + r() * 10) {   // un tráiler que pasa: motor grave y, a veces, el soplido de los frenos de aire
    const d = 4.5, n = d * SR | 0, motor = tono(t => 48 + 6 * Math.sin(t * 0.8), d, 'saw'), ruido = biquad(ruidoT(n), 'lp', 400);
    poner(amb, norm(biquad(motor.map((v, i) => (v * 0.6 + ruido[i]) * Math.sin(Math.PI * i / n) ** 2), 'lp', 500)), t0, 0.07);
    if (r() < 0.5) poner(amb, norm(biquad(ruidoT(0.7 * SR | 0), 'hp', 2500).map((v, i, a) => v * Math.exp(-i / SR * 5) * Math.min(1, i / 400))), t0 + 2 + r(), 0.02);
  }
  if (!lluvia) for (let t0 = 2; t0 < DUR; t0 += 4.5 + r() * 3) { const n = 2 + Math.floor(r() * 3); for (let k = 0; k < n; k++) poner(amb, EFECTOS.pajaro(), t0 + k * 0.15, 0.009); }
  const vapor = norm(biquad(biquad(ruidoT(N), 'bp', 3800, 0.7), 'lp', 7000)), chis = norm(biquad(ruidoT(N), 'hp', 3500));
  for (let i = 0; i < N; i++) { const t = i / SR; amb[i] += vapor[i] * 0.006 * (0.8 + 0.2 * Math.sin(t * 1.3)) + chis[i] * 0.003 * (0.6 + 0.4 * Math.abs(Math.sin(t * 7.1) * Math.sin(t * 3.3))); }
  const chispa = norm(decae(biquad(ruidoT(0.01 * SR | 0), 'hp', 3200), 300));
  for (let t0 = 0; t0 < DUR; t0 += 0.03 + r() * 0.2) poner(amb, chispa, t0, 0.004 + r() * 0.006);
  if (lluvia) {
    const ll = norm(biquad(biquad(ruidoT(N), 'hp', 700), 'lp', 9000)), grave = norm(biquad(ruidoT(N), 'lp', 500));
    for (let i = 0; i < N; i++) { const t = i / SR; amb[i] += ll[i] * 0.07 * (0.9 + 0.1 * Math.sin(t * 0.4)) + grave[i] * 0.025; }
    const gota = (f) => decae(tono(x => f + 900 * Math.exp(-x * 60), 0.05), 70);
    for (let t0 = 0; t0 < DUR; t0 += 0.05 + r() * 0.25) poner(amb, gota(700 + r() * 1500), t0, 0.006 + r() * 0.01);
    if (DUR > 8) { const d = 4, n = d * SR | 0; poner(amb, norm(biquad(ruidoT(n), 'lp', 120).map((v, i) => v * Math.exp(-i / SR * 1.1) * Math.min(1, i / (0.3 * SR)))), DUR * 0.55, 0.06); }   // trueno lejano
  }
  return amb;
}
// ---------- música: cuerdas punteadas (Karplus-Strong), C-Am-F-G ----------
function musica(N, DUR, dips = [], silencios = []) {
  const m = new Float32Array(N), bpm = 104, beat = 60 / bpm, nota = k => 440 * 2 ** ((k - 69) / 12);
  const cache = {};
  const pluck = (k, d) => cache[k + '_' + d] ??= (() => { const f = nota(k), n = d * SR | 0, p = Math.round(SR / f), b = Float32Array.from({ length: p }, () => rnd() * 2 - 1), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { y[i] = b[i % p]; b[i % p] = 0.5 * (b[i % p] + b[(i + 1) % p]) * 0.995; } return y; })();
  const prog = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const mel = [72, 76, 79, 76, 74, 72, 74, 76, 72, 69, 72, 76, 77, 76, 74, 71];
  for (let tb = 0.3, bar = 0; tb < DUR - 1; tb += 4 * beat, bar++) {
    const ch = prog[bar % 4]; poner(m, pluck(ch[0] - 12, 0.9), tb, 0.5);
    for (let k = 0; k < 4; k++) poner(m, pluck(ch[k % 3] + (k % 2 ? 12 : 0), 0.4), tb + k * beat + (k % 2 ? beat / 2 : 0), 0.22);
    for (let k = 0; k < 4; k++) poner(m, pluck(mel[(bar * 4 + k) % mel.length], 0.45), tb + k * beat, 0.3);
  }
  const out = norm(m, 0.3);
  for (let i = 0; i < N; i++) { const t = i / SR; let g = Math.min(1, t / 0.8, (DUR - t) / 1.2); for (const [a, b] of dips) { const k = t < a - 0.2 || t > b + 0.4 ? 1 : t < a + 0.6 ? 1 - 0.75 * (t - a + 0.2) / 0.8 : t < b - 0.2 ? 0.25 : 0.25 + 0.75 * (t - b + 0.2) / 0.6; g *= Math.max(0.25, Math.min(1, k)); }
    for (const [a, b] of silencios) g *= Math.min(1, Math.max(0, (a - t) / 0.5) + Math.max(0, (t - b) / 0.5));   // silencio total (baja en 0.5 s y sube en 0.5 s)
    out[i] *= Math.max(0, g); }
  return out;
}
// Cumbia norteña (música del mundo taquería: mundo.json → "musica": "cumbia"): instrumental, original y sintetizada —
// acordeón (dos lengüetas desafinadas con vibrato: acordes a contratiempo y una melodía sencilla), bajo (tónica y quinta) y
// güiro (largo-corto-corto) — filtrada como un radio chico dentro del puesto y con poco volumen. Usa su propio azar.
function musicaCumbia(N, DUR, dips = [], silencios = [], { volumen = 0.55 } = {}) {
  const r = rngSeed(301), m = new Float32Array(N), bpm = 94, beat = 60 / bpm, nota = k => 440 * 2 ** ((k - 69) / 12);
  const acordeon = (k, d, g = 1) => {   // dos lengüetas un poco desafinadas (el «trémolo» del acordeón) y su fuelle
    const f = nota(k), a = tono(t => f * (1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t)), d, 'saw'), b = tono(f * 1.007, d, 'square'), c = tono(f * 2, d, 'saw');
    return envolvente(a.map((v, i) => (v * 0.5 + b[i] * 0.35 + c[i] * 0.15) * g), 0.012, Math.min(0.08, d * 0.4));
  };
  const bajo = (k, d) => envolvente(decae(tono(nota(k), d, 'tri'), 3), 0.006, 0.05).map(v => v * 1.2);
  const guiro = (d) => { const n = d * SR | 0, x = biquad(Float32Array.from({ length: n }, () => r() * 2 - 1), 'bp', 3200, 1.1); return x.map((v, i) => v * (0.6 + 0.4 * Math.sign(Math.sin(2 * Math.PI * 38 * i / SR))) * Math.sin(Math.PI * i / n)); };
  // progresión típica: I – V7 – V7 – I (dos compases cada uno), en sol mayor
  const prog = [[55, [67, 71, 74]], [62, [66, 69, 72]], [62, [66, 69, 72]], [55, [67, 71, 74]], [60, [64, 67, 72]], [55, [67, 71, 74]], [62, [66, 69, 72]], [55, [67, 71, 74]]];
  const mel = [79, 78, 79, 81, 83, 81, 79, 78, 76, 78, 79, 76, 74, 76, 78, 79];
  for (let tb = 0.2, bar = 0; tb < DUR - 0.5; tb += 4 * beat, bar++) {
    const [raiz, ac] = prog[bar % prog.length];
    poner(m, bajo(raiz - 12, beat * 0.9), tb, 0.55); poner(m, bajo(raiz - 5, beat * 0.9), tb + 2 * beat, 0.5);       // tónica en el 1, quinta en el 3
    poner(m, bajo(raiz - 12, beat * 0.45), tb + 3.5 * beat, 0.35);
    for (let k = 0; k < 4; k++) for (const n of ac) poner(m, acordeon(n, beat * 0.32, 0.22), tb + (k + 0.5) * beat, 1);    // acordes a contratiempo
    for (let k = 0; k < 4; k++) { const n = mel[(bar * 4 + k) % mel.length]; if ((bar + k) % 3 !== 2) poner(m, acordeon(n, beat * 0.85, 0.3), tb + k * beat, 1); }
    for (let k = 0; k < 4; k++) { poner(m, guiro(beat * 0.45), tb + k * beat, 0.12); poner(m, guiro(beat * 0.15), tb + (k + 0.5) * beat, 0.09); poner(m, guiro(beat * 0.15), tb + (k + 0.75) * beat, 0.08); }
  }
  // radio chico: banda angosta, un poco saturado
  const radio = biquad(biquad(m, 'hp', 380), 'lp', 2600).map(v => Math.tanh(v * 1.6));
  const out = norm(radio, 0.3 * volumen);
  for (let i = 0; i < N; i++) { const t = i / SR; let g = Math.min(1, t / 0.8, (DUR - t) / 1.2); for (const [a, b] of dips) { const k = t < a - 0.2 || t > b + 0.4 ? 1 : t < a + 0.6 ? 1 - 0.75 * (t - a + 0.2) / 0.8 : t < b - 0.2 ? 0.25 : 0.25 + 0.75 * (t - b + 0.2) / 0.6; g *= Math.max(0.25, Math.min(1, k)); }
    for (const [a, b] of silencios) g *= Math.min(1, Math.max(0, (a - t) / 0.5) + Math.max(0, (t - b) / 0.5));
    out[i] *= Math.max(0, g); }
  return out;
}
// Música de archivo (mundo.json → "musica": { "archivo", "radio", "volumen" }): un fragmento de la pista desde el segundo
// «desde» (episodio.json → "musicaDesde"), con fundido de entrada y de salida; si el episodio dura más que lo que queda de la
// pista, se desvanece antes de que se acabe (nunca se corta en seco). Con "radio": true suena como un radio chico (banda angosta
// y un poco saturado). Entra a la mezcla igual que la otra música: se agacha bajo las voces.
async function musicaArchivo(N, DUR, { archivo, radio = false, volumen = 0.5 }, desde = 0, dips = [], silencios = []) {
  const f = path.join(RAIZ, archivo);
  if (!fs.existsSync(f)) throw new Error(`No encuentro la música del mundo: ${archivo}`);
  const buf = await ffmpeg(['-ss', String(desde), '-t', String(DUR + 1), '-i', f, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'], { capturar: true });
  const i16 = new Int16Array(buf.buffer, buf.byteOffset, buf.length >> 1);
  let x = Float32Array.from(i16, v => v / 32768);
  if (radio) x = biquad(biquad(x, 'hp', 250), 'lp', 4200).map(v => Math.tanh(v * 1.3));   // radio chico, pero sin apagarla
  const out = norm(x, 0.3 * volumen), M = out.length, hay = M / SR;   // hay: cuántos segundos quedan de la pista
  const res = new Float32Array(N);
  for (let i = 0; i < N && i < M; i++) {
    const t = i / SR;
    let g = Math.min(1, t / 1.5, (DUR - t) / 2.0, (hay - t) / 2.5);   // fundidos: entra, sale al final del episodio o antes de que se acabe la pista
    for (const [a, b] of dips) { const k = t < a - 0.2 || t > b + 0.4 ? 1 : t < a + 0.6 ? 1 - 0.75 * (t - a + 0.2) / 0.8 : t < b - 0.2 ? 0.25 : 0.25 + 0.75 * (t - b + 0.2) / 0.6; g *= Math.max(0.25, Math.min(1, k)); }
    for (const [a, b] of silencios) g *= Math.min(1, Math.max(0, (a - t) / 0.5) + Math.max(0, (t - b) / 0.5));
    res[i] = out[i] * Math.max(0, g);
  }
  return res;
}
// Música de fiesta (opcional, plan.fiesta = { desde, volumen }): un ritmo alegre y suave desde «desde» hasta el final:
// bajo que rebota, acordes a contratiempo, palmas y platillo cerrado. Usa su propio azar (no cambia el resto del sonido).
function musicaFiesta(N, DUR, { desde = 0, volumen = 0.22 } = {}) {
  const r = rngSeed(29), m = new Float32Array(N), bpm = 124, beat = 60 / bpm, nota = k => 440 * 2 ** ((k - 69) / 12);
  const prog = [[48, [60, 64, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]], [43, [59, 62, 67]]];   // C – Am – F – G
  const bajo = (k, d) => decae(envolvente(biquad(tono(nota(k), d, 'tri'), 'lp', 600), 0.005, 0.05), 3);
  const acorde = (ks, d) => biquad(ks.map(k => tono(nota(k), d, 'square')).reduce((a, b) => a.map((v, i) => v + b[i])), 'lp', 1800).map((v, i, a) => v * Math.exp(-i / SR * 9) * Math.min(1, i / 90));
  const palma = () => decae(biquad(Float32Array.from({ length: 0.12 * SR | 0 }, () => (r() + r() + r() + r() - 2) * 1.2), 'bp', 1400, 1.1), 28);
  const plat = () => decae(biquad(Float32Array.from({ length: 0.06 * SR | 0 }, () => r() * 2 - 1), 'hp', 7000), 70);
  const mel = [72, 74, 76, 79, 76, 74, 72, 74, 76, 76, 74, 72, 74, 71, 72, 74];
  for (let tb = desde, bar = 0; tb < DUR; tb += 4 * beat, bar++) {
    const [b, ch] = prog[bar % 4];
    for (let k = 0; k < 4; k++) {
      const tk = tb + k * beat;
      poner(m, bajo(b + (k % 2 ? 12 : 0), beat * 0.9), tk, 0.55);
      poner(m, acorde(ch, beat * 0.45), tk + beat / 2, 0.16);
      poner(m, plat(), tk + beat / 2, 0.12);
      if (k % 2) poner(m, palma(), tk, 0.35);
      poner(m, decae(envolvente(tono(nota(mel[(bar * 4 + k) % mel.length]), beat * 0.8, 'tri'), 0.01, 0.08), 4), tk, 0.18);
    }
  }
  const out = norm(m, volumen);
  for (let i = 0; i < N; i++) { const t = i / SR; out[i] *= Math.max(0, Math.min(1, (t - desde) / 0.8, (DUR - t) / 1.2)); }
  return out;
}

// ---------- tele (opcional) ----------
// Un programa inventado: dos voces ininteligibles que se turnan (pulsos de voz con formantes que cambian por sílaba),
// risas grabadas de vez en cuando y una música de fondo suave. Nada reconocible. Usa su propio azar, así que no cambia
// el resto del sonido del episodio.
function teleSonido(N, DUR) {
  const r = rngSeed(11), voz = new Float32Array(N), risas = new Float32Array(N), mus = new Float32Array(N);
  const VOCALES = [[800, 1200], [500, 1900], [320, 2300], [520, 900], [360, 800]];
  for (let k = 0, t = 0.1; t < DUR; k++) {   // frases de 1.2–3 s, alternando un locutor grave y uno agudo
    const f0 = k % 2 ? 205 : 118, fin = Math.min(DUR, t + 1.2 + r() * 1.8);
    for (let ts = t; ts < fin; ) {
      const d = 0.12 + r() * 0.14, [F1, F2] = VOCALES[Math.floor(r() * 5)], sube = (r() - 0.5) * 0.3;
      const src = tono(u => f0 * (1 + sube * u / d) * (1 + 0.03 * Math.sin(u * 31)), d, 'saw');
      const y1 = biquad(src, 'bp', F1, 4), y2 = biquad(src, 'bp', F2, 5), y = y1.map((v, i) => v + y2[i] * 0.6);
      poner(voz, envolvente(y, 0.015, 0.05), ts, 0.6 + r() * 0.4);
      ts += d + (r() < 0.15 ? 0.12 : 0.01);
    }
    t = fin + 0.15 + r() * 0.4;
  }
  for (let t = 2 + r() * 3; t < DUR - 1; t += 5 + r() * 4) {   // risas grabadas: muchas personas, «ja ja ja» de 1–1.8 s
    const d = 1 + r() * 0.8;
    for (let p = 0; p < 14; p++) {
      const o = r() * 0.3, f = 900 + r() * 700, ritmo = 4.5 + r() * 1.5, n = Math.floor((d - o) * SR);
      const ruido = Float32Array.from({ length: n }, () => (r() + r() + r() + r() - 2) * 1.2);
      const ja = biquad(ruido, 'bp', f, 2).map((v, i) => { const u = i / SR; return v * Math.max(0, Math.sin(2 * Math.PI * ritmo * u)) ** 2 * Math.sin(Math.PI * i / n); });
      poner(risas, ja, t + o, 0.5 + r() * 0.5);
    }
  }
  const acordes = [[220, 277, 330], [196, 247, 294], [175, 220, 262], [196, 247, 330]];   // música de fondo: acordes suaves
  for (let t = 0, k = 0; t < DUR; t += 2, k++) for (const f of acordes[k % 4]) poner(mus, envolvente(tono(f, 2.1), 0.3, 0.4), t, 0.2);
  const v = norm(voz, 1), ri = norm(risas, 0.55), m = norm(biquad(mus, 'lp', 1500), 0.22);
  return norm(Float32Array.from({ length: N }, (_, i) => v[i] + ri[i] + m[i]), 1);
}
// plan.tele = { volumen, amortiguado, volumenAmortiguado, bajoVoz, bajoSusurro, susurros: [ids] }: la tele suena todo el
// episodio; baja sola bajo cualquier diálogo (más bajo los susurros) y desde «amortiguado» (segundos) queda con pasa-bajos y
// más baja, como si quien ve también trajera audífonos. hasta (opcional, segundos): ahí se corta en seco (la tele se apaga).
function capaTele(cfg, N, DUR, lineas) {
  const x = teleSonido(N, DUR), sordo = biquad(biquad(x, 'lp', 420), 'lp', 420);
  const objetivo = new Float32Array(N).fill(1);
  for (const l of lineas) {
    const bajo = (cfg.susurros ?? []).includes(l.id) ? (cfg.bajoSusurro ?? 0.12) : (cfg.bajoVoz ?? 0.35);
    for (let i = Math.max(0, Math.floor((l.aud - 0.15) * SR)); i < Math.min(N, Math.ceil((l.end + 0.1) * SR)); i++) objetivo[i] = Math.min(objetivo[i], bajo);
  }
  const out = new Float32Array(N), ta = cfg.amortiguado ?? Infinity, hasta = cfg.hasta ?? Infinity; let g = 1;
  for (let i = 0; i < N; i++) {
    const t = i / SR, c = objetivo[i] < g ? 1 / (0.08 * SR) : 1 / (0.35 * SR);   // baja rápido y sube despacio
    g += (objetivo[i] - g) * Math.min(1, c * 5);
    const k = Math.min(1, Math.max(0, (t - ta) / 0.4)), vol = (cfg.volumen ?? 0.3) * (1 - k) + (cfg.volumenAmortiguado ?? 0.12) * k;
    out[i] = t >= hasta ? 0 : (x[i] * (1 - k) + sordo[i] * 2.2 * k) * vol * g * Math.min(1, t / 0.3, (DUR - t) / 0.6, (hasta - t) / 0.01);
  }
  return out;
}

// ---------- alarma (opcional) ----------
// Un despertador «bonito»: una melodía de cajita musical (inventada; láminas de metal con parciales inarmónicos que se
// apagan rápido) en loop, aguda y a todo volumen, con pitidos de despertador encima («bip-bip-bip-bip» cada compás).
// Sale de una bocina chica (banda angosta). Sin azar: no cambia el resto del sonido.
function alarmaSonido(N, desde, hasta) {
  const out = new Float32Array(N), nota = k => 440 * 2 ** ((k - 69) / 12);
  const lamina = (f, d = 0.9) => {
    const n = d * SR | 0, y = new Float32Array(n);
    for (const [m, g, k] of [[1, 1, 3.2], [2.0, 0.18, 6], [5.4, 0.12, 14], [8.9, 0.05, 22]]) for (let i = 0; i < n; i++) y[i] += Math.sin(2 * Math.PI * f * m * i / SR) * g * Math.exp(-i / SR * k);
    return envolvente(y, 0.002, 0.05);
  };
  const MELODIA = [84, 88, 91, 96, 93, 91, 88, 91, 89, 86, 89, 93, 91, 88, 84, 86];   // inventada (do mayor), una nota cada 0.2 s
  const PASO = 0.2, COMPAS = MELODIA.length * PASO, cache = {};
  for (let t = desde, k = 0; t < hasta; t += PASO, k++) {
    const m = MELODIA[k % MELODIA.length];
    poner(out, cache[m] ??= lamina(nota(m)), t, 0.55);
    if (k % 4 === 0) poner(out, cache[m - 24] ??= lamina(nota(m - 24), 0.6), t, 0.3);   // bajo de la cajita
  }
  const bip = envolvente(tono(2050, 0.07, 'square'), 0.003, 0.015);
  for (let t = desde + COMPAS / 2; t < hasta; t += COMPAS / 2) for (let j = 0; j < 4; j++) poner(out, bip, t + j * 0.12, 0.22);
  return norm(biquad(biquad(out, 'hp', 300), 'lp', 7000), 1);
}
// plan.alarma = { desde, hasta, volumen (0.3), bajoVoz (0.3) }: suena de desde a hasta (se corta en seco) y baja sola bajo
// cualquier diálogo, como la tele.
function capaAlarma(cfg, N, DUR, lineas) {
  const desde = cfg.desde ?? 0, hasta = Math.min(cfg.hasta ?? DUR, DUR), x = alarmaSonido(N, desde, hasta);
  const objetivo = new Float32Array(N).fill(1);
  for (const l of lineas) for (let i = Math.max(0, Math.floor((l.aud - 0.15) * SR)); i < Math.min(N, Math.ceil((l.end + 0.1) * SR)); i++) objetivo[i] = cfg.bajoVoz ?? 0.3;
  const out = new Float32Array(N); let g = 1;
  for (let i = 0; i < N; i++) {
    const t = i / SR, c = objetivo[i] < g ? 1 / (0.08 * SR) : 1 / (0.35 * SR);
    g += (objetivo[i] - g) * Math.min(1, c * 5);
    out[i] = t < desde || t >= hasta ? 0 : x[i] * (cfg.volumen ?? 0.3) * g * Math.min(1, (hasta - t) / 0.01);
  }
  return out;
}

// ---------- telenovela (opcional) ----------
// Una telenovela inventada saliendo de una tele chica: música de suspenso (cuerdas graves sostenidas, trémolo, un pulso de
// timbal y un golpe en cada cambio de plano, cada 3.1 s como en la imagen) y voces ininteligibles de él y de ella (frases con
// pausas, suspiros y subidas de tono dramáticas). Nada reconocible. golpes: [segundos] para un «¡tan tan taaan!» fuerte.
// Sale filtrada como bocina de tele. Usa su propio azar: no cambia el resto del sonido.
function telenovelaSonido(N, DUR, desde, golpes = []) {
  const r = rngSeed(77), nota = k => 440 * 2 ** ((k - 69) / 12);
  const mus = new Float32Array(N), voz = new Float32Array(N), rn = (n) => Float32Array.from({ length: n }, () => (r() + r() + r() + r() - 2) * 1.2);
  const ACORDES = [[45, 48, 52], [41, 45, 48], [44, 47, 50], [45, 48, 52, 56]];   // la menor, fa, sol# disminuido, la menor con séptima mayor (suspenso)
  const DUR_P = 3.1;
  for (let k = 0, t = desde; t < DUR; k++, t += DUR_P) {
    const d = Math.min(DUR_P + 0.6, DUR - t + 0.1); if (d <= 0.05) break;
    for (const n of ACORDES[k % 4]) {   // cuerdas: dos sierras desafinadas, filtradas, que crecen y se apagan
      const a = tono(u => nota(n) * (1 + 0.003 * Math.sin(u * 5.5)), d, 'saw'), b = tono(nota(n) * 1.004, d, 'saw');
      poner(mus, envolvente(biquad(a.map((v, i) => (v + b[i]) * 0.5), 'lp', 900), 0.8, 0.6), t, 0.2);
    }
    const trem = tono(nota(ACORDES[k % 4][2] + 12), d, 'saw');   // trémolo agudo
    poner(mus, envolvente(biquad(trem, 'lp', 2400).map((v, i) => v * (0.55 + 0.45 * Math.sin(2 * Math.PI * 9 * i / SR))), 0.4, 0.5), t, 0.07);
    poner(mus, decae(tono(u => 62 - 14 * Math.min(1, u / 0.3), 0.9), 5), t, 0.5);   // timbal en el corte
    for (let p = 1; p < 4; p++) poner(mus, decae(tono(55, 0.35), 9), t + p * 0.78, 0.16);   // pulso de suspenso
  }
  for (const g of golpes) for (const [dt, n, dd] of [[0, 45, 0.5], [0.42, 45, 0.5], [0.84, 44, 2.6]]) {   // ¡tan, tan, taaan!
    const st = tono(nota(n - 12), dd, 'saw'), br = tono(nota(n), dd, 'saw'), b2 = tono(nota(n + 3), dd, 'saw');
    poner(mus, envolvente(biquad(st.map((v, i) => v + br[i] * 0.7 + b2[i] * 0.5), 'lp', 1600), 0.01, Math.min(0.9, dd * 0.6)), g + dt, 0.55);
    poner(mus, decae(tono(u => 70 - 25 * Math.min(1, u / 0.2), 1.2), 3.5), g + dt, 0.9);
  }
  // voces: frases de 0.8–2.2 s con pausas largas; él grave y ella aguda; a veces un suspiro (aire) o un grito ahogado
  const VOCALES = [[750, 1150], [480, 1850], [330, 2250], [520, 880], [380, 780]];
  for (let k = 0, t = desde + 0.5; t < DUR; k++) {
    const ella = k % 2 === 1, f0 = ella ? 225 : 112, fin = Math.min(DUR, t + 0.8 + r() * 1.4), sube = r() < 0.35;
    for (let ts = t; ts < fin; ) {
      const d = 0.16 + r() * 0.2, [F1, F2] = VOCALES[Math.floor(r() * 5)], drama = sube ? 1 + 0.35 * (ts - t) / (fin - t) : 1;
      const src = tono(u => f0 * drama * (1 + 0.05 * Math.sin(u * 34)) * (1 - 0.12 * u / d), d, 'saw');
      const y1 = biquad(src, 'bp', F1, 4), y2 = biquad(src, 'bp', F2 * (ella ? 1.15 : 1), 5);
      poner(voz, envolvente(y1.map((v, i) => v + y2[i] * 0.6), 0.03, 0.08), ts, 0.5 + r() * 0.5);
      ts += d + (r() < 0.2 ? 0.25 : 0.02);
    }
    if (r() < 0.3) poner(voz, envolvente(biquad(rn(0.5 * SR | 0), 'bp', ella ? 1400 : 900, 1.2), 0.15, 0.3), fin + 0.05, 0.35);   // suspiro
    t = fin + 0.6 + r() * 1.0;
  }
  const x = new Float32Array(N), v = norm(voz, 0.55), m = norm(mus, 0.75);
  for (let i = 0; i < N; i++) x[i] = m[i] + v[i];
  return biquad(biquad(x, 'hp', 220), 'lp', 4800).map(u => Math.tanh(u * 1.4) * 0.8);   // bocina chica de tele
}
// La telenovela desde archivos del proyecto (plan.telenovela.archivo y .golpe, rutas desde la raíz): el fondo se repite con un
// cruce de 1 s hasta el final y, en cada golpe, baja y entra el golpe. Sale filtrada como bocina de tele, igual que la sintetizada.
async function telenovelaDeArchivo(N, DUR, desde, golpes, archivo, golpe) {
  const leer = async (f) => { const a = path.join(RAIZ, f); if (!fs.existsSync(a)) throw new Error(`No encuentro el audio de la telenovela: ${f}`); return leerPCM(a); };
  const fondo = norm(await leer(archivo), 1), x = new Float32Array(N), L = fondo.length, X = SR;   // X: cruce de 1 s
  for (let t0 = Math.floor(desde * SR); t0 < N; t0 += L - X)
    for (let i = 0; i < L && t0 + i < N; i++) x[t0 + i] += fondo[i] * Math.min(1, t0 === Math.floor(desde * SR) ? 1 : i / X, (L - i) / X);
  if (golpe && golpes.length) {
    const g = norm(await leer(golpe), 1);
    for (const tg of golpes) { const i0 = Math.floor(tg * SR);
      for (let i = Math.max(0, i0 - 0.1 * SR); i < N; i++) x[i] *= Math.max(0.4, 1 - 0.6 * Math.min(1, (i - i0 + 0.1 * SR) / (0.1 * SR)));   // el fondo baja bajo el golpe
      for (let i = 0; i < g.length && i0 + i < N; i++) x[i0 + i] += g[i]; }
  }
  return norm(biquad(biquad(norm(x, 0.9), 'hp', 200), 'lp', 5200).map(u => Math.tanh(u * 1.2)), 0.8);   // bocina chica de tele
}
// plan.telenovela = { desde, volumen, curva: [[t, nivel], …], golpes: [t], bajoVoz, archivo, golpe }: la telenovela suena desde
// «desde» con el nivel de la curva (0–1, por el volumen) y baja sola bajo cualquier diálogo (a bajoVoz; rápido al bajar, lento al
// subir). Con «archivo» (y «golpe»), usa esos audios del proyecto en lugar de la telenovela sintetizada.
async function capaTelenovela(cfg, N, DUR, lineas) {
  const x = cfg.archivo ? await telenovelaDeArchivo(N, DUR, cfg.desde ?? 0, cfg.golpes ?? [], cfg.archivo, cfg.golpe) : telenovelaSonido(N, DUR, cfg.desde ?? 0, cfg.golpes ?? []);
  const objetivo = new Float32Array(N).fill(1);
  for (const l of lineas) for (let i = Math.max(0, Math.floor((l.aud - 0.15) * SR)); i < Math.min(N, Math.ceil((l.end + 0.1) * SR)); i++) objetivo[i] = cfg.bajoVoz ?? 0.3;
  const curva = cfg.curva ?? [[0, 1]], nivel = (t) => { if (t <= curva[0][0]) return curva[0][1]; for (let k = 1; k < curva.length; k++) if (t < curva[k][0]) { const [a, va] = curva[k - 1], [b, vb] = curva[k]; return va + (vb - va) * (t - a) / (b - a); } return curva.at(-1)[1]; };
  const out = new Float32Array(N); let g = 1;
  for (let i = 0; i < N; i++) {
    const t = i / SR, c = objetivo[i] < g ? 1 / (0.08 * SR) : 1 / (0.45 * SR);
    g += (objetivo[i] - g) * Math.min(1, c * 5);
    out[i] = x[i] * (cfg.volumen ?? 0.3) * nivel(t) * g * Math.min(1, Math.max(0, (t - (cfg.desde ?? 0)) / 0.25), (DUR - t) / 0.4);
  }
  return out;
}
// plan.plancha = [[t, nivel], …] (opcional): la plancha chisporrotea con esa fuerza (0 nada, 1 tacos quemándose): un siseo
// y chasquidos que se hacen más fuertes y más seguidos. Usa su propio azar.
function capaPlancha(curva, N, DUR) {
  const r = rngSeed(97), out = new Float32Array(N);
  const nivel = (t) => { if (t <= curva[0][0]) return curva[0][1]; for (let k = 1; k < curva.length; k++) if (t < curva[k][0]) { const [a, va] = curva[k - 1], [b, vb] = curva[k]; return va + (vb - va) * (t - a) / (b - a); } return curva.at(-1)[1]; };
  const siseo = norm(biquad(biquad(Float32Array.from({ length: N }, () => r() * 2 - 1), 'hp', 3000), 'lp', 9000));
  for (let i = 0; i < N; i++) { const t = i / SR, k = nivel(t); out[i] = siseo[i] * 0.035 * k * (0.75 + 0.25 * Math.sin(t * 5.3) * Math.sin(t * 2.1)); }
  const chispa = (f) => decae(biquad(Float32Array.from({ length: 0.012 * SR | 0 }, () => r() * 2 - 1), 'bp', f, 1.5), 260);
  for (let t = 0; t < DUR; ) { const k = nivel(t); if (k > 0.02) poner(out, chispa(2500 + r() * 4000), t, (0.04 + r() * 0.08) * k); t += k > 0.02 ? (0.02 + r() * 0.12) / (0.3 + k) : 0.1; }
  return out;
}

// plan.estadio = { desde, hasta, volumen, curva: [[t, nivel], …], bajoVoz } (opcional): un partido en la tele, oído en el cuarto:
// el murmullo de una multitud de estadio, muy bajo (como se oye de verdad en una transmisión), con oleadas lentas; la curva
// (0–1, por el volumen; 2–3 para una ovación) lo sube en una jugada. En «hasta» se corta en seco (la tele se apaga). Sale
// filtrado como bocina de tele y baja un poco bajo los diálogos. Usa su propio azar.
function capaEstadio(cfg, N, DUR, lineas) {
  const r = rngSeed(131), desde = cfg.desde ?? 0, hasta = Math.min(DUR, cfg.hasta ?? DUR);
  const ruido = () => Float32Array.from({ length: N }, () => r() * 2 - 1);
  const masa = biquad(biquad(ruido(), 'bp', 650, 0.6), 'lp', 2600), aire = biquad(ruido(), 'bp', 1800, 1.2);
  const voces = new Float32Array(N);   // gritos sueltos de la tribuna, lejanos e ininteligibles
  for (let t = desde; t < hasta; t += 0.25 + r() * 0.9) {
    const d = 0.25 + r() * 0.5, f0 = 160 + r() * 220, f1 = 500 + r() * 700;
    const src = tono(u => f0 * (1 + 0.15 * Math.sin(u * 9)), d, 'saw');
    poner(voces, envolvente(biquad(src, 'bp', f1, 3), 0.06, 0.15), t, 0.08 + r() * 0.12);
  }
  const x = new Float32Array(N), m = norm(masa, 1), a = norm(aire, 0.35), v = norm(voces, 0.5);
  for (let i = 0; i < N; i++) { const t = i / SR, ola = 0.8 + 0.12 * Math.sin(t * 0.37) + 0.08 * Math.sin(t * 1.13 + 1);
    x[i] = (m[i] + a[i]) * ola + v[i]; }
  const y = norm(biquad(biquad(x, 'hp', 240), 'lp', 4200), 0.8);   // bocina chica de tele
  const curva = cfg.curva ?? [[0, 1]], nivel = (t) => { if (t <= curva[0][0]) return curva[0][1]; for (let k = 1; k < curva.length; k++) if (t < curva[k][0]) { const [p, vp] = curva[k - 1], [q, vq] = curva[k]; return vp + (vq - vp) * (t - p) / (q - p); } return curva.at(-1)[1]; };
  const objetivo = new Float32Array(N).fill(1);
  for (const l of lineas) for (let i = Math.max(0, Math.floor((l.aud - 0.15) * SR)); i < Math.min(N, Math.ceil((l.end + 0.1) * SR)); i++) objetivo[i] = cfg.bajoVoz ?? 0.6;
  const out = new Float32Array(N); let g = 1;
  for (let i = 0; i < N; i++) {
    const t = i / SR; if (t < desde || t >= hasta) continue;
    g += (objetivo[i] - g) * Math.min(1, (objetivo[i] < g ? 1 / (0.1 * SR) : 1 / (0.5 * SR)) * 5);
    out[i] = y[i] * (cfg.volumen ?? 0.05) * nivel(t) * g * Math.min(1, (t - desde) / 0.4, (hasta - t) / 0.006);
  }
  return out;
}

// Ambiente de un lugar a una hora, según mundo.json → lugares.<lugar>.ambiente (texto, o { hora: ambiente }).
function ambienteDeLugar(ficha, lugar, hora) {
  const L = ficha?.lugares?.[lugar];
  if (!L) throw new Error(`mundo.json no tiene el lugar «${lugar}» (lugares.${lugar}), que pide una escena del episodio`);
  const h = hora ?? L.horas?.[0];
  const a = L.ambiente;
  if (typeof a === 'string') return a;
  if (a && typeof a === 'object') { if (a[h]) return a[h]; throw new Error(`mundo.json: lugares.${lugar}.ambiente no dice qué ambiente usar de ${h}`); }
  throw new Error(`mundo.json: falta lugares.${lugar}.ambiente`);
}

export async function sonido({ dir, build, datos }) {
  const TL = JSON.parse(fs.readFileSync(path.join(build, 'timeline.json'), 'utf8'));
  const DUR = TL.dur, N = Math.ceil(DUR * SR), T = id => TL.lines.find(l => l.id === id);
  const plan = (await import(pathToFileURL(path.join(dir, 'sonidos.mjs')).href)).default(T, DUR, TL.lines);
  // ambiente: 'obra' (viento, maquinaria, pájaros, pitidos de reversa), 'casa' (sala), 'noche' (cuarto de noche con grillos) o 'ninguno'
  const AMBIENTES = {
    obra: () => ambienteObra(N, DUR, plan),
    casa: () => ambienteCasa(N, DUR),
    noche: () => ambienteNoche(N, DUR),
    anochecer: () => ambienteAnochecer(N, DUR),
    calle: () => ambienteCalle(N, DUR),
    calleLluvia: () => ambienteCalle(N, DUR, { lluvia: true }),
    ninguno: () => new Float32Array(N),
    // aquí se agregan ambientes de otros mundos, por ejemplo 'oficina'
  };
  const epi = datos ?? JSON.parse(fs.readFileSync(path.join(dir, 'episodio.json'), 'utf8'));
  const ESC = resolverEscenas(epi, Object.fromEntries(TL.lines.map(l => [l.id, l])));
  let amb;
  if (!ESC) {
    const ambiente = plan.ambiente ?? 'ninguno';
    if (!AMBIENTES[ambiente]) throw new Error(`Ambiente desconocido: «${ambiente}». Opciones: ${Object.keys(AMBIENTES).join(', ')}`);
    amb = AMBIENTES[ambiente]();
  } else {
    // Con escenas, cada tramo lleva el ambiente de su lugar (o el que diga la escena). En un fundido el ambiente baja con
    // la imagen y sube con la siguiente; en un corte directo se cruzan en 0.05 s.
    if (plan.ambiente) console.log(`Aviso: el episodio tiene escenas; el ambiente sale de cada lugar (se ignora ambiente: '${plan.ambiente}' de sonidos.mjs).`);
    const ficha = JSON.parse(fs.readFileSync(path.join(dir, '..', '..', 'mundo.json'), 'utf8'));
    amb = new Float32Array(N); const hechos = {};
    ESC.forEach((e, k) => {
      const nombre = e.ambiente ?? ambienteDeLugar(ficha, e.lugar, e.hora);
      if (!AMBIENTES[nombre]) throw new Error(`Ambiente desconocido: «${nombre}» (escena ${k + 1}). Opciones: ${Object.keys(AMBIENTES).join(', ')}`);
      const fuente = hechos[nombre] ??= AMBIENTES[nombre]();
      const sig = ESC[k + 1], a = e.t, b = sig ? sig.t : DUR;
      const sube = k ? Math.max(0.05, e.fundido / 2) : 0, baja = sig ? Math.max(0.05, sig.fundido / 2) : 0;
      for (let i = Math.floor(a * SR); i < Math.min(N, Math.ceil(b * SR)); i++) {
        const t = i / SR; let g = 1;
        if (sube && t < a + sube) g = (t - a) / sube;
        if (baja && t > b - baja) g = Math.min(g, (b - t) / baja);
        amb[i] += fuente[i] * Math.max(0, g);
      }
    });
  }
  if (plan.tele) { const tv = capaTele(plan.tele, N, DUR, TL.lines); for (let i = 0; i < N; i++) amb[i] += tv[i]; }
  if (plan.telenovela) { const tv = await capaTelenovela(plan.telenovela, N, DUR, TL.lines); for (let i = 0; i < N; i++) amb[i] += tv[i]; }
  if (plan.plancha) { const pl = capaPlancha(plan.plancha, N, DUR); for (let i = 0; i < N; i++) amb[i] += pl[i]; }
  if (plan.estadio) { const es = capaEstadio(plan.estadio, N, DUR, TL.lines); for (let i = 0; i < N; i++) amb[i] += es[i]; }
  if (plan.alarma) { const al = capaAlarma(plan.alarma, N, DUR, TL.lines); for (let i = 0; i < N; i++) amb[i] += al[i]; }
  const sfx = new Float32Array(N);
  // pasos del mundo (opcional, mundo.json → "pasos": { "volumen", "pasabajos" }): por ejemplo, en la calle casi no se oyen
  const pasosMundo = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, '..', '..', 'mundo.json'), 'utf8')).pasos; } catch { return undefined; } })();
  const paso = (c) => { let x = c.lejos ? biquad(EFECTOS.paso(c.gain ?? 0.35), 'lp', 900) : EFECTOS.paso(c.gain ?? 0.35);   // lejos: pasos detrás de una pared (en otro cuarto)
    if (pasosMundo) { if (pasosMundo.pasabajos) x = biquad(x, 'lp', pasosMundo.pasabajos); x = x.map(v => v * (pasosMundo.volumen ?? 1)); }
    return x; };
  for (const c of plan.efectos || []) {
    if (c.tipo === 'pasos') for (let t = c.desde; t < c.hasta; t += c.cada ?? 0.42) poner(sfx, paso(c), t);
    else if (c.tipo === 'zumbido') {  // hover hum of Claude: base level + louder segments while flying
      const hum = norm(Float32Array.from({ length: N }, (_, i) => { const t = i / SR; return (Math.sin(2 * Math.PI * 180 * t) * 0.5 + Math.sin(2 * Math.PI * 360 * t) * 0.25) * (1 + 0.1 * Math.sin(2 * Math.PI * 3 * t)); }));
      const nz = norm(biquad(noise(N), 'lp', 900), 0.4);
      for (let i = 0; i < N; i++) { const t = i / SR; const presente = Math.min(1, Math.max(0, (t - c.desde) / 0.5)); let vuelo = 0; for (const [a, b] of c.vuelos || []) vuelo = Math.max(vuelo, Math.min(1, (t - a) / 0.4, (b - t) / 0.5)); sfx[i] += (hum[i] + nz[i]) * (0.012 * presente + 0.05 * Math.max(0, vuelo)); }
    }
    else if (c.tipo === 'blip') poner(sfx, EFECTOS.blip(c.notas, c.d ?? 0.07, c.onda ?? 'square'), c.t, c.gain ?? 0.1);
    else if (c.tipo === 'tablet') poner(sfx, EFECTOS.tablet(c.i ?? 0), c.t, c.gain ?? 0.15);   // la tablet i (0, 1 o 2), cada una con su sonido
    else if (EFECTOS[c.tipo]) poner(sfx, c.tipo === 'apagarse' ? EFECTOS.apagarse(c.d, c.f) : EFECTOS[c.tipo](c.d), c.t, c.gain ?? 0.15);
    else console.warn('Efecto desconocido:', c.tipo);
  }
  // la música del mundo (mundo.json → "musica"): sin ese campo, la de siempre (cuerdas punteadas)
  const fichaMusica = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, '..', '..', 'mundo.json'), 'utf8')).musica; } catch { return undefined; } })();
  // (texto "cumbia": la cumbia sintetizada; objeto con "archivo": un fragmento de esa pista desde episodio.json → "musicaDesde")
  const mus = plan.musica === false ? new Float32Array(N)
    : fichaMusica?.archivo ? await musicaArchivo(N, DUR, fichaMusica, epi.musicaDesde ?? 0, plan.bajarMusica || [], plan.silencioMusica || [])
    : fichaMusica === 'cumbia' ? musicaCumbia(N, DUR, plan.bajarMusica || [], plan.silencioMusica || [])
    : plan.silencioMusica ? musica(N, DUR, plan.bajarMusica || [], plan.silencioMusica) : musica(N, DUR, plan.bajarMusica || []);
  if (plan.fiesta) { const f = musicaFiesta(N, DUR, plan.fiesta); for (let i = 0; i < N; i++) mus[i] += f[i]; }
  escribirWav(path.join(build, 'ambiente.wav'), amb); escribirWav(path.join(build, 'efectos.wav'), sfx); escribirWav(path.join(build, 'musica.wav'), mus);
  // voces + mezcla. El tinte de cada voz depende del tipo de personaje en el elenco del mundo:
  // Claude lleva un tinte electrónico ligero; una bocina suena a bocina (banda angosta, resonancia y un eco muy corto).
  const { ELENCO = {} } = await import(pathToFileURL(path.join(dir, '..', '..', 'elenco.js')).href).catch(() => ({}));
  const TINTES = {
    claude: ',asetrate=44100*1.04,aresample=44100,aecho=0.8:0.6:18:0.25,highpass=f=150',
    bocina: ',highpass=f=320,lowpass=f=5200,equalizer=f=2400:t=q:w=1.1:g=6,equalizer=f=700:t=q:w=1:g=-3,aecho=0.7:0.45:7:0.2,volume=1.25',
    // tele: la voz sale de la bocina chica de una tele en el cuarto (un narrador, un locutor); se usa con tinte: 'tele' en el elenco
    tele: ',highpass=f=280,lowpass=f=4300,equalizer=f=1700:t=q:w=1:g=4,aecho=0.8:0.5:23:0.18,volume=0.6',
  };
  // fueraDeCuadro (episodio.json): la voz se oye desde otro cuarto (pasa-bajos suave, más baja y un poco de reverberación).
  const FUERA = ',lowpass=f=2100,highpass=f=140,aecho=0.85:0.6:38|71:0.3|0.17,volume=0.75';
  // plan.amortiguar = { alexia: [[segundo, nivel], …] }: desde ese segundo, las voces de ese personaje (o de esa línea, con su id)
  // suenan tapadas (nivel 0 = normal, 1 = muy tapada pero entendible). Cuenta el nivel vigente cuando empieza cada voz.
  const amortiguado = (l) => { const v = plan.amortiguar?.[l.id] ?? plan.amortiguar?.[l.who]; if (!v) return 0; let n = 0; for (const [t, k] of v) if (l.aud >= t) n = k; return n; };
  const tapada = (n) => { const f = Math.round(5200 * (900 / 5200) ** n); return `,lowpass=f=${f},lowpass=f=${Math.round(f * 1.3)},equalizer=f=280:t=q:w=1:g=${(3 * n).toFixed(1)},volume=${(1 - 0.25 * n).toFixed(2)}`; };
  const lineaJSON = Object.fromEntries((epi.lineas || []).map(l => [l.id, l]));
  const inp = [], fl = [], lab = [];
  TL.lines.forEach((l, i) => {
    inp.push('-i', path.join(RAIZ, l.wav));
    const tipo = ELENCO[l.who]?.tinte ?? ELENCO[l.who]?.tipo ?? (l.who === 'claude' ? 'claude' : 'humano');   // tinte (elenco, opcional): otro tinte, por ejemplo 'tele'
    const n = amortiguado(l);
    const fx = (TINTES[tipo] ?? '') + (n > 0 ? tapada(n) : '') + (lineaJSON[l.id]?.fueraDeCuadro ? FUERA : '');
    const vol = plan.volumenVoces?.[l.id] ?? plan.volumenVoces?.[l.who];   // opcional: { '02': 1.5 } o { alexia: 1.3 }
    fl.push(`[${i}]volume=${vol != null ? vol : '1.0'}${fx},adelay=${Math.round(l.aud * 1000)}:all=1[v${i}]`); lab.push(`[v${i}]`);
  });
  const k = TL.lines.length;
  // SONIDO_PISTAS=1 (opcional, para medir niveles): además de la mezcla escribe pistas/voces.wav y pistas/musica.wav
  // (la música ya con el ducking, tal como entra a la mezcla)
  const pistas = !!process.env.SONIDO_PISTAS;
  // La música es fondo: entra 6 dB más baja y se agacha fuerte y rápido bajo cualquier voz (también los susurros; el umbral
  // de 0.0063 la deja unos 2 dB arriba de lo que bajaría con 0.005, solo mientras hablan), y regresa
  // suave al terminar la línea. Los efectos pueden sobresalir un momento, pero también ceden un poco bajo la voz.
  fl.push(`${lab.join('')}amix=inputs=${k}:normalize=0,apad,atrim=0:${DUR},asplit=${pistas ? 4 : 3}[vo][key][keyfx]${pistas ? '[vp]' : ''}`);
  inp.push('-i', path.join(build, 'ambiente.wav'), '-i', path.join(build, 'efectos.wav'), '-i', path.join(build, 'musica.wav'));
  fl.push(`[${k + 2}]volume=0.5[mu]`);
  // mundo.json → musica.ducking (opcional): { "ratio", "threshold" } para que se agache menos bajo las voces (por ejemplo, el radio del puesto)
  const duck = fichaMusica?.ducking;
  fl.push(`[mu][key]sidechaincompress=threshold=${duck?.threshold ?? 0.0063}:ratio=${duck?.ratio ?? 20}:attack=5:release=700:knee=3${pistas ? ',asplit=2[md][mp]' : '[md]'}`);
  fl.push(`[${k + 1}][keyfx]sidechaincompress=threshold=0.02:ratio=3:attack=5:release=250[fx]`);
  fl.push(`[vo][${k}][fx][md]amix=inputs=4:normalize=0,alimiter=limit=0.92[a]`);
  const salidas = ['-map', '[a]', '-ar', String(SR), path.join(build, 'mezcla.wav')];
  if (pistas) { fs.mkdirSync(path.join(build, 'pistas'), { recursive: true }); salidas.push('-map', '[vp]', path.join(build, 'pistas', 'voces.wav'), '-map', '[mp]', path.join(build, 'pistas', 'musica.wav')); }
  await ffmpeg([...inp, '-filter_complex', fl.join(';'), ...salidas]);
  console.log('Audio listo: ' + rel(path.join(build, 'mezcla.wav')));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) sonido(episodioDesdeArgs()).catch(e => { console.error(e.message); process.exit(1); });

// Para herramientas de prueba (por ejemplo, escuchar los efectos y ambientes de un mundo nuevo)
export { EFECTOS, ambienteCalle, musicaCumbia, musicaArchivo };
