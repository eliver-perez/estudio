# Estudio de reels: instrucciones para Claude Code

Este proyecto hace **episodios cortos animados en 3D** (formato vertical 1080×1920, 30 fps, para Reels, TikTok y Shorts) dibujados **con código** en three.js. No usa video generado con IA. Cada cuadro se dibuja en un navegador sin ventana y luego ffmpeg arma el MP4 con las voces, los efectos y la música.

Las voces se generan con **ElevenLabs** mediante `npm run voces`, que habla directo con su API (no pasa por Claude), igual que el render. El dueño del proyecto escribe o aprueba los guiones, elige la voz de cada personaje y escucha las voces antes de renderizar. Tu trabajo es proponer ideas y guiones (skill `ideas-episodios`) y convertir cada guion en un episodio: emociones de las voces, tiempos, coreografía, cámaras, sonido y render.

## Mundos

Un **mundo** es un lugar con su propio escenario, su luz, su elenco, su banco de ideas y sus episodios. Todos los mundos comparten **el mismo motor** (`motor/`, `player.html` y `herramientas/`): animación, caras, boca, bocinas, render, sonido y voces. Cuando se mejora el motor, mejoran todos los mundos.

| Mundo | Lugar | Elenco (llaves de `elenco.js`) | Episodios |
|---|---|---|---|
| `obra` | Parque solar en construcción, al aire libre, luz de tarde | `jefe`, `emp`, `claude` | `la-fila-40` |
| `casa` | Sala de una casa mexicana, interior cálido | `papa`, `mama`, `nino`, `nina`, `alexia` (bocina), `claude` | `presentacion` (episodio de prueba) |

**Casa**, en una línea: una familia con una bocina inteligente, Alexia, que entiende lo que se le da la gana y hace pedidos que nadie pidió; Claude es el otro asistente de la casa, el sensato que ve venir el desastre y siempre llega tarde. Nunca se mencionan marcas reales: los pedidos llegan de «la tienda», en cajas genéricas sin logotipos.

```
player.html                        Reproductor genérico: ?mundo=<m>&ep=<e> (+ preview, w, h). Render, cámara, subtítulos, título, moraleja, fundidos y API window.renderFrame(t)
.env                               Clave de ElevenLabs (ELEVENLABS_API_KEY). Nunca se sube a git; la plantilla es .env.example
config/
  voces.json                       Ajustes generales de ElevenLabs (modelo, formato, idioma, ajustes) y la voz de Claude, común a todos los mundos
motor/
  personajes.js                    makeHuman() (humanos de bloques), makeClaude() (robot con pantalla que flota), makeBocina() (bocina con cara de luz), caras dibujadas, boca
  animacion.js                     Resortes, fotogramas clave (kf), boca según la voz, parpadeo, animHuman(), animBocina()
mundos/<mundo>/
  mundo.json                       Ficha del mundo: descripción, escenario, chistes visuales posibles, personajes (rol, personalidad, voz, vozElevenLabs) y capacidades
  set.js                           construirSet(): escenario + iluminación del mundo; devuelve actualizarLuz() y, si tiene, utilería y lugares
  elenco.js                        ELENCO: los personajes del mundo (humanos, bocinas y Claude)
  ideas.md                         Banco de ideas: Pendientes, Usadas y Descartadas
  episodios/<ep>/
    episodio.json                  Guion: título, moraleja, líneas (quién habla, archivo de voz, texto, textoVoz, pausas)
    voces/                         MP3 de cada línea (01_jefe.mp3, 02_empleado.mp3, …), generados con npm run voces
    coreografia.js                 Posiciones, gestos, expresiones y cámaras del episodio
    sonidos.mjs                    Plan de efectos de sonido del episodio
herramientas/                      Scripts de Node (voces, línea de tiempo, sonido, render, vista previa, lista de mundos)
.claude/skills/ideas-episodios/    Skill para proponer ideas y escribir guiones
referencia_casa/                   Hojas de personajes aprobadas del mundo casa (familia, caras, Alexia)
build/<mundo>/<ep>/                Generado (timeline.json, voces recortadas, mezcla.wav, pruebas/, cuadros/); no se edita a mano
build/muestras/                    Muestras de voces de npm run voces -- --muestra (y la caché de búsquedas)
salida/<mundo>/<ep>.mp4            Video final generado
```

## Comandos

Todos los comandos de episodio reciben **`mundo/episodio`**, por ejemplo `obra/la-fila-40` o `casa/presentacion`.

| Comando | Qué hace |
|---|---|
| `npm run mundos` | Lista los mundos y sus episodios: cuántas voces hay de las que pide el guion, si falta coreografía o sonidos y si ya hay video en `salida/` |
| `npm run voces -- casa/presentacion` | Genera con ElevenLabs **solo las voces que faltan** y las guarda en `voces/`. Antes muestra cuántas líneas y caracteres va a enviar y los créditos que quedan |
| `npm run voces -- casa/presentacion --linea=05` | Regenera solo esa línea (o varias: `--linea=03,05`) |
| `npm run voces -- casa/presentacion --forzar` | Regenera todas las líneas |
| `npm run voces -- casa/presentacion --confirmar` | Igual que el modo normal, pero pregunta antes de gastar créditos |
| `npm run voces -- casa/presentacion --escuchar` | Reproduce las voces en orden con `afplay` y muestra el número de línea y el texto antes de cada una (con `--linea=05`, solo esa) |
| `npm run voces -- --buscar "mexican male"` | Busca voces en tu cuenta y en la biblioteca pública de ElevenLabs: nombre, descripción, acento, género, edad e ID. Filtros: `--genero=male\|female`, `--edad=young\|middle_aged\|old`, `--acento=mexican`, `--idioma=es` (por defecto) o `todos`, `--cuantas=5..10` |
| `npm run voces -- --muestra <id> "Texto de prueba"` | Genera un mp3 corto en `build/muestras/` para escuchar una voz y dice cuántos créditos gastó. Si la voz es de la biblioteca pública y no está en tu cuenta, la agrega sola (debe haber salido en una búsqueda reciente). `--nombre=papa_erik` para el nombre del archivo |
| `npm run linea-tiempo -- obra/la-fila-40` | Recorta el silencio de las voces, mide su duración y volumen, y escribe `build/obra/la-fila-40/timeline.json` |
| `npm run sonido -- obra/la-fila-40` | Genera el ambiente, los efectos y la música por código, y mezcla todo en `build/obra/la-fila-40/mezcla.wav` |
| `npm run render -- obra/la-fila-40 --prueba=1.5,10,27` | Saca imágenes fijas de esos segundos a `build/obra/la-fila-40/pruebas/` (rápido, úsalo siempre antes de renderizar) |
| `npm run render -- obra/la-fila-40` | Render completo a `salida/obra/la-fila-40.mp4`. Opciones: `--desde=10 --hasta=20` para un tramo, `--hilos=4` |
| `npm run vista-previa -- obra/la-fila-40` | Abre el navegador con reproducción en tiempo real y audio, para revisar ritmo y actuación |
| `npm run episodio -- obra/la-fila-40` | Todo en uno: línea de tiempo, sonido y render. **No genera voces**: si falta alguna, se detiene y dice «Faltan voces: corre `npm run voces -- <m>/<e>`» |

Si se escribe solo el episodio (`la-fila-40`), el comando explica el formato correcto y sugiere el mundo donde está.

## Flujo completo de un episodio

1. **Guion** con el skill `ideas-episodios`: lee `mundo.json` e `ideas.md`, propone ideas, escribe el guion y, cuando el usuario lo aprueba, crea `mundos/<mundo>/episodios/<ep>/episodio.json` con el `textoVoz` de cada línea, y muestra la lista de voces para que el usuario revise las emociones. Formato de `episodio.json`:
   - `titulo`, `moraleja` opcional (`["Moraleja:", "frase corta."]`), `inicio` (segundos antes de la primera línea, 2.4) y `colaFinal` (3.2).
   - `lineas`: una entrada por línea con `id` (dos dígitos, `"01"`), `quien` (una llave de `elenco.js`: `jefe`, `papa`, `alexia`, `claude`…), `archivo` (el MP3) y `texto` (el subtítulo, exactamente lo que se dice, sin tags).
   - `textoVoz` (opcional, pero el skill siempre lo llena cuando hay emoción): el texto que se manda a ElevenLabs, con *audio tags* en inglés entre corchetes, por ejemplo `"[proud] ¡Eso! Así se trabaja."`. Fuera de los tags dice lo mismo que `texto`. Si no hay `textoVoz`, se usa `texto`.
   - Opcionales por línea: `pausaAntes` (silencio antes de la voz, para un gesto o una reacción) y `pausaDespues` (tiempo extra después del plano, por ejemplo para una toma aérea o un chiste visual).
   - No lleva campo `set`: el escenario lo define el mundo.
2. **Voces:** `npm run voces -- <mundo>/<ep>`. Si a un personaje le falta `vozElevenLabs`, el comando se detiene antes de gastar créditos y dice cuál falta (ver «Voces con ElevenLabs»).
3. **El usuario escucha** con `npm run voces -- <mundo>/<ep> --escuchar` y regenera las líneas que no le gusten con `--linea=05`, ajustando antes su `textoVoz` si hace falta (otro tag, otra puntuación). Verifica con `npm run mundos` que estén todas.
4. **Línea de tiempo:** `npm run linea-tiempo -- <mundo>/<ep>`. Hay que volver a correrla cada vez que se regenera una voz.
5. **Coreografía** (`coreografia.js`). Ejemplos de referencia: `mundos/obra/episodios/la-fila-40/coreografia.js` (exteriores, Claude volando, toma aérea) y `mundos/casa/episodios/presentacion/coreografia.js` (interior, niños, bocina, puerta y cajas). Copia el más parecido y reescribe `simulate(t, dt)` y la lista de planos (`SH_(desde, hasta, (p) => [posCámara, puntoAMirar], fov)`; `fov` es opcional, 36 por defecto).
   - La función recibe `{ THREE, LN, LINES, DUR, anim, kit, cast, set }`. Toma los personajes de `cast` con las llaves del elenco (`const { papa, mama, alexia, claude: cl } = cast;`) y la utilería y los lugares de `set` (lo que devuelve `construirSet` del mundo).
   - Usa `T('05')` para obtener los tiempos de la línea 05:
     - `t0`: empieza su plano.
     - `aud`: empieza la voz.
     - `end`: termina la voz.
     - `t1`: termina el plano.

   Nunca uses segundos fijos para algo que dependa del diálogo.
6. **Sonidos** (`sonidos.mjs`): elige el `ambiente` del mundo (`'obra'`, `'casa'` o `'ninguno'`), pon pasos donde caminen, un `whoosh` cuando Claude vuele o la cámara se mueva mucho, un `blip` cuando Claude cambie de emoción y un remate (`trombonTriste`, `destello`, `boing`) en los chistes visuales. Corre `npm run sonido -- <mundo>/<ep>`.
7. **Pruebas:**
   - Imágenes: `npm run render -- <mundo>/<ep> --prueba=…`, con un segundo dentro de cada plano. Mira las imágenes y aplica la lista de revisión de abajo.
   - Vista previa: `npm run vista-previa -- <mundo>/<ep>` para revisar ritmo, actuación y pausas.
8. **Render final:** `npm run render -- <mundo>/<ep>` (o `npm run episodio -- <mundo>/<ep>` para línea de tiempo, sonido y render juntos).

## Voces con ElevenLabs

### Clave
La clave va **solo** en `.env`, en la raíz del proyecto (`ELEVENLABS_API_KEY=…`; la plantilla es `.env.example`). `.env` está en `.gitignore`. Nunca escribas la clave en otro archivo, en un commit ni en un mensaje; si hace falta confirmar cuál es, muestra solo sus últimos 4 caracteres. Cómo crearla: ver `INSTALACION.md`.

### `config/voces.json`
Ajustes generales, iguales para todos los mundos:

| Campo | Valor actual | Qué es |
|---|---|---|
| `modelo` | `eleven_v4` | Modelo de ElevenLabs. Acepta español y *audio tags* |
| `formato` | `mp3_44100_128` | MP3 de 44.1 kHz |
| `idioma` | `es` | Se manda como `language_code` |
| `ajustes` | `{ "stability": 0.5, "similarity_boost": 0.75 }` | Ajustes de voz por defecto. Eleven v4 solo usa estabilidad y similitud: no tiene `style` ni `speed` |
| `claude` | `{ "nombre", "id" }` | La voz de Claude (ver abajo) |

### Voz de cada personaje: `vozElevenLabs` en `mundo.json`

```json
"jefe": {
  "rol": "...", "personalidad": "...", "voz": "Masculina madura y grave",
  "vozElevenLabs": { "nombre": "Alberto - Warm, Deep and Friendly", "id": "WKDJNxJxUdjcUKZ43p6w", "ajustes": { "stability": 0.4 } }
}
```

- `voz` es la descripción de la voz (sirve para buscar candidatas); `vozElevenLabs` es la voz elegida.
- `ajustes` es opcional y sobrescribe los de `config/voces.json` solo para ese personaje.
- **Claude es el mismo en todos los mundos:** su voz va una sola vez en `config/voces.json` como `claude`, y todos los mundos la heredan. Si un mundo define `vozElevenLabs` para `claude`, `npm run voces` avisa que se ignora.
- **No elijas voces por tu cuenta.** La voz de cada personaje la escoge el usuario: busca de 3 a 4 candidatas con `--buscar` según su `voz`, genera una muestra corta de cada una con una frase típica del personaje (`--muestra`) y espera a que el usuario elija. Luego guarda la elegida en `mundo.json`.
- **Alexia:** su voz debe ser propia, sin imitar a ninguna asistente comercial real. No uses voces que se anuncien como imitación de asistentes existentes (`--buscar` ya las oculta).

Voces actuales:

| Personaje | Voz | Dónde |
|---|---|---|
| `claude` | Rodrigo Zabú - Latin Spanish | `config/voces.json` |
| `jefe` (obra) | Alberto - Warm, Deep and Friendly | `mundos/obra/mundo.json` |
| `emp` (obra) | Carlos - young, gentle and calm | `mundos/obra/mundo.json` |
| `papa`, `mama`, `nino`, `nina`, `alexia` (casa) | (ver `mundos/casa/mundo.json`) | `mundos/casa/mundo.json` |

### Emociones: `textoVoz` y *audio tags*
- Los tags van en inglés entre corchetes, al principio de la línea o justo antes de la parte que cambia: `[sighs]`, `[excited]`, `[proud]`, `[whispers]`, `[laughs]`, `[confused]`, `[nervous]`, `[deadpan]`…
- De uno a dos tags por línea. Fuera de los tags, `textoVoz` dice exactamente lo mismo que `texto`, para que el subtítulo coincida con lo que se oye.
- La puntuación también actúa: «…» para dudar, «¡!» para subir la energía.

### Créditos
- `npm run voces` solo genera las líneas que faltan, salvo con `--linea` o `--forzar`. Si no falta nada, dice «Nada que generar» y no gasta créditos.
- Antes de generar muestra cuántas líneas y caracteres se van a enviar y los créditos que quedan; si no alcanzan, no genera nada. Al final muestra los archivos generados, los créditos gastados y los restantes.
- Con Eleven v4, cada carácter cuesta 1 crédito (los tags también cuentan). Una muestra de `--muestra` cuesta unos 40 a 80.
- Si falla la red o ElevenLabs está saturado, reintenta una vez. Si la clave es inválida, no hay créditos o el plan no permite algo, se detiene con un mensaje claro.
- **Plan:** en el plan Free, ElevenLabs no deja usar por API las voces de la biblioteca pública (error `paid_plan_required`). Hace falta un plan de pago (Starter o mayor).

## Cómo agregar un mundo nuevo

1. Crea `mundos/<id>/` con:
   - `mundo.json`: copia la estructura de `mundos/obra/mundo.json` o `mundos/casa/mundo.json` (id, nombre, descripción, escenario con elementos y chistes visuales posibles, personajes con rol, personalidad, voz y `vozElevenLabs`, capacidades). El skill de ideas depende de esta ficha. Claude no lleva `vozElevenLabs`: usa la de `config/voces.json`.
   - `set.js`: exporta `construirSet({ THREE, RoundedBoxGeometry, Sky, scene, renderer })`, que construye el escenario **y su luz** (cielo o techo, luces, sombras, niebla, `scene.environment`, `renderer.toneMappingExposure`) y devuelve `{ actualizarLuz(posCamara, puntoMirado), … }`. `player.html` no crea luces: llama a `actualizarLuz` en cada cuadro antes de renderizar (por ejemplo, para centrar la cámara de sombras en lo que se ve). Todo lo demás que devuelva (utilería, lugares) le llega a la coreografía como `set`. Referencias: `mundos/obra/set.js` (exterior con `Sky`) y `mundos/casa/set.js` (interior con `RoomEnvironment`, sin cielo).
   - `elenco.js`: exporta `ELENCO` (ver «Personajes»).
   - `ideas.md` con las secciones `## Pendientes`, `## Usadas` y `## Descartadas`.
   - `episodios/`.
2. Elige con el usuario la voz de cada personaje nuevo (ver «Voces con ElevenLabs»).
3. Crea un **episodio corto de prueba** (dos a seis líneas), genera sus voces y verifica encuadres y luz con `--prueba`.
4. Si el mundo necesita un **ambiente sonoro** nuevo, agrégalo en `herramientas/sonido.mjs`, en el objeto `AMBIENTES` (ahí está marcado el lugar, por ejemplo `'oficina'`).

## Personajes

Cada mundo declara a su elenco en `elenco.js`. Las llaves deben coincidir exactamente con el campo `quien` de `episodio.json`, con los `personajes` de `mundo.json` (donde está su `vozElevenLabs`) y con lo que usa la coreografía:

```js
export const ELENCO = {
  papa:   { tipo: 'humano', casco: false, peinado: 'corto', lentes: 'cuadrados', skin: 0xc68e62, skinHex: '#c68e62', /* … */ },
  alexia: { tipo: 'bocina' },
  claude: { tipo: 'claude' },
};
```

`player.html` lo construye de forma genérica según el `tipo`:

| `tipo` | Constructor | Qué es |
|---|---|---|
| `'humano'` | `makeHuman(spec)` | Persona de bloques articulados, con cara dibujada |
| `'claude'` | `makeClaude()` | El robot con pantalla que flota. **Claude puede aparecer en cualquier mundo** y no se modifica |
| `'bocina'` | `makeBocina(spec)` | Bocina inteligente con cara de luz (Alexia en `casa`) |

Para un personaje nuevo, copia una entrada parecida y cambia los valores. Los colores numéricos (`0x…`) son del material 3D; los de texto (`'#…'`) se usan al dibujar la cara.

### Humanos: parámetros de `makeHuman`

Base (todos los humanos):

| Parámetro | Tipo | Qué controla |
|---|---|---|
| `skin` | número `0x…` | Color de piel de cabeza, cuello, orejas, antebrazos y manos |
| `skinHex` | texto `'#…'` | El mismo color de piel, para el fondo de la cara dibujada (debe coincidir con `skin`) |
| `nose` | número | Color de la nariz (un poco más oscuro que la piel) |
| `shirt` | texto `'#…'` | Color de la camisa (torso, panza y mangas); también la franja central del chaleco |
| `pants` | número | Color del pantalón |
| `shoe` | número | Color de los zapatos |
| `belt` | número | Color del cinturón (en niños, el mismo del pantalón para que no se note) |
| `hair` | número | Color del pelo |
| `hat` | número | Color del casco de obra (si lo lleva) |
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
| `browThick` | píxeles | Grosor de las cejas (8 delgadas, 13 gruesas) |

Opcionales (sin ellos, el personaje sale **idéntico** a como salía antes de que existieran; así se garantiza que `obra` no cambie):

| Parámetro | Valores | Qué hace |
|---|---|---|
| `casco` | `false` | Quita el casco de obra |
| `peinado` | `'corto'`, `'largo'`, `'despeinado'`, `'chongos'` | Peinado de bloques. Corto: casquete, nuca y patillas. Largo: caída hasta los hombros, mechones al frente y fleco de lado. Despeinado: mechones parados. Chongos: dos chongos con moños. Sin `peinado` queda el pelo de siempre (pensado para ir bajo el casco) |
| `monoC` | número | Color de los moños de `'chongos'` |
| `lentes` | `'cuadrados'`, `'redondos'` | Lentes: armazón, puente sobre la nariz y patitas pegadas a la cabeza hasta las orejas |
| `lentesC` | número | Color del armazón |
| `cuello` | número | Cuello de playera polo |
| `escala` | número (1 = adulto) | Tamaño total del personaje. Niño de 8 años ≈ 0.66; de 5 años ≈ 0.56 |
| `cabeza` | número (1 = normal) | Tamaño de la cabeza relativo al cuerpo (niños: 1.28–1.34) |
| `ojos` | número (1 = normal) | Tamaño de los ojos. Las cejas suben solas para dejarles espacio |
| `ojosRedondos` | `true` | Ojos redondos con pupila grande y dos brillos |
| `pestanas` | `true` | Párpado marcado fino y dos pestañas en la esquina exterior (sutil, no se ve adormilado) |
| `pecas` | `true` | Pecas en las mejillas (`pecasHex` para otro color) |
| `cejaAlta` | píxeles | Sube las cejas en reposo (más amable o sorprendido) |
| `cejaCurva` | `true` | Cejas en arco en lugar de rectas |
| `bocaAncha` | número (1 = normal) | Boca y sonrisa más amplias |
| `rubor` | 0 a 1 | Cachetes rosados y redondos con esa intensidad |
| `sonrisa` | −1 a 1 | Sonrisa base cuando la coreografía no pone `P.smile` (normal 0.3) |
| `parpadeo` | segundos | Desfase del parpadeo, para que no parpadeen todos a la vez |

Todo lo que se dibuja en la cara (pestañas, pecas, rubor, ojos redondos, cejas) se hace dentro del dibujado normal de la cara: sobrevive al parpadeo y a la boca.

**Altura de la cabeza:** cada humano tiene `R.alturaCabeza` (metros sobre el piso del centro de su cabeza), que ya toma en cuenta `escala` y `cabeza`. Úsalo para cámaras y miradas: `R.root.position.clone().add(new THREE.Vector3(0, R.alturaCabeza, 0))`. (En `la-fila-40` se usa el valor fijo 1.72, que es el de un adulto.)

Si un mundo necesita algo que `makeHuman` no tiene (delantal, gorra, bigote sin barba…), agrégalo como un parámetro opcional nuevo en `motor/personajes.js` que no cambie a los personajes existentes, y documéntalo en estas tablas.

### Bocinas: `makeBocina` y sus estados

Domo bajo forrado de tela (menta por defecto), con base y botón superior blancos, del tamaño de una bocina real sobre una mesa (unos 32 cm de ancho y 14 de alto). Diseño propio: no imita ninguna bocina comercial. Opciones: `color`/`telaHex` (tela), `luzHex` (color de la luz), `zonaHex` (zona de tela más oscura detrás de la luz) y `radio`.

Su **cara es solo luz**, en el frente del domo, sobre una zona de tela un poco más oscura para que contraste. Estados:

| Estado | Cómo se ve |
|---|---|
| `apagada` | Casi nada: una barra apenas visible |
| `escuchando` | Barra que pulsa suave |
| `procesando` | Una luz recorre la barra, como cargando |
| `hablando` | Barras de ecualizador que reaccionan al volumen de su voz |
| `feliz` | La barra se curva en sonrisa («entendí perfecto», aunque haya entendido mal) |
| `confundida` | Barra ondulada con un «?» |
| `pedido` | Palomita ✓ de luz al confirmar una compra |

Tiene un **resplandor** tenue del color de su luz que sube al escuchar o hablar, y una luz muy suave que tiñe la mesa.

En la coreografía, colócala sobre su mesa (`alexia.root.position.set(x, alturaMesa, z)`) y en cada cuadro llama a `animBocina(alexia, 'alexia', t, dt, { estado: kf(t, [[0, 'apagada'], [T('05').t0, 'escuchando'], …]) })`. **Mientras su voz suena, se pone sola en `hablando`.** Devuelve el estado que mostró.

### Claude

Robot con pantalla que flota entre 1.0 y 1.2 m del piso, con emociones en la pantalla: `happy`, `excited`, `deadpan`, `surprised`, `thinking`, `embarrassed`, `proud` y `neutral`. Cambia de emoción en cada momento clave de la escena. Se aplasta y estira al hablar, inclina el cuerpo al volar y su antena rebota. Su animación completa está en las coreografías de referencia (vuelo de llegada, saltitos, brazos, «no» con el cuerpo). En el mundo se declara solo como `claude: { tipo: 'claude' }`, y su voz está en `config/voces.json`.

## Utilería y lugares del mundo `casa`

`mundos/casa/set.js` devuelve, además de `actualizarLuz`:

- **`lugares`**: `mesa` ([x, z] de la mesita de centro, donde vive Alexia), `alturaMesa` (0.45 m), `puerta` ([x, z] de la puerta de entrada), `sofa` y `tele`.
- **`puerta`**: `puerta.abrir(k)` con `k` de 0 (cerrada) a 1 (abierta hacia la sala), por ejemplo `set.puerta.abrir(ease((t - ABRE) / 0.55))`. `puerta.bisagra` es el grupo que gira, por si quieres animarla a mano.
- **`cajas`**: 16 cajas de cartón genéricas (sin logotipos) de varios tamaños, **ocultas por defecto**:
  - `cajas.avalancha(t, tApertura)`: aparecen apiladas afuera, contra la puerta, y a partir de `tApertura + 0.25` se vienen rodando hacia la sala; quedan regadas frente a la puerta, doce en el piso y cuatro encima. Depende solo de `t`, así que se puede adelantar o regresar.
  - `cajas.colocar(i, x, y, z, giroY, giroX)`: pone la caja `i` visible en ese lugar (`y` = altura de su base), para llenar la sala o apilarlas a mano.
  - `cajas.ocultar()` y `cajas.lista` (las mallas; `userData` tiene `w`, `h` y `d`).

Distribución de la sala (mirando desde la cámara, +z hacia la cámara): muro del fondo en z = −3.6 con la tele (izquierda), la planta, el sillón con la ventana encima (centro) y la puerta de entrada (derecha, x ≈ 2.3). La mesita está al frente (x 0.15, z 0.3), sobre un tapete de franjas. La familia se para entre el sillón y la mesita (z ≈ −1.6 a −0.9), con ~1 m entre cada uno para que en los planos medios nadie quede cortado en la orilla.

## Cómo se anima (léelo antes de tocar la coreografía)

- **Todo se mueve con resortes.** `kf(t, [[seg, valor], …])` define *a dónde quiere ir* algo (cambios escalonados) y los resortes de `animHuman` lo suavizan con anticipación e inercia. No interpoles posiciones de brazos o cabeza a mano: pon el objetivo con `kf` y deja que el resorte haga el movimiento.
- **Anticipación:** antes de un gesto grande, pon un fotograma de 0.15 a 0.2 s en la dirección contraria. Por ejemplo, para apuntar, primero `[0.25, -0.1, 0]` y luego `[-1.25, 0.6, -0.3]`.
- **Brazos de humanos:** `P.arms = { 1: kf(...), [-1]: kf(...) }`. El brazo `1` es el derecho del personaje (lado +x) y el `-1` el izquierdo. Cada valor es `[hombroX, hombroZ, codo]`:
  - `hombroX` negativo sube el brazo hacia el frente.
  - `hombroZ` abre el brazo hacia afuera: es positivo para el brazo `1` y negativo para el `-1`.
  - `codo` negativo dobla el antebrazo hacia el frente.
  - Ejemplos: apuntar al frente `[-1.5, -0.25, 0.05]` (brazo `-1`); puños arriba `[-0.6, ±0.3, -1.9]`; mano al pecho `[-1.0, -0.3, -1.6]` (brazo `1`); mano a la cara (facepalm) `[-2.2, -0.35, -1.75]` (brazo `1`); saludar con la mano: brazo `1` en `[-2.7, 0.15 ↔ 0.6, -0.35]`, alternando `hombroZ` cada 0.22 s.
- **Mirada:** `P.look` es el ángulo hacia donde mira el personaje. Usa `yawTo2(miPos, posDelOtro)`. La cabeza voltea primero y el cuerpo la sigue (`P.yaw`). Quien escucha mira a quien habla.
- **Caminar:** cambia `P.pos` con el tiempo (por ejemplo `lerp` con `ease`) y las piernas, el balanceo y los brazos salen solos. Los personajes con `escala` menor dan pasos proporcionalmente más cortos.
- **Cara de los humanos:**
  - `browY`: cejas arriba (sorpresa) o abajo (enojo).
  - `browTilt`: positivo = preocupación, negativo = enojo.
  - `lid`: 0 = abierto, 0.5 = sospecha o cansancio.
  - `smile`: de -1 a 1 (si no se pone, se usa `sonrisa` del elenco o 0.3).
  - La boca sale sola de la voz.
- **`animHuman(R, quien, t, dt, frame, P)`:** `quien` es la llave del elenco (`'jefe'`, `'papa'`): con ella se busca su voz para mover la boca.
- **`animBocina(B, quien, t, dt, { estado })`:** ver «Bocinas».

## Sonido (`herramientas/sonido.mjs`)

Todo se genera por código. En `sonidos.mjs` de cada episodio se elige:

- **`ambiente`**:
  - `'obra'`: viento, maquinaria, golpes metálicos, pájaros y pitidos de reversa (opción `reversa: [segundos]`).
  - `'casa'`: refrigerador muy bajo, tic-tac de reloj lejano, autos ocasionales por la ventana y pajaritos muy bajos.
  - `'ninguno'`.
- **`efectos`**: lista de `{ tipo, t, gain }` (y `d` cuando aplica). Tipos:

| Tipo | Sonido |
|---|---|
| `pasos` | Pasos de `desde` a `hasta`, cada `cada` segundos |
| `zumbido` | Zumbido de Claude flotando, más fuerte en `vuelos: [[a, b]]` |
| `whoosh` | Movimiento rápido (`d` = duración) |
| `blip` | Notas cortas (`notas`, `d`, `onda`): cambios de emoción de Claude |
| `womp`, `boing`, `trombonTriste`, `destello` | Remates |
| `clank`, `pajaro`, `pitidoReversa` | Sueltos de obra |
| `timbre` | Ding-dong de la puerta |
| `cajasCayendo` | Golpes sordos de cartón durante `d` segundos (avalancha) |
| `alexiaEscucha` | Tono suave que sube (la bocina empieza a escuchar) |
| `alexiaConfirma` | Dos notas alegres (pedido confirmado) |

- **`bajarMusica`**: tramos `[[a, b]]` donde la música casi desaparece (remates visuales). `musica: false` la quita.
- **Voces:** el tinte de cada voz depende del `tipo` del personaje en el elenco: `claude` lleva su tinte electrónico de siempre y `bocina` suena a bocina (banda angosta, resonancia y un eco muy corto). Los humanos van limpios. Por eso la voz de ElevenLabs de Claude y la de Alexia se eligen sin efectos: el filtro lo pone la mezcla.

## Reglas

- **No dupliques código del motor dentro de un mundo.** Un mundo solo tiene su ficha, su escenario con su luz y su utilería, su elenco (datos), sus ideas y sus episodios. Si un mundo necesita algo nuevo del motor (otra animación, otro accesorio, otro efecto de sonido), se agrega en `motor/` o `herramientas/` de forma genérica para que lo puedan usar todos los mundos.
- **Ninguna ruta fija a un mundo** en `player.html` ni en `herramientas/`: todo sale de `mundo/episodio`.
- **Opciones nuevas, siempre opcionales:** cualquier cambio al motor debe dejar idénticos a los personajes y escenas que no lo usan. Antes de terminar, compara imágenes de prueba de `obra/la-fila-40` contra las de antes del cambio (el render es determinista: deben salir iguales byte a byte).
- **La clave de ElevenLabs solo vive en `.env`.** Nunca la subas a git, ni la escribas en otro archivo, ni la muestres completa.
- **No gastes créditos de más:** usa `npm run voces` sin `--forzar` (solo genera lo que falta) y regenera líneas sueltas con `--linea`. No generes muestras que nadie pidió.
- **No regeneres voces que ya existen sin que el usuario lo pida**, en particular las de `obra/la-fila-40`.

## Reglas de estilo (no romperlas)

- **Encuadre a distancia media.**
  - Humano adulto que habla: de la cintura para arriba, cámara a unos 3.3–3.6 m, un poco abajo de su cabeza.
  - **Niños:** cámara **a la altura de su cabeza** (`R.alturaCabeza`), a unos 2.6–3.0 m. Nunca desde la altura de un adulto mirando hacia abajo.
  - Claude: completo, con la cámara a la altura de su pantalla, a unos 2.8–3.0 m.
  - **Alexia:** close-up **desde la altura de la mesita** (cámara ~0.25 m arriba de la mesa, a ~1.2–1.4 m), con la bocina en la mitad de arriba del cuadro para que los subtítulos no la tapen.
  - Grupo en exteriores (obra): cámara a unos 14–16 m en z, porque el video es vertical y es angosto.
  - Grupo en interiores (casa): cámara dentro del cuarto, a 7–9 m de la familia, con `fov` 50–52.
  - Nada de cámaras pegadas a la cara.
- **Ninguna cabeza ni casco cortado** arriba del cuadro, ni medias caras en las orillas, salvo en un close-up intencional. En grupos apretados, separa a los personajes o cambia el ángulo.
- **Un plano por línea** como base. Corta a otro plano en los chistes visuales (por ejemplo, una toma aérea o un detalle).
- **Subtítulos** abajo (en la zona de y=1460) y exactamente iguales al `texto` del JSON (nunca con los tags de `textoVoz`).
- **El remate visual necesita tiempo:** usa `pausaDespues` y baja la música en ese tramo (`bajarMusica` en `sonidos.mjs`).
- **Todo el sonido y la música se generan por código** (`herramientas/sonido.mjs`). Las voces salen de ElevenLabs con `npm run voces`. No metas audio de terceros sin licencia.
- **Personajes originales:** no copies ni imites personajes, mascotas o logotipos de marcas o franquicias (por ejemplo, la mascota oficial de Claude Code). El Claude de este proyecto es el robot de pantalla de `makeClaude()`. Alexia es diseño propio, no se parece a ninguna bocina comercial y su voz no imita a ninguna asistente real.
- **Sin marcas reales** en textos, ideas, guiones ni utilería: en `casa`, los pedidos llegan de «la tienda» en cajas sin logotipos.

## Lista de revisión antes del render final

1. Cada plano: nadie cortado de forma rara, el que habla bien visible y los subtítulos legibles.
2. La boca se mueve solo cuando ese personaje habla (y Alexia se pone en `hablando` solo con su voz).
3. Nadie atraviesa a nadie ni a la utilería (revisa las posiciones si caminan, vuelan o caen cajas).
4. Los gestos, las emociones y los estados de Alexia van acordes al texto de cada línea, y a cómo suena la voz generada.
5. `vista-previa`: el ritmo se siente bien y los chistes tienen su pausa.
