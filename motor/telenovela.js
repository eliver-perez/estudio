// Telenovela genérica para la tele de cualquier mundo (se dibuja en un canvas 2D; sin nombres ni letreros): dos siluetas, él y
// ella, en un cuarto en penumbra. Planos de unos 3 s con acercamiento lento: los dos frente a frente (tipo 0), él de cerca (1),
// ella de cerca (2) y, de vez en cuando, un acercamiento rápido a los ojos de ella (3). La luz cambia de morado a rojo y una
// lámpara parpadea. Solo depende de u (segundos desde que empezó): se puede adelantar o regresar.
//
// dibujarTelenovela(g, W, H, u, { planos }) → { hue, brillo, tipo }
//   hue: el tono de la luz del plano (para teñir el resplandor de la tele) y brillo: su fuerza (0–1.x; baja en cada corte).
//   planos (opcional): [[u, tipo], …] en orden: cada plano empieza en ese segundo (desde que empezó la telenovela) y dura hasta
//   el siguiente; así la imagen puede ir con el diálogo (por ejemplo, él de cerca cuando habla el galán). Sin planos, la
//   secuencia de siempre (cortes cada 3.1 s), idéntica a como salía antes.

export const PLANOS_NOVELA = [0, 2, 1, 0, 3, 1, 2, 0, 2, 3, 1, 0];
const DUR_P = 3.1;

function planoEn(u, planos) {
  if (!planos) { const n = Math.floor(u / DUR_P); return { tipo: PLANOS_NOVELA[n % PLANOS_NOVELA.length], p: (u % DUR_P) / DUR_P, desde: (u % DUR_P) }; }
  let i = 0; while (i + 1 < planos.length && u >= planos[i + 1][0]) i++;
  const u0 = Math.min(u, planos[i][0]), u1 = planos[i + 1] ? planos[i + 1][0] : u0 + DUR_P;
  const desde = Math.max(0, u - planos[i][0]);
  return { tipo: planos[i][1], p: Math.min(1, desde / Math.max(0.5, u1 - u0)), desde };
}

export function dibujarTelenovela(g, W, H, u, { planos } = {}) {
  const { tipo, p, desde } = planoEn(u, planos);
  const hue = 300 + 45 * (0.5 + 0.5 * Math.sin(u * 0.35)), parp = 0.85 + 0.15 * Math.sin(u * 13) * Math.sin(u * 5.3);
  const ezz = (x) => x * x * (3 - 2 * x);
  const zoom = tipo === 3 ? 1 + 1.6 * ezz(Math.min(1, p * 2.2)) : 1 + 0.22 * p;
  const fondo = g.createRadialGradient(W * 0.3, H * 0.35, 4, W * 0.5, H * 0.5, W * 0.75);
  fondo.addColorStop(0, `hsl(${hue},55%,${30 * parp}%)`); fondo.addColorStop(1, `hsl(${hue + 20},60%,6%)`);
  g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  g.fillStyle = `hsla(${hue - 30},70%,70%,${0.12 * parp})`; g.beginPath(); g.moveTo(W * 0.62, 0); g.lineTo(W * 0.85, 0); g.lineTo(W * 0.55, H); g.lineTo(W * 0.2, H); g.fill();   // rayo de luz de una ventana
  g.save(); g.translate(W / 2, H * 0.55); g.scale(zoom, zoom);
  const borde = `hsl(${hue - 25},90%,70%)`;
  const el = (x, s) => {   // él: hombros anchos, pelo corto
    g.fillStyle = '#0b0710'; g.beginPath(); g.ellipse(x, 62 * s, 46 * s, 44 * s, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(x, -4 * s, 17 * s, 21 * s, 0, 0, 7); g.fill(); g.fillRect(x - 7 * s, 10 * s, 14 * s, 16 * s);
    g.strokeStyle = borde; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, -4 * s, 17 * s, 21 * s, 0, -1.2, 0.9); g.stroke();
  };
  const ella = (x, s) => {   // ella: pelo largo y suelto, hombros angostos
    g.fillStyle = '#0b0710'; g.beginPath(); g.ellipse(x, 66 * s, 38 * s, 40 * s, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(x, 6 * s, 22 * s, 34 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x, -6 * s, 16 * s, 19 * s, 0, 0, 7); g.fill();
    g.strokeStyle = borde; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, -6 * s, 16 * s, 19 * s, 0, 2.2, 4.3); g.stroke();
  };
  if (tipo === 0) { el(-50, 1); ella(48, 0.95); }
  else if (tipo === 1) { el(-10, 1.7); }
  else if (tipo === 2) { ella(8, 1.7); }
  else {   // acercamiento rápido a los ojos de ella (brillan en la sombra)
    ella(0, 1.7);
    g.fillStyle = `hsla(${hue - 20},80%,85%,${0.6 + 0.4 * Math.sin(u * 3)})`;
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 9, -12, 4.5, 1.6, 0, 0, 7); g.fill(); }
  }
  g.restore();
  const corte = Math.min(1, (planos ? desde : p * DUR_P) / 0.12);   // cada corte entra con un destello oscuro
  if (corte < 1) { g.fillStyle = `rgba(0,0,0,${1 - corte})`; g.fillRect(0, 0, W, H); }
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);   // franjas de cine
  return { hue, brillo: parp * (tipo === 3 ? 0.75 : 1) * corte, tipo };
}
