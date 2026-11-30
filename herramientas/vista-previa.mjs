// Vista previa en tiempo real con audio: npm run vista-previa -- la-fila-40
// Abre el navegador con un botón de reproducir y una barra para moverte en el tiempo. Ctrl+C para cerrar.
import { exec } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { episodioDesdeArgs, servidor } from './comun.mjs';

const { ep, build } = episodioDesdeArgs();
if (!fs.existsSync(path.join(build, 'timeline.json'))) { console.error('Primero corre:  npm run linea-tiempo -- ' + ep + '   (y npm run sonido -- ' + ep + ' para oír el audio)'); process.exit(1); }
const { puerto } = await servidor(5173);
const url = `http://127.0.0.1:${puerto}/player.html?ep=${ep}&preview=1&w=540&h=960`;
console.log('Vista previa en: ' + url + '\n(Ctrl+C para cerrar)');
exec((process.platform === 'darwin' ? 'open ' : process.platform === 'win32' ? 'start ' : 'xdg-open ') + `"${url}"`);
