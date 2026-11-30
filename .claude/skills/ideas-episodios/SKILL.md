---
name: ideas-episodios
description: Proponer ideas y escribir guiones de episodios cortos para un mundo del proyecto (obra, oficina, etc.). Usar cuando el usuario pida ideas, un guion o un episodio nuevo.
---

# Ideas y guiones de episodios

Este skill va de la idea al guion aprobado y deja listo el `episodio.json` y la lista de voces. **No** hace coreografía, sonido ni render: eso se hace después, cuando las voces ya estén en la carpeta (ver `CLAUDE.md`).

## 1. Elegir el mundo

- Si el usuario ya dijo el mundo (por ejemplo «ideas para la obra»), úsalo.
- Si no, lista los mundos leyendo `mundos/*/mundo.json` (id, nombre y una línea de descripción) y pregunta cuál. No sigas hasta tener el mundo.

## 2. Leer el contexto del mundo

Antes de proponer nada, lee:

- `mundos/<mundo>/mundo.json`: escenario, chistes visuales posibles, personajes con su personalidad y voz, y capacidades del motor.
- `mundos/<mundo>/ideas.md`: las **Pendientes** se pueden retomar o mejorar; las **Usadas** y **Descartadas** no se repiten (ni el mismo chiste con otra ropa).
- Los títulos de los episodios existentes: el campo `titulo` de `mundos/<mundo>/episodios/*/episodio.json`.

## 3. Proponer de 3 a 5 ideas

Mezcla ideas nuevas con pendientes de `ideas.md` (dilo cuando una venga de ahí). Para cada una:

- **Título.**
- **Premisa** en una o dos líneas.
- **Remate visual**: qué se ve al final que cierra el chiste.
- **Personajes** que participan (con las llaves de `mundo.json`: `jefe`, `emp`, `claude`…).
- **Dificultad de animación**: baja, media o alta. Alta = requiere utilería o movimientos que el motor todavía no hace (compáralo con `capacidades` de `mundo.json`); di qué faltaría.

Termina con una línea: **Mi favorita:** <título>, y por qué.

## 4. Reglas de la fórmula (obligatorias)

- Cada episodio se entiende solo, sin conocer otros episodios.
- El chiste se entiende a la primera. Si hay que explicarlo, se descarta o se reescribe.
- Tiene un remate visual al final.
- Entre 8 y 14 líneas de diálogo, para unos 30 a 60 segundos.
- Cada personaje habla según su personalidad de `mundo.json`.
- Claude dice verdades incómodas con amabilidad; nunca es grosero.
- Lenguaje natural de México y frases cortas, fáciles de decir en voz alta.
- Nada de personajes, marcas ni mascotas de terceros.

Revisa cada idea y cada guion contra esta lista antes de mostrarlos.

## 5. Escribir el guion de la idea elegida

Cuando el usuario elija una idea, escribe el guion línea por línea, numerado, con quién habla y con indicaciones breves de acción entre paréntesis. Ejemplo:

```
01 JEFE: Quiero las cuarenta filas instaladas antes de las seis. (entra caminando, apunta a las filas)
02 EMP: Ya van treinta y nueve, jefe. (orgulloso)
...
(Remate: toma aérea; todas las filas apuntan al norte.)
```

Indica dónde hace falta una pausa (antes de una voz para una reacción, o después de un plano para un chiste visual). Si conviene, propón título y moraleja.

**Espera** a que el usuario apruebe el guion o pida cambios. No crees archivos antes de la aprobación.

## 6. Con el guion aprobado

1. Crea `mundos/<mundo>/episodios/<id-episodio>/` (id en minúsculas con guiones, por ejemplo `el-ahorro`) con:
   - `episodio.json`, con el mismo formato que `mundos/obra/episodios/la-fila-40/episodio.json`:
     - `titulo`, `moraleja` opcional (`["Moraleja:", "frase corta."]`), `inicio: 2.4`, `colaFinal: 3.2`.
     - `lineas`: una entrada por línea con `id` (`"01"`), `quien` (llave del elenco), `archivo` (`01_jefe.mp3`), `texto` (exactamente lo que se dice; será el subtítulo) y `pausaAntes` / `pausaDespues` donde haga falta.
     - No pongas campo `set`: el escenario lo define el mundo.
   - La carpeta `voces/` vacía (agrega un `.gitkeep` para que exista en git).
2. Entrega la lista de líneas para ElevenLabs, agrupada por personaje o en orden, con: nombre de archivo, personaje, voz sugerida (de `mundo.json`) y el texto con tags de emoción en inglés entre corchetes. Ejemplo:

   ```
   03_jefe.mp3 — jefe (Alberto) — [proud] ¡Eso! Así se trabaja.
   ```

   El texto con tags es solo para generar la voz; el `texto` de `episodio.json` va sin tags.
3. **No** escribas `coreografia.js` ni `sonidos.mjs` todavía. Dile al usuario que, cuando tenga las voces en `voces/`, siga con `npm run linea-tiempo -- <mundo>/<id-episodio>` y el flujo de `CLAUDE.md`.

## 7. Actualizar `ideas.md`

- La idea elegida pasa a **Usadas** con la fecha (AAAA-MM-DD) y la carpeta del episodio.
- Las no elegidas quedan en **Pendientes** (agrega las nuevas que valgan la pena) o pasan a **Descartadas** si el usuario las rechazó, con una nota breve del motivo.
- Si solo se pidieron ideas y el usuario no eligió ninguna, no muevas nada; como mucho agrega las nuevas a Pendientes si el usuario lo pide.
