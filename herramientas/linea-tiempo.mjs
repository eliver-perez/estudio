// Paso 1: lee las voces del episodio, les quita el silencio, mide su duración y volumen (para mover la boca)
// y arma build/<mundo>/<episodio>/timeline.json con los tiempos de cada línea.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { episodioDesdeArgs, ffmpeg, leerPCM, SR, rel } from './comun.mjs';

export async function lineaTiempo({ dir, build, datos }) {
  const vozDir = path.join(build, 'voces'); fs.mkdirSync(vozDir, { recursive: true });
  let t = datos.inicio ?? 2.4; const lines = [];
  for (const l of datos.lineas) {
    const src = path.join(dir, 'voces', l.archivo);
    if (!fs.existsSync(src)) throw new Error(`Falta la voz ${l.archivo} en ${rel(dir)}/voces/`);
    const wav = path.join(vozDir, `${l.id}.wav`);
    // cortarEn (opcional, segundos): la voz se corta en seco ahí (por ejemplo, la tele que se apaga a media palabra)
    const corte = l.cortarEn != null ? `,atrim=0:${l.cortarEn},afade=t=out:st=${Math.max(0, l.cortarEn - 0.012)}:d=0.012` : '';
    await ffmpeg(['-i', src, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse' + corte, '-ar', String(SR), '-ac', '1', wav]);
    // silencioEn (opcional): [segundo, duración] o una lista de ellos. Mete un silencio dentro de la voz en ese segundo
    // (contado ya sin el silencio del principio), por ejemplo una pausa dramática a media línea sin regenerarla.
    if (l.silencioEn != null) {
      const cortes = (Array.isArray(l.silencioEn[0]) ? l.silencioEn : [l.silencioEn]).slice().sort((p, q) => p[0] - q[0]);
      const n = cortes.length, cadena = [];
      let f = `[0:a]asplit=${n + 1}` + Array.from({ length: n + 1 }, (_, i) => `[s${i}]`).join('') + ';';
      for (let i = 0; i <= n; i++) {
        const a0 = i ? cortes[i - 1][0] : 0, a1 = i < n ? `:end=${cortes[i][0]}` : '';
        f += `[s${i}]atrim=start=${a0}${a1},asetpts=PTS-STARTPTS[p${i}];`;
        cadena.push(`[p${i}]`);
        if (i < n) { f += `aevalsrc=0:d=${cortes[i][1]}:s=${SR}[z${i}];`; cadena.push(`[z${i}]`); }
      }
      f += cadena.join('') + `concat=n=${cadena.length}:v=0:a=1[out]`;
      const tmp = wav.replace(/\.wav$/, '_sil.wav');
      await ffmpeg(['-i', wav, '-filter_complex', f, '-map', '[out]', '-ar', String(SR), '-ac', '1', tmp]);
      fs.renameSync(tmp, wav);
    }
    const a = await leerPCM(wav); const hop = Math.floor(SR / 30); const env = [];
    for (let i = 0; i < a.length; i += hop) { let s = 0; const e = Math.min(a.length, i + hop); for (let j = i; j < e; j++) s += a[j] * a[j]; env.push(Math.sqrt(s / (e - i))); }
    const mx = Math.max(...env) || 1; const d = a.length / SR;
    // "junto": "11a" → la línea suena al mismo tiempo que la 11a (misma entrada de voz), no mueve el cursor y no tiene
    // subtítulo propio (lleva junto en timeline.json para que el reproductor no lo muestre). Si dura más que la 11a,
    // la línea siguiente espera a que termine.
    const ref = l.junto != null ? lines.find(x => x.id === l.junto) : null;
    if (l.junto != null && !ref) throw new Error(`La línea ${l.id} dice "junto": "${l.junto}", pero esa línea no existe o no va antes que ella`);
    const t0 = ref ? ref.t0 : t, aud = ref ? ref.aud : t0 + (l.pausaAntes ?? 0) + 0.15, end = aud + d, t1 = end + 0.35;
    lines.push({ id: l.id, who: l.quien, txt: l.texto, wav: `${rel(vozDir).split(path.sep).join('/')}/${l.id}.wav`, t0: +t0.toFixed(3), aud: +aud.toFixed(3), end: +end.toFixed(3), t1: +t1.toFixed(3), env: env.map(v => +(v / mx).toFixed(3)), ...(ref ? { junto: ref.id } : {}) });
    t = ref ? Math.max(t, t1 + (datos.lineas.find(x => x.id === ref.id).pausaDespues ?? 0)) : t1 + (l.pausaDespues ?? 0);
  }
  const dur = +(t + (datos.colaFinal ?? 3.2)).toFixed(2);
  fs.writeFileSync(path.join(build, 'timeline.json'), JSON.stringify({ lines, dur }));
  console.log(`Línea de tiempo lista: ${lines.length} líneas, ${dur} s`);
  return { lines, dur };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) lineaTiempo(episodioDesdeArgs()).catch(e => { console.error(e.message); process.exit(1); });
