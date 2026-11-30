// Paso 2: genera por código el ambiente, los efectos y la música (sin derechos de terceros)
// y mezcla todo con las voces en build/<mundo>/<episodio>/mezcla.wav. La música baja sola cuando alguien habla.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { episodioDesdeArgs, ffmpeg, escribirWav, SR, RAIZ, rel } from './comun.mjs';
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
};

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
function ambienteCasa(N, DUR) {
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
  for (let t0 = 3; t0 < DUR; t0 += 5.5 + rnd() * 3) { const n = 2 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) poner(amb, EFECTOS.pajaro(), t0 + k * 0.15, 0.007); }
  return amb;
}
// Cuarto de noche: casi silencio (un rumor muy bajo de la casa) y grillos afuera, lejos.
function ambienteNoche(N, DUR) {
  const amb = new Float32Array(N);
  const rumor = norm(biquad(noise(N), 'lp', 180));
  for (let i = 0; i < N; i++) amb[i] += rumor[i] * 0.005;
  const grillo = (f) => { const d = 0.15; return tono(f, d).map((v, i, a) => v * Math.max(0, Math.sin(2 * Math.PI * 26 * i / SR)) ** 2 * Math.sin(Math.PI * i / a.length)); };
  for (const [f, cada, g] of [[4300, 0.8, 0.018], [4750, 1.07, 0.012], [3900, 1.33, 0.008]]) {
    const s = biquad(grillo(f), 'lp', 6000);
    for (let t0 = rnd() * cada; t0 < DUR; t0 += cada * (0.9 + rnd() * 0.2)) poner(amb, s, t0, g * (0.7 + rnd() * 0.3));
  }
  return amb;
}
// ---------- música: cuerdas punteadas (Karplus-Strong), C-Am-F-G ----------
function musica(N, DUR, dips = []) {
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
  for (let i = 0; i < N; i++) { const t = i / SR; let g = Math.min(1, t / 0.8, (DUR - t) / 1.2); for (const [a, b] of dips) { const k = t < a - 0.2 || t > b + 0.4 ? 1 : t < a + 0.6 ? 1 - 0.75 * (t - a + 0.2) / 0.8 : t < b - 0.2 ? 0.25 : 0.25 + 0.75 * (t - b + 0.2) / 0.6; g *= Math.max(0.25, Math.min(1, k)); } out[i] *= Math.max(0, g); }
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
  const sfx = new Float32Array(N);
  for (const c of plan.efectos || []) {
    if (c.tipo === 'pasos') for (let t = c.desde; t < c.hasta; t += c.cada ?? 0.42) poner(sfx, EFECTOS.paso(c.gain ?? 0.35), t);
    else if (c.tipo === 'zumbido') {  // hover hum of Claude: base level + louder segments while flying
      const hum = norm(Float32Array.from({ length: N }, (_, i) => { const t = i / SR; return (Math.sin(2 * Math.PI * 180 * t) * 0.5 + Math.sin(2 * Math.PI * 360 * t) * 0.25) * (1 + 0.1 * Math.sin(2 * Math.PI * 3 * t)); }));
      const nz = norm(biquad(noise(N), 'lp', 900), 0.4);
      for (let i = 0; i < N; i++) { const t = i / SR; const presente = Math.min(1, Math.max(0, (t - c.desde) / 0.5)); let vuelo = 0; for (const [a, b] of c.vuelos || []) vuelo = Math.max(vuelo, Math.min(1, (t - a) / 0.4, (b - t) / 0.5)); sfx[i] += (hum[i] + nz[i]) * (0.012 * presente + 0.05 * Math.max(0, vuelo)); }
    }
    else if (c.tipo === 'blip') poner(sfx, EFECTOS.blip(c.notas, c.d ?? 0.07, c.onda ?? 'square'), c.t, c.gain ?? 0.1);
    else if (EFECTOS[c.tipo]) poner(sfx, EFECTOS[c.tipo](c.d), c.t, c.gain ?? 0.15);
    else console.warn('Efecto desconocido:', c.tipo);
  }
  const mus = plan.musica === false ? new Float32Array(N) : musica(N, DUR, plan.bajarMusica || []);
  escribirWav(path.join(build, 'ambiente.wav'), amb); escribirWav(path.join(build, 'efectos.wav'), sfx); escribirWav(path.join(build, 'musica.wav'), mus);
  // voces + mezcla. El tinte de cada voz depende del tipo de personaje en el elenco del mundo:
  // Claude lleva un tinte electrónico ligero; una bocina suena a bocina (banda angosta, resonancia y un eco muy corto).
  const { ELENCO = {} } = await import(pathToFileURL(path.join(dir, '..', '..', 'elenco.js')).href).catch(() => ({}));
  const TINTES = {
    claude: ',asetrate=44100*1.04,aresample=44100,aecho=0.8:0.6:18:0.25,highpass=f=150',
    bocina: ',highpass=f=320,lowpass=f=5200,equalizer=f=2400:t=q:w=1.1:g=6,equalizer=f=700:t=q:w=1:g=-3,aecho=0.7:0.45:7:0.2,volume=1.25',
  };
  const inp = [], fl = [], lab = [];
  TL.lines.forEach((l, i) => {
    inp.push('-i', path.join(RAIZ, l.wav));
    const tipo = ELENCO[l.who]?.tipo ?? (l.who === 'claude' ? 'claude' : 'humano');
    const fx = TINTES[tipo] ?? '';
    fl.push(`[${i}]volume=1.0${fx},adelay=${Math.round(l.aud * 1000)}:all=1[v${i}]`); lab.push(`[v${i}]`);
  });
  const k = TL.lines.length;
  fl.push(`${lab.join('')}amix=inputs=${k}:normalize=0,apad,atrim=0:${DUR},asplit=2[vo][key]`);
  inp.push('-i', path.join(build, 'ambiente.wav'), '-i', path.join(build, 'efectos.wav'), '-i', path.join(build, 'musica.wav'));
  fl.push(`[${k + 2}][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md]`);
  fl.push(`[vo][${k}][${k + 1}][md]amix=inputs=4:normalize=0,alimiter=limit=0.92[a]`);
  await ffmpeg([...inp, '-filter_complex', fl.join(';'), '-map', '[a]', '-ar', String(SR), path.join(build, 'mezcla.wav')]);
  console.log('Audio listo: ' + rel(path.join(build, 'mezcla.wav')));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) sonido(episodioDesdeArgs()).catch(e => { console.error(e.message); process.exit(1); });
