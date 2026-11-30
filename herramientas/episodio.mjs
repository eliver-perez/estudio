// Todo en uno: línea de tiempo → sonido → render.   npm run episodio -- obra/la-fila-40
import { episodioDesdeArgs } from './comun.mjs';
import { lineaTiempo } from './linea-tiempo.mjs';
import { sonido } from './sonido.mjs';
import { render } from './render.mjs';

const e = episodioDesdeArgs();
try {
  console.log('1/3 Línea de tiempo…'); await lineaTiempo(e);
  console.log('2/3 Sonido…'); await sonido(e);
  console.log('3/3 Render…'); await render(e);
} catch (err) { console.error(err.message); process.exit(1); }
