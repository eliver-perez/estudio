// Set del mundo «casa»: junta sus lugares, cada uno en su archivo de lugares/ con su propia luz.
//   sala        (lugares/sala.js)        en el origen; la de siempre
//   dormitorio  (lugares/dormitorio.js)  el cuarto de los niños, 60 m a la derecha para que su luz no se mezcle
// Solo se ve el lugar que está en escena (episodio.json → escenas). Sin escenas, todo pasa en la sala, como siempre.
// Para la coreografía: set.sala y set.dormitorio (su utilería y sus puntos). Por compatibilidad, set.puerta, set.cajas
// y set.lugares (mesa, alturaMesa, puerta, sofa, tele) siguen siendo los de la sala.
import { juntarLugares } from '../../motor/lugares.js';
import { construirSala } from './lugares/sala.js';
import { construirDormitorio } from './lugares/dormitorio.js';

export function construirSet(ctx) {
  const sala = construirSala(ctx);
  const dormitorio = construirDormitorio({ ...ctx, origenX: 60 });
  const set = juntarLugares({ sala, dormitorio }, 'sala');
  return { ...set, puerta: sala.puerta, cajas: sala.cajas, lugares: sala.puntos };
}
