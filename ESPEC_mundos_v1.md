# Especificación: reorganizar el proyecto en «mundos» y agregar el skill de ideas

Lee este documento completo antes de empezar. Ejecuta las fases en orden y verifica cada una antes de pasar a la siguiente. Si algo de este documento choca con lo que encuentras en el código, detente y explícame el conflicto antes de improvisar.

## Objetivo

Hoy el proyecto tiene un solo escenario (parque solar) y un solo elenco (jefe, empleado y Claude). Quiero poder tener **varios mundos**: obra, oficina, restaurante, etc. Cada mundo tiene su propio escenario, sus personajes, sus ideas y sus episodios, pero **todos comparten el mismo motor** (animación, caras, boca, render y sonido). Así, cuando se mejora el motor, se mejoran todos los mundos.

Además, quiero un **skill de ideas** que proponga y desarrolle guiones para cualquier mundo.

En esta especificación solo se crea el mundo `obra`, migrando lo que ya existe. Los mundos nuevos se agregarán después con otras especificaciones.

## Fase 0 · Respaldo

1. Si el proyecto no es un repositorio git, inicialízalo (`git init`), crea un `.gitignore` con `node_modules/`, `build/`, `salida/` y `.DS_Store`, y haz un commit llamado «Estado antes de reorganizar en mundos».
2. Corre `npm run render -- la-fila-40 --prueba=5,12,22,27.5,40` y guarda esas imágenes en `referencia/antes/`. Las vas a comparar al final.

## Fase 1 · Nueva estructura de carpetas

Estructura final:

```
estudio-reels/
  player.html                  Reproductor genérico: carga ?mundo=<m>&ep=<e>
  motor/
    personajes.js              (sin cambios de lógica) makeHuman, makeClaude, caras, boca
    animacion.js               (sin cambios de lógica) resortes, kf, boca según la voz, animHuman
  mundos/
    obra/
      mundo.json               Ficha del mundo: descripción, escenario, personajes y su personalidad
      set.js                   Escenario + iluminación (antes motor/sets/parque-solar.js + la luz que estaba en player.html)
      elenco.js                Personajes de este mundo (antes motor/elenco.js)
      ideas.md                 Banco de ideas: pendientes, usadas y descartadas
      episodios/
        la-fila-40/            (se mueve completo: episodio.json, coreografia.js, sonidos.mjs, voces/)
  herramientas/                Scripts de Node (adaptados a mundo/episodio)
  .claude/skills/ideas-episodios/SKILL.md
  CLAUDE.md                    (reescrito, ver Fase 5)
  build/<mundo>/<episodio>/    Generado
  salida/<mundo>/<episodio>.mp4
```

Usa `git mv` para mover archivos, así se conserva el historial. Borra `motor/sets/` y `motor/elenco.js` una vez movidos.

## Fase 2 · Cambios de código

### 2.1 `mundos/obra/set.js`: el escenario se encarga de su propia luz

- Mueve a `set.js` todo lo de iluminación y ambiente que hoy está en `player.html`: cielo (`Sky`), mapa de entorno (PMREM), niebla, sol direccional con sombras, luz hemisférica y `toneMappingExposure`. Cada mundo necesita su propia luz (la oficina será interior, sin cielo).
- La firma queda así:
  ```js
  export function construirSet({ THREE, RoundedBoxGeometry, Sky, scene, renderer }) {
    // ... construye cielo, luces, terreno, filas, maquinaria, utilería ...
    return {
      actualizarLuz(posCamara, puntoMirado) { /* mueve la cámara de sombras del sol como hoy hace player.html (incluye el caso de toma aérea: posCamara.y > 8) */ }
    };
  }
  ```
- `player.html` ya no crea luces. Llama a `construirSet(...)` y, en cada cuadro, a `set.actualizarLuz(pos, look)` antes de renderizar.
- El resultado visual debe ser **idéntico** al actual.

### 2.2 `mundos/obra/elenco.js`: el elenco declara a todos sus personajes, Claude incluido

```js
export const ELENCO = {
  jefe:   { tipo: 'humano', ...(los mismos valores que hoy tiene motor/elenco.js para jefe) },
  emp:    { tipo: 'humano', ...(los mismos valores de emp) },
  claude: { tipo: 'claude' },
};
```

- Las llaves (`jefe`, `emp`, `claude`) deben coincidir exactamente con el campo `quien` de `episodio.json`.
- `player.html` construye el elenco de forma genérica: `cast[id] = spec.tipo === 'claude' ? kit.makeClaude() : kit.makeHuman(spec)`.

### 2.3 Coreografía de la-fila-40

Hoy hace `const { jefe, emp, cl } = cast;`. Cámbialo a `const { jefe, emp, claude: cl } = cast;`. Nada más cambia en la coreografía.

### 2.4 `player.html`

- Parámetros de URL: `?mundo=obra&ep=la-fila-40` (más los actuales `preview`, `w` y `h`).
- Rutas: `mundos/${mundo}/episodios/${ep}/episodio.json`, `build/${mundo}/${ep}/timeline.json`, `mundos/${mundo}/set.js`, `mundos/${mundo}/elenco.js` y `mundos/${mundo}/episodios/${ep}/coreografia.js`.
- Quita el campo `set` de `episodio.json`: el escenario lo define el mundo.

### 2.5 Herramientas (`herramientas/*.mjs`)

- Todos los comandos reciben `mundo/episodio`, por ejemplo: `npm run episodio -- obra/la-fila-40`.
- `episodioDesdeArgs()` devuelve `{ mundo, ep, dir, build, datos }`, con `dir = mundos/<mundo>/episodios/<ep>` y `build = build/<mundo>/<ep>`.
- La salida pasa a `salida/<mundo>/<ep>.mp4`.
- `linea-tiempo.mjs` guarda en el timeline la ruta del wav con el nuevo `build`.
- La vista previa abre `player.html?mundo=<m>&ep=<e>&preview=1&w=540&h=960`.
- Si alguien escribe solo el episodio sin mundo, el mensaje de error debe explicar el formato correcto: `npm run episodio -- obra/la-fila-40`.
- Nuevo comando `npm run mundos`: lista los mundos y sus episodios, indicando cuáles tienen voces completas y cuáles ya tienen video en `salida/`.

### 2.6 Sonido

- `sonidos.mjs` de cada episodio no cambia.
- En `sonido.mjs`, el campo `ambiente` acepta `'obra'` (el actual) o `'ninguno'`. Deja preparado el lugar para ambientes nuevos (comentario «aquí se agregan ambientes de otros mundos, por ejemplo 'oficina'»), pero no los implementes todavía.

## Fase 3 · `mundos/obra/mundo.json` (ficha del mundo)

Esta ficha la lee el skill de ideas. Créala con este contenido (puedes mejorar la redacción, no el sentido):

```json
{
  "id": "obra",
  "nombre": "La obra",
  "descripcion": "Parque solar en construcción al aire libre, en el norte de México. Humor de obra: el jefe con prisa, el empleado bien intencionado y Claude, el asistente que siempre dice la verdad incómoda con toda amabilidad.",
  "escenario": {
    "elementos": ["40 filas de paneles solares sobre estructuras metálicas (la fila más cercana es la 40)", "manipuladora telescópica amarilla con tarima de paneles", "camión plataforma con tarimas", "caseta de obra con letrero PARQUE SOLAR", "carretes de cable", "tarimas de paneles en el piso", "conos y cinta de precaución", "caja de herramientas", "sierra al fondo, cielo de tarde"],
    "chistesVisualesPosibles": ["toma aérea que revela un error en todas las filas", "objetos que salen volando con el viento", "plano de detalle de un panel o una fila", "maquinaria que se mueve o pita en reversa", "Claude volando entre las filas"]
  },
  "personajes": {
    "jefe": { "rol": "Supervisor de obra", "personalidad": "Seguro de sí mismo, con prisa, quiere ahorrar y presumir; se desinfla cuando le sale mal. Se tapa la cara cuando ya no puede más.", "voz": "Masculina madura y grave (ElevenLabs: Alberto, Asgard o Enrique Mondragón)" },
    "emp": { "rol": "Empleado de obra", "personalidad": "Joven, trabajador y bien intencionado, pero distraído. Responde con orgullo antes de darse cuenta del error.", "voz": "Masculina joven (ElevenLabs: Antonio, Lucas o Carlos)" },
    "claude": { "rol": "Asistente (robot de pantalla que flota)", "personalidad": "Educado, servicial, calcula todo al instante y suelta verdades incómodas con toda amabilidad. Es expresivo con su pantalla: feliz, emocionado, serio, sorprendido, pensando, apenado u orgulloso.", "voz": "Simpática y tranquila (el proyecto le agrega un tinte electrónico)" }
  },
  "capacidades": ["caminar", "girar", "apuntar", "levantar los puños", "taparse la cara", "Claude vuela, brinca y mueve sus bracitos", "toma aérea", "subtítulos", "título y moraleja al final"]
}
```

## Fase 4 · Skill de ideas: `.claude/skills/ideas-episodios/SKILL.md`

Crea el skill con frontmatter `name: ideas-episodios` y una `description` que diga cuándo usarlo: «Proponer ideas y escribir guiones de episodios cortos para un mundo del proyecto (obra, oficina, etc.). Usar cuando el usuario pida ideas, un guion o un episodio nuevo».

El cuerpo del skill debe indicar este flujo:

1. **Elegir el mundo.** Si el usuario no lo dice, lista los mundos (`mundos/*/mundo.json`) y pregunta cuál.
2. **Leer el contexto del mundo:** `mundo.json`, `ideas.md` (para no repetir chistes y retomar pendientes) y los títulos de los episodios existentes.
3. **Proponer de 3 a 5 ideas**, cada una con:
   - Título.
   - Premisa en una o dos líneas.
   - Remate visual.
   - Personajes que participan.
   - Dificultad de animación: baja, media o alta. Alta = requiere utilería o movimientos que el motor todavía no hace.

   Agrega una línea con tu favorita y por qué.
4. **Reglas de la fórmula** (obligatorias):
   - Cada episodio se entiende solo, sin conocer otros episodios.
   - El chiste se entiende a la primera. Si hay que explicarlo, se descarta o se reescribe.
   - Tiene un remate visual al final.
   - Entre 8 y 14 líneas de diálogo, para unos 30 a 60 segundos.
   - Cada personaje habla según su personalidad de `mundo.json`.
   - Claude dice verdades incómodas con amabilidad, nunca es grosero.
   - Lenguaje natural de México y frases cortas, fáciles de decir en voz alta.
   - Nada de personajes, marcas ni mascotas de terceros.
5. **Cuando el usuario elija una idea:** escribir el guion línea por línea con indicaciones breves de acción entre paréntesis. Esperar a que lo apruebe o pida cambios.
6. **Con el guion aprobado:**
   - Crear `mundos/<mundo>/episodios/<id-episodio>/` con `episodio.json` (título, moraleja opcional, líneas con `id`, `quien`, `archivo`, `texto` y pausas donde haga falta) y la carpeta `voces/` vacía.
   - Entregar la lista de líneas para ElevenLabs: nombre de archivo, personaje, voz sugerida y el texto con tags de emoción en inglés entre corchetes. Ejemplo: `03_jefe.mp3 — [proud] ¡Eso! Así se trabaja.`
   - **No** escribir `coreografia.js` ni `sonidos.mjs` todavía. Eso se hace cuando las voces estén en la carpeta (ver CLAUDE.md).
7. **Actualizar `ideas.md`:** la elegida pasa a «Usadas» con la fecha, y las no elegidas quedan en «Pendientes» o en «Descartadas» si el usuario las rechazó, con una nota breve del motivo.

Crea también `mundos/obra/ideas.md` con tres secciones (`## Pendientes`, `## Usadas`, `## Descartadas`):
- En «Usadas» va «La fila 40».
- En «Pendientes» van estas ideas, con una línea de premisa cada una:
  - «El ahorro»: la mitad de los tornillos, un panel sale volando.
  - «El descanso»: ¿cuánto falta?, Claude ayudando lo hace más lento y termina girando con un panel.
  - «La sombra»: la fila nueva quedó perfecta… junto a un árbol enorme.
  - «La foto para el cliente»: Claude encuadra solo lo que está perfecto.
  - «La inspección»: Claude dicta un reporte demasiado honesto.

## Fase 5 · Reescribir `CLAUDE.md`

Reescribe `CLAUDE.md` completo, sin parches, con todo lo que ya tiene (comandos, cómo se anima, reglas de estilo y lista de revisión) actualizado a la estructura de mundos, más:

- **Mundos:** qué son y cómo está organizada cada carpeta.
- **Comandos con el formato `mundo/episodio`**, incluido `npm run mundos`.
- **Flujo completo de un episodio:**
  1. Ideas y guion con el skill `ideas-episodios`.
  2. El usuario genera las voces.
  3. `linea-tiempo`.
  4. Coreografía, con `obra/la-fila-40/coreografia.js` como ejemplo de referencia.
  5. Sonidos.
  6. Imágenes de prueba de cada plano y revisión.
  7. Vista previa.
  8. Render.
- **Cómo agregar un mundo nuevo:**
  1. Crear `mundos/<id>/` con `mundo.json`, `set.js` (que construye su escenario y su luz y devuelve `actualizarLuz`), `elenco.js`, `ideas.md` y `episodios/`.
  2. Crear un episodio corto de prueba para verificar encuadres y luz.
  3. Si el mundo necesita un ambiente sonoro nuevo, agregarlo en `sonido.mjs`.
- **Personajes:** cada mundo declara a su elenco. Claude (`tipo: 'claude'`) puede aparecer en cualquier mundo. Los humanos se definen con los parámetros de `makeHuman`; documenta cada parámetro.
- **Regla:** no duplicar código del motor dentro de un mundo. Si un mundo necesita algo nuevo del motor (otra animación, otro accesorio), se agrega en `motor/` de forma genérica.

## Fase 6 · Verificación (obligatoria)

1. `npm run mundos` muestra `obra` con `la-fila-40` y sus 13 voces.
2. `npm run linea-tiempo -- obra/la-fila-40` da la **misma duración** que antes (46.76 s).
3. `npm run render -- obra/la-fila-40 --prueba=5,12,22,27.5,40` y compara contra `referencia/antes/`. Las imágenes deben verse iguales. Si alguna difiere, corrige antes de seguir.
4. `npm run episodio -- obra/la-fila-40` genera `salida/obra/la-fila-40.mp4` completo, con audio.
5. `npm run vista-previa -- obra/la-fila-40` abre y reproduce con audio.
6. Prueba el skill: pídete a ti mismo «dame ideas para el mundo obra» y confirma que lee `mundo.json` e `ideas.md` y propone ideas con el formato indicado. No crees el episodio en esta prueba.
7. Borra `referencia/` y haz un commit llamado «Proyecto reorganizado en mundos + skill de ideas».

Al terminar, dame un resumen corto de lo que cambió, los comandos nuevos y cualquier cosa que no se pudo hacer exactamente como dice este documento.
