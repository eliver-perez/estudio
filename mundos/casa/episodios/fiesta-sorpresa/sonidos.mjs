// Plan de sonido de «Fiesta sorpresa». T('05') da los tiempos de la línea 05 (t0, aud, end, t1).
// Ambiente: el de la sala al anochecer (sale de la escena). La música de siempre se calla en el apagón; al prender las
// luces entra un golpe de fiesta y después una música de fiesta suave hasta el final.
// Alexia se oye cada vez más tapada: un poco bajo el cojín (06) y muy tapada bajo la montañita (10 y 13).
// El papá (03 y 07) habla desde su cuarto: lo marca episodio.json (fueraDeCuadro) y la mezcla le pone ese tinte.
// Los tiempos salen igual que en la coreografía.
export default function (T, DUR) {
  const SUELTA = T('05').t0 + 0.1, G0 = SUELTA + 0.75, D0 = G0 + 0.85;
  const TR = T('09').end - 0.15, D1 = TR + 0.9, D2 = D1 + 0.9, D3 = D2 + 0.9;
  const APAGA = T('10').end + 0.1, PRENDE = T('11a').aud - 0.2, SALTA = PRENDE + 0.05;
  const PA_CAMINA = T('09b').t0, PA_LLEGA = APAGA + 0.55 + Math.hypot(1.1, 0.1) / 1.15, ABRE = PA_LLEGA + 0.1;
  const PA_ENTRA = T('12').t0 - 0.6, PA_LLEGA_SALA = PA_ENTRA + Math.hypot(0.51, 0.88) / 1.0;
  const C_VA = APAGA + 0.6, C_REGRESA = T('13').aud + 1.6 - 0.1;
  const efectos = [
    { tipo: 'alexiaEscucha', t: T('01').aud + 0.5, gain: 0.08 },                                      // Alexia oye el secreto
    { tipo: 'blip', t: T('02').aud + 0.5, notas: [880, 1320], gain: 0.06 },                            // Claude: ¡lo dijo!
    { tipo: 'zumbido', desde: 0, vuelos: [[SUELTA, D0 + 0.65], [T('08').end, T('09').t0 + 0.1], [TR, D3 + 0.35], [C_VA, C_VA + 1.0], [SALTA, SALTA + 0.3], [C_REGRESA, T('14').t0]] },
    { tipo: 'cobija', t: SUELTA, d: 0.45, gain: 0.05 },                                                // suelta el letrero (papel que cae)…
    { tipo: 'whoosh', t: SUELTA + 0.15, d: 0.7, gain: 0.1 },                                           // …y vuela por el cojín
    { tipo: 'whoosh', t: G0 + 0.1, d: 0.6, gain: 0.08 },
    { tipo: 'cojin', t: D0 + 0.17, gain: 0.2 },                                                        // el cojín sobre Alexia
    { tipo: 'blip', t: T('06').aud + 0.8, notas: [880, 1320], gain: 0.06 },                            // Claude: ¡otra vez!
    { tipo: 'blip', t: T('09').end, notas: [660, 990, 1320], gain: 0.06 },                             // Claude: ¡a la orden!
    ...[TR, D1 - 0.45, D1, D2 - 0.45, D2, D3 - 0.45].map(t => ({ tipo: 'whoosh', t, d: 0.4, gain: 0.07 })),   // va y viene
    { tipo: 'cojin', t: D1 + 0.17, gain: 0.18 }, { tipo: 'cojin', t: D1 + 0.25, gain: 0.16 },         // dos cojines…
    { tipo: 'cobija', t: D2 - 0.05, d: 0.6, gain: 0.12 },                                              // …la cobija…
    { tipo: 'caja', t: D3 + 0.17, gain: 0.2 },                                                         // …y la caja
    { tipo: 'blip', t: T('10').aud + 1.0, notas: [880, 1320], gain: 0.06 },                            // Claude: ¿apagando luces?
    { tipo: 'apagador', t: APAGA, gain: 0.35 },                                                        // se apaga todo
    { tipo: 'pasos', desde: APAGA + 0.15, hasta: APAGA + 2.3, cada: 0.15, gain: 0.08 },                // corren a esconderse
    { tipo: 'whoosh', t: C_VA, d: 0.9, gain: 0.05 },                                                   // Claude también se esconde
    { tipo: 'pasos', desde: PA_CAMINA + 0.1, hasta: PA_LLEGA, cada: 0.55, gain: 0.34, lejos: true },   // el papá viene por el pasillo (desde antes de la 09b)
    { tipo: 'puerta', t: ABRE, d: 0.6, gain: 0.22 },                                                   // abre la puerta del pasillo
    { tipo: 'apagador', t: PRENDE, gain: 0.35 },                                                       // prende la luz…
    { tipo: 'fiesta', t: PRENDE + 0.03, gain: 0.24 },                                                  // …¡ta-dá!
    { tipo: 'pasos', desde: PA_ENTRA, hasta: PA_LLEGA_SALA, cada: 0.45, gain: 0.2 },                   // el papá entra a la sala
    { tipo: 'blip', t: T('13').aud + 1.0, notas: [520, 390], gain: 0.06 },                             // Claude: apenado
    { tipo: 'whoosh', t: C_REGRESA, d: 0.8, gain: 0.06 },                                              // regresa junto a la montañita
    { tipo: 'pasos', desde: T('14').t0 + 0.1, hasta: T('14').t0 + 2.6, cada: 0.3, gain: 0.08 },        // los niños van con el papá
    { tipo: 'blip', t: T('14').t0, notas: [440, 440], d: 0.09, gain: 0.06 },                           // Claude: serio, a la cámara
  ];
  return {
    efectos,
    silencioMusica: [[APAGA - 0.2, DUR + 5]],          // la música de siempre se calla en el apagón…
    fiesta: { desde: PRENDE + 0.1, volumen: 0.12 },      // …y al prender las luces entra la de fiesta, suave
    amortiguar: { alexia: [[T('05').end, 0.45], [T('09').end, 0.82]] },   // 06 bajo el cojín; 10 y 13 bajo la montañita
    volumenVoces: { '02': 3.2, '06': 2.6, '10': 3.0, '13': 2.8, '11a': 0.75, '11b': 0.75, '11c': 0.75 },   // Alexia fuerte (y tapada, que se entienda); el «¡Sorpresa!» de tres voces sin saturar
  };
}
