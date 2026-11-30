// Plan de sonido de "La fila 40". T('07') da los tiempos de la línea 07 (t0, aud, end, t1).
// Tipos de efecto: pasos, zumbido, whoosh, blip, womp, boing, trombonTriste, destello, clank, pajaro, pitidoReversa.
export default function (T, DUR) {
  const fin = T('13').t1, m11 = (T('11').aud + T('11').t1) / 2;
  return {
    ambiente: 'obra',
    reversa: [1.2, 14.6, 33.5],                                   // pitidos de reversa de la maquinaria
    bajarMusica: [[T('07').t1, T('08').t0]],                       // la música casi desaparece en la toma aérea
    efectos: [
      { tipo: 'pasos', desde: 0.45, hasta: 2.5 },                   // el jefe entra caminando
      { tipo: 'pasos', desde: T('01').t1 - 0.6, hasta: T('01').t1, cada: 0.3, gain: 0.25 },   // el empleado se voltea
      { tipo: 'pasos', desde: T('07').t0 + 0.1, hasta: T('07').t0 + 0.5, cada: 0.3, gain: 0.25 },
      { tipo: 'pasos', desde: T('08').t0 - 0.1, hasta: T('08').t0 + 0.3, cada: 0.3, gain: 0.25 },
      { tipo: 'zumbido', desde: 3.4, vuelos: [[3.5, 5.7], [fin + 0.5, DUR]] },
      { tipo: 'whoosh', t: 3.6, d: 1.4, gain: 0.18 },               // Claude llega volando
      { tipo: 'whoosh', t: fin + 0.5, d: 1.6, gain: 0.18 },         // Claude se va
      { tipo: 'whoosh', t: T('07').t1, d: 1.8, gain: 0.22 },        // la cámara sube a la toma aérea
      { tipo: 'blip', t: T('04').t0 - 0.5, notas: [660, 990, 1320, 880, 1180, 740], d: 0.06, gain: 0.08 },  // procesando
      { tipo: 'blip', t: T('06').aud - 0.1, notas: [880, 1320], gain: 0.1 },                               // feliz
      { tipo: 'womp', t: T('07').aud - 0.05, gain: 0.16 },                                                  // apenado
      { tipo: 'blip', t: T('09').t0, notas: [440, 440], d: 0.09, gain: 0.08 },                              // serio
      { tipo: 'blip', t: T('11').t0 + 0.05, notas: [523, 659, 784, 1046], d: 0.08, onda: 'tri', gain: 0.09 }, // orgulloso
      { tipo: 'boing', t: T('12').aud + 1.0, gain: 0.22 },                                                  // sorprendido
      { tipo: 'blip', t: T('13').t0 + 0.05, notas: [784, 988, 1175, 1568], d: 0.07, onda: 'tri', gain: 0.09 }, // emocionado
      { tipo: 'trombonTriste', t: T('07').t1 + 1.2, gain: 0.16 },   // remate de la toma aérea
      { tipo: 'destello', t: m11, gain: 0.12 },                     // brillo de la fila 40
    ],
  };
}
