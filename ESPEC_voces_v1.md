# Especificación: generar las voces automáticamente con ElevenLabs · v1

Lee este documento completo antes de empezar. Ejecuta las fases en orden y verifica cada una. Si algo choca con el código actual, o si la API de ElevenLabs funciona distinto a lo que se describe aquí, **consulta su documentación oficial** (https://elevenlabs.io/docs) y explícame la diferencia antes de improvisar.

## Objetivo

Agregar al proyecto un comando que genere todas las voces de un episodio con ElevenLabs, usando la voz asignada a cada personaje. El comando habla directo con la API de ElevenLabs y **no pasa por Claude**, igual que el render.

```
npm run voces -- casa/musica-para-dormir            # genera las líneas que falten
npm run voces -- casa/musica-para-dormir --linea=05 # regenera solo esa línea
npm run voces -- casa/musica-para-dormir --forzar   # regenera todas
```

## Reglas

- **La clave nunca se sube a git ni se escribe en ningún archivo del proyecto que no sea `.env`.** No la muestres completa en la terminal ni en mensajes. Si necesitas confirmar que existe, muestra solo los últimos 4 caracteres.
- **No gastes créditos de más:** solo se generan las líneas que faltan, salvo con `--linea` o `--forzar`. Antes de generar, muestra cuántos caracteres se van a enviar y los créditos que quedan en la cuenta.
- **No elijas voces por tu cuenta.** La voz de cada personaje la escoge el usuario (Fase 3).
- **No cambies nada del render, la animación ni los mundos**, salvo lo que se indica aquí. Al final, `obra/la-fila-40` debe seguir saliendo idéntico.

## Fase 1 · Clave y configuración

1. Agrega `.env` al `.gitignore` y crea `.env.example` con:
   ```
   ELEVENLABS_API_KEY=pega_aqui_tu_clave
   ```
2. Pídeme que cree el archivo `.env` con mi clave real. Yo lo hago a mano; tú solo verifica que exista y que la clave funcione, consultando los datos de la suscripción para mostrar el plan y los créditos restantes.
3. Crea `config/voces.json` con los ajustes generales:
   - `modelo`: el modelo de ElevenLabs a usar. Consulta en la API cuáles hay disponibles y propón el más reciente que soporte español y *audio tags* (como `[proud]`, `[sighs]`). Pregúntame antes de fijarlo.
   - `formato`: mp3 de 44.1 kHz.
   - `idioma`: `es`.
   - Ajustes por defecto de estabilidad, similitud y estilo (los recomendados por ElevenLabs para ese modelo).

## Fase 2 · Datos: voz de cada personaje y texto con emoción

### 2.1 En `mundo.json`
Cada personaje recibe un campo `vozElevenLabs`:

```json
"jefe": {
  "rol": "...", "personalidad": "...", "voz": "Masculina madura y grave",
  "vozElevenLabs": { "nombre": "Alberto", "id": "xxxxxxxxxxxxxxxxxxxx", "ajustes": {} }
}
```

- `ajustes` es opcional y sobrescribe los de `config/voces.json` solo para ese personaje.
- **Claude es el mismo en todos los mundos:** su voz va una sola vez en `config/voces.json` como `claude`, y los mundos la heredan. Si un mundo define `vozElevenLabs` para `claude`, avisa que se ignora.

### 2.2 En `episodio.json`
Cada línea puede llevar un campo nuevo, `textoVoz`: el texto con *audio tags* que se manda a ElevenLabs. Por ejemplo:

```json
{ "id": "03", "quien": "jefe", "archivo": "03_jefe.mp3", "texto": "¡Eso! Así se trabaja.", "textoVoz": "[proud] ¡Eso! Así se trabaja." }
```

- `texto` sigue siendo el subtítulo, sin tags.
- Si no hay `textoVoz`, se usa `texto`.

### 2.3 Actualiza el skill `ideas-episodios`
Cuando cree un `episodio.json`, debe llenar `textoVoz` con los tags de emoción que antes entregaba en la lista para ElevenLabs. La lista se sigue mostrando para que el usuario la revise.

## Fase 3 · Elegir voces (con el usuario)

Comando de apoyo:

```
npm run voces -- --buscar "Alberto"          # busca en mis voces y en la biblioteca pública
npm run voces -- --buscar "mexican male"     # búsqueda por descripción
npm run voces -- --muestra <id> "Texto de prueba"
```

- `--buscar` lista de 5 a 10 resultados con nombre, descripción, acento, género, edad e ID.
- `--muestra` genera un mp3 corto en `build/muestras/` para escucharlo. Avisa cuántos créditos gastó.
- Si una voz de la biblioteca pública tiene que agregarse a la cuenta para usarse por API, el comando lo hace solo y lo avisa.

**Proceso:**
1. Por cada personaje de los dos mundos (jefe, emp, papa, mama, nino, nina y alexia) y para Claude, busca de 3 a 4 candidatas según la voz sugerida en su `mundo.json`. Muéstramelas y genera una muestra corta de cada una, con una frase típica del personaje.
2. Espera a que yo elija. Para el mundo `obra` ya generé voces a mano: pregúntame los nombres que usé, para que las voces nuevas coincidan.
3. Guarda las elegidas en `mundo.json` (y la de Claude en `config/voces.json`).

**Alexia:** su voz debe ser propia, sin imitar a ninguna asistente comercial real. No busques voces que se anuncien como imitación de asistentes existentes.

## Fase 4 · El comando `npm run voces`

Archivo nuevo: `herramientas/voces.mjs`. Agrega el script en `package.json`.

**Funcionamiento:**
1. Lee `mundos/<m>/episodios/<e>/episodio.json` y `mundos/<m>/mundo.json`.
2. Por cada línea, busca la voz de su `quien`. Si a algún personaje le falta voz asignada, detente antes de gastar créditos y dime cuál falta.
3. Calcula las líneas a generar (las que no existen, o las indicadas con `--linea` / `--forzar`), suma los caracteres y muestra el resumen: cuántas líneas, cuántos caracteres, créditos restantes. En modo normal no pide confirmación; con `--confirmar` sí la pide.
4. Genera cada una con el modelo y ajustes de la configuración, con su `textoVoz`, y la guarda en `voces/<archivo>`.
5. Reintenta una vez si falla por red. Si falla por falta de créditos o clave inválida, se detiene con un mensaje claro en español.
6. Al final muestra la lista de archivos generados y los créditos restantes.

**Integración:**
- `npm run episodio` **no** genera voces automáticamente: las voces se generan, se escuchan y luego se renderiza. Si faltan voces, `episodio` debe decir: «Faltan voces: corre `npm run voces -- <m>/<e>`».
- Agrega un modo de escucha rápida: `npm run voces -- <m>/<e> --escuchar` reproduce las voces en orden con `afplay`, que viene con macOS. Antes de cada una muestra el número de línea y el texto.

## Fase 5 · Documentación

- Reescribe `CLAUDE.md` completo, sin parches, agregando el comando `voces`, `textoVoz`, `vozElevenLabs`, `config/voces.json` y el flujo actualizado:
  1. Guion.
  2. `npm run voces`.
  3. El usuario escucha (`--escuchar`) y regenera las líneas que no le gusten.
  4. `linea-tiempo`.
  5. Coreografía.
  6. Sonido.
  7. Pruebas.
  8. Render.
- En `INSTALACION.md`, agrega cómo crear la clave en ElevenLabs (Settings → API Keys) y cómo crear el `.env`.

## Fase 6 · Verificación

1. `npm run voces -- --buscar "mexican"` devuelve resultados.
2. Con las voces ya elegidas, cambia `casa/presentacion` a voces reales:
   - Agrega `textoVoz` con tags a sus 6 líneas.
   - Borra las voces de marcador.
   - Corre `npm run voces -- casa/presentacion` y luego `npm run episodio -- casa/presentacion`.
   - El video debe salir con las voces reales y la boca sincronizada.
3. `npm run voces -- casa/presentacion` corrido otra vez no gasta créditos («nada que generar»).
4. `--linea=05` regenera solo esa línea.
5. `obra/la-fila-40` sigue renderizando idéntico. Sus voces existentes no se tocan.
6. `git status` no muestra `.env`.
7. Haz commit en una rama nueva `voces-elevenlabs` con el mensaje «Voces automáticas con ElevenLabs».

Al terminar, dame un resumen corto: qué cambió, cuántos créditos se gastaron en total durante la configuración y las pruebas, y cualquier cosa que no haya salido exactamente como dice este documento.
