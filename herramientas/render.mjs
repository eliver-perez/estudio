// Paso 3: abre player.html en un navegador sin ventana, guarda cada cuadro como imagen
// (varios navegadores en paralelo) y arma salida/<mundo>/<episodio>.mp4 con la mezcla de audio.
//   --prueba=1.5,10,27   solo saca esas imágenes fijas a build/<mundo>/<ep>/pruebas/
//   --desde=10 --hasta=20  renderiza solo ese tramo (en segundos)
//   --hilos=3              cuántos navegadores en paralelo
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import os from 'node:os';
import { chromium } from 'playwright';
import { episodioDesdeArgs, servidor, ffmpeg, opcion, RAIZ, rel } from './comun.mjs';

function lanzarNavegador() {
  const args = ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'];
  if (process.env.SOFTWARE_GL) args.push('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  return chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args });
}
async function abrir(navegador, puerto, mundo, ep) {
  const pg = await navegador.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('Error en la escena:', e.message));
  await pg.goto(`http://127.0.0.1:${puerto}/player.html?mundo=${encodeURIComponent(mundo)}&ep=${encodeURIComponent(ep)}`);
  await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });
  return pg;
}
const guardar = (archivo, dataUrl) => fs.writeFileSync(archivo, Buffer.from(dataUrl.split(',')[1], 'base64'));

export async function render({ mundo, ep, build }) {
  const { server, puerto } = await servidor();
  const navegador = await lanzarNavegador();
  try {
    const prueba = opcion('prueba');
    if (prueba) {
      const dir = path.join(build, 'pruebas'); fs.mkdirSync(dir, { recursive: true });
      const pg = await abrir(navegador, puerto, mundo, ep);
      for (const t of String(prueba).split(',').map(Number).sort((a, b) => a - b)) guardar(path.join(dir, `t_${t.toFixed(2)}.jpg`), await pg.evaluate(t => window.renderFrame(t), t));
      console.log('Imágenes de prueba en ' + rel(dir) + '/'); return;
    }
    const cuadros = path.join(build, 'cuadros'); fs.rmSync(cuadros, { recursive: true, force: true }); fs.mkdirSync(cuadros, { recursive: true });
    const pg0 = await abrir(navegador, puerto, mundo, ep);
    const [DUR, FPS] = await pg0.evaluate(() => [window.DURATION, window.FPS]);
    const desde = Math.floor(+opcion('desde', 0) * FPS), hasta = Math.min(Math.floor(DUR * FPS), Math.floor(+opcion('hasta', DUR) * FPS));
    const hilos = Math.max(1, +opcion('hilos', Math.min(4, Math.max(1, Math.floor(os.cpus().length / 2)))));
    const total = hasta - desde, tramo = Math.ceil(total / hilos); let hechos = 0; const t0 = Date.now();
    const paginas = [pg0, ...await Promise.all(Array.from({ length: hilos - 1 }, () => abrir(navegador, puerto, mundo, ep)))];
    await Promise.all(paginas.map(async (pg, h) => {
      const a = desde + h * tramo, b = Math.min(hasta, a + tramo);
      for (let i = a; i < b; i++) {
        guardar(path.join(cuadros, `f${String(i - desde).padStart(5, '0')}.jpg`), await pg.evaluate(t => window.renderFrame(t), i / FPS));
        if (++hechos % 60 === 0) { const s = (Date.now() - t0) / 1000; console.log(`  ${hechos}/${total} cuadros · faltan ~${Math.round(s / hechos * (total - hechos))} s`); }
      }
    }));
    const salidaDir = path.join(RAIZ, 'salida', mundo); fs.mkdirSync(salidaDir, { recursive: true });
    const mp4 = path.join(salidaDir, `${ep}.mp4`), mezcla = path.join(build, 'mezcla.wav');
    const audio = fs.existsSync(mezcla) ? ['-ss', String(desde / FPS), '-i', mezcla] : [];
    await ffmpeg(['-framerate', String(FPS), '-i', path.join(cuadros, 'f%05d.jpg'), ...audio, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
      ...(audio.length ? ['-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-movflags', '+faststart', mp4]);
    console.log(`Video listo: ${rel(mp4)}  (${Math.round((Date.now() - t0) / 1000)} s)`);
  } finally { await navegador.close(); server.close(); }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) render(episodioDesdeArgs()).catch(e => { console.error(e.message); process.exit(1); });
