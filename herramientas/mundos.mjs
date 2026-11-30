// Lista los mundos y sus episodios: cuántas voces hay de las que pide el guion y si ya hay video en salida/.
//   npm run mundos
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, MUNDOS } from './comun.mjs';

const leerJSON = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const carpetas = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter(x => x.isDirectory()).map(x => x.name).sort() : [];

const mundos = carpetas(MUNDOS);
if (!mundos.length) { console.log('No hay mundos todavía (mundos/<id>/).'); process.exit(0); }

for (const m of mundos) {
  const ficha = leerJSON(path.join(MUNDOS, m, 'mundo.json'));
  console.log(`\n${m}${ficha?.nombre ? ` · ${ficha.nombre}` : ''}${ficha ? '' : '   (falta mundo.json)'}`);
  const eps = carpetas(path.join(MUNDOS, m, 'episodios'));
  if (!eps.length) { console.log('  (sin episodios)'); continue; }
  for (const ep of eps) {
    const dir = path.join(MUNDOS, m, 'episodios', ep);
    const datos = leerJSON(path.join(dir, 'episodio.json'));
    if (!datos) { console.log(`  ${ep.padEnd(24)} falta episodio.json o no es JSON válido`); continue; }
    const lineas = datos.lineas || [];
    const hay = lineas.filter(l => fs.existsSync(path.join(dir, 'voces', l.archivo))).length;
    const voces = hay === lineas.length && lineas.length ? `✔ voces ${hay}/${lineas.length}` : `✘ voces ${hay}/${lineas.length}`;
    const pasos = ['coreografia.js', 'sonidos.mjs'].filter(f => !fs.existsSync(path.join(dir, f)));
    const mp4 = path.join(RAIZ, 'salida', m, `${ep}.mp4`);
    const video = fs.existsSync(mp4) ? `✔ video (${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB)` : '✘ sin video';
    console.log(`  ${ep.padEnd(24)} ${voces.padEnd(16)} ${video}${pasos.length ? `   · falta ${pasos.join(' y ')}` : ''}${datos.titulo ? `   «${datos.titulo}»` : ''}`);
  }
}
console.log('');
