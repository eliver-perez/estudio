// Plan de sonido de «La tele manda». El ambiente (la sala al anochecer) sale de la escena. Los tiempos son los mismos de la
// coreografía: se toman de su función tiempos().
// La telenovela suena toda la escena desde la tele (el mismo fondo y golpe de la taquería, generados con ElevenLabs y guardados
// en sonidos/casa/; ver CLAUDE.md), baja sola bajo los diálogos, sube en la propuesta y da su «¡tan, tan, taaan!» cuando la
// familia voltea a ver a Alexia. Al apagón, el clic del apagador; con el «¡Acepto!», la palomita de Alexia. La música de
// siempre solo suena en el título: después manda la telenovela.
import { tiempos } from './coreografia.js';

export default function sonidos(T, DUR) {
  const TI = tiempos(T);
  const efectos = [
    { tipo: 'alexiaEscucha', t: T('01').aud + 0.1, gain: 0.08 },        // el galán dice «Alexia…»
    { tipo: 'apagador', t: TI.APAGA, gain: 0.35 },                      // ¡apagón!
    { tipo: 'alexiaEscucha', t: T('12').aud + 0.1, gain: 0.07 },
    { tipo: 'alexiaConfirma', t: TI.PALOMITA, gain: 0.16 },             // la palomita del «¡Acepto!»
    { tipo: 'womp', t: TI.TAPA - 0.05, gain: 0.12 },                    // remate: el papá se tapa la cara
  ];
  return {
    efectos,
    telenovela: {
      archivo: 'sonidos/casa/telenovela_fondo.mp3', golpe: 'sonidos/casa/telenovela_golpe.mp3',
      desde: 0, volumen: 0.2, bajoVoz: 0.28, golpes: [TI.VOLTEAN + 0.1],
      curva: [[0, 0.9], [T('12').t0, 0.9], [T('12').t0 + 0.4, 1.3], [TI.VOLTEAN, 1.3], [TI.VOLTEAN + 0.5, 1.7], [DUR, 1.7]],
    },
    silencioMusica: [[T('01').t0, DUR + 5]],
  };
}
