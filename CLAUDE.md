# Estudio de reels: instrucciones para Claude Code

Este proyecto hace **episodios cortos animados en 3D** (formato vertical 1080×1920, 30 fps, para Reels, TikTok y Shorts) dibujados **con código** en three.js. No usa video generado con IA. Cada cuadro se dibuja en un navegador sin ventana y luego ffmpeg arma el MP4 con las voces, los efectos y la música.

Las voces se generan con **ElevenLabs** mediante `npm run voces`, que habla directo con su API (no pasa por Claude), igual que el render. El dueño del proyecto escribe o aprueba los guiones, elige la voz de cada personaje y escucha las voces antes de renderizar. Tu trabajo es proponer ideas y guiones (skill `ideas-episodios`) y convertir cada guion en un episodio: emociones de las voces, tiempos, coreografía, cámaras, sonido y render.

## Mundos

Un **mundo** es un lugar con su propio escenario, su luz, su elenco, su banco de ideas y sus episodios. Un mundo puede tener varios **lugares** (en `casa`: la sala y el dormitorio de los niños), cada uno con su luz y su ambiente sonoro, y un episodio puede cambiar de lugar a media historia (ver «Lugares y escenas»). Todos los mundos comparten **el mismo motor** (`motor/`, `player.html` y `herramientas/`): animación, caras, boca, bocinas, render, sonido y voces. Cuando se mejora el motor, mejoran todos los mundos.

| Mundo | Lugar | Elenco (llaves de `elenco.js`) | Episodios |
|---|---|---|---|
| `obra` | Parque solar en construcción, al aire libre, luz de tarde | `jefe`, `emp`, `claude` | `la-fila-40` |
| `casa` | Casa mexicana, interior cálido. Lugares: `sala` (de día) y `dormitorio` de los niños (de noche y de día) | `papa`, `mama`, `nino`, `nina`, `alexia` (bocina), `claude` | `presentacion` (episodio de prueba), `musica-para-dormir` (dormitorio → sala, avalancha y sala llena de almohadas), `modo-silencio` (sala en modo tele, audífonos y pila de cajas detrás del sillón), `fiesta-sorpresa` (sala al anochecer con puerta al pasillo, decoración de cumpleaños, montañita sobre Alexia y apagón) |
| `taqueria` | Puesto de tacos al vapor «Tacos Nene» en una esquina de banqueta. Lugar: `esquina` (horas `dia`, `tarde` y `lluvia`) | `chago` (el taquero), `ayudante`, clientes `trailero`, `oficinista`, `albanil`, `senora`, `hijo`, `estudiante`, `corredor`, `indeciso`, repartidores `repartidor1`, `repartidor2`, y `claude` (de visita, no en todos) | `uno-de-todo` («Orden surtida»: la fila que crece frente al mostrador, tacos que cambian en la charola y Chago que deja caer la cabeza sobre el mostrador) |

**Taquería**, en una línea: Chago, el taquero, es campechano, dicharachero y bromista («¡pásele, pásele, güerito!»; como máximo una frase de taquero por línea), y cuando se desespera no pierde el trato, pero se le nota; su ayudante, distraído y bien intencionado, la riega seguido; llegan clientes con manías y repartidores de plataforma, y suenan las tablets. El negocio se llama «Tacos Nene»; sin marcas reales (ni plataformas, ni refrescos, ni escudos deportivos).

**Casa**, en una línea: una familia con una bocina inteligente, Alexia, que entiende lo que se le da la gana y hace pedidos que nadie pidió; Claude es el otro asistente de la casa, el sensato que ve venir el desastre y siempre llega tarde. Nunca se mencionan marcas reales: los pedidos llegan de «la tienda», en cajas genéricas sin logotipos.

```
player.html                        Reproductor genérico: ?mundo=<m>&ep=<e> (+ preview, w, h). Render, cámara, subtítulos, título, moraleja, fundidos, marca de agua del mundo y API window.renderFrame(t)
.env                               Clave de ElevenLabs (ELEVENLABS_API_KEY). Nunca se sube a git; la plantilla es .env.example
config/
  voces.json                       Ajustes generales de ElevenLabs (modelo, formato, idioma, ajustes) y la voz de Claude, común a todos los mundos
motor/
  personajes.js                    makeHuman() (humanos de bloques), makeClaude() (robot con pantalla que flota), makeBocina() (bocina con cara de luz), caras dibujadas, boca
  fila.js                          Ayudantes de coreografía: fila natural (crearFila), caminar por puntos, mirarA, continuo y quienHabla
  animacion.js                     Resortes, fotogramas clave (kf), boca según la voz, parpadeo, animHuman() (de pie, caminando, sentado o acostado), animBocina()
  brazos.js                        Brazos de los humanos: poses de reposo (IK: la mano toca algo), gestos según el tono de la voz, asimetría y follow-through
  lugares.js                       juntarLugares(): junta los lugares de un mundo, muestra solo el que está en escena y aplica su luz; ayudantes para construir lugares
  escenas.js                       Escenas de un episodio (lugar, hora, fundido): las usan player.html y sonido.mjs
mundos/<mundo>/
  mundo.json                       Ficha del mundo: descripción, escenario, chistes visuales posibles, lugares (si tiene varios), personajes (rol, personalidad, voz, vozElevenLabs) y capacidades
  set.js                           construirSet(): escenario + iluminación del mundo (o, si tiene lugares, los junta); devuelve actualizarLuz() y, si tiene, utilería y puntos
  lugares/<lugar>.js               (opcional) Un lugar del mundo con su luz por hora y su utilería: casa/lugares/sala.js y casa/lugares/dormitorio.js
  elenco.js                        ELENCO: los personajes del mundo (humanos, bocinas y Claude)
  ideas.md                         Banco de ideas: Pendientes, Usadas y Descartadas
  episodios/<ep>/
    episodio.json                  Guion: título, moraleja, escenas (lugar y hora), líneas (quién habla, archivo de voz, texto, textoVoz, pausas)
    voces/                         MP3 de cada línea (01_jefe.mp3, 02_empleado.mp3, …), generados con npm run voces
    coreografia.js                 Posiciones, gestos, expresiones y cámaras del episodio
    sonidos.mjs                    Plan de efectos de sonido del episodio
herramientas/                      Scripts de Node (voces, línea de tiempo, sonido, render, vista previa, lista de mundos)
.claude/skills/ideas-episodios/    Skill para proponer ideas y escribir guiones
referencia_casa/                   Hojas de personajes aprobadas del mundo casa (familia, caras, Alexia)
referencia/taqueria/               Fotos del puesto real (solo para forma, colores y utensilios; Chago es el único personaje basado en una persona)
referencia_taqueria/               Hojas aprobadas del mundo taquería (personajes, caras, caras de clientes en color y en gris, escenario)
build/<mundo>/<ep>/                Generado (timeline.json, voces recortadas, mezcla.wav, pruebas/, cuadros/); no se edita a mano
build/muestras/                    Muestras de voces de npm run voces -- --muestra (y la caché de búsquedas)
salida/<mundo>/<ep>.mp4            Video final generado
musica/<mundo>/                    Pistas de música de archivo de un mundo (ver «Sonido»)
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
| `npm run voces -- --disenar "descripción" "texto"` | **Voice Design:** crea 3 variantes de una voz propia a partir de una descripción (20 a 1000 caracteres; en inglés funciona mejor) y las guarda en `build/muestras/<nombre>_variante_N.mp3`. El texto debe tener **de 100 a 1000 caracteres**: empieza con la frase típica del personaje y agrega una o dos más. Opciones: `--nombre=papa`, `--modelo-diseno=eleven_ttv_v3` (por defecto), `--semilla=…`, `--guia=…`. Las variantes no ocupan espacio en la cuenta |
| `npm run voces -- --guardar-diseno <id generado> "Nombre"` | Guarda en la cuenta la variante elegida (el id generado lo imprime `--disenar`) y muestra el `vozElevenLabs` para pegar en `mundo.json` |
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
   - `ajustes` (opcional, por línea): ajustes de ElevenLabs solo para esa línea, encima de los del personaje (por ejemplo `{ "stability": 0.65 }` para que una línea suene más tranquila).
   - Opcionales por línea: `pausaAntes` (silencio antes de la voz, para un gesto o una reacción) y `pausaDespues` (tiempo extra después del plano, por ejemplo para una toma aérea o un chiste visual).
   - **Líneas al mismo tiempo** (varios personajes dicen lo mismo a la vez): una línea por personaje, cada una con su voz (`11a`, `11b`, `11c`); las que suenan junto con otra llevan `"junto": "11a"`. La línea de tiempo las arranca a la vez que la 11a, no mueve el cursor (si alguna dura más, la siguiente espera) y no tienen subtítulo propio: solo se ve el de la 11a. En la coreografía cada una tiene su `T('11b')`.
   - `"fueraDeCuadro": true` (opcional): la voz se oye desde otro cuarto (la mezcla le pone pasa-bajos suave, menos volumen y un poco de reverberación).
   - No lleva campo `set`: el escenario lo define el mundo.
   - `atuendos` (opcional): `{ "chago": ["jersey", "sol"] }` viste a ese personaje con esas variantes de su elenco (ver «Atuendos»).
   - `escenas` (opcional, solo en mundos con lugares): en qué lugar y a qué hora pasa cada tramo, y si el cambio lleva fundido a negro. Ver «Lugares y escenas». Sin `escenas`, todo pasa en el lugar inicial del mundo, como siempre.
2. **Voces:** `npm run voces -- <mundo>/<ep>`. Si a un personaje le falta `vozElevenLabs`, el comando se detiene antes de gastar créditos y dice cuál falta (ver «Voces con ElevenLabs»).
3. **El usuario escucha** con `npm run voces -- <mundo>/<ep> --escuchar` y regenera las líneas que no le gusten con `--linea=05`, ajustando antes su `textoVoz` si hace falta (otro tag, otra puntuación). Verifica con `npm run mundos` que estén todas.
4. **Línea de tiempo:** `npm run linea-tiempo -- <mundo>/<ep>`. Hay que volver a correrla cada vez que se regenera una voz.
5. **Coreografía** (`coreografia.js`). Ejemplos de referencia: `mundos/obra/episodios/la-fila-40/coreografia.js` (exteriores, Claude volando, toma aérea) y `mundos/casa/episodios/presentacion/coreografia.js` (interior, niños, bocina, puerta y cajas) y `mundos/casa/episodios/musica-para-dormir/coreografia.js` (dos lugares con escenas, niños acostados con cara de sueño, la avalancha que sepulta al papá, el papá sentado y aturdido, `taparseCara`, la sala llena de cajas abiertas y almohadas) y `mundos/casa/episodios/modo-silencio/coreografia.js` (sala en modo tele, audífonos que salen de una caja y pasan de mano en mano, gente que llega caminando y se sienta en el sillón o en el piso, Claude que va y viene con cajas) y `mundos/taqueria/episodios/uno-de-todo/coreografia.js` (exterior con fila de clientes que llegan caminando y se forman, charola que cambia, cámaras desde dentro del puesto hacia los clientes, desplome sobre el mostrador; exporta `tiempos(T)` para que `sonidos.mjs` use los mismos) y `mundos/casa/episodios/fiesta-sorpresa/coreografia.js` (sala al anochecer, Claude carga cosas y las deja caer con rebote, apagón, puerta del pasillo, esconderse detrás del sillón y saltar, abrazo). Copia el más parecido y reescribe `simulate(t, dt)` y la lista de planos (`SH_(desde, hasta, (p, t) => [posCámara, puntoAMirar], fov)`; `p` va de 0 a 1 dentro del plano y `t` es el segundo, para paneos; `fov` es opcional, 36 por defecto).
   - La función recibe `{ THREE, LN, LINES, DUR, anim, kit, cast, set, escenas, escenaEn }`. Toma los personajes de `cast` con las llaves del elenco (`const { papa, mama, alexia, claude: cl } = cast;`) y la utilería y los puntos de `set` (lo que devuelve `construirSet` del mundo; en mundos con lugares, `set.sala`, `set.dormitorio`…).
   - Con escenas, `escenaEn(t)` dice qué escena está al aire (`{ lugar, hora, t, fundido }`) y `escenas` es la lista completa (con el segundo `t` en que empieza cada una). Úsalo para poner a cada personaje en el lugar de la escena y para escoger la bocina: `animBocina(alexia.en(escenaEn(t).lugar), 'alexia', …)`. Los personajes que no salen en una escena pueden quedarse donde sea: el lugar que no está en escena no se ve.
   - Usa `T('05')` para obtener los tiempos de la línea 05:
     - `t0`: empieza su plano.
     - `aud`: empieza la voz.
     - `end`: termina la voz.
     - `t1`: termina el plano.

   Nunca uses segundos fijos para algo que dependa del diálogo.
6. **Sonidos** (`sonidos.mjs`): elige el `ambiente` del mundo (`'obra'`, `'casa'`, `'noche'` o `'ninguno'`; con escenas no hace falta, sale de cada lugar), pon pasos donde caminen, un `whoosh` cuando Claude vuele o la cámara se mueva mucho, un `blip` cuando Claude cambie de emoción y un remate (`trombonTriste`, `destello`, `boing`) en los chistes visuales. Corre `npm run sonido -- <mundo>/<ep>`.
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
- **Voces de niños:** Voice Design **bloquea** las descripciones de menores (error 403 por sus reglas de seguridad). No intentes reescribir la descripción para esquivar ese filtro. Para niños, usa voces de la biblioteca (adultos haciendo voz infantil). Tampoco propongas voces que recuerden a personajes de caricatura famosos (por ejemplo, Winki, que suena como un ratón de caricatura muy conocido).
- Voice Design necesita que la clave tenga el permiso **Voice Generation**.

Voces actuales:

| Personaje | Voz | Dónde |
|---|---|---|
| `claude` | Rodrigo Zabú - Latin Spanish | `config/voces.json` |
| `jefe` (obra) | Alberto - Warm, Deep and Friendly | `mundos/obra/mundo.json` |
| `emp` (obra) | Carlos - young, gentle and calm | `mundos/obra/mundo.json` |
| `papa`, `mama`, `nino`, `nina`, `alexia` (casa) | (ver `mundos/casa/mundo.json`) | `mundos/casa/mundo.json` |
| `chago`, `indeciso`, `oficinista`, `senora`, `hijo`, `trailero` (taquería) | Tom (Chago), Aurelio, Chris, Veronica, Lulu y Angel (ver `mundos/taqueria/mundo.json`). **Por elegir**: `ayudante`, `albanil`, `estudiante`, `corredor`, `repartidor1`, `repartidor2` | `mundos/taqueria/mundo.json` |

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
   - `mundo.json`: copia la estructura de `mundos/obra/mundo.json` o `mundos/casa/mundo.json` (id, nombre, descripción, escenario con elementos y chistes visuales posibles, `lugares` si tiene varios, personajes con rol, personalidad, voz y `vozElevenLabs`, capacidades). El skill de ideas depende de esta ficha. Claude no lleva `vozElevenLabs`: usa la de `config/voces.json`.
   - `set.js`: exporta `construirSet({ THREE, RoundedBoxGeometry, Sky, scene, renderer })`, que construye el escenario **y su luz** (cielo o techo, luces, sombras, niebla, `scene.environment`, `renderer.toneMappingExposure`) y devuelve `{ actualizarLuz(posCamara, puntoMirado), … }`. `player.html` no crea luces: llama a `actualizarLuz` en cada cuadro antes de renderizar (por ejemplo, para centrar la cámara de sombras en lo que se ve). Todo lo demás que devuelva (utilería, lugares) le llega a la coreografía como `set`. Referencias: `mundos/obra/set.js` (exterior con `Sky`) y `mundos/casa/lugares/sala.js` (interior con `RoomEnvironment`, sin cielo).
   - Si el mundo tiene **varios lugares**: cada uno en `lugares/<lugar>.js` y `set.js` solo los junta con `juntarLugares()` de `motor/lugares.js` (ver «Lugares y escenas»; referencia: `mundos/casa/set.js`).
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

**`copias`** (opcional, solo bocinas): `alexia: { tipo: 'bocina', copias: ['dormitorio'] }` construye otra bocina igual para cada lugar de la lista. Es **la misma Alexia** (misma llave, misma voz, mismos estados), con un cuerpo en cada cuarto. Cada copia solo se ve cuando su lugar está en escena. En la coreografía, `alexia.en('dormitorio')` da la copia de ese lugar (o la original si no hay copia): colócala con `.root.position.set(…)` y anima la del lugar en escena con `animBocina(alexia.en(lugar), 'alexia', t, dt, { estado })`.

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
| `reposo` | `'sueltos'`, `'cintura'`, `'cruzados'`, `'entrelazadas'` (y las de sentado) | Pose de los brazos cuando la coreografía no les pide nada, según su carácter (ver «Brazos: reposo y gestos»). Sin `reposo`, `'sueltos'` |
| `zurdo` | `true` | El brazo que inicia los gestos es el izquierdo |

Más opcionales (agregadas para la taquería; sirven en cualquier mundo). **Cara y cabeza:**

| Parámetro | Qué hace |
|---|---|
| `peinado` | Además: `'rapado'` (arriba al ras y lados rebajados; `rapadoMezcla`), `'calvo'` (coronilla de piel, pelo a los lados y dos pelitos), `'chongo'` (un chongo arriba atrás), `'hongo'` (casquete con fleco recto), `'coleta'` (cola de caballo con liga `monoC`) |
| `cabezaForma` | `[ancho, alto, fondo]` (1 = normal): cabeza más ancha, alta o angosta. `R.alturaCabeza` ya lo toma en cuenta |
| `redondez` | Radio de las esquinas de la cabeza (0.1 normal; 0.04 cuadrada, 0.17 redonda) |
| `mandibula` | Ancho de una mandíbula marcada (~0.64–0.7) |
| `cuelloLargo` | Metros de cuello de más (+) o de menos (−) |
| `nariz` | `'ancha'`, `'larga'`, `'chica'`, `'redonda'` (el color sigue siendo `nose`) |
| `orejas` | Tamaño de las orejas (1.5 = grandes, abiertas) |
| `ojosSep`, `ojosY` | Separación (px, − juntos) y altura (px, + abajo) de los ojos |
| `parpado` | Párpado base de 0 a 1 (ojos entrecerrados) · `ojosCaidos: true` (esquina de afuera caída) · `pupila` (tamaño) |
| `cejaTilt`, `cejaLargo`, `cejaUnida` | Inclinación base (+ preocupadas, − enojadas), largo de las cejas rectas y cejas casi unidas |
| `labios` | Grosor de los labios (1.4 = gruesos) · `bocaY` (altura de la boca, px) · `dientones: true` (dos dientes de enfrente) |
| `bigote` | `'ligero'` o `'grueso'` (de herradura) · `perilla: true` · `barbaDias: true` (o la opacidad) · color `barbaHex` |
| `arrugas` | `'ojos'` (patas de gallo), `'frente'` o `'todas'` · `ojeras: true` · `lunar: [x, y]` (px de la cara) |
| `aretes` | Color de dos aretes chicos |
| `lentes: 'sol'` | Lentes de sol deportivos con mica de espejo (`micaA/B/C`); quedan en `R.lentesSol` |
| `gorra` | `{ color, visera, alReves }`; queda en `R.gorra` |
| `casco: 'moto'` | Casco de moto abierto (color `hat`, franja `cascoFranja`, visera `viseraC`); `R.visera.rotation.x` = −1.15 levantada (así viene, `visera: 1`) o 0 abajo |
| `banda` | Color de una banda en la frente |
| `audifonos` | `{ color, acolchado }`: puestos desde el principio (ver «Audífonos») |

**Cuerpo y ropa:**

| Parámetro | Qué hace |
|---|---|
| `piernas` | Largo de las piernas (1 = normal); caminar, sentarse y acostarse lo toman en cuenta |
| `brazoGrueso` | Grosor de los brazos (1.3 = fornido); no cambia el IK |
| `encorvado` | Inclinación base de la espalda (la cabeza compensa); negativo = muy derecho |
| `estampado` | Tela de la camisa: `{ tipo: 'cuadros', colores: [franja, línea] }` o `{ tipo: 'lunares', color, radio }` · `polvo: true` (camisa y pantalón con polvo de cemento) |
| `mangaLarga` | Mangas hasta la muñeca (`puno`: color del puño) |
| `cuelloV` | `[color de afuera, color de adentro]`: cuello en V de jersey (con `cuff` para las mangas) |
| `cadena` | Color de una cadena al cuello · `corbata` (color) · `gafete` (color de la franja) |
| `capucha` | Capucha doblada detrás del cuello, cordones y bolsa de canguro |
| `mandil` | Color del mandil (peto y faldón que sigue al muslo) · `falda: { color, largo }` (vestido si no trae color) |
| `mochila` | `{ color, detalle, tipo: 'escolar' \| 'termica' }`, con tirantes |
| `short` | Pierna de abajo de piel · `calcetas` (color) · `botas: true` (con `suela`) |
| `reloj` | Color del reloj de pulsera (`relojLado`, `relojCara`) |
| `celular`, `botella`, `bolsa` | En la mano (`1`/`-1` o `{ lado, color }`); quedan en `R.celular`, `R.botella` y `R.bolsa` (la bolsa cuelga derecha) |

**Atuendos:** el elenco puede traer `atuendos: { jersey: {…}, sol: {…} }` (cambios encima de la ficha; un `null` quita la opción) y el episodio los activa en `episodio.json` → `"atuendos": { "chago": ["jersey", "sol"] }`. En la taquería: `chago` → `jersey`, `sol`; `ayudante` → `audifonos`; `albanil` → `casco`. Para ponerse o quitarse algo a media escena, usa el objeto que queda en `R` (`R.lentesSol.visible`, `R.visera`…).

Todo lo que se dibuja en la cara (pestañas, pecas, rubor, ojos redondos, cejas) se hace dentro del dibujado normal de la cara: sobrevive al parpadeo y a la boca.

**Acostado** (opcional, en la coreografía): `P.acostado = set.dormitorio.camas.izquierda` (cualquier cama del set: `{ altura, alturaAlmohada, almohada: [x, z], yaw }`). El personaje queda boca arriba, con la cabeza en la almohada y el torso un poco levantado (`P.lean`, 0.35 por defecto; más alto = más sentado). Se ignoran `P.pos` y `P.yaw`. `P.look - cama.yaw` voltea la cabeza sobre la almohada (positivo = hacia su derecha). Los brazos, la cara y la boca funcionan igual, y las piernas quedan bajo la cobija. Para dormirlo, `P.cara = 'dormido'` (ver «Expresiones»). Brazos rectos a los lados, encima de la cobija: `[-0.42, ±0.1, 0]`. Al quitar `P.acostado` queda de pie al instante, así que el cambio va en un corte de escena. Sin `P.acostado`, `animHuman` hace exactamente lo de siempre.

**Sentado** (opcional): `P.sentado = 0.665` (la altura del asiento en metros; el sofá de la sala mide eso). `P.pos` es donde queda la cadera y `P.yaw` hacia dónde mira. `P.lean` negativo lo recarga en el respaldo.
- **Pies en el piso:** si el asiento es bajo para sus piernas (hasta ~0.4 m para un adulto: los personajes tienen piernas cortas), los muslos bajan un poco hacia las rodillas y las piernas quedan verticales, con los pies planos en el piso. Con asientos más altos (como el sofá normal de la sala, 0.665 m) las piernas cuelgan y los pies no llegan: tápalos con almohadas o utilería, o usa un asiento bajo (el sillón del modo tele mide 0.38 m). A los niños les pueden colgar.
- **Recargado y hundido:** en un asiento (no en el piso) el motor le suma 0.12 de inclinación hacia atrás a `P.lean` y la cabeza compensa para seguir viendo al frente. `P.hundido` (0 a 1, 1 por defecto) controla cuánto; `P.hundido = 0` lo deja derecho.
- Las manos en reposo quedan sobre los muslos (ver «Brazos: reposo y gestos»).
- `P.sentar` (0 a 1, opcional): lo sienta poco a poco (0 de pie, 1 sentado), para que llegue caminando y se siente; sin `P.sentar`, queda sentado de una vez. Mezcla `P.pos` de donde quedó parado al lugar de la cadera mientras sube `P.sentar` (ver `sentarse()` en `modo-silencio`).
- `P.rodilla` (opcional): ángulo de las rodillas sentado (π/2 por defecto). Sentado en el piso: `P.sentado = 0` y `P.rodilla = 0` (piernas estiradas al frente); con `P.lean` negativo se recarga, por ejemplo en el sillón.

**Expresiones** (opcional): `P.cara` se suma a lo que ponga la coreografía (`lid`, cejas, sonrisa):

| `P.cara` | Cómo se ve |
|---|---|
| `'sueno'` | Párpados a media asta, cejas caídas y un bostezo de vez en cuando (boca muy abierta, ojos apretados, cabeza hacia atrás). Nunca bosteza cerca de sus líneas; habla igual con cara de sueño |
| `'dormido'` | Ojos cerrados, boca relajada y una respiración lenta con la cabeza |
| `'aturdido'` | Párpados pesados, cejas arriba, la mirada y la cabeza se le van de lado |
| `'distraido'` | «Me distraje»: mira arriba y a un lado, boca entreabierta, cabeza ladeada |
| `'yonofui'` | «Yo no fui»: cejas de preocupación, mirada que va de un lado a otro, boquita de silbido |
| `'ups'` | Cejas muy arriba y mueca de dientes apretados |
| `'harto'` | Mirada plana, párpados a media asta, boca hacia abajo · `'ojosEnBlanco'`: los ojos hacia arriba |
| `'concentrado'`, `'enojado'`, `'contento'`, `'sorprendido'`, `'pensando'` | Lo que dicen (concentrado mira hacia abajo, a la plancha; pensando mira arriba a un lado) |

Mientras el personaje habla, la boca sale de la voz en todas las expresiones.

**Desplome** (opcional): `P.desplome = true` y `P.superficie = altura` (metros) dejan caer la cabeza sobre una superficie enfrente (un mostrador, una mesa): se dobla de la cintura lo justo para que la frente la toque, la cara hacia abajo, con un rebote chico al pegar, y los antebrazos quedan a los lados de la cabeza (lo que traiga en la mano baja con ellos). Con `false` se levanta con resortes. Para el remate «ya no puedo más» (antes, `P.cara = 'ojosEnBlanco'`). Referencia: el remate de `uno-de-todo`.

**Gesto `taparseCara`** (opcional): `P.taparseCara = true` sube la mano del brazo `1` hasta cubrir la cara con la palma (con IK: la palma queda sobre la cara y el codo abajo, al frente); la cabeza baja y voltea hacia la mano, los hombros caen y se encorva un poco. La otra mano se queda en su pose de reposo. Se queda así mientras siga en `true` (con resortes, entra y sale suave). Funciona de pie y sentado.

**Audífonos** (accesorio opcional): `kit.makeAudifonos({ color, para: R })` hace unos audífonos de caricatura (diadema y dos copas, sin marcas) a la medida de la cabeza de `R`: las copas van sobre las orejas (mide el peinado y los lentes a esa altura) y la diadema, casi cuadrada, libra la coronilla; en total son poco más anchos que la cabeza y quedan con cualquier peinado (los chongos y los mechones parados se asoman por arriba). **Hay un solo par por personaje:** si se vuelve a llamar con el mismo `R` devuelve el mismo par (con el color nuevo), no crea otro. Esto importa porque el reproductor vuelve a correr la coreografía cada vez que el tiempo regresa (en la vista previa, al adelantar o regresar, o cuando el audio da un saltito hacia atrás): todo lo que la coreografía agregue a la escena debe reutilizarse, no crearse de nuevo. Viven sueltos en la escena y en cada cuadro se ponen entre dos anclas con `kit.sujetar(aud.root, anclaA, anclaB, k)` (posición y giro; `k` de 0 a 1):
- `aud.ancla`: puestos en la cabeza de `R`.
- `aud.agarre(Q, s)`: en la mano `s` de cualquier personaje `Q`, tomados de la diadema (así pasan de mano en mano).
- cualquier `Object3D` (en una caja, en la mesa…).

Para ponérselos, sube las manos a las orejas mientras van de la mano a la cabeza: adulto `[-2.22, 0, -1.48]`, niño `[-2.54, ±0.24, -0.88]` (ambos brazos). Para aventarlos, súmale a la altura un arco `sin(π·u)` durante el viaje. Son más anchos que una caja de las chicas: déjalos ocultos (`visible = false`) mientras están adentro y que aparezcan en la boca de la caja cuando alguien los toma. `aud.agarre(Q, s)` también devuelve siempre la misma ancla para la misma mano. Referencia: `RUTAS` y `moverAudifonos()` en `modo-silencio`. Si nadie los crea, no existen.

### Brazos: reposo y gestos (`motor/brazos.js`)

**Reposo.** Cuando la coreografía no le pide nada a un brazo, el brazo va a una **pose de reposo** en la que la mano toca algo (nunca rectos ni con las manos flotando: codos doblados 15–25°, hombros sueltos). Cuenta como «no pedir nada»: no poner `P.arms`, `[0, 0, 0]`, una anticipación chica hacia atrás (como `[0.25, -0.1, 0]`, que solo cuenta 0.4 s) y, sentado, un brazo bajo y quieto (como el «regazo» `[-0.5, ±0.1, -0.7]`). Cada pose dice dónde queda la palma y un IK saca los ángulos, así que funciona con cualquier `escala`, de pie, sentado o recargado.

| Pose (`P.reposo` o `reposo` en el elenco) | De pie | Sentado |
|---|---|---|
| `'sueltos'` (por defecto) | Brazos a los lados, la mano junto a la cadera | → `'muslos'` |
| `'cintura'` | Manos en la cintura, codos afuera (si alguien está pegado, `'sueltos'`) | → `'muslos'` |
| `'cruzados'` | Brazos cruzados (hasta donde alcanzan; con panza, encima de ella) | Igual |
| `'entrelazadas'` | Manos juntas al frente (con panza, encima de ella) | → `'regazo'` |
| `'muslos'` | → `'sueltos'` | Manos sobre los muslos, delante de la panza |
| `'regazo'` | → `'entrelazadas'` | Manos juntas en el regazo |
| `'respaldo'` | → `'sueltos'` | Un brazo sobre el respaldo (`P.reposoLado` = 1 o -1; `P.respaldo` = alto del respaldo sobre el asiento, 0.4 por defecto); el otro en el muslo |
| `'descansabrazos'` | → `'sueltos'` | El antebrazo sobre el descansabrazos (siéntalo junto a uno; `P.descansabrazos` = su alto sobre el asiento, 0.24 por defecto) |

- La pose por defecto de cada personaje va en el elenco (`reposo`), según su carácter: en `casa`, la mamá `'cintura'` y la niña `'entrelazadas'`; en `obra`, el jefe `'cintura'`. La coreografía la cambia por escena con `P.reposo` (por ejemplo, la mamá molesta: `pm.reposo = kf(t, [[0, 'cintura'], [T('08').t0, 'cruzados']])`).
- Si una pose de dos manos (`cruzados`, `entrelazadas`, `regazo`) se queda con un solo brazo libre, ese brazo hace `cintura`, `sueltos` o `muslos`.
- Al caminar, los brazos se sueltan y se balancean; al detenerse, vuelven a su pose.
- Acostado, el reposo son los brazos sobre la cobija.

**Gestos según el tono.** Mientras un humano habla, si la coreografía deja libre algún brazo, el gesto sale del tag de su `textoVoz` (con varios tags, cambia a media línea). Con un brazo ocupado solo se agregan gestos discretos de una mano. La misma emoción varía (por ejemplo, gritar a veces es la mano en la boca y a veces un brazo arriba).

| Tag | Gesto |
|---|---|
| `[shouting]`, `[yelling]` | Mano o manos en la boca, o un brazo arriba (sentado, la mano en la boca) |
| `[curious]`, `[confused]` | Se encoge de hombros con las palmas arriba |
| `[annoyed]`, `[angry]`, `[frustrated]` | Brazos cruzados o manos en la cintura |
| `[excited]`, `[happy]`, `[laughs]` | Brazos arriba o un aplauso corto |
| `[sleepy]`, `[tired]` | Se talla un ojo (la cabeza baja a la mano) o deja caer los hombros |
| `[relieved]`, `[sighs]` | Inhala y exhala: los hombros suben y bajan, se hunde un poco |
| `[confident]`, `[proud]` | Mano en la cintura |
| `[shy]`, `[innocent]`, `[nervous]` | Manos entrelazadas al frente |
| `[whispers]` | Una mano junto a la boca |
| `[panicked]`, `[scared]` | Las manos arriba, abiertas |
| `[distracted]` | Ninguno |
| Sin tag u otro (`[cheerful]`, `[deadpan]`, `[calm]`…) | Gesto suave con una mano, que sigue el ritmo de la voz |

- `P.gesto = 'nombre'` fuerza un gesto con los brazos libres (también sin hablar; tómalo con `kf`): `'suave'`, `'curioso'`, `'boca'`, `'megafono'`, `'brazoArriba'`, `'brazosArriba'`, `'aplauso'`, `'ojo'`, `'secreto'`, `'alarma'`, `'cintura'`, `'cruzados'`, `'entrelazadas'`, `'caidos'`, `'alivio'`, `'reloj'` (ve el reloj de pulsera: el antebrazo frente al pecho y la cabeza baja), `'celular'` (ve el celular que trae en la mano), `'barbilla'` (pensar, mano en la barbilla) y `'cabeza'` (desesperación: las dos manos a los lados de la cabeza; con un brazo ocupado, una). `P.gesto = false` apaga los gestos automáticos.
- `P.arms` siempre manda: un brazo con un gesto de la coreografía no lo toca el gesto automático.

**Movimiento.** El hombro inicia y el codo lo sigue con ~2 cuadros de retraso; la muñeca se arrastra un poco y todo se asienta con un rebote chico. En los gestos de la coreografía con los dos brazos, el brazo secundario (el izquierdo, o el derecho si es `zurdo`) arranca 2 a 4 cuadros después, y cada gesto nuevo lleva una variación chica para que no se repita idéntico. En el primer cuadro del episodio los brazos ya están en su pose.

**Sin atravesar el cuerpo.** Si un gesto de la coreografía deja la palma dentro de su propia cabeza, torso o panza, el motor la saca a la superficie más cercana (la cara, el pecho o un costado) y rehace el brazo con IK. Así, por ejemplo, «mano a la cara» queda con la palma sobre la cara y no adentro.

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

Tiene un **resplandor** tenue del color de su luz que sube al escuchar o hablar, y una luz muy suave que tiñe la mesa. **`tenue`** (opcional, 0 a 1) en `animBocina(…, { estado, tenue: 0.35 })` apaga toda su luz en esa proporción, por ejemplo para cuando habla en susurros.

En la coreografía, colócala sobre su mesa (`alexia.root.position.set(x, alturaMesa, z)`; la del dormitorio, `alexia.en('dormitorio')`, sobre el buró) y en cada cuadro llama a `animBocina(alexia, 'alexia', t, dt, { estado: kf(t, [[0, 'apagada'], [T('05').t0, 'escuchando'], …]) })`. **Mientras su voz suena, se pone sola en `hablando`.** Devuelve el estado que mostró.

### Claude

Robot con pantalla que flota entre 1.0 y 1.2 m del piso, con emociones en la pantalla: `happy`, `excited`, `deadpan`, `surprised`, `thinking`, `embarrassed`, `proud` y `neutral`. Cambia de emoción en cada momento clave de la escena. Se aplasta y estira al hablar, inclina el cuerpo al volar y su antena rebota. Su animación completa está en las coreografías de referencia (vuelo de llegada, saltitos, brazos, «no» con el cuerpo). En el mundo se declara solo como `claude: { tipo: 'claude' }`, y su voz está en `config/voces.json`.

## Lugares y escenas

Un mundo puede tener varios **lugares** (cuartos, exteriores…), cada uno en su archivo `mundos/<mundo>/lugares/<lugar>.js`, con su utilería, **su luz por hora** y su **ambiente sonoro**. Se construyen **separados en el espacio** (por ejemplo, la sala en el origen y el dormitorio en x = 60) para que la luz de uno no llegue al otro, y solo se ve el que está en escena.

- **Cada lugar** exporta una función que recibe `{ THREE, RoundedBoxGeometry, scene, renderer, … }` y devuelve:
  - `raiz`: un `THREE.Group` con todo el lugar, incluidas sus luces.
  - `horas`: `{ dia() {…}, noche() {…} }`. Cada función pone lo que es de toda la escena (`scene.background`, `scene.environment`, `scene.environmentIntensity`, `renderer.toneMappingExposure`) y prende o apaga las luces del lugar. La primera hora es la de siempre.
  - `actualizarLuz(posCamara, puntoMirado)` (opcional) y lo que la coreografía necesita: `puntos` (coordenadas del mundo, ya con el desplazamiento del lugar), utilería, camas…
  - Para lugares nuevos, `crearAyudantes()` de `motor/lugares.js` da `M`, `add`, `rbox`, `canvasTex` y `rnd`.
- **`set.js`** solo los junta: `juntarLugares({ sala, dormitorio }, 'sala')` de `motor/lugares.js` muestra el lugar en escena, oculta los demás, aplica la luz de la hora y le pasa `actualizarLuz` al lugar activo.
- **`mundo.json` → `lugares`**: la ficha de cada lugar para el skill de ideas y para el sonido: `descripcion`, `elementos`, `horas` (en el mismo orden que en el archivo del lugar) y `ambiente` (un nombre de `AMBIENTES`, o uno por hora: `{ "noche": "noche", "dia": "casa" }`).
- **`episodio.json` → `escenas`**: el reproductor cambia de lugar, de luz y de ambiente solo con esto.

  ```json
  "escenas": [
    { "desde": "01", "lugar": "dormitorio", "hora": "noche" },
    { "desde": "06", "lugar": "sala", "hora": "dia", "fundido": 1.2 }
  ]
  ```

  - `desde`: id de la línea con la que empieza la escena (el cambio ocurre en su `t0`). La primera escena cubre desde el segundo 0, título incluido.
  - `hora` (opcional): sin hora, la primera del lugar.
  - `fundido` (opcional): segundos de fundido a negro. La mitad baja antes del corte y la otra mitad sube después; el ambiente baja y sube con la imagen. Sin fundido, corte directo. Dale a la línea anterior `pausaDespues` de al menos la mitad del fundido, y a la primera línea de la escena nueva, `pausaAntes` de al menos la otra mitad.
  - `ambiente` (opcional): otro ambiente para esa escena.
  - Sin `escenas`, todo pasa en el lugar inicial del mundo, como siempre (así siguen `presentacion` y todo `obra`).

## Utilería y lugares del mundo `casa`

`mundos/casa/set.js` junta dos lugares: **`sala`** (`lugares/sala.js`, en el origen, horas `dia` y `anochecer`) y **`dormitorio`** (`lugares/dormitorio.js`, en x = 60, horas `noche` y `dia`). Lo de cada uno está en `set.sala` y `set.dormitorio`. Por compatibilidad, `set.puerta`, `set.cajas` y `set.lugares` siguen siendo los de la sala (`set.lugares` = `set.sala.puntos`).

### Sala (`set.sala`)

- **`puntos`**: `mesa` ([x, z] de la mesita de centro, donde vive Alexia), `alturaMesa` (0.45 m), `puerta` ([x, z] de la puerta de entrada), `sofa`, `tele` y `alturaAsiento` (0.665 m). Con modo tele, además: `sofaTele` ([x, z] del sillón; la cadera de quien se sienta va en z = `sofaTele[1] + 0.1`), `asientoTele` (altura del asiento, 0.38 m), `respaldoTele` (altura del respaldo, 1.0 m), `frenteSofaTele` (z de su orilla de enfrente), `cojinesTele` (x del centro de cada cojín: ahí se sientan los papás) y `teleFrente` ([x, z] de la tele).
- **`puerta`**: `puerta.abrir(k)` con `k` de 0 (cerrada) a 1 (abierta hacia la sala), por ejemplo `set.puerta.abrir(ease((t - ABRE) / 0.55))`. `puerta.bisagra` es el grupo que gira, por si quieres animarla a mano.
- **`cajas`**: 16 cajas de cartón genéricas (sin logotipos) de varios tamaños, **ocultas por defecto**:
  - `cajas.avalancha(t, tApertura)`: aparecen apiladas afuera, contra la puerta, y a partir de `tApertura + 0.25` se vienen rodando hacia la sala; quedan regadas frente a la puerta, doce en el piso y cuatro encima. Depende solo de `t`, así que se puede adelantar o regresar.
  - `cajas.colocar(i, x, y, z, giroY, giroX, escala)`: pone la caja `i` visible en ese lugar (`y` = altura de su base), para llenar la sala o apilarlas a mano. `escala` (opcional, 1 por defecto) la agranda: con 2.2, seis cajas en dos columnas tapan la ventana (la pila de `modo-silencio`). Su altura real es `cajas.lista[i].userData.h * escala`.
  - `cajas.tono(i, color)`: tiñe la caja `i` (por ejemplo `0xb07a4c`, cartón más oscuro) para que se distinga contra el muro, que es de un color parecido; `cajas.tono(i, null)` la regresa a su color. Llámalo una vez, al principio de la coreografía.
  - `cajas.avalancha(t, tApertura, lugares)`: con `lugares` (16 destinos `[x, z, encimaDe]` en el orden en que caen; `encimaDe` = índice del lugar de la caja de abajo, o `null`) caen donde tú digas, por ejemplo encima de alguien (`SEPULTADO` en `musica-para-dormir`).
  - `cajas.colocarAbierta(i, x, y, z, giroY, giroX, giroZ, escala)`: la misma caja, abierta (sin tapa y con las solapas hacia afuera). Volteada de lado: `giroZ` = ±π/2 y `y` = la mitad de su ancho.
  - `cajas.ocultar()` (cerradas y abiertas), `cajas.lista` (las mallas; `userData` tiene `w`, `h` y `d`) y `cajas.abiertas`.
  - Para que las cajas sigan apiladas afuera desde que se abre la puerta y caigan después, llama `cajas.avalancha(Math.max(t, AV - 0.3), AV)` (así lo hace `musica-para-dormir`). Antes de abrir la puerta, `cajas.ocultar()`: así no se ve ninguna caja en la sala.
- **`almohadas`**: 40 almohadas de colores pastel (0.6 × 0.17 × 0.4 m), **ocultas por defecto**. Están en `set.sala.almohadas`:
  - `almohadas.colocar(i, x, y, z, giroY, giroX, giroZ)`: pone la almohada `i` visible (`y` = altura de su base si va plana; para una almohada parada, `giroX` ≈ 1.3 y `y` ≈ 0.12).
  - `almohadas.ocultar()` y `almohadas.lista`.
  - Referencia para llenar la sala de cajas y almohadas, con gente «hundida» entre ellas: el remate de `mundos/casa/episodios/musica-para-dormir/coreografia.js` (`CAJAS_REM` y `ALM_REM`).
- **Modo tele** (opcional): `set.sala.modoTele(true)`, una vez al principio de la coreografía, cambia la sala para ver la tele:
  - el sillón de siempre se cambia por uno para ver la tele, al frente (z = −1.75) y más ancho (1.3×, del tamaño de los papás), hecho a la medida de los personajes: asiento bajo (0.38 m) para que los adultos apoyen los pies en el piso, poco hondo para que se recarguen en el respaldo con la cadera en `sofaTele[1] + 0.1`, y el respaldo justo abajo de sus hombros (1.0 m). Detrás queda espacio bajo la ventana para apilar cajas;
  - la tele del muro desaparece (el reloj se queda) y aparece otra en un mueble bajo frente al sillón, adelante a la derecha, con la pantalla prendida;
  - en la mesita aparece ropa doblada.
  - En cada cuadro, `set.sala.tele.actualizar(t)` cambia el programa (escenas inventadas con un presentador de caricatura, sin marcas) y hace parpadear la luz de la tele sobre la familia.
  - Sin `modoTele`, la sala es la de siempre (así siguen `presentacion` y `musica-para-dormir`).

Distribución de la sala (mirando desde la cámara, +z hacia la cámara): muro del fondo en z = −3.6 con la tele (izquierda), la planta, el sillón con la ventana encima (centro) y la puerta de entrada (derecha, x ≈ 2.3). La mesita está al frente (x 0.15, z 0.3), sobre un tapete de franjas. La familia se para entre el sillón y la mesita (z ≈ −1.6 a −0.9), con ~1 m entre cada uno para que en los planos medios nadie quede cortado en la orilla.

- **Hora `anochecer`** (`"escenas": [{ "desde": "01", "lugar": "sala", "hora": "anochecer" }]`): ventana azul oscuro con casas y estrellas, dos lámparas de pie prendidas y luz cálida; por la ventana entra una luz azulada. Ambiente `anochecer`.
- **`luces(k)`**: en cada cuadro, `k` = 1 luces prendidas, 0 apagón (queda la luz de la ventana y del pasillo: se ven siluetas). Funciona con cualquier hora.
- **`sofaAlFrente(true, { respaldo })`** (una vez): solo el sillón al frente del modo tele, sin la tele ni la ropa; detrás queda espacio libre. `respaldo` (opcional, 1.0 m si no se dice) lo hace de respaldo alto (más de ~1.2 m ya no parece sofá).
- **`pasillo(true)`** (una vez): una puerta blanca al pasillo en el muro del fondo, entre la tele y la ventana (centro en `puntos.puertaPasillo`, dintel a `puntos.altoPuertaPasillo`); la tele del muro y el cuadro de la izquierda se quitan y la planta se va a la esquina. Hay un apagador a su izquierda. `puertaPasillo.abrir(k)` la abre hacia el pasillo (lejos de la cámara); detrás hay un pasillo corto con luz cálida que entra a la sala por la puerta (con sombras).
- **`librero`** (oculto): `librero.colocar(x, z, giro)` pone un librero de madera de 1.65 m (1.4 de ancho, 0.32 de fondo) con libros, adornos y una plantita arriba, con la espalda cerrada. Detrás de la mitad izquierda del sillón al frente (`colocar(-0.85, sofaTele[1] - 0.73)`) tapa la vista desde la puerta del pasillo: quien se esconde agachado ENFRENTE del sillón (sentado en el piso, `P.sentado = 0`, `P.rodilla = 0`, `P.lean` ≈ 1, a la mitad del respaldo) no se ve desde la puerta, ni con el que entra asomándose, y la cámara de frente sí lo ve. Con el respaldo normal (1.0 m) solo no alcanza: los ojos de un adulto en la puerta quedan muy arriba del respaldo. `librero.ocultar()`.
- **`monton()`**: una superficie de alturas sobre la mesita (la mesita y el piso) para echar cosas suaves una encima de otra sin que floten ni se atraviesen. `m.agregar(alto)` la sube con algo nuevo (`alto(x, z)` = altura de su cara de arriba, o `-Infinity` donde no está) y `m.alto(x, z)` dice qué tan alto está todo ahí. Lo que va debajo (por ejemplo, la bocina) se agrega primero.
- **`cojines`**: 5 cojines sueltos de sala (turquesa, coral, mostaza, morado, crema), cuadrados (0.44 × 0.44), gruesos y suaves: orillas redondeadas y el centro abultado. Ocultos.
  - `cojines.colocar(i, x, y, z, giroX, giroY, giroZ)`: acostado, con su centro en `y` (su base queda 0.035 abajo); los giros van en orden X, Y y Z. Para tenerlo en el sillón o cargarlo.
  - `cojines.asentar(i, { x, z, giro, soporte, rigidez, aplasta })`: calcula una vez cómo queda echado encima de lo que hay abajo (`soporte` = `m.alto`): se apoya en lo más alto, se recarga y se dobla hacia lo más bajo. Devuelve su `alto(x, z)` (ya con `aplasta`) para `m.agregar`.
  - `cojines.asentado(i, { sube, aplasta, dx, dz })`: lo muestra asentado; `sube`/`dx`/`dz` lo desplazan para animarlo cayendo y `aplasta` (0–1) le quita grosor sobre lo que tiene abajo (squash al asentarse; nunca se hunde).
- **`cobija`**: `cobija.doblada(x, y, z, giroY)`; `cobija.preparar(cx, cz, soporte, { pendiente, meseta })` calcula una vez cómo queda echada encima de todo (1.45 × 0.8 m): cubre lo más alto y cae por los lados con pliegues, como una sábana (`pendiente` más alta = tela más pesada); devuelve su `alto(x, z)`. `cobija.cubrir({ cae })` la muestra (`cae` la sube, para animarla cayendo). `cobija.ocultar()`.
- **`cumple`** (decoración de cumpleaños, oculta): `cumple.letrero.colgar(a, b)` cuelga el letrero de banderitas «¡Feliz cumpleaños!» entre dos puntos (si están más cerca que su largo, se pandea: un extremo en su clavo y el otro en una mano, o atorado chueco); `cumple.ramo(i, [x, y, z], t)` pone un ramo de tres globos (0–2); `cumple.globo(i, [x, y, z], t, centro)` un globo suelto (0–3) con la punta del hilo en ese punto (una mano), que se queda en el techo si sube; con `centro` (opcional) el globo flota ahí y el hilo va tenso desde la mano; `cumple.ocultar()`. **Globos de mano:** el brazo que lo sostiene va abierto hacia el lado y el globo flota arriba de la mano y de la coronilla, a un lado de la cabeza; nunca atraviesa cabezas, cuerpos ni a Claude y sigue a la mano con retraso y balanceo (resortes). Referencia: `globoDeMano()`, `apartar()` y `BRAZO_GLOBO` en `fiesta-sorpresa`.
- Referencia de todo lo anterior: `mundos/casa/episodios/fiesta-sorpresa/coreografia.js` (la montañita sobre Alexia con `monton()`: cojines, cobija y una caja apoyada en lo más alto; el apagón, la puerta del pasillo, esconderse enfrente del sillón, tapados por el librero, y saltar).

### Dormitorio de los niños (`set.dormitorio`)

Mismo estilo de set (muro de fondo en z = −3.0, muros laterales, techo y frente abierto), centrado en x = 60. Todas las coordenadas que devuelve ya son del mundo (con el 60 incluido).

- **`camas`**: `izquierda` (la del niño: cabecera azul, cobija verde con estrellas) y `derecha` (la de la niña: cabecera lila, cobija rosa con corazones), con la cabecera contra el muro del fondo y los pies hacia la cámara. Cada una trae `{ altura, alturaAlmohada, almohada: [x, z], yaw, pies: [x, z] }`, lista para `P.acostado`. La cobija es una tela suave con orillas redondeadas que tapa de los pies al pecho. Con `cama.tapar(R)` (en la coreografía, una vez) toma la forma del cuerpo de ese personaje acostado, zapatos incluidos; `cama.tapar(null)` la deja tendida, sin nadie.
- **`puntos`**: `buro` ([x, z] donde va la bocina de Alexia del cuarto) y `alturaBuro` (0.52 m), `lampara`, `ventana`, `puerta` (al pasillo, abierta, a la derecha), `centro` y `origen` ([60, 0]).
- Entre las camas está el buró con una lamparita; arriba, la ventana (de noche, luna y estrellas). A la izquierda, el baúl de juguetes, una pelota, cubos con letras, un librero y un dibujo de crayón. Al centro, un tapete redondo de colores.
- **Horas:**
  - `noche`: lamparita prendida (luz cálida sobre las almohadas), luz de luna azulada, la luz del pasillo y la ventana oscura.
  - `dia`: luz cálida de ventana, como la sala, con la lámpara y el pasillo apagados.
- **Ambiente:** `noche` de noche y `casa` de día (en `mundo.json`).

## Utilería y lugares del mundo `taqueria`

`mundos/taqueria/set.js` junta un lugar, **`esquina`** (`lugares/esquina.js`), con horas `dia` (mañana, la de siempre), `tarde` y `lluvia` (nublado, piso mojado, charcos y gotas). Todo está en `set.esquina`. **En cada cuadro llama a `esquina.actualizar(t)`** (tele, tablets, vapor, humo y lluvia). Sin `escenas`, pon `ambiente: 'calle'` en `sonidos.mjs`; con escenas, el ambiente sale de la hora (`calle` o `calleLluvia`).

Distribución: el puesto está en el origen; su mostrador (alto 0.95 m) da a la banqueta en z ≈ 0 y su pared del fondo está en z = −1.9, contra la bodega gris (z = −2.25). Quien atiende se para detrás (z ≈ −1.15) mirando a +z; los clientes, enfrente (z ≈ 0.6) mirando a −z. La banqueta está en y = 0 y la calle 16 cm abajo (orilla en z = 3.8). Las mesas rojas quedan a la izquierda; la calle lateral, con tráileres, se va a lo lejos por la izquierda. El plano general va desde la calle (z ≈ 9, y ≈ 1.6, `fov` 46).

- **`puntos`**: `taquero`, `ayudante`, `tablets` (dónde se paran detrás del mostrador), `clientes` (cuatro lugares enfrente), `servir` (el hueco libre en la orilla del mostrador para poner una charola), `alturaMostrador`, `plancha`, `vaporera`, `tele`, `mesas`, `alturaMesa`, `alturaAsiento`, `estacionamiento`, `orillaBanqueta`, `calleY`.
- **`vaporera.abrir(i, k)`**: la tapa `i` (0–2) de 0 cerrada a 1 abierta; el vapor crece con lo abierta (siempre sale un poco).
- **`plancha.tostado(k)`**: 0 crudos, 0.5 dorados (los de siempre), 1 carbonizados; desde 0.72 sale humo.
- **`tablets.sonar(i, t0, dura)`**: la tablet `i` (0 verde azulado, 1 morada, 2 naranja; en una gradilla a la derecha del mostrador) parpadea con «¡NUEVO PEDIDO!» desde `t0`. Se puede llamar en cada cuadro (no se repite). Su sonido va aparte en `sonidos.mjs`: `{ tipo: 'tablet', i, t }`.
- **`salsas.derrame(t, t0, { botella })`** (cada cuadro): la botella (0 roja, 1 amarilla, 2 verde, 3 naranja) se cae hacia los clientes, hace charco y gotea por el frente. Antes de `t0`, todo normal.
- **`charolas`**: 6 charolas de unicel con cinco tacos, una orden surtida (de izquierda a derecha: deshebrada, deshebrada, chicharrón, con papa y frijol). `colocar(i, x, y, z, giro)`, `enMano(i, Q, s, { minY })` (cada cuadro: en la mano `s` de `Q`, siempre derecha; `minY` para que no atraviese el mostrador) y `ocultar(i)`. `tacos(i, { fuera: [k0…k4], harina })` (cada cuadro): `fuera` de 0 (en su lugar) a 1 (sube, se encoge y desaparece; de 1 a 0, cae en su lugar: para servirlos uno por uno) y `harina` de 0 (maíz, naranja dorado) a 1 (harina, blanco dorado; mientras cambia, los tacos se inflan un instante). Para un primer plano que se lea, deja la charola sobre una tapa de la vaporera (`[-0.62, -0.48]`, altura `alturaMostrador + 0.018`) y no en la mano.
- **`motos[0]`, `motos[1]`** (verde azulado y morada; la 1 empieza oculta): `colocar(x, z, giro)`, `recorrido(t, [[t, x, z, giro], …])` (llegar, estacionarse e irse; las llantas giran) y `asiento()` → `{ pos, alto, giro }` para sentar al repartidor (`P.sentado = alto`, manos al manubrio con `P.arms` ≈ `[-1.25, ±0.12, -0.5]`).
- **`sillas[k]`**: `{ pos, giro, alto, mesa }`: `P.pos = pos`, `P.yaw = giro`, `P.sentado = alto`.
- **`tele.programa('show' | 'futbol')`**: el programa de la tele chica.
- **`luzComida(k)`** (cada cuadro o una vez): una luz cálida sobre el mostrador, de 0 a 1, para que la comida se vea apetitosa en los primeros planos.
- El techo del puesto (2.45 m), el alero (sube hacia afuera) y sus soportes dejan pasar con holgura al más alto del elenco (el trailero con gorra, ~2.4 m); las sombrillas quedan arriba del letrero «AL VAPOR».
- Referencia de encuadres y de todo lo anterior: `referencia_taqueria/hoja_escenario.jpg`.

**Gente que llega y se forma** (`motor/fila.js`, para cualquier mundo; la coreografía lo importa con `import { crearFila, caminar, mirarA, continuo, quienHabla } from '../../../../motor/fila.js'`):
- `crearFila({ frente, direccion, separacion, desorden, semilla })`: lugares uno detrás de otro con pequeñas diferencias de lugar y de rumbo (no en línea perfecta). `lugar(i, { lateral, atras })` → `[x, z]`, `rumbo(i)` y `postura(i, t)` → `{ lean, tilt, nod }` (un balanceo chico para sumar a `P`).
- `caminar(pts, t0, vel, t)` → `{ pos, rumbo, caminando, llega }` por una línea quebrada a velocidad constante (cuida que el camino no cruce a nadie ni pase por sillas o postes).
- `mirarA(p, q)`, `continuo(P)` (rumbo sin saltos de ±π) y `quienHabla(LINES, t)` (para que todos volteen a ver a quien habla).

## Cómo se anima (léelo antes de tocar la coreografía)

- **Todo se mueve con resortes.** `kf(t, [[seg, valor], …])` define *a dónde quiere ir* algo (cambios escalonados) y los resortes de `animHuman` lo suavizan con anticipación e inercia. No interpoles posiciones de brazos o cabeza a mano: pon el objetivo con `kf` y deja que el resorte haga el movimiento.
- **Anticipación:** antes de un gesto grande, pon un fotograma de 0.15 a 0.2 s en la dirección contraria. Por ejemplo, para apuntar, primero `[0.25, -0.1, 0]` y luego `[-1.25, 0.6, -0.3]`.
- **Brazos de humanos:** si no les pides nada, quedan en su pose de reposo y gesticulan solos según el tono de la voz (ver «Brazos: reposo y gestos»); pide un gesto solo cuando la escena lo necesite. `P.arms = { 1: kf(...), [-1]: kf(...) }`. El brazo `1` es el derecho del personaje (lado +x) y el `-1` el izquierdo. Cada valor es `[hombroX, hombroZ, codo]` (para regresar a la pose de reposo, `[0, 0, 0]`):
  - `hombroX` negativo sube el brazo hacia el frente.
  - `hombroZ` abre el brazo hacia afuera: es positivo para el brazo `1` y negativo para el `-1`.
  - `codo` negativo dobla el antebrazo hacia el frente.
  - Ejemplos: apuntar al frente `[-1.5, -0.25, 0.05]` (brazo `-1`); puños arriba `[-0.6, ±0.3, -1.9]`; mano al pecho `[-1.0, -0.3, -1.6]` (brazo `1`); para taparse la cara usa el gesto `P.taparseCara` (abajo); saludar con la mano: brazo `1` en `[-2.7, 0.15 ↔ 0.6, -0.35]`, alternando `hombroZ` cada 0.22 s.
- **Rumbo sin saltos:** `animHuman` suaviza `P.yaw` con un resorte que no da la vuelta corta: si el rumbo salta de +π a −π (alguien que camina de espaldas a la cámara y cambia de dirección), el personaje gira completo y se ladea. Mantén los ángulos continuos de un cuadro al siguiente (ver `continuo()` en `modo-silencio`).
- **Mirada:** `P.look` es el ángulo hacia donde mira el personaje. Usa `yawTo2(miPos, posDelOtro)`. La cabeza voltea primero y el cuerpo la sigue (`P.yaw`). Quien escucha mira a quien habla.
- **Caminar:** cambia `P.pos` con el tiempo (por ejemplo `lerp` con `ease`) y las piernas, el balanceo y los brazos salen solos. Los personajes con `escala` menor dan pasos proporcionalmente más cortos.
- **Cara de los humanos:**
  - `browY`: cejas arriba (sorpresa) o abajo (enojo).
  - `browTilt`: positivo = preocupación, negativo = enojo.
  - `lid`: 0 = abierto, 0.5 = sospecha o cansancio, 1 = media asta, 2 = ojos cerrados. Para sueño, dormido o aturdido usa `P.cara`.
  - `smile`: de -1 a 1 (si no se pone, se usa `sonrisa` del elenco o 0.3).
  - La boca sale sola de la voz.
- **`animHuman(R, quien, t, dt, frame, P)`:** `quien` es la llave del elenco (`'jefe'`, `'papa'`): con ella se busca su voz para mover la boca.
- **`animBocina(B, quien, t, dt, { estado })`:** ver «Bocinas».

## Sonido (`herramientas/sonido.mjs`)

Todo se genera por código. En `sonidos.mjs` de cada episodio se elige:

- **`ambiente`**:
  - `'obra'`: viento, maquinaria, golpes metálicos, pájaros y pitidos de reversa (opción `reversa: [segundos]`).
  - `'casa'`: refrigerador muy bajo, tic-tac de reloj lejano, autos ocasionales por la ventana y pajaritos muy bajos.
  - `'noche'`: cuarto de noche, casi en silencio, con grillos lejos.
  - `'anochecer'`: la casa tranquila al anochecer (refrigerador, reloj, algún auto lejano), sin pajaritos y con grillos muy lejos.
  - `'calle'`: la esquina de la taquería: tráfico lejano, autos y algún tráiler que pasa, pájaros, el siseo de la vaporera y el chisporroteo de la plancha. `'calleLluvia'`: lo mismo con lluvia, gotas y un trueno lejano, sin pájaros.
  - `'ninguno'`.
  - **Con escenas**, el ambiente no se elige aquí: cada tramo lleva el de su lugar a esa hora (`mundo.json` → `lugares.<lugar>.ambiente`) o el `ambiente` de la escena. Si `sonidos.mjs` trae `ambiente`, avisa que se ignora.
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
| `cojin` | Golpe suave de un cojín que cae |
| `cobija` | Roce de tela al extenderse (`d` = duración) |
| `caja` | Una caja de cartón que cae encima de algo |
| `apagador` | Clic de apagador de luz |
| `puerta` | Pestillo y rechinido de una puerta de cuarto que se abre (`d` = duración del rechinido) |
| `fiesta` | Golpe musical corto de fiesta («¡ta-dá!» sintetizado, un «pop» y destellos) |
| `tablet` | Notificación de una tablet de pedidos; `i` (0, 1 o 2) elige su sonido |
| `motoLlega`, `motoSeVa` | Moto chica que llega y se apaga, o arranca y se aleja (`d` = duración) |
| `tapaVaporera` | «Clanc» de la tapa y un soplido de vapor |
| `charola` | Una charola de unicel sobre el mostrador |
| `salsa` | La botella que pega en el mostrador, el «splash» y unas gotas |
| `chisporroteo` | Tacos quemándose en la plancha (`d` = duración) |
| `cabezazo` | Golpe seco y cómico de una cabeza contra el mostrador (con el zumbido del acero) |

`pasos` acepta `lejos: true` para pasos detrás de una pared (en otro cuarto). El mundo puede fijar su nivel en `mundo.json` → `"pasos": { "volumen", "pasabajos" }` (en la taquería, afuera, casi no se oyen: volumen 0.12 y pasa-bajos de 500 Hz); sin ese campo suenan como siempre.

- **Música del mundo** (`mundo.json` → `"musica"`): sin ese campo, la de siempre (cuerdas punteadas, la de obra y casa). Con `{ "archivo": "musica/<mundo>/<pista>.mp3", "radio": true, "volumen": 0.5, "fragmentos": [{ "desde", "como" }] }`, un fragmento de esa pista: cada episodio elige desde qué segundo arranca con `episodio.json` → `"musicaDesde"` (los fragmentos sugeridos están en `fragmentos`). Entra y sale con fundido; si el episodio dura más que lo que queda de la pista, se desvanece antes de que se acabe. `radio: true` la filtra como un radio chico. `ducking: { "ratio", "threshold" }` (opcional) hace que se agache menos bajo las voces (la taquería: ratio 4, para que el radio se siga oyendo mientras hablan). Se agacha bajo las voces igual que la otra. (`"cumbia"` usa una cumbia sintetizada que se descartó; el generador sigue en `sonido.mjs`.) `musica: false` en `sonidos.mjs` la quita de un episodio.
- **Taquería:** usa `musica/taqueria/oblivion_epiphany.mp3` («Oblivion Epiphany», 4:37), que el dueño del proyecto indicó como libre de uso. En la carpeta no hay `LICENCIA.txt`: antes de publicar, confirma la licencia y si pide dar crédito (y agrégalo a la descripción del video).
- **`bajarMusica`**: tramos `[[a, b]]` donde la música casi desaparece (remates visuales). `musica: false` la quita.
- **La música es fondo** (en la mezcla, para todos los episodios): entra 6 dB más baja que `musica.wav` y se agacha fuerte y rápido bajo cualquier voz, incluidos los susurros (ducking con umbral 0.0063, ataque de 5 ms y ratio 20), y regresa suave (0.7 s) al terminar la línea. Bajo los diálogos queda unos 30–38 dB por debajo de las voces; sin voz, de fondo. Los efectos ceden un poco bajo la voz (ratio 3), así que pueden sobresalir un momento sin taparla.
- **Medir niveles:** `SONIDO_PISTAS=1 npm run sonido -- <mundo>/<ep>` escribe, además de la mezcla, `build/<mundo>/<ep>/pistas/voces.wav` y `pistas/musica.wav` (la música ya con el ducking, tal como entra a la mezcla).
- **`tele`** (opcional): una tele prendida, generada por código: voces que balbucean (dos «locutores» que se turnan), risas grabadas y una música de fondo. Se suma al ambiente y **baja sola bajo cualquier diálogo** (ataque rápido, regreso lento). Campos:
  - `volumen` (0.3): su nivel normal. `bajoVoz` (0.35 por defecto): cuánto queda bajo una línea; `bajoSusurro` (0.12) y `susurros: ['02', …]`: cuánto queda bajo esas líneas (susurros).
  - `amortiguado` (segundo, opcional): desde ahí suena tapada, como oída a través de audífonos (pasa-bajos fuerte, en un cruce de 0.4 s), con `volumenAmortiguado`.
  - Ejemplo: `tele: { volumen: 0.3, amortiguado: T('09').aud, volumenAmortiguado: 0.11, bajoVoz: 0.3, bajoSusurro: 0.07, susurros: ['02', '04', '10', '13'] }`.
- **`volumenVoces`** (opcional): `{ alexia: 1.8, '02': 2.1 }` sube o baja una voz en la mezcla, por personaje o por línea (la línea manda). Sirve para que los susurros se entiendan sobre la tele.
- **`amortiguar`** (opcional): `{ alexia: [[T('05').end, 0.45], [T('09').end, 0.82]] }`: desde ese segundo, las voces de ese personaje (o de esa línea, con su id) suenan tapadas, como bajo cojines (0 = normal, 1 = muy tapada pero entendible). Cuenta el nivel vigente cuando empieza cada voz y va encima del tinte de bocina. Súbele `volumenVoces` a esas líneas para que se entiendan.
- **`silencioMusica`** (opcional): tramos `[[a, b]]` en los que la música se calla del todo (baja y sube en 0.5 s), por ejemplo en un apagón.
- **`fiesta`** (opcional): `{ desde, volumen }` (0.2 por defecto): música de fiesta generada por código (bajo, acordes a contratiempo, palmas) desde ese segundo hasta el final; baja sola bajo los diálogos como la otra.
- **Voces fuera de cuadro:** las líneas con `fueraDeCuadro` en `episodio.json` suenan desde otro cuarto (no hace falta nada en `sonidos.mjs`).
- **Voces:** el tinte de cada voz depende del `tipo` del personaje en el elenco: `claude` lleva su tinte electrónico de siempre y `bocina` suena a bocina (banda angosta, resonancia y un eco muy corto). Los humanos van limpios. Por eso la voz de ElevenLabs de Claude y la de Alexia se eligen sin efectos: el filtro lo pone la mezcla.

## Reglas

- **Responde siempre en español, incluidos los reportes y resúmenes.**
- **No dupliques código del motor dentro de un mundo.** Un mundo solo tiene su ficha, su escenario con su luz y su utilería, su elenco (datos), sus ideas y sus episodios. Si un mundo necesita algo nuevo del motor (otra animación, otro accesorio, otro efecto de sonido), se agrega en `motor/` o `herramientas/` de forma genérica para que lo puedan usar todos los mundos.
- **Ninguna ruta fija a un mundo** en `player.html` ni en `herramientas/`: todo sale de `mundo/episodio`.
- **Opciones nuevas, siempre opcionales:** cualquier cambio al motor debe dejar idénticos a los personajes y escenas que no lo usan. Antes de terminar, compara imágenes de prueba de `obra/la-fila-40` (y de `casa/presentacion` si tocas la casa) contra las de antes del cambio: el render es determinista y deben salir iguales byte a byte. En el audio, `ambiente.wav`, `efectos.wav` y `musica.wav` también salen iguales byte a byte. `mezcla.wav` puede variar en los últimos milisegundos de una corrida a otra (ffmpeg, al cerrar la mezcla); eso no cuenta como cambio.
- **La clave de ElevenLabs solo vive en `.env`.** Nunca la subas a git, ni la escribas en otro archivo, ni la muestres completa.
- **No gastes créditos de más:** usa `npm run voces` sin `--forzar` (solo genera lo que falta) y regenera líneas sueltas con `--linea`. No generes muestras que nadie pidió.
- **No regeneres voces que ya existen sin que el usuario lo pida**, en particular las de `obra/la-fila-40`.

## Reglas de estilo (no romperlas)

- **Encuadre a distancia media.**
  - Humano adulto que habla: de la cintura para arriba, cámara a unos 3.3–3.6 m, un poco abajo de su cabeza.
  - **Niños:** cámara **a la altura de su cabeza** (`R.alturaCabeza`), a unos 2.6–3.0 m. Nunca desde la altura de un adulto mirando hacia abajo.
  - Claude: completo, con la cámara a la altura de su pantalla, a unos 2.8–3.0 m.
  - **Alexia:** close-up **desde la altura de la mesita** (cámara ~0.25 m arriba de la mesa, a ~1.2–1.4 m), con la bocina en la mitad de arriba del cuadro para que los subtítulos no la tapen. En el dormitorio, igual, pero desde la altura del buró.
  - **Niños acostados:** de tres cuartos y un poco desde arriba, desde el pasillo entre las camas: cámara en `cabeza + (±0.75, 1.15, 2.2)`, mirando un poco abajo de la cabeza hacia el pecho (`fov` 40). Se ve la cabeza derecha sobre la almohada y el cuerpo bajo la cobija. Sin girarles la cabeza (`P.look = 0`), o se ve ladeada. Si Claude flota en el cuarto, que no quede entre esta cámara y el niño.
  - Grupo en exteriores (obra): cámara a unos 14–16 m en z, porque el video es vertical y es angosto.
  - Grupo en interiores (casa): cámara dentro del cuarto, a 7–9 m de la familia, con `fov` 50–52. En el dormitorio, para ver las dos camas completas, a ~7 m de las cabeceras (z ≈ 4.5–5.5) y ~1.6 m de alto.
  - Nada de cámaras pegadas a la cara.
- **Ninguna cabeza ni casco cortado** arriba del cuadro, ni medias caras en las orillas, salvo en un close-up intencional. En grupos apretados, separa a los personajes o cambia el ángulo.
- **Un plano por línea** como base. Corta a otro plano en los chistes visuales (por ejemplo, una toma aérea o un detalle).
- **Subtítulos** abajo (en la zona de y=1460) y exactamente iguales al `texto` del JSON (nunca con los tags de `textoVoz`).
- **Marca de agua** (opcional, por mundo): `mundo.json` → `"marcaAgua": { "texto": "@lataquer.ia", "x": 50, "y": 250, "tamano": 29, "opacidad": 0.45, "sombra": 0.35 }` (también `color`, blanco por defecto; `sombra` es la opacidad de la sombra, 0.6 por defecto). `x` y `y` son la esquina de arriba a la izquierda del texto en px del video de 1080×1920 (en la taquería, 50 y 250: discreta, justo debajo de la barra de arriba de Instagram), `tamano` es el tamaño de letra en px. Texto en negritas con sombra suave, fijo todo el video (encima de los fundidos), sin animación. El título (y≈520) y los subtítulos (y≈1460) no pasan por ahí; si algún día lo hacen, se mueve el título, no la marca. Solo la lleva `taqueria`; sin `marcaAgua`, el video sale como siempre (obra y casa).
- **El remate visual necesita tiempo:** usa `pausaDespues` y baja la música en ese tramo (`bajarMusica` en `sonidos.mjs`).
- **Todo el sonido y la música se generan por código** (`herramientas/sonido.mjs`). Las voces salen de ElevenLabs con `npm run voces`. No metas audio de terceros sin licencia.
- **Personajes originales:** no copies ni imites personajes, mascotas o logotipos de marcas o franquicias (por ejemplo, la mascota oficial de Claude Code). El Claude de este proyecto es el robot de pantalla de `makeClaude()`. Alexia es diseño propio, no se parece a ninguna bocina comercial y su voz no imita a ninguna asistente real.
- **Sin marcas reales** en textos, ideas, guiones ni utilería: en `casa`, los pedidos llegan de «la tienda» en cajas sin logotipos.

## Niveles de revisión

- **Corrección chica** (unos pocos detalles visuales, de cámara o de audio): arregla solo lo pedido y revisa solo los cuadros del tramo afectado, una pasada. No corras el detector completo, ni la revisión en orden aleatorio, ni la comparación de otros episodios.
- Si para arreglar algo tendrías que reacomodar más de lo pedido (mover personajes, cambiar la coreografía de otros tramos), avisa y pregunta antes de hacerlo.
- **Episodio nuevo o cambio al motor:** revisión completa (un cuadro por segundo, orden aleatorio, detector de choques y otros episodios idénticos).
- Los choques de pocos centímetros que no se notan en la imagen no se corrigen; solo se mencionan.

## Lista de revisión antes del render final

1. Cada plano: nadie cortado de forma rara, el que habla bien visible y los subtítulos legibles.
2. La boca se mueve solo cuando ese personaje habla (y Alexia se pone en `hablando` solo con su voz).
3. Nadie atraviesa a nadie ni a la utilería (revisa las posiciones si caminan, vuelan o caen cajas).
4. Los gestos, las emociones y los estados de Alexia van acordes al texto de cada línea, y a cómo suena la voz generada.
5. `vista-previa`: el ritmo se siente bien y los chistes tienen su pausa.
6. Si la coreografía agrega cosas a la escena (audífonos u otra utilería), en la `vista-previa` adelanta y regresa varias veces: no debe aparecer nada repetido ni congelado. Las imágenes de `--prueba` siempre van hacia adelante y no lo detectan.
