// Plan de sonido de «Música para dormir». T('05') da los tiempos de la línea 05 (t0, aud, end, t1).
// El ambiente lo ponen las escenas (mundo.json → lugares): noche en el dormitorio y casa en la sala, con el fundido.
// Los tiempos salen igual que en la coreografía.
export default function (T, DUR) {
  const SALA = T('06').t0, CAMINA = SALA + 0.05, LLEGA = CAMINA + 1.1;
  const VUELA = T('07').t0 - 0.1, AV = T('07').end, REM = AV + 2.3;   // el papá abre apenas al terminar Claude y las cajas caen
  const ENTRAN = T('08').end - 0.7, MIRAN = T('14').end + 0.45;
  const DEADPAN = T('13').aud + (T('13').end - T('13').aud) * 0.6;
  const PROCESANDO = [660, 880, 990, 880, 990];
  return {
    bajarMusica: [[AV, REM + 0.4], [T('14').end - 0.1, DUR]],   // la avalancha y el final
    efectos: [
      // --- dormitorio de noche (todo más bajito) ---
      { tipo: 'alexiaEscucha', t: T('01').aud + 0.45, gain: 0.1 },                                        // «Alexia,…»: se prende
      { tipo: 'blip', t: T('03').t0 + 0.1, notas: PROCESANDO, d: 0.06, onda: 'sine', gain: 0.04 },        // procesando
      { tipo: 'blip', t: T('03').aud + 0.9, notas: [880, 1320], gain: 0.05 },                              // Claude: sorprendido
      { tipo: 'whoosh', t: T('03').aud + 0.3, d: 0.9, gain: 0.04 },                                         // Claude se acerca a Alexia
      { tipo: 'blip', t: T('05').aud + 0.4, notas: [880, 1320], gain: 0.05 },                              // Claude: sorprendido
      { tipo: 'alexiaConfirma', t: T('05').end + 0.02, gain: 0.12 },                                       // palomita de pedido
      { tipo: 'womp', t: T('05').end + 0.9, gain: 0.06 },                                                  // Claude: apenado
      // --- sala de día ---
      { tipo: 'timbre', t: SALA - 0.35, gain: 0.3 },                                                       // ding-dong: suena mientras el cuarto baja a negro
      { tipo: 'pasos', desde: CAMINA + 0.1, hasta: LLEGA, cada: 0.32, gain: 0.22 },                         // el papá va a la puerta
      { tipo: 'zumbido', desde: VUELA, vuelos: [[VUELA, VUELA + 0.95], [AV + 0.3, AV + 0.7]] },            // Claude entra volando
      { tipo: 'whoosh', t: VUELA, d: 1.0, gain: 0.18 },
      { tipo: 'blip', t: VUELA + 0.1, notas: [880, 1320], gain: 0.07 },                                    // Claude: sorprendido
      { tipo: 'cajasCayendo', t: AV + 0.3, d: 1.7, gain: 0.35 },                                           // avalancha
      { tipo: 'pasos', desde: ENTRAN - 0.6, hasta: ENTRAN + 1.0, cada: 0.24, gain: 0.1 },                   // entra la niña…
      { tipo: 'pasos', desde: ENTRAN, hasta: ENTRAN + 1.75, cada: 0.27, gain: 0.13 },                      // …y el niño
      { tipo: 'alexiaEscucha', t: T('11').end + 0.1, gain: 0.12 },                                         // espera que repitan el pedido
      { tipo: 'alexiaEscucha', t: T('13').t0 + 0.2, gain: 0.1 },
      { tipo: 'blip', t: T('13').aud, notas: [660, 660], d: 0.08, onda: 'sine', gain: 0.05 },              // Claude: tranquilo
      { tipo: 'blip', t: DEADPAN, notas: [440, 440], d: 0.09, gain: 0.07 },                                // Claude: serio
      { tipo: 'blip', t: T('13').end + 0.1, notas: PROCESANDO, d: 0.06, onda: 'sine', gain: 0.05 },        // Alexia: procesando
      { tipo: 'blip', t: T('14').aud + 0.9, notas: [880, 1320], gain: 0.07 },                              // Claude: sorprendido
      { tipo: 'alexiaConfirma', t: T('14').end + 0.02, gain: 0.14 },                                       // palomita: ¡cuarenta tarjetas!
      { tipo: 'trombonTriste', t: MIRAN + 0.5, gain: 0.12 },                                               // remate
    ],
  };
}
