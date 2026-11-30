# Estudio de reels: instrucciones para Claude Code

Este proyecto hace **episodios cortos animados en 3D** (formato vertical 1080×1920, 30 fps, para Reels, TikTok y Shorts) dibujados **con código** en three.js. No usa video generado con IA. Cada cuadro se dibuja en un navegador sin ventana y luego ffmpeg arma el MP4 con las voces, los efectos y la música.

El dueño del proyecto escribe o aprueba los guiones y genera las voces (ElevenLabs). Tu trabajo es proponer ideas y guiones (skill `ideas-episodios`) y convertir cada guion en un episodio: tiempos, coreografía, cámaras, sonido y render.

## Mundos

Un **mundo** es un lugar con su propio escenario, su luz, su elenco, su banco de ideas y sus episodios: la obra, la oficina, un restaurante… Todos los mundos comparten **el mismo motor** (`motor/`, `player.html` y `herramientas/`): animación, caras, boca, render y sonido. Cuando se mejora el motor, mejoran todos los mundos.

Hoy existe un mundo: **`obra`** (parque solar en construcción; jefe, empleado y Claude).

```
player.html                        Reproductor genérico: ?mundo=<m>&ep=<e> (+ preview, w, h). Render, cámara, subtítulos, título, moraleja, fundidos y API window.renderFrame(t)
motor/
  personajes.js                    makeHuman() (humanos de bloques articulados), makeClaude() (robot con pantalla que flota), caras dibujadas, boca
  animacion.js                     Resortes, fotogramas clave (kf), boca según la voz, parpadeo, animHuman()
mundos/<mundo>/
  mundo.json                       Ficha del mundo: descripción, escenario, chistes visuales posibles, personajes (rol, personalidad, voz) y capacidades
  set.js                           construirSet(): escenario + iluminación del mundo; devuelve actualizarLuz()
  elenco.js                        ELENCO: los personajes del mundo (humanos y Claude)
  ideas.md                         Banco de ideas: Pendientes, Usadas y Descartadas
  episodios/<ep>/
    episodio.json                  Guion: título, moraleja, líneas (quién habla, archivo de voz, texto, pausas)
    voces/                         MP3 de cada línea (01_jefe.mp3, 02_empleado.mp3, …)
    coreografia.js                 Posiciones, gestos, expresiones y cámaras del episodio
    sonidos.mjs                    Plan de efectos de sonido del episodio
herramientas/                      Scripts de Node (línea de tiempo, sonido, render, vista previa, lista de mundos)
.claude/skills/ideas-episodios/    Skill para proponer ideas y escribir guiones
build/<mundo>/<ep>/                Generado (timeline.json, voces recortadas, mezcla.wav, pruebas/, cuadros/); no se edita a mano
salida/<mundo>/<ep>.mp4            Video final generado
```

## Comandos

Todos los comandos de episodio reciben **`mundo/episodio`**, por ejemplo `obra/la-fila-40`.

| Comando | Qué hace |
|---|---|
| `npm run mundos` | Lista los mundos y sus episodios: cuántas voces hay de las que pide el guion, si falta coreografía o sonidos y si ya hay video en `salida/` |
| `npm run linea-tiempo -- obra/la-fila-40` | Recorta el silencio de las voces, mide su duración y volumen, y escribe `build/obra/la-fila-40/timeline.json` |
| `npm run sonido -- obra/la-fila-40` | Genera el ambiente, los efectos y la música por código, y mezcla todo en `build/obra/la-fila-40/mezcla.wav` |
| `npm run render -- obra/la-fila-40 --prueba=1.5,10,27` | Saca imágenes fijas de esos segundos a `build/obra/la-fila-40/pruebas/` (rápido, úsalo siempre antes de renderizar) |
| `npm run render -- obra/la-fila-40` | Render completo a `salida/obra/la-fila-40.mp4`. Opciones: `--desde=10 --hasta=20` para un tramo, `--hilos=4` |
| `npm run vista-previa -- obra/la-fila-40` | Abre el navegador con reproducción en tiempo real y audio, para revisar ritmo y actuación |
| `npm run episodio -- obra/la-fila-40` | Todo en uno: línea de tiempo, sonido y render |

Si se escribe solo el episodio (`la-fila-40`), el comando explica el formato correcto y sugiere el mundo donde está.

## Flujo completo de un episodio

1. **Ideas y guion** con el skill `ideas-episodios`: lee `mundo.json` e `ideas.md`, propone ideas, escribe el guion y, cuando el usuario lo aprueba, crea `mundos/<mundo>/episodios/<ep>/episodio.json` y la lista de voces para ElevenLabs. Formato de `episodio.json`:
   - `titulo`, `moraleja` opcional (`["Moraleja:", "frase corta."]`), `inicio` (segundos antes de la primera línea, 2.4) y `colaFinal` (3.2).
   - `lineas`: una entrada por línea con `id` (dos dígitos, `"01"`), `quien` (una llave de `elenco.js`: `jefe`, `emp`, `claude`…), `archivo` (el MP3) y `texto` (el subtítulo, exactamente lo que se dice).
   - Opcionales por línea: `pausaAntes` (silencio antes de la voz, para un gesto o una reacción) y `pausaDespues` (tiempo extra después del plano, por ejemplo para una toma aérea o un chiste visual).
   - No lleva campo `set`: el escenario lo define el mundo.
2. **El usuario genera las voces** y las pone en `voces/` con los nombres del JSON. Verifica con `npm run mundos`.
3. **Línea de tiempo:** `npm run linea-tiempo -- <mundo>/<ep>`.
4. **Coreografía** (`coreografia.js`). Usa `mundos/obra/episodios/la-fila-40/coreografia.js` como ejemplo de referencia: cópialo y reescribe `simulate(t, dt)` y la lista de planos (`SH_(desde, hasta, (p) => [posCámara, puntoAMirar])`). Toma los personajes de `cast` con las llaves del elenco (`const { jefe, emp, claude: cl } = cast;`). Usa `T('05')` para obtener los tiempos de la línea 05:
   - `t0`: empieza su plano.
   - `aud`: empieza la voz.
   - `end`: termina la voz.
   - `t1`: termina el plano.

   Nunca uses segundos fijos para algo que dependa del diálogo.
5. **Sonidos** (`sonidos.mjs`): elige el `ambiente` del mundo (`'obra'` o `'ninguno'`), pon pasos donde caminen, un `whoosh` cuando Claude vuele o la cámara se mueva mucho, un `blip` cuando Claude cambie de emoción y un remate (`trombonTriste`, `destello`, `boing`) en los chistes visuales. Corre `npm run sonido -- <mundo>/<ep>`.
6. **Imágenes de prueba:** `npm run render -- <mundo>/<ep> --prueba=…`, con un segundo dentro de cada plano. Mira las imágenes y aplica la lista de revisión de abajo.
7. **Vista previa:** `npm run vista-previa -- <mundo>/<ep>` para revisar ritmo, actuación y pausas.
8. **Render final:** `npm run render -- <mundo>/<ep>` (o `npm run episodio -- <mundo>/<ep>` para todo junto).

## Cómo agregar un mundo nuevo

1. Crea `mundos/<id>/` con:
   - `mundo.json`: copia la estructura de `mundos/obra/mundo.json` (id, nombre, descripción, escenario con elementos y chistes visuales posibles, personajes con rol, personalidad y voz, capacidades). El skill de ideas depende de esta ficha.
   - `set.js`: exporta `construirSet({ THREE, RoundedBoxGeometry, Sky, scene, renderer })`, que construye el escenario **y su luz** (cielo o techo, luces, sombras, niebla, `scene.environment`, `renderer.toneMappingExposure`) y devuelve `{ actualizarLuz(posCamara, puntoMirado) }`. `player.html` no crea luces: llama a `actualizarLuz` en cada cuadro antes de renderizar (por ejemplo, para centrar la cámara de sombras en lo que se ve). Usa `mundos/obra/set.js` como referencia. Un interior no necesita `Sky`.
   - `elenco.js`: exporta `ELENCO` (ver «Personajes»).
   - `ideas.md` con las secciones `## Pendientes`, `## Usadas` y `## Descartadas`.
   - `episodios/`.
2. Crea un **episodio corto de prueba** (dos o tres líneas) para verificar encuadres y luz con `--prueba`.
3. Si el mundo necesita un **ambiente sonoro** nuevo, agrégalo en `herramientas/sonido.mjs`, en el objeto `AMBIENTES` (ahí está marcado el lugar, por ejemplo `'oficina'`).

## Personajes

Cada mundo declara a su elenco en `elenco.js`. Las llaves deben coincidir exactamente con el campo `quien` de `episodio.json` y con lo que usa la coreografía:

```js
export const ELENCO = {
  jefe:   { tipo: 'humano', skin: 0xc08560, skinHex: '#c08560', /* … */ },
  emp:    { tipo: 'humano', /* … */ },
  claude: { tipo: 'claude' },
};
```

`player.html` lo construye de forma genérica: `tipo: 'claude'` usa `makeClaude()` y `tipo: 'humano'` usa `makeHuman(spec)`. **Claude puede aparecer en cualquier mundo.** Para un personaje nuevo, copia una entrada humana y cambia los valores. Los colores numéricos (`0x…`) son del material 3D; los de texto (`'#…'`) se usan al dibujar la cara.

Parámetros de `makeHuman`:

| Parámetro | Tipo | Qué controla |
|---|---|---|
| `skin` | número `0x…` | Color de piel de cabeza, cuello, orejas, antebrazos y manos |
| `skinHex` | texto `'#…'` | El mismo color de piel, para el fondo de la cara dibujada (debe coincidir con `skin`) |
| `nose` | número | Color de la nariz (un poco más oscuro que la piel) |
| `shirt` | texto `'#…'` | Color de la camisa (torso, panza y mangas); también la franja central del chaleco |
| `pants` | número | Color del pantalón |
| `shoe` | número | Color de los zapatos |
| `belt` | número | Color del cinturón |
| `hair` | número | Color del pelo (parte de arriba y de atrás de la cabeza) |
| `hat` | número | Color del casco. Hoy todos los humanos llevan casco de obra |
| `legX` | metros | Separación de cada pierna desde el centro (0.12 delgado, 0.15 ancho) |
| `legW` | metros | Grosor de las piernas (0.19 delgado, 0.22 robusto) |
| `torsoW` | metros | Ancho del torso (0.54 delgado, 0.66 robusto); también separa los hombros |
| `torsoD` | metros | Profundidad del torso (0.32 delgado, 0.42 robusto) |
| `belly` | `true`/`false` | Agrega panza |
| `vest` | `true`/`false` | Chaleco naranja de seguridad con franjas reflejantes |
| `cuff` | número u omitido | Color de un puño en las mangas |
| `badge` | `true`/`false` | Gafete azul en el pecho |
| `beard` | `true`/`false` | Barba y bigote; la boca se dibuja sobre la barba |
| `beardC` | número | Color 3D de la barba (si `beard`) |
| `beardHex` | texto | Color de la barba en la textura (si `beard`; debe coincidir con `beardC`) |
| `browHex` | texto | Color de las cejas |
| `browThick` | píxeles | Grosor de las cejas (9 delgadas, 13 gruesas) |

Si un mundo necesita algo que `makeHuman` no tiene (sin casco, otro peinado, delantal, lentes…), agrégalo como un parámetro opcional nuevo en `motor/personajes.js` que no cambie a los personajes existentes, y documéntalo en esta tabla.

## Cómo se anima (léelo antes de tocar la coreografía)

- **Todo se mueve con resortes.** `kf(t, [[seg, valor], …])` define *a dónde quiere ir* algo (cambios escalonados) y los resortes de `animHuman` lo suavizan con anticipación e inercia. No interpoles posiciones de brazos o cabeza a mano: pon el objetivo con `kf` y deja que el resorte haga el movimiento.
- **Anticipación:** antes de un gesto grande, pon un fotograma de 0.15 a 0.2 s en la dirección contraria. Por ejemplo, para apuntar, primero `[0.25, -0.1, 0]` y luego `[-1.25, 0.6, -0.3]`.
- **Brazos de humanos:** `P.arms = { 1: kf(...), [-1]: kf(...) }`. El brazo `1` es el derecho del personaje (lado +x) y el `-1` el izquierdo. Cada valor es `[hombroX, hombroZ, codo]`:
  - `hombroX` negativo sube el brazo hacia el frente.
  - `hombroZ` abre el brazo hacia afuera: es positivo para el brazo `1` y negativo para el `-1`.
  - `codo` negativo dobla el antebrazo hacia el frente.
  - Ejemplos: apuntar al frente `[-1.5, -0.25, 0.05]` (brazo `-1`); puños arriba `[-0.6, ±0.3, -1.9]`; mano a la cara (facepalm) `[-2.2, -0.35, -1.75]` (brazo `1`).
- **Mirada:** `P.look` es el ángulo hacia donde mira el personaje. Usa `yawTo2(miPos, posDelOtro)`. La cabeza voltea primero y el cuerpo la sigue (`P.yaw`). Quien escucha mira a quien habla.
- **Caminar:** cambia `P.pos` con el tiempo (por ejemplo `lerp` con `ease`) y las piernas, el balanceo y los brazos salen solos.
- **Cara de los humanos:**
  - `browY`: cejas arriba (sorpresa) o abajo (enojo).
  - `browTilt`: positivo = preocupación, negativo = enojo.
  - `lid`: 0 = abierto, 0.5 = sospecha o cansancio.
  - `smile`: de -1 a 1.
  - La boca sale sola de la voz.
- **`animHuman(R, quien, t, dt, frame, P)`:** `quien` es la llave del elenco (`'jefe'`, `'emp'`): con ella se busca su voz para mover la boca.
- **Claude** (robot con pantalla que flota entre 1.0 y 1.2 m del piso), con emociones en la pantalla: `happy`, `excited`, `deadpan`, `surprised`, `thinking`, `embarrassed`, `proud` y `neutral`. Cambia de emoción en cada momento clave de la escena. Se aplasta y estira al hablar, inclina el cuerpo al volar y su antena rebota. Su animación completa está en la coreografía de referencia (`la-fila-40`).

## Reglas

- **No dupliques código del motor dentro de un mundo.** Un mundo solo tiene su ficha, su escenario con su luz, su elenco (datos), sus ideas y sus episodios. Si un mundo necesita algo nuevo del motor (otra animación, otro accesorio, otro efecto de sonido), se agrega en `motor/` o `herramientas/` de forma genérica para que lo puedan usar todos los mundos.
- **Ninguna ruta fija a un mundo** en `player.html` ni en `herramientas/`: todo sale de `mundo/episodio`.

## Reglas de estilo (no romperlas)

- **Encuadre a distancia media.**
  - Humano que habla: de la cintura para arriba, cámara a unos 3.3–3.6 m.
  - Claude: completo, con la cámara a la altura de su pantalla, a unos 2.8–3.0 m.
  - Grupo de tres: cámara a unos 14–16 m de distancia en z, porque el video es vertical y es angosto.
  - Nada de cámaras pegadas a la cara.
- **Ninguna cabeza ni casco cortado** arriba del cuadro, salvo en un close-up intencional.
- **Un plano por línea** como base. Corta a otro plano en los chistes visuales (por ejemplo, una toma aérea o un detalle).
- **Subtítulos** abajo (en la zona de y=1460) y exactamente iguales al texto del JSON.
- **El remate visual necesita tiempo:** usa `pausaDespues` y baja la música en ese tramo (`bajarMusica` en `sonidos.mjs`).
- **Todo el sonido y la música se generan por código** (`herramientas/sonido.mjs`). No metas audio de terceros sin licencia.
- **Personajes originales:** no copies ni imites personajes, mascotas o logotipos de marcas o franquicias (por ejemplo, la mascota oficial de Claude Code). El Claude de este proyecto es el robot de pantalla de `makeClaude()`.

## Lista de revisión antes del render final

1. Cada plano: nadie cortado de forma rara, el que habla bien visible y los subtítulos legibles.
2. La boca se mueve solo cuando ese personaje habla.
3. Nadie atraviesa a nadie ni a la utilería (revisa las posiciones si caminan o vuelan).
4. Los gestos y las emociones van acordes al texto de cada línea.
5. `vista-previa`: el ritmo se siente bien y los chistes tienen su pausa.
