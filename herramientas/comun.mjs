// Utilidades compartidas: rutas (mundo/episodio), ffmpeg, servidor local y lectura/escritura de WAV.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SR = 44100;

export const MUNDOS = path.join(RAIZ, 'mundos');
const FORMATO = 'Indica mundo/episodio, por ejemplo:  npm run episodio -- obra/la-fila-40\n(para ver los mundos y sus episodios:  npm run mundos)';

// Lee "mundo/episodio" de la línea de comandos -> { mundo, ep, dir, build, datos }
export function episodioDesdeArgs() {
  const arg = process.argv.slice(2).find(a => !a.startsWith('--'));
  if (!arg) { console.error(FORMATO); process.exit(1); }
  const partes = arg.replace(/\/+$/, '').split('/');
  if (partes.length !== 2 || !partes[0] || !partes[1]) {
    const donde = fs.existsSync(MUNDOS) ? fs.readdirSync(MUNDOS).filter(m => fs.existsSync(path.join(MUNDOS, m, 'episodios', arg, 'episodio.json'))) : [];
    console.error(`Falta el mundo en «${arg}». ${FORMATO}` + (donde.length ? `\n¿Quisiste decir:  ${donde.map(m => m + '/' + arg).join('  o  ')} ?` : ''));
    process.exit(1);
  }
  const [mundo, ep] = partes;
  if (!fs.existsSync(path.join(MUNDOS, mundo))) { console.error(`No existe el mundo «${mundo}» (mundos/${mundo}/). Corre  npm run mundos  para ver los que hay.`); process.exit(1); }
  const dir = path.join(MUNDOS, mundo, 'episodios', ep);
  if (!fs.existsSync(path.join(dir, 'episodio.json'))) { console.error(`No encuentro mundos/${mundo}/episodios/${ep}/episodio.json`); process.exit(1); }
  const build = path.join(RAIZ, 'build', mundo, ep); fs.mkdirSync(build, { recursive: true });
  return { mundo, ep, dir, build, datos: JSON.parse(fs.readFileSync(path.join(dir, 'episodio.json'), 'utf8')) };
}
export const rel = (p) => path.relative(RAIZ, p);
export const opcion = (nombre, def) => { const a = process.argv.find(x => x.startsWith(`--${nombre}=`)); return a ? a.split('=').slice(1).join('=') : (process.argv.includes(`--${nombre}`) ? true : def); };

export function ffmpeg(args, { capturar = false } = {}) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args]);
    const chunks = []; let err = '';
    p.stdout.on('data', d => chunks.push(d)); p.stderr.on('data', d => err += d);
    p.on('error', e => rej(new Error('No se pudo ejecutar ffmpeg. ¿Está instalado? (brew install ffmpeg)\n' + e.message)));
    p.on('close', c => c === 0 ? res(capturar ? Buffer.concat(chunks) : undefined) : rej(new Error('ffmpeg falló:\n' + err)));
  });
}
export async function leerPCM(archivo) {  // -> Float32Array mono 44.1 kHz
  const buf = await ffmpeg(['-i', archivo, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'], { capturar: true });
  const i16 = new Int16Array(buf.buffer, buf.byteOffset, buf.length >> 1);
  return Float32Array.from(i16, v => v / 32768);
}
export function escribirWav(archivo, x) {
  const n = x.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(archivo, b);
}

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
export function servidor(puerto = 0) {
  return new Promise(res => {
    const s = http.createServer((req, resp) => {
      const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const f = path.join(RAIZ, p === '/' ? 'player.html' : p);
      if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { resp.writeHead(404); return resp.end(); }
      resp.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(resp);
    });
    s.listen(puerto, '127.0.0.1', () => res({ server: s, puerto: s.address().port }));
  });
}
