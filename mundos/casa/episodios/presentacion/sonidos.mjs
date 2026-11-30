// Plan de sonido de "Conoce a la familia". T('05') da los tiempos de la línea 05 (t0, aud, end, t1).
// Los tiempos del remate salen igual que en la coreografía: FIN = fin del plano 06, ABRE = cuando se abre la puerta.
export default function (T, DUR) {
  const FIN = T('06').t1, ABRE = FIN + 1.6, LLEGA = T('05').end - 1.4;
  return {
    ambiente: 'casa',
    bajarMusica: [[FIN, DUR]],                                     // la música casi desaparece en el remate
    efectos: [
      { tipo: 'pasos', desde: T('03').t0 + 0.05, hasta: T('03').t0 + 0.65, cada: 0.25, gain: 0.18 },   // el niño da un paso al frente
      { tipo: 'alexiaEscucha', t: T('05').t0 + 0.1, gain: 0.12 },                                       // Alexia escucha
      { tipo: 'blip', t: T('05').aud - 0.8, notas: [660, 880, 990, 880, 990], d: 0.06, onda: 'sine', gain: 0.05 },   // procesando
      { tipo: 'alexiaConfirma', t: T('05').end + 0.02, gain: 0.14 },                                    // palomita de pedido
      { tipo: 'zumbido', desde: LLEGA, vuelos: [[LLEGA, LLEGA + 1.3]] },                                 // Claude llega volando
      { tipo: 'whoosh', t: LLEGA, d: 1.4, gain: 0.16 },
      { tipo: 'blip', t: T('05').end + 0.15, notas: [880, 1320], gain: 0.07 },                         // Claude: sorprendido
      { tipo: 'blip', t: T('06').aud, notas: [440, 440], d: 0.09, gain: 0.07 },                         // Claude: serio
      { tipo: 'timbre', t: FIN + 0.5, gain: 0.3 },                                                      // ding-dong
      { tipo: 'cajasCayendo', t: ABRE + 0.3, d: 1.7, gain: 0.35 },                                      // avalancha
      { tipo: 'alexiaConfirma', t: ABRE + 1.0, gain: 0.14 },                                            // Alexia, feliz de su pedido
      { tipo: 'blip', t: ABRE + 0.3, notas: [880, 1320], gain: 0.07 },                                  // Claude: sorprendido
      { tipo: 'womp', t: ABRE + 1.9, gain: 0.12 },                                                      // Claude: apenado
      { tipo: 'trombonTriste', t: ABRE + 2.4, gain: 0.12 },                                             // remate
    ],
  };
}
