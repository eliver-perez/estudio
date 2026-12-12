// Partido de futbol para la tele de cualquier mundo (se dibuja en un canvas 2D). Toma de transmisión desde arriba de la tribuna:
// la cancha con franjas, la portería a la derecha y dos equipos sin escudos, con un marcador genérico («LOC 0 - 0 VIS»).
// Cada jugada dura 3 s y termina en el segundo t: el delantero se lleva el balón, se quita a dos defensas y dispara; con
// gol: false el balón se va por encima del travesaño, con gol: true entra. Entre jugadas, toques en medio campo.
// La acción va al centro de la pantalla (en un video vertical se ven las orillas cortadas).
//
// dibujarFutbol(g, w, h, t, F): F = { jugadas: [{ t, gol }], … } y, opcionales (sin ellos sale idéntico a como salía antes):
//   colores: { ataque, defensa, portero }: colores de los equipos; ataque o defensa también pueden ser { rayas: [fondo, raya] }
//            (playera a rayas verticales). Por defecto, ataque rojo y defensa azul.
//   marcador: true    el marcador cuenta los goles del equipo que ataca (LOC) en cuanto el balón entra.
//   festejo: true     después de cada gol, «¡GOOOL!» grande que parpadea y el delantero brinca, 2.6 s.
//   repeticiones: true después del festejo y hasta la siguiente jugada, la repetición del último gol en cámara lenta, una y
//                      otra vez, con el letrero «REPETICIÓN».
// Solo depende de t: se puede adelantar o regresar.

const lerpN = (a, b, k) => a + (b - a) * k;
export const FESTEJO = 2.6;          // segundos de «¡GOOOL!» después de que el balón entra
const LENTA = 0.55;                  // velocidad de la repetición
const REP_DESDE = 0.9, REP_HASTA = 3.75;   // tramo de la jugada (u, en segundos de jugada) que se repite

function persona(g, x, y, c, k = 1) {
  if (typeof c === 'object') {   // playera a rayas verticales
    const [fondo, raya] = c.rayas;
    g.fillStyle = fondo; g.fillRect(x - 3 * k, y - 9 * k, 6 * k, 8 * k);
    g.fillStyle = raya; g.fillRect(x - 2 * k, y - 9 * k, 1.1 * k, 8 * k); g.fillRect(x + 0.9 * k, y - 9 * k, 1.1 * k, 8 * k);
  } else { g.fillStyle = c; g.fillRect(x - 3 * k, y - 9 * k, 6 * k, 8 * k); }
  g.fillStyle = '#e9b48a'; g.beginPath(); g.arc(x, y - 11.5 * k, 2.6 * k, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(x - 3 * k, y - 1 * k, 2 * k, 3 * k); g.fillRect(x + 1 * k, y - 1 * k, 2 * k, 3 * k);
}
const colorDe = (c) => typeof c === 'object' ? c.rayas[1] : c;

// goles del equipo que ataca hasta el segundo t (cuentan cuando el balón llega a la red)
export function golesHasta(jugadas, t) { return jugadas.filter(j => j.gol && t >= j.t + 0.45).length; }

export function dibujarFutbol(g, w, h, t, F) {
  const ataque = F.colores?.ataque ?? '#d8333a', defensa = F.colores?.defensa ?? '#2d5fd3', portero = F.colores?.portero ?? '#f2c230';
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#3a9c45' : '#2f8a3b'; g.fillRect(i * 28 - (t * 6) % 56, 0, 28, h); }
  g.fillStyle = '#20232b'; g.fillRect(0, 0, w, 18); g.fillStyle = '#c9cfd8'; for (let i = 0; i < 46; i++) g.fillRect((i * 11 + ((i * 7) % 5)) % w, 4 + (i % 3) * 4, 3, 3);   // tribuna
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 26); g.lineTo(w, 26); g.moveTo(0, h - 10); g.lineTo(w, h - 10); g.stroke();
  g.strokeRect(150, 44, 120, 68); g.beginPath(); g.arc(60, 78, 22, 0, 7); g.stroke();
  const PX = 186, PY0 = 58, PY1 = 98;   // portería: poste y travesaño (de lado), con la red atrás
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(PX, PY0, 14, PY1 - PY0);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(PX + i * 3.5, PY0); g.lineTo(PX + i * 3.5, PY1); g.stroke(); }
  g.fillStyle = '#fff'; g.fillRect(PX - 2, PY0 - 3, 17, 4); g.fillRect(PX - 2, PY0, 4, PY1 - PY0);
  const K = 1.5;
  // la jugada en curso (o la que acaba de pasar); con festejo, el gol se queda en pantalla mientras dura
  let J = F.jugadas.find(j => t >= j.t - 3 && t < j.t + (F.festejo && j.gol ? FESTEJO : 1.6)), u = J ? t - (J.t - 3) : 0, repeticion = false;
  if (!J && F.repeticiones) {   // la repetición del último gol, hasta que empiece la siguiente jugada
    const ult = F.jugadas.filter(j => j.gol && t >= j.t + (F.festejo ? FESTEJO : 1.6)).at(-1);
    const sig = F.jugadas.find(j => j.t - 3 > (ult?.t ?? Infinity));
    if (ult && (!sig || t < sig.t - 3)) {
      const s = t - (ult.t + (F.festejo ? FESTEJO : 1.6)), L = (REP_HASTA - REP_DESDE) / LENTA;
      J = ult; u = REP_DESDE + (s % L) * LENTA; repeticion = true;
    }
  }
  let balon, festeja = false;
  if (J) {
    const dx = Math.min(u, 3) / 3, x = 70 + 92 * dx, y = 104 - 16 * dx + Math.sin(u * 9) * 2;
    const def = [[112, 98], [142, 92]].map(([x0, y0], i) => { const k = Math.min(1, Math.max(0, (x - x0 + 6) / 22)); return [x0 - 8 * k, y0 + (i ? -14 : 14) * k]; });
    for (const [a, b] of def) persona(g, a, b, defensa, K);
    persona(g, PX - 9, 86 + Math.sin(t * 3) * 5, portero, K);   // portero
    festeja = F.festejo && J.gol && !repeticion && u > 3.45;
    const brinco = festeja ? -Math.abs(Math.sin((u - 3.45) * 7)) * 7 : 0;
    persona(g, x - 7, y + brinco, ataque, K);
    if (u < 3) balon = [x + 2, y + 1];
    else {   // el disparo: un arco a la red (gol) o por encima del travesaño
      const v = Math.min(1, (u - 3) / 0.45), fin = J.gol ? [PX + 9, 80] : [PX + 16, PY0 - 30];
      balon = [lerpN(x + 2, fin[0], v), lerpN(y + 1, fin[1], v) - Math.sin(Math.PI * v) * 12];
      if (v >= 1 && !J.gol) balon = null;   // se fue a la tribuna
    }
  } else {
    for (let i = 0; i < 6; i++) persona(g, 70 + ((i * 23 + Math.sin(t * 0.8 + i) * 14) % 110), 50 + ((i * 29) % 60) + Math.cos(t * 0.6 + i * 2) * 6, i % 2 ? defensa : ataque, K);
    balon = [125 + Math.sin(t * 1.1) * 40, 80 + Math.sin(t * 1.7) * 16];
  }
  if (balon) { g.fillStyle = '#fff'; g.beginPath(); g.arc(balon[0], balon[1], 3.4, 0, 7); g.fill(); g.fillStyle = '#333'; g.fillRect(balon[0] - 1, balon[1] - 1, 2, 2); }
  const goles = F.marcador ? golesHasta(F.jugadas, t) : 0;
  g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(64, 30, 74, 14); g.fillStyle = '#fff'; g.font = 'bold 10px Arial'; g.fillText(`LOC ${goles} - 0 VIS`, 68, 41);
  g.fillStyle = colorDe(ataque); g.fillRect(64, 30, 3, 14);
  if (festeja) {   // «¡GOOOL!» grande, al centro, que late y parpadea
    const s = u - 3.45, late = 1 + 0.12 * Math.abs(Math.sin(s * 6)), on = Math.floor(s / 0.22) % 4 !== 3;
    g.save(); g.translate(w / 2, h / 2 + 6); g.scale(late, late); g.textAlign = 'center'; g.font = 'bold 30px Arial';
    g.lineWidth = 5; g.strokeStyle = 'rgba(10,12,30,0.9)'; g.strokeText('¡GOOOL!', 0, 10);
    g.fillStyle = on ? '#ffd23a' : '#ffffff'; g.fillText('¡GOOOL!', 0, 10); g.restore(); g.textAlign = 'left';
  }
  if (repeticion) {   // letrero de repetición, abajo al centro
    g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(w / 2 - 42, h - 30, 84, 15); g.fillStyle = '#ffd23a'; g.fillRect(w / 2 - 42, h - 30, 4, 15);
    g.fillStyle = '#fff'; g.font = 'bold 10px Arial'; g.textAlign = 'center'; g.fillText('REPETICIÓN', w / 2 + 2, h - 19); g.textAlign = 'left';
  }
}
