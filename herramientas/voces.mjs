// Voces con ElevenLabs. Habla directo con su API (no pasa por Claude), igual que el render.
//   npm run voces -- casa/presentacion               genera las líneas que falten
//   npm run voces -- casa/presentacion --linea=05    regenera solo esa línea (o varias: --linea=03,05)
//   npm run voces -- casa/presentacion --forzar      regenera todas
//   npm run voces -- casa/presentacion --confirmar   pregunta antes de gastar créditos
//   npm run voces -- casa/presentacion --escuchar    reproduce las voces en orden (afplay); con --linea, solo esas
//   npm run voces -- --buscar "mexican male"         busca en tus voces y en la biblioteca pública
//                    (filtros opcionales: --genero=male|female --edad=young|middle_aged|old --acento=mexican --idioma=es|todos --cuantas=10)
//   npm run voces -- --muestra <id> "Texto de prueba" [--nombre=archivo]   mp3 corto en build/muestras/
//   npm run voces -- --disenar "descripción" "texto de 100 a 1000 caracteres" [--nombre=nino]   Voice Design: 3 variantes en build/muestras/
//   npm run voces -- --guardar-diseno <id generado> "Nombre de la voz"   guarda en la cuenta la variante elegida
// La clave se lee de .env (ELEVENLABS_API_KEY). Ajustes generales en config/voces.json;
// la voz de cada personaje en mundos/<m>/mundo.json (vozElevenLabs) y la de Claude en config/voces.json (claude).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import readline from 'node:readline/promises';
import { RAIZ, MUNDOS, episodioDesdeArgs, opcion, rel } from './comun.mjs';

const API = 'https://api.elevenlabs.io';
const CONFIG = path.join(RAIZ, 'config', 'voces.json');
const MUESTRAS = path.join(RAIZ, 'build', 'muestras');
const CACHE_BUSQUEDA = path.join(MUESTRAS, 'busquedas.json');
const leerJSON = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const fallar = (msg) => { console.error(msg); process.exit(1); };
const num = (n) => Math.round(n).toLocaleString('es-MX');

// ---------- Clave y llamadas a la API ----------
function clave() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  const env = path.join(RAIZ, '.env');
  const m = fs.existsSync(env) && fs.readFileSync(env, 'utf8').match(/^\s*ELEVENLABS_API_KEY\s*=\s*["']?([^"'\s#]+)/m);
  if (!m || m[1] === 'pega_aqui_tu_clave') fallar('Falta la clave de ElevenLabs. Copia .env.example a .env y pega tu clave en ELEVENLABS_API_KEY (ver INSTALACION.md).');
  return m[1];
}
let KEY;
class ErrorAPI extends Error {}

async function api(metodo, ruta, { cuerpo, binario = false, conCosto = false } = {}) {
  KEY ??= clave();
  const pedir = () => fetch(API + ruta, {
    method: metodo,
    headers: { 'xi-api-key': KEY, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  let r;
  for (let intento = 1; ; intento++) {
    try { r = await pedir(); } catch (e) {
      if (intento < 2) { console.log('  Falló la conexión; reintento una vez…'); continue; }
      throw new ErrorAPI(`No se pudo conectar con ElevenLabs (${e.cause?.code || e.message}). Revisa tu internet y vuelve a correr el comando.`);
    }
    if ((r.status >= 500 || r.status === 429) && intento < 2) { console.log(`  ElevenLabs respondió ${r.status}; reintento una vez…`); await new Promise(s => setTimeout(s, r.status === 429 ? 8000 : 2000)); continue; }
    break;
  }
  if (r.ok) return binario ? { audio: Buffer.from(await r.arrayBuffer()), costo: r.headers.get('character-cost') }
    : conCosto ? { datos: await r.json(), costo: r.headers.get('character-cost') } : r.json();
  const det = await r.json().then(j => j.detail ?? j).catch(() => null);
  const codigo = det?.code || det?.status || '';
  const msg = det?.message || (typeof det === 'string' ? det : JSON.stringify(det));
  if (r.status === 401) throw new ErrorAPI(`La clave de ElevenLabs no es válida o no tiene permiso para esto (${codigo || 401}). Revisa ELEVENLABS_API_KEY en .env y los permisos de la clave (Settings → API Keys).\n  ${msg}`);
  if (codigo === 'paid_plan_required') throw new ErrorAPI(`Tu plan de ElevenLabs no permite esto por API (${codigo}). En el plan Free, las voces de la biblioteca pública solo se pueden usar desde la página web; por API hace falta un plan de pago (Starter o mayor).\n  ${msg}`);
  if (r.status === 402 || /quota|credit/i.test(codigo)) throw new ErrorAPI(`No te alcanzan los créditos de ElevenLabs (${codigo || r.status}). Espera al reinicio mensual o mejora tu plan.\n  ${msg}`);
  throw new ErrorAPI(`ElevenLabs respondió ${r.status}${codigo ? ` (${codigo})` : ''}: ${msg}`);
}

async function cuenta() {
  const s = await api('GET', '/v1/user/subscription');
  return { plan: s.tier, usados: s.character_count, limite: s.character_limit, restantes: s.character_limit - s.character_count, reinicio: s.next_character_count_reset_unix };
}
const textoCreditos = (c) => `${num(c.restantes)} de ${num(c.limite)} (plan ${c.plan}${c.reinicio ? `, se reinician el ${new Date(c.reinicio * 1000).toLocaleDateString('es-MX')}` : ''})`;

function config() {
  if (!fs.existsSync(CONFIG)) fallar('Falta config/voces.json (modelo, formato, idioma y ajustes).');
  return leerJSON(CONFIG);
}
async function multiplicador(modelo) {
  try { return (await api('GET', '/v1/models')).find(m => m.model_id === modelo)?.model_rates?.character_cost_multiplier ?? 1; } catch { return 1; }
}

async function sintetizar(cfg, voz, texto) {
  const ajustes = { ...(cfg.ajustes || {}), ...(voz.ajustes || {}) };
  const q = new URLSearchParams({ output_format: cfg.formato || 'mp3_44100_128' });
  return api('POST', `/v1/text-to-speech/${encodeURIComponent(voz.id)}?${q}`, {
    binario: true,
    cuerpo: { text: texto, model_id: cfg.modelo, ...(cfg.idioma ? { language_code: cfg.idioma } : {}), ...(Object.keys(ajustes).length ? { voice_settings: ajustes } : {}) },
  });
}

// ---------- Episodio: voz de cada personaje ----------
function vozDe(quien, ficha, cfg) {
  if (quien === 'claude') return cfg.claude?.id ? cfg.claude : null;
  const v = ficha.personajes?.[quien]?.vozElevenLabs;
  return v?.id ? v : null;
}

async function generarEpisodio(e) {
  const cfg = config();
  const ficha = leerJSON(path.join(MUNDOS, e.mundo, 'mundo.json'));
  if (ficha.personajes?.claude?.vozElevenLabs) console.log(`Aviso: mundos/${e.mundo}/mundo.json define vozElevenLabs para claude; se ignora (Claude usa la de config/voces.json).`);
  const lineas = e.datos.lineas || [];

  const faltan = [...new Set(lineas.map(l => l.quien).filter(q => !vozDe(q, ficha, cfg)))];
  if (faltan.length) fallar(`Falta asignar voz a: ${faltan.join(', ')}.\n` + faltan.map(q => q === 'claude'
    ? '  claude → config/voces.json, campo "claude": { "nombre", "id" }'
    : `  ${q} → mundos/${e.mundo}/mundo.json, personajes.${q}.vozElevenLabs: { "nombre", "id" }`).join('\n') + '\nNo se gastó ningún crédito.');

  const pedidas = typeof opcion('linea') === 'string' ? opcion('linea').split(',').map(s => s.trim().padStart(2, '0')) : null;
  if (pedidas) { const no = pedidas.filter(id => !lineas.some(l => l.id === id)); if (no.length) fallar(`No existe la línea ${no.join(', ')} en ${e.mundo}/${e.ep}.`); }
  const vozDir = path.join(e.dir, 'voces');
  const existe = (l) => fs.existsSync(path.join(vozDir, l.archivo));
  const aGenerar = lineas.filter(l => pedidas ? pedidas.includes(l.id) : (opcion('forzar') || !existe(l)));
  if (!aGenerar.length) { console.log(`Nada que generar: las ${lineas.length} voces de ${e.mundo}/${e.ep} ya existen. (Usa --linea=05 o --forzar para regenerar.)`); return; }

  const texto = (l) => l.textoVoz || l.texto;
  const caracteres = aGenerar.reduce((s, l) => s + texto(l).length, 0);
  const [c0, mult] = await Promise.all([cuenta(), multiplicador(cfg.modelo)]);
  const estimado = Math.ceil(caracteres * mult);
  console.log(`${e.mundo}/${e.ep} · modelo ${cfg.modelo}`);
  console.log(`  Líneas a generar: ${aGenerar.length} (${aGenerar.map(l => l.id).join(', ')})`);
  console.log(`  Caracteres a enviar: ${num(caracteres)}${mult !== 1 ? ` (≈ ${num(estimado)} créditos con este modelo)` : ''}`);
  console.log(`  Créditos restantes: ${textoCreditos(c0)}`);
  if (estimado > c0.restantes) fallar('No te alcanzan los créditos para estas líneas. No se generó nada.');
  if (opcion('confirmar')) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const r = (await rl.question('¿Generar? (s/n) ')).trim().toLowerCase(); rl.close();
    if (!r.startsWith('s')) { console.log('Cancelado. No se gastó ningún crédito.'); return; }
  }

  fs.mkdirSync(vozDir, { recursive: true });
  const hechos = []; let gastados = 0, sinDato = false;
  try {
    for (const l of aGenerar) {
      const vozP = vozDe(l.quien, ficha, cfg);
      // ajustes (opcional, por línea en episodio.json): por ejemplo { "stability": 0.65 } solo para esta línea, encima de los del personaje
      const voz = l.ajustes ? { ...vozP, ajustes: { ...(vozP.ajustes || {}), ...l.ajustes } } : vozP;
      process.stdout.write(`  ${l.id} ${l.quien} (${voz.nombre || voz.id})${l.ajustes ? ` ${JSON.stringify(l.ajustes)}` : ''}: ${texto(l)}\n`);
      const { audio, costo } = await sintetizar(cfg, voz, texto(l));
      if (costo != null) gastados += +costo; else sinDato = true;
      const destino = path.join(vozDir, l.archivo), tmp = destino + '.tmp';
      fs.writeFileSync(tmp, audio); fs.renameSync(tmp, destino);
      hechos.push(destino);
    }
  } finally {
    if (hechos.length) { console.log('\nGeneradas:'); for (const f of hechos) console.log('  ' + rel(f)); }
    // El contador de la suscripción se actualiza con retraso: se usa lo que ElevenLabs reporta en cada respuesta (character-cost).
    try { const c1 = await cuenta(); if (sinDato) gastados = Math.max(gastados, c1.usados - c0.usados); console.log(`Créditos gastados: ${num(gastados)} · restantes: ${num(Math.min(c1.restantes, c0.restantes - gastados))} de ${num(c1.limite)}`); } catch {}
  }
  console.log(`\nEscúchalas con:  npm run voces -- ${e.mundo}/${e.ep} --escuchar`);
}

function escuchar(e) {
  const pedidas = typeof opcion('linea') === 'string' ? opcion('linea').split(',').map(s => s.trim().padStart(2, '0')) : null;
  for (const l of e.datos.lineas.filter(l => !pedidas || pedidas.includes(l.id))) {
    const f = path.join(e.dir, 'voces', l.archivo);
    console.log(`${l.id} ${l.quien}: ${l.texto}`);
    if (!fs.existsSync(f)) { console.log('   (falta esta voz)'); continue; }
    const r = spawnSync('afplay', [f], { stdio: 'inherit' });
    if (r.error) fallar('No se pudo ejecutar afplay (viene con macOS).');
    if (r.signal === 'SIGINT') process.exit(130);
  }
}

// ---------- Búsqueda y muestras ----------
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const IMITACION = /\b(alexa|siri|cortana|bixby|google assistant|asistente de google)\b/i;

async function buscar(q) {
  const cuantas = Math.min(10, Math.max(5, +opcion('cuantas', 10)));
  const filtros = { gender: opcion('genero'), age: opcion('edad'), accent: opcion('acento') };
  const idioma = opcion('idioma', 'es');
  const pm = new URLSearchParams({ search: q, page_size: '20' });
  const pb = new URLSearchParams({ search: q, page_size: '30' });
  for (const [k, v] of Object.entries(filtros)) if (typeof v === 'string') pb.set(k, v);
  if (idioma !== 'todos') pb.set('language', idioma);
  const [mias, biblio, c] = await Promise.all([api('GET', '/v2/voices?' + pm), api('GET', '/v1/shared-voices?' + pb), cuenta()]);

  const cumple = (lab) => Object.entries(filtros).every(([k, v]) => typeof v !== 'string' || (lab[k] || '').toLowerCase() === v.toLowerCase())
    && (idioma === 'todos' || !lab.language || lab.language === idioma);
  let ocultas = 0;
  const filtrar = (x) => { if (IMITACION.test(`${x.nombre} ${x.descripcion}`)) { ocultas++; return false; } return true; };
  const propias = mias.voices.map(v => ({ nombre: v.name, id: v.voice_id, descripcion: v.description || v.labels?.descriptive || '', acento: v.labels?.accent, genero: v.labels?.gender, edad: v.labels?.age, idioma: v.labels?.language, origen: 'tu cuenta', lab: v.labels || {} }))
    .filter(v => cumple(v.lab)).filter(filtrar);
  const ids = new Set(propias.map(v => v.id));
  // Con «search», la API no siempre respeta el filtro de idioma: se vuelve a filtrar aquí.
  const publicas = biblio.voices.filter(v => !ids.has(v.voice_id) && (idioma === 'todos' || v.language === idioma)).map(v => ({ nombre: v.name, id: v.voice_id, dueno: v.public_owner_id, descripcion: v.description || v.descriptive || '', acento: v.accent, genero: v.gender, edad: v.age, idioma: v.locale || v.language, origen: v.is_added_by_user ? 'tu cuenta' : 'biblioteca', libre: v.free_users_allowed }))
    .filter(filtrar);
  const res = [...propias, ...publicas].slice(0, cuantas);

  fs.mkdirSync(MUESTRAS, { recursive: true });
  const cache = fs.existsSync(CACHE_BUSQUEDA) ? leerJSON(CACHE_BUSQUEDA) : {};
  for (const v of publicas) cache[v.id] = { nombre: v.nombre, dueno: v.dueno };
  fs.writeFileSync(CACHE_BUSQUEDA, JSON.stringify(cache, null, 1));

  if (!res.length) { console.log(`Sin resultados para «${q}».`); return; }
  console.log(`Resultados para «${q}»${idioma !== 'todos' ? ` (idioma ${idioma}; --idioma=todos para quitar el filtro)` : ''}:\n`);
  res.forEach((v, i) => {
    const datos = [v.acento, v.genero, v.edad?.replace('_', ' '), v.idioma].filter(Boolean).join(' · ');
    const aviso = c.plan === 'free' && v.origen === 'biblioteca' && v.libre === false ? '   ⚠ el plan Free no la puede usar por API' : '';
    console.log(`${String(i + 1).padStart(2)}. ${v.nombre}   [${v.origen}]${aviso}`);
    console.log(`    ${datos}`);
    if (v.descripcion) console.log(`    ${v.descripcion.replace(/\s+/g, ' ').slice(0, 140)}`);
    console.log(`    id: ${v.id}`);
  });
  if (ocultas) console.log(`\n(Se ocultaron ${ocultas} que se anuncian como imitación de asistentes comerciales.)`);
  console.log(`\nMuestra:  npm run voces -- --muestra <id> "Texto de prueba"`);
}

// Si la voz no está en la cuenta pero salió en una búsqueda de la biblioteca, la agrega. Devuelve { id, nombre }.
async function asegurarEnCuenta(id) {
  try { const v = await api('GET', `/v1/voices/${encodeURIComponent(id)}`); return { id: v.voice_id, nombre: v.name }; }
  catch (e) { if (!/\b(400|404)\b/.test(e.message)) throw e; }
  const cache = fs.existsSync(CACHE_BUSQUEDA) ? leerJSON(CACHE_BUSQUEDA) : {};
  const info = cache[id];
  if (!info) fallar(`La voz ${id} no está en tu cuenta y no salió en una búsqueda reciente. Búscala primero con  npm run voces -- --buscar "<nombre>".`);
  const r = await api('POST', `/v1/voices/add/${encodeURIComponent(info.dueno)}/${encodeURIComponent(id)}`, { cuerpo: { new_name: info.nombre } });
  console.log(`Agregué «${info.nombre}» de la biblioteca pública a tu cuenta (necesario para usarla por API).`);
  return { id: r.voice_id || id, nombre: info.nombre };
}

async function muestra(id, texto) {
  if (!id || !texto) fallar('Uso:  npm run voces -- --muestra <id> "Texto de prueba"');
  const cfg = config();
  const c0 = await cuenta();
  if (texto.length > c0.restantes) fallar('No te alcanzan los créditos para esta muestra.');
  const voz = await asegurarEnCuenta(id);
  const { audio, costo } = await sintetizar(cfg, { id: voz.id, ajustes: opcion('estabilidad') ? { stability: +opcion('estabilidad') } : {} }, texto);
  fs.mkdirSync(MUESTRAS, { recursive: true });
  const archivo = path.join(MUESTRAS, `${typeof opcion('nombre') === 'string' ? slug(opcion('nombre')) : slug(voz.nombre.split(' - ')[0]) + '_' + voz.id.slice(0, 6)}.mp3`);
  fs.writeFileSync(archivo, audio);
  const c1 = await cuenta();
  const gastados = costo != null ? +costo : c1.usados - c0.usados;
  console.log(`Muestra de «${voz.nombre}»: ${rel(archivo)}`);
  console.log(`Créditos gastados: ${num(gastados)} · restantes: ${num(Math.min(c1.restantes, c0.restantes - gastados))} de ${num(c1.limite)}`);
}

// ---------- Voice Design: voces propias a partir de una descripción ----------
// Genera 3 variantes (no ocupan espacio en la cuenta hasta que se guarda una) y registra sus ids en build/muestras/disenos.json.
const DISENOS = path.join(MUESTRAS, 'disenos.json');
async function disenar(descripcion, texto) {
  if (!descripcion || !texto) fallar('Uso:  npm run voces -- --disenar "descripción de la voz" "texto de 100 a 1000 caracteres" [--nombre=nino]');
  if (descripcion.length < 20 || descripcion.length > 1000) fallar(`La descripción debe tener entre 20 y 1000 caracteres (tiene ${descripcion.length}).`);
  if (texto.length < 100 || texto.length > 1000) fallar(`El texto de las variantes debe tener entre 100 y 1000 caracteres (tiene ${texto.length}). Empieza con la frase típica del personaje y agrega una o dos más.`);
  const c0 = await cuenta();
  const modelo = typeof opcion('modelo-diseno') === 'string' ? opcion('modelo-diseno') : 'eleven_ttv_v3';
  const cuerpo = { voice_description: descripcion, text: texto, model_id: modelo,
    ...(opcion('semilla') ? { seed: +opcion('semilla') } : {}), ...(opcion('guia') ? { guidance_scale: +opcion('guia') } : {}) };
  console.log(`Diseñando voces con ${modelo}…`);
  const { datos, costo } = await api('POST', '/v1/text-to-voice/design?output_format=mp3_44100_128', { cuerpo, conCosto: true });
  fs.mkdirSync(MUESTRAS, { recursive: true });
  const base = typeof opcion('nombre') === 'string' ? slug(opcion('nombre')) : 'diseno';
  const registro = fs.existsSync(DISENOS) ? leerJSON(DISENOS) : {};
  const lote = datos.previews.map(p => p.generated_voice_id);
  datos.previews.forEach((p, i) => {
    const archivo = path.join(MUESTRAS, `${base}_variante_${i + 1}.mp3`);
    fs.writeFileSync(archivo, Buffer.from(p.audio_base_64, 'base64'));
    registro[p.generated_voice_id] = { descripcion, texto, modelo, archivo: rel(archivo), lote, fecha: new Date().toISOString() };
    console.log(`  Variante ${i + 1}: ${rel(archivo)}  (${p.duration_secs?.toFixed(1) ?? '?'} s)\n    id generado: ${p.generated_voice_id}`);
  });
  fs.writeFileSync(DISENOS, JSON.stringify(registro, null, 1));
  const c1 = await cuenta();
  const gastados = costo != null ? +costo : c1.usados - c0.usados;
  console.log(`Créditos gastados: ${costo != null ? num(gastados) : `${num(gastados)} (según el contador de la cuenta, que se actualiza con retraso)`} · restantes: ${num(Math.min(c1.restantes, c0.restantes - gastados))} de ${num(c1.limite)}`);
  console.log(`\nGuarda la elegida:  npm run voces -- --guardar-diseno <id generado> "Nombre de la voz"`);
}

async function guardarDiseno(idGenerado, nombre) {
  if (!idGenerado || !nombre) fallar('Uso:  npm run voces -- --guardar-diseno <id generado> "Nombre de la voz"');
  const reg = (fs.existsSync(DISENOS) ? leerJSON(DISENOS) : {})[idGenerado];
  if (!reg) fallar(`No encuentro la variante ${idGenerado} en ${rel(DISENOS)}. Genera variantes con --disenar.`);
  const r = await api('POST', '/v1/text-to-voice', { cuerpo: { voice_name: nombre, voice_description: reg.descripcion, generated_voice_id: idGenerado,
    played_not_selected_voice_ids: reg.lote.filter(x => x !== idGenerado) } });
  console.log(`Guardé «${nombre}» en tu cuenta de ElevenLabs (voz diseñada).\n  id: ${r.voice_id}\nAsígnala en mundo.json:  "vozElevenLabs": { "nombre": "${nombre}", "id": "${r.voice_id}" }`);
}

// ---------- Entrada ----------
const argv = process.argv.slice(2);
try {
  if (argv.includes('--buscar')) {
    const q = argv[argv.indexOf('--buscar') + 1];
    if (!q || q.startsWith('--')) fallar('Uso:  npm run voces -- --buscar "mexican male"');
    await buscar(q);
  } else if (argv.includes('--disenar')) {
    const i = argv.indexOf('--disenar');
    await disenar(argv[i + 1], argv[i + 2]);
  } else if (argv.includes('--guardar-diseno')) {
    const i = argv.indexOf('--guardar-diseno');
    await guardarDiseno(argv[i + 1], argv[i + 2]);
  } else if (argv.includes('--muestra')) {
    const i = argv.indexOf('--muestra');
    await muestra(argv[i + 1], argv[i + 2]);
  } else {
    const e = episodioDesdeArgs();
    if (opcion('escuchar')) escuchar(e); else await generarEpisodio(e);
  }
} catch (err) {
  if (err instanceof ErrorAPI) fallar(err.message);
  throw err;
}
