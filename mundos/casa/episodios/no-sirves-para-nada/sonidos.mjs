// Plan de sonido de «No sirves para nada». T('05') da los tiempos de la línea 05 (t0, aud, end, t1).
// El partido suena en la tele todo el episodio: el narrador (línea 01 y 14, con tinte de tele) y un murmullo de estadio muy
// bajo, que sube un poco en cada jugada y se corta en seco cuando Alexia apaga la tele (a media palabra del «¡Gooo…!»).
// Los tiempos salen igual que en la coreografía.
export default function (T, DUR) {
  const DISPARA = T('01').aud + 2.85, FALLA = T('01').aud + 3.4;
  const APAGA = T('14').end, TAPA = APAGA + 1.0;
  const PARA = T('02').t0 + 0.05, CAMINA = T('02').aud + 0.75;
  const VA = T('05').t0 - 0.35;
  const efectos = [
    { tipo: 'zumbido', desde: 0, vuelos: [[VA, VA + 0.8], [APAGA + 0.6, APAGA + 1.3]] },                 // Claude flotando
    { tipo: 'pasos', desde: CAMINA, hasta: CAMINA + 1.0, cada: 0.42, gain: 0.2 },                       // el papá da dos pasos hacia la tele
    { tipo: 'alexiaEscucha', t: T('03').end + 0.1, gain: 0.1 },                                         // Alexia oye «¡No sirves para nada!»
    { tipo: 'blip', t: T('03').end + 0.1, notas: [880, 1320], gain: 0.06 },                             // Claude: sorprendido
    { tipo: 'whoosh', t: VA, d: 0.8, gain: 0.12 },                                                      // Claude vuela a la mesita
    { tipo: 'blip', t: T('06').end + 0.1, notas: [440, 440], d: 0.09, gain: 0.05 },                      // Claude: serio
    { tipo: 'alexiaEscucha', t: T('10').aud + 0.3, gain: 0.08 },                                        // Alexia escucha el «perdóname»
    { tipo: 'alexiaConfirma', t: T('13').end + 0.05, gain: 0.09 },                                      // ✓ «apagando televisión»
    { tipo: 'apagador', t: APAGA, gain: 0.22 },                                                         // clic: la tele se apaga
    { tipo: 'blip', t: APAGA + 0.9, notas: [440, 440], d: 0.09, gain: 0.05 },                            // Claude: serio
    { tipo: 'trombonTriste', t: TAPA + 0.2, gain: 0.12 },                                               // el papá se tapa la cara
  ];
  return {
    ambiente: 'casa',
    // el estadio: muy bajito; un «uuuh» en el tiro fallado y sube con la jugada del gol, hasta que se apaga la tele
    estadio: { desde: 0, hasta: APAGA, volumen: 0.05,
      curva: [[0, 1], [DISPARA - 1.5, 1.4], [DISPARA, 2.6], [FALLA + 0.3, 2.2], [FALLA + 1.4, 1], [APAGA - 2.5, 1.1], [APAGA - 0.4, 2.6]] },
    bajarMusica: [[T('14').t0, DUR]],   // el remate, en silencio
    efectos,
  };
}
