// Plan de sonido de «Apaga todo». El ambiente (la sala al anochecer) sale de la escena. Los tiempos son los mismos de la
// coreografía: se toman de su función tiempos().
// La tele suena hasta que Alexia la apaga (se corta en seco). Al apagón, un clic de apagador; en «Refri, apagado», el refri
// que se apaga; y en el corte de la 07, Alexia que se apaga (un zumbido más agudo que baja). Desde ahí la música se calla.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const efectos = [
    { tipo: 'pasos', desde: TI.LEVANTA + 0.5, hasta: TI.LEVANTA + 0.9, cada: 0.4, gain: 0.12 },        // se levanta del sillón
    { tipo: 'alexiaEscucha', t: T('01').aud + 1.75, gain: 0.08 },                                       // «Alexia…»
    { tipo: 'pasos', desde: TI.CAMINA + 0.1, hasta: TI.CAMINA + 0.5, cada: 0.45, gain: 0.16 },           // unos pasos rumbo al pasillo
    { tipo: 'apagador', t: TI.APAGA, gain: 0.35 },                                                      // ¡apagón!
    { tipo: 'apagarse', t: TI.TELE, d: 0.35, f: 900, gain: 0.08 },                                      // la tele
    { tipo: 'apagarse', t: TI.REFRI, d: 1.1, f: 120, gain: 0.22 },                                      // el refri
    { tipo: 'apagarse', t: TI.CORTE, d: 0.9, f: 420, gain: 0.16 },                                      // Alexia se apaga
    { tipo: 'womp', t: TI.TAPA - 0.05, gain: 0.12 },                                                    // remate: el papá se tapa la cara
  ];
  return {
    efectos,
    tele: { volumen: 0.22, hasta: TI.TELE, bajoVoz: 0.3 },
    silencioMusica: [[TI.CORTE - 0.1, DUR + 5]],      // cuando Alexia se apaga, se calla todo
  };
}
