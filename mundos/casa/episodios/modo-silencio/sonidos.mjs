// Plan de sonido de «Modo silencio». T('05') da los tiempos de la línea 05 (t0, aud, end, t1).
// La tele suena todo el episodio: fuerte al principio y, desde que la familia tiene los audífonos (09), amortiguada,
// como si quien ve también los trajera. Baja sola bajo cualquier diálogo, y más bajo los susurros de Alexia.
// Los tiempos salen igual que en la coreografía.
export default function (T, DUR) {
  const d = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const largo = (pts) => pts.slice(1).reduce((s, p, i) => s + d(pts[i], p), 0);
  const IDA = [[2.2, 0.3], [1.85, -1.15], [1.7, -2.55]], VUELTA = [[1.7, -2.55], [1.9, -1.15], [0.5, -0.75], [-0.9, -0.3], [-1.25, 0.35]];
  const TIMBRE1 = T('06').t1 + 0.05, CORRE = TIMBRE1 + 0.2, LLEGA_N = CORRE + largo(IDA) / 2.6, REGRESA = LLEGA_N + 0.3, DEJA = REGRESA + largo(VUELTA) / 2.6;
  const A_VA = DEJA + 0.1, A_LLEGA = A_VA + largo([[-1.6, -0.2], [-1.75, 0.75]]) / 1.4;
  const M_VA = T('08').end, LANZA = M_VA + 1.25;
  const SEC = T('11').t1 + 0.05, TIMBRES = [0, 1.5, 2.8, 3.85, 4.7, 5.35].map(x => SEC + 0.6 + x);
  const VIAJES = []; { let fin = SEC + 0.6; TIMBRES.forEach((b, k) => { const a = Math.max(b, fin), dur = 1.1 + 0.05 * k; VIAJES.push([a, a + dur]); fin = a + dur; }); }
  const efectos = [
    { tipo: 'alexiaEscucha', t: T('01').aud + 0.4, gain: 0.1 },                                       // Alexia oye «baja el volumen»
    { tipo: 'blip', t: T('04').aud + 1.5, notas: [880, 1320], gain: 0.06 },                            // Claude: sorprendido
    { tipo: 'zumbido', desde: 0, vuelos: [[T('05').t0, T('05').t0 + 0.7], [TIMBRE1, TIMBRE1 + 0.9], [T('11').end + 0.05, VIAJES.at(-1)[1]]] },  // Claude flotando (y sus viajes)
    { tipo: 'whoosh', t: T('05').t0, d: 0.8, gain: 0.14 },                                             // vuela al papá
    { tipo: 'timbre', t: TIMBRE1, gain: 0.32 },                                                        // llegan los audífonos
    { tipo: 'pasos', desde: CORRE, hasta: LLEGA_N, cada: 0.17, gain: 0.16 },                           // el niño corre a la puerta…
    { tipo: 'pasos', desde: REGRESA, hasta: DEJA, cada: 0.2, gain: 0.16 },                             // …y regresa con la caja
    { tipo: 'cajasCayendo', t: DEJA + 0.25, d: 0.2, gain: 0.12 },                                      // deja la caja en el piso
    { tipo: 'pasos', desde: A_VA, hasta: A_LLEGA, cada: 0.24, gain: 0.1 },                             // la niña va por los suyos
    { tipo: 'whoosh', t: LANZA, d: 0.5, gain: 0.08 },                                                  // …le avienta los suyos al papá…
    { tipo: 'pasos', desde: LANZA + 0.4, hasta: LANZA + 2.2, cada: 0.36, gain: 0.12 },                 // …y se va a sentar
    { tipo: 'blip', t: T('11').t0, notas: [880, 1320], gain: 0.08 },                                   // Claude: alarmado
    ...TIMBRES.map((t, k) => ({ tipo: 'timbre', t, gain: 0.26 + 0.01 * k })),                          // timbre tras timbre, cada vez más seguidos
    ...VIAJES.map(([a]) => ({ tipo: 'whoosh', t: a + 0.2, d: 0.5, gain: 0.07 })),                      // Claude va y viene…
    ...VIAJES.map(([a, b]) => ({ tipo: 'cajasCayendo', t: a + 0.55 * (b - a), d: 0.22, gain: 0.16 })), // …y apila cada caja
    { tipo: 'blip', t: SEC + 0.2, notas: [440, 440], d: 0.09, gain: 0.06 },                            // Claude: serio
    { tipo: 'womp', t: VIAJES[3][0], gain: 0.07 },                                                     // Claude: resignado
    { tipo: 'alexiaConfirma', t: T('13').end + 0.05, gain: 0.08 },                                     // «De nada»
  ];
  return {
    ambiente: 'casa',
    musica: false,                                     // la música es la de la tele
    tele: { volumen: 0.3, amortiguado: T('09').aud, volumenAmortiguado: 0.11, bajoVoz: 0.3, bajoSusurro: 0.07, susurros: ['02', '04', '10', '13'] },
    volumenVoces: { alexia: 1.8, '02': 2.1 },          // sus susurros: bajitos, pero que se entiendan sobre la tele
    efectos,
  };
}
