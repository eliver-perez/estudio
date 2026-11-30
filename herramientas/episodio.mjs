// Todo en uno: línea de tiempo → sonido → render.   npm run episodio -- obra/la-fila-40
// No genera voces: esas se generan con  npm run voces, se escuchan y luego se renderiza.
import fs from 'node:fs';
import path from 'node:path';
import { episodioDesdeArgs } from './comun.mjs';
import { lineaTiempo } from './linea-tiempo.mjs';
import { sonido } from './sonido.mjs';
import { render } from './render.mjs';

const e = episodioDesdeArgs();
const faltan = e.datos.lineas.filter(l => !fs.existsSync(path.join(e.dir, 'voces', l.archivo)));
if (faltan.length) {
  console.error(`Faltan voces: corre  npm run voces -- ${e.mundo}/${e.ep}\n  (faltan ${faltan.map(l => l.archivo).join(', ')})`);
  process.exit(1);
}
try {
  console.log('1/3 Línea de tiempo…'); await lineaTiempo(e);
  console.log('2/3 Sonido…'); await sonido(e);
  console.log('3/3 Render…'); await render(e);
} catch (err) { console.error(err.message); process.exit(1); }
