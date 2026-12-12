// Plan de sonido de «Despiértame temprano». El ambiente (el cuarto de noche) sale de las escenas. Los tiempos son los mismos
// de la coreografía: se toman de su función tiempos().
// A las 4:00 arranca la alarma «bonita» (cajita musical a todo volumen con pitidos) y no se calla hasta que el niño se
// despierta con el «¡NO!». Mientras suena, la música se calla; regresa para el remate.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const PROCESANDO = [660, 880, 990, 880, 990];
  return {
    efectos: [
      // --- escena 1: a la hora de dormir (todo bajito) ---
      { tipo: 'alexiaEscucha', t: T('01').aud + 0.5, gain: 0.08 },                                   // «Alexia,…»
      { tipo: 'blip', t: T('03').t0 + 0.1, notas: PROCESANDO, d: 0.06, onda: 'sine', gain: 0.035 },  // procesando
      { tipo: 'alexiaConfirma', t: T('03').end + 0.05, gain: 0.08 },                                 // alarma programada (la campanita del reloj)
      // --- escena 2: de madrugada ---
      { tipo: 'cobija', t: TI.SALTA - 0.05, d: 0.45, gain: 0.12 },                                   // la niña se sienta de golpe
      { tipo: 'pasos', desde: TI.ENTRA_P + 0.3, hasta: TI.ENTRA_P + TI.CAMINO_P, cada: 0.36, gain: 0.16 }, // entra el papá…
      { tipo: 'pasos', desde: TI.ENTRA_M + 0.3, hasta: TI.ENTRA_M + TI.CAMINO_M, cada: 0.33, gain: 0.12 }, // …y la mamá
      { tipo: 'cobija', t: TI.DESPIERTA - 0.05, d: 0.45, gain: 0.14 },                               // el niño se sienta
      // --- remate ---
      { tipo: 'womp', t: TI.REM_ANCHO + 0.25, gain: 0.1 },
    ],
    alarma: { desde: TI.ALARMA, hasta: TI.DESPIERTA, volumen: 0.3, bajoVoz: 0.15 },   // bajo las voces queda ~9 dB abajo
    volumenVoces: { '10': 1.35 },                     // Alexia, sobre la alarma
    silencioMusica: [[TI.ESC2 - 0.6, TI.DESPIERTA + 0.4]],
  };
}
