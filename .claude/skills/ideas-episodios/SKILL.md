---
name: ideas-episodios
description: Proponer ideas y escribir guiones de episodios cortos para un mundo del proyecto (obra, casa, taquería, etc.). Usar cuando el usuario pida ideas, un guion o un episodio nuevo.
---

# Ideas y guiones de episodios

Este skill va de la idea al guion aprobado y deja listo el `episodio.json` (con el `textoVoz` de cada línea) y la lista de voces para revisar. **No** genera voces ni hace coreografía, sonido o render: eso se hace después (ver `CLAUDE.md`).

## 1. Elegir el mundo

- Si el usuario ya dijo el mundo (por ejemplo «ideas para la obra»), úsalo.
- Si no, lista los mundos leyendo `mundos/*/mundo.json` (id, nombre y una línea de descripción) y pregunta cuál. No sigas hasta tener el mundo.

## 2. Leer el contexto del mundo

Antes de proponer nada, lee:

- `mundos/<mundo>/mundo.json`: escenario, chistes visuales posibles, **lugares**, personajes con su personalidad y voz, y capacidades del motor.
  - `lugares` (si el mundo los tiene; por ejemplo, en `casa`: `sala` y `dormitorio`): cada lugar trae `descripcion`, `elementos` (lo que hay ahí), `horas` (las luces que tiene: `dia`, `noche`…; la primera es la de siempre) y `ambiente` (su sonido). Un episodio puede pasar en un lugar o cambiar de lugar a media historia (por ejemplo, de noche en el dormitorio y a la mañana siguiente en la sala).
  - Si el mundo no tiene `lugares`, todo pasa en su único escenario.
- `mundos/<mundo>/ideas.md`: las **Pendientes** se pueden retomar o mejorar; las **Usadas** y **Descartadas** no se repiten (ni el mismo chiste con otra ropa).
  - Si `ideas.md` trae secciones propias del mundo (el rasgo de un personaje, **categorías** de chistes o **reglas para proponer ideas**), son obligatorias igual que las de este skill. Por ejemplo, en `casa`: el rasgo de Alexia es entender todo al pie de la letra (las compras son solo una categoría), no más de un episodio de [Compras] cada cuatro, y nunca la misma categoría en dos episodios seguidos. En `taqueria`: no repetir la misma categoría en dos episodios seguidos, Claude sale como mucho en uno de cada tres episodios seguidos (cuente o no como [Claude de visita]) y el ayudante no sale en todos. Para aplicarlas, revisa la categoría (y quién salió) en cada episodio de «Usadas», en orden de fecha.
  - En `taqueria`, el taquero es **Chago** (`chago`): campechano, dicharachero y bromista; trata a todos con confianza («güerito», «jefe», «patrón», «mi rey», «joven», «doñita») y usa frases de taquero («¡pásele, pásele!», «¿con todo?», «¿de cuál le doy?», «ahí le va», «sale y vale»). Cuando se desespera no pierde el trato, pero se le nota. **Regla:** como máximo una frase de taquero por línea de Chago, para que no se vuelva caricatura. El puesto se llama «Tacos Nene»; los repartidores son «de la aplicación», sin nombre de plataforma.
- Los títulos de los episodios existentes: el campo `titulo` de `mundos/<mundo>/episodios/*/episodio.json`.

## 3. Proponer de 3 a 5 ideas

Mezcla ideas nuevas con pendientes de `ideas.md` (dilo cuando una venga de ahí). Para cada una:

- **Título.**
- **Categoría** (si `ideas.md` del mundo tiene categorías). Varía las categorías entre las ideas de una misma tanda.
- **Premisa** en una o dos líneas.
- **Remate visual**: qué se ve al final que cierra el chiste.
- **Personajes** que participan (con las llaves de `mundo.json`: `jefe`, `emp`, `claude`…).
- **Lugares** (si el mundo tiene `lugares`): en cuál pasa y a qué hora, y si cambia de lugar, en qué momento (por ejemplo, «dormitorio de noche → sala de día»).
- **Dificultad de animación**: baja, media o alta. Alta = requiere utilería, movimientos o lugares que el motor todavía no tiene (compáralo con `capacidades` y `lugares` de `mundo.json`); di qué faltaría (por ejemplo, «un lugar nuevo: la cocina»).

Termina con una línea: **Mi favorita:** <título>, y por qué.

## 4. Reglas de la fórmula (obligatorias)

- Cada episodio se entiende solo, sin conocer otros episodios.
- El chiste se entiende a la primera. Si hay que explicarlo, se descarta o se reescribe.
- Tiene un remate visual al final.
- Entre 8 y 14 líneas de diálogo, para que el episodio dure entre 30 segundos y 1:30 (ni muy corto ni muy largo). Al proponer el guion, di cuánto calculas que dura con las pausas.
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

Indica dónde hace falta una pausa (antes de una voz para una reacción, o después de un plano para un chiste visual). Si conviene, propón título y moraleja (la moraleja es opcional; hay episodios que cierran mejor solo con el remate).

Si el episodio cambia de lugar o de hora, encabeza cada parte con su escena y di si el cambio lleva fundido a negro:

```
Escena 1: dormitorio, de noche.
01 NINO: Alexia, pon música para dormir. (acostado, voltea al buró)
...
[fundido a negro]
Escena 2: sala, de día (a la mañana siguiente).
06 PAPA: ¿Esperas algo? (suena el timbre)
```

**Espera** a que el usuario apruebe el guion o pida cambios. No crees archivos antes de la aprobación.

## 6. Con el guion aprobado

1. Crea `mundos/<mundo>/episodios/<id-episodio>/` (id en minúsculas con guiones, por ejemplo `el-ahorro`) con:
   - `episodio.json`, con el mismo formato que `mundos/obra/episodios/la-fila-40/episodio.json`:
     - `titulo`, `moraleja` opcional (`["Moraleja:", "frase corta."]`), `inicio: 2.4`, `colaFinal: 3.2`.
     - `lineas`: una entrada por línea con `id` (`"01"`), `quien` (llave del elenco), `archivo` (`01_jefe.mp3`), `texto` (exactamente lo que se dice; será el subtítulo, sin tags), `textoVoz` (el mismo texto con los *audio tags* de emoción en inglés entre corchetes, por ejemplo `"[proud] ¡Eso! Así se trabaja."`; es lo que se manda a ElevenLabs) y `pausaAntes` / `pausaDespues` donde haga falta.
     - Fuera de los tags, `textoVoz` dice exactamente lo mismo que `texto`. Pon de uno a dos tags por línea, al principio o justo antes de la parte que cambia de emoción (`[sighs]`, `[excited]`, `[whispers]`, `[laughs]`, `[confused]`, `[proud]`…). Si una línea no necesita emoción, `textoVoz` puede omitirse y se usa `texto`.
     - No pongas campo `set`: el escenario lo define el mundo.
     - `musicaDesde` (en mundos con música de archivo, como `taqueria`): desde qué segundo de la pista arranca la música; elige uno de los `fragmentos` de `mundo.json` → `musica` según el tono del episodio, y no repitas el del episodio anterior.
     - `atuendos` (opcional): si un personaje sale con una variante de su elenco (en `taqueria`: Chago con `jersey` o `sol`, Brayan (`brayan`) con `audifonos`, el albañil con `casco`), por ejemplo `"atuendos": { "chago": ["jersey"] }`.
     - `escenas` (solo si el mundo tiene `lugares` y el episodio no pasa todo en el primer lugar a su hora de siempre): una entrada por escena, en orden, con `desde` (id de la línea con la que empieza), `lugar` (una llave de `lugares` de `mundo.json`), `hora` (una de sus `horas`) y, si el cambio lleva fundido a negro, `fundido` en segundos (1.2 está bien). La primera escena va `desde` la primera línea. Ejemplo:
       `"escenas": [{ "desde": "01", "lugar": "dormitorio", "hora": "noche" }, { "desde": "06", "lugar": "sala", "hora": "dia", "fundido": 1.2 }]`
     - Antes de un fundido, la línea anterior necesita `pausaDespues` de al menos la mitad del fundido (para que no se oscurezca mientras alguien habla), y la primera línea de la escena nueva, `pausaAntes` de al menos la otra mitad.
   - La carpeta `voces/` vacía (agrega un `.gitkeep` para que exista en git).
2. Muestra la lista de líneas para que el usuario revise las emociones antes de generar, en orden, con: nombre de archivo, personaje, voz asignada (`vozElevenLabs.nombre` de `mundo.json`; la de Claude está en `config/voces.json`) y el `textoVoz`. Ejemplo:

   ```
   03_jefe.mp3 — jefe (Alberto) — [proud] ¡Eso! Así se trabaja.
   ```

   Si un personaje del guion todavía no tiene `vozElevenLabs`, avísalo: hay que elegirla antes de generar (ver «Voces» en `CLAUDE.md`).
3. **No** escribas `coreografia.js` ni `sonidos.mjs` todavía. Dile al usuario que siga con:
   - `npm run voces -- <mundo>/<id-episodio>` para generar las voces con ElevenLabs,
   - `npm run voces -- <mundo>/<id-episodio> --escuchar` para oírlas, y `--linea=05` para regenerar las que no le gusten (ajustando su `textoVoz` si hace falta),
   - y después `npm run linea-tiempo -- <mundo>/<id-episodio>` y el resto del flujo de `CLAUDE.md`.

## 7. Actualizar `ideas.md`

- La idea elegida pasa a **Usadas** con la fecha (AAAA-MM-DD), la carpeta del episodio y su categoría (si el mundo usa categorías).
- Las ideas nuevas que agregues a **Pendientes** llevan su categoría.
- Las no elegidas quedan en **Pendientes** (agrega las nuevas que valgan la pena) o pasan a **Descartadas** si el usuario las rechazó, con una nota breve del motivo.
- Si solo se pidieron ideas y el usuario no eligió ninguna, no muevas nada; como mucho agrega las nuevas a Pendientes si el usuario lo pide.
