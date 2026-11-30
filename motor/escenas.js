// Escenas de un episodio: en qué lugar y a qué hora pasa cada tramo. Lo usan player.html (lugar, luz y fundido)
// y herramientas/sonido.mjs (ambiente de cada lugar). Es JavaScript puro: corre igual en el navegador y en Node.
//
// episodio.json:
//   "escenas": [
//     { "desde": "01", "lugar": "dormitorio", "hora": "noche" },
//     { "desde": "06", "lugar": "sala", "hora": "dia", "fundido": 1.2 }
//   ]
//   desde    id de la línea con la que empieza la escena (el cambio pasa en el t0 de esa línea). La primera escena cubre
//            desde el segundo 0 (también el título).
//   lugar    uno de los lugares del mundo (mundo.json → lugares)
//   hora     opcional; una de las horas de ese lugar. Sin hora, la primera de su lista.
//   fundido  opcional; segundos del fundido a negro en el cambio: la mitad baja a negro antes del corte y la otra mitad
//            sube después. Sin fundido, corte directo.
//   ambiente opcional; cambia el ambiente sonoro de esa escena (si no, el del lugar a esa hora, de mundo.json).
// Sin "escenas", el episodio funciona como siempre (todo en el lugar inicial del mundo).

// LN: { "01": { t0, … }, … } (las líneas de timeline.json por id). Devuelve null si el episodio no trae escenas.
export function resolverEscenas(EPI, LN) {
  const lista = EPI.escenas;
  if (lista == null) return null;
  if (!Array.isArray(lista) || !lista.length) throw new Error('episodio.json: «escenas» debe ser una lista con al menos una escena');
  let antes = -1;
  return lista.map((e, i) => {
    const donde = `episodio.json, escenas[${i}]`;
    if (!e.lugar) throw new Error(`${donde}: falta «lugar»`);
    const l = LN[e.desde];
    if (!l) throw new Error(`${donde}: «desde» debe ser el id de una línea (por ejemplo "06"), y no existe la línea «${e.desde}»`);
    const t = i === 0 ? 0 : l.t0;
    if (t <= antes) throw new Error(`${donde}: las escenas deben ir en orden; «${e.desde}» no va después de la escena anterior`);
    antes = t;
    if (e.fundido != null && !(e.fundido >= 0)) throw new Error(`${donde}: «fundido» debe ser un número de segundos`);
    return { lugar: e.lugar, hora: e.hora ?? null, desde: e.desde, t, fundido: i === 0 ? 0 : (e.fundido ?? 0), ambiente: e.ambiente ?? null };
  });
}

// La escena que está al aire en el segundo t.
export function escenaEn(ESC, t) { let e = ESC[0]; for (const x of ESC) if (t >= x.t) e = x; return e; }

// Opacidad del negro (0–1) de los fundidos entre escenas en el segundo t.
export function fundidoEn(ESC, t) {
  let a = 0;
  for (const e of ESC) if (e.fundido > 0) {
    const d = Math.abs(t - e.t) / (e.fundido / 2);
    if (d < 1) { const k = 1 - d; a = Math.max(a, k * k * (3 - 2 * k)); }
  }
  return a;
}
