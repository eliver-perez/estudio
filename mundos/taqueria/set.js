// Set del mundo «taquería»: por ahora un solo lugar, la esquina del puesto «Tacos Nene» (lugares/esquina.js), con sus horas
// dia, tarde y lluvia. Se junta con juntarLugares() para que los episodios puedan elegir la hora con «escenas» y para que
// agregar otro lugar más adelante (por ejemplo, la cocina de Chago) sea solo otro archivo en lugares/.
// Para la coreografía: set.esquina (utilería y puntos; ver CLAUDE.md, «Utilería y lugares del mundo taquería»).
import { juntarLugares } from '../../motor/lugares.js';
import { construirEsquina } from './lugares/esquina.js';

export function construirSet(ctx) {
  const esquina = construirEsquina(ctx);
  return juntarLugares({ esquina }, 'esquina');
}
