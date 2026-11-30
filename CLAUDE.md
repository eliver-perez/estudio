# Estudio de reels: instrucciones para Claude Code

Este proyecto hace **episodios cortos animados en 3D** (formato vertical 1080×1920, 30 fps, para Reels, TikTok y Shorts) dibujados **con código** en three.js. No usa video generado con IA. Cada cuadro se dibuja en un navegador sin ventana y luego ffmpeg arma el MP4 con las voces, los efectos y la música.

El dueño del proyecto escribe los guiones y graba o genera las voces (ElevenLabs). Tu trabajo es convertir cada guion en un episodio: tiempos, coreografía, cámaras, sonido y render.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run linea-tiempo -- <ep>` | Recorta el silencio de las voces, mide su duración y volumen, y escribe `build/<ep>/timeline.json` |
| `npm run sonido -- <ep>` | Genera el ambiente, los efectos y la música por código, y mezcla todo en `build/<ep>/mezcla.wav` |
| `npm run render -- <ep> --prueba=1.5,10,27` | Saca imágenes fijas de esos segundos a `build/<ep>/pruebas/` (rápido, úsalo siempre antes de renderizar) |
| `npm run render -- <ep>` | Render completo a `salida/<ep>.mp4`. Opciones: `--desde=10 --hasta=20` para un tramo, `--hilos=4` |
| `npm run vista-previa -- <ep>` | Abre el navegador con reproducción en tiempo real y audio, para revisar ritmo y actuación |
| `npm run episodio -- <ep>` | Todo en uno: línea de tiempo, sonido y render |

`<ep>` es el nombre de la carpeta dentro de `episodios/`, por ejemplo `la-fila-40`.

## Estructura

```
player.html                      Escenario base (render, cielo, sol, subtítulos, título, moraleja) + API window.renderFrame(t)
motor/personajes.js              makeHuman() (humanos de bloques articulados), makeClaude() (robot con pantalla que flota), caras dibujadas
motor/elenco.js                  Colores y proporciones de los humanos (jefe, emp)
motor/animacion.js               Resortes, fotogramas clave (kf), boca según la voz, parpadeo, animHuman()
motor/sets/parque-solar.js       Set: parque solar en construcción
episodios/<ep>/episodio.json     Guion: líneas, quién habla, archivo de voz, pausas, título y moraleja
episodios/<ep>/voces/            MP3 de cada línea (01_jefe.mp3, 02_empleado.mp3, …)
episodios/<ep>/coreografia.js    Posiciones, gestos, expresiones y cámaras de ese episodio
episodios/<ep>/sonidos.mjs       Plan de efectos de sonido de ese episodio
herramientas/                    Scripts de Node (línea de tiempo, sonido, render, vista previa)
build/, salida/                  Generados; no se editan a mano
```

## Cómo hacer un episodio nuevo

1. **Copia** `episodios/la-fila-40` a `episodios/<nombre-nuevo>` como plantilla.
2. **Guion → `episodio.json`.** Escribe una entrada por línea:
   - `id`: dos dígitos (`"01"`).
   - `quien`: `jefe`, `emp` o `claude`.
   - `archivo`: el nombre del MP3.
   - `texto`: el subtítulo, exactamente lo que se dice.
   - Opcionales: `pausaAntes` (silencio antes de la voz, para un gesto o una reacción) y `pausaDespues` (tiempo extra después del plano, por ejemplo para una toma aérea o un chiste visual).
   - Ajusta también `titulo`, `moraleja` y `set`.
3. **Voces:** colócalas en `voces/` con los nombres del JSON y corre `npm run linea-tiempo -- <ep>`.
4. **Coreografía** (`coreografia.js`): reescribe `simulate(t, dt)` y la lista de planos (`SH_(desde, hasta, (p) => [posCámara, puntoAMirar])`) con base en la plantilla. Usa `T('05')` para obtener los tiempos de la línea 05:
   - `t0`: empieza su plano.
   - `aud`: empieza la voz.
   - `end`: termina la voz.
   - `t1`: termina el plano.

   Nunca uses segundos fijos para algo que dependa del diálogo.
5. **Sonido** (`sonidos.mjs`): pon pasos donde caminen, un `whoosh` cuando Claude vuele o la cámara se mueva mucho, un `blip` cuando Claude cambie de emoción y un remate (`trombonTriste`, `destello`, `boing`) en los chistes visuales. Corre `npm run sonido -- <ep>`.
6. **Revisa** con `npm run render -- <ep> --prueba=…`, poniendo un segundo dentro de cada plano. Mira las imágenes y aplica la lista de revisión de abajo. Después revisa en `vista-previa`.
7. **Render final:** `npm run render -- <ep>`.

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
- **Claude** (robot con pantalla que flota entre 1.0 y 1.2 m del piso), con emociones en la pantalla: `happy`, `excited`, `deadpan`, `surprised`, `thinking`, `embarrassed`, `proud` y `neutral`. Cambia de emoción en cada momento clave de la escena. Se aplasta y estira al hablar, inclina el cuerpo al volar y su antena rebota.
- **Personajes nuevos:** agrega una entrada en `motor/elenco.js` (copia una existente) y créalo en `player.html` junto a los demás.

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
