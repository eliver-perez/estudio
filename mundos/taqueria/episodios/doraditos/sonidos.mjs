// Sonidos de «Doraditos». El ambiente (calle de día) sale de la escena: mundo.json → lugares.esquina.
// Los tiempos (Chago que se va y regresa, el trailero que llega, el taco que cruje, el remate) son los de la coreografía.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const remate = T('09').end;
  return {
    efectos: [
      { tipo: 'pasos', desde: TI.saleChago, hasta: TI.desapareceChago - 1.2, cada: 0.42, gain: 0.3 },   // Chago se va por la entrada lateral
      { tipo: 'pasos', desde: TI.vuelveChago + 1.6, hasta: TI.llegaChago, cada: 0.42, gain: 0.3 },        // regresa con las tortillas
      { tipo: 'pasos', desde: Math.max(0, TI.saleTrailero + 2.5), hasta: TI.llegaTrailero, cada: 0.5, gain: 0.36 },
      { tipo: 'crujido', t: TI.cruje, gain: 0.55 },
    ],
    // la telenovela: empieza cuando Chago se va, baja sola bajo los diálogos y en el remate sube hasta el tope, con el golpe
    // orquestal cuando Chago voltea a la tele. Fondo y golpe generados con ElevenLabs y guardados en el proyecto (ver CLAUDE.md)
    telenovela: {
      archivo: 'sonidos/taqueria/telenovela_fondo.mp3', golpe: 'sonidos/taqueria/telenovela_golpe.mp3',
      desde: TI.novela, volumen: 0.226, bajoVoz: 0.28, golpes: [TI.volteaChago + 0.15],   // 0.226: 3 dB arriba de la muestra B
      curva: [[TI.novela, 0.8], [T("06").end, 0.85], [remate, 0.85], [remate + 0.6, 2.4], [DUR, 2.4]],
    },
    // la plancha chisporrotea cada vez más (los mismos tramos que plancha.tostado en la coreografía)
    plancha: [[0, 0.12], [T('02').t1, 0.12], [T('03').t0, 0.45], [T('05').t1, 0.65], [T('06').t0, 0.8], [T('07').t0, 1], [DUR, 1]],
    // en el remate el radio del puesto casi desaparece: manda la telenovela
    bajarMusica: [[remate + 0.3, DUR + 1]],
  };
}
