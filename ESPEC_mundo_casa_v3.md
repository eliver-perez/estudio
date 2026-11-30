# Especificación: nuevo mundo «casa» (familia + bocina Alexia) · v3

Lee este documento completo antes de empezar. Está dividido en **dos partes**:

- **Parte A:** diseñar a los personajes y mostrármelos.
- **Parte B:** construir el mundo completo.

**Al terminar la Parte A te detienes y esperas mi aprobación.** No empieces la Parte B hasta que yo te lo diga.

Si algo de este documento choca con el código actual, detente y explícame el conflicto antes de improvisar.

## Reglas generales

- **Claude ya existe en el proyecto y no se toca.** No lo modifiques ni lo recrees. En este mundo solo se declara en el elenco como `claude: { tipo: 'claude' }` y se usa con todo lo que ya soporta hoy.
- **El mundo `obra` no debe cambiar.** Al final, `obra/la-fila-40` tiene que renderizar idéntico a como está hoy.
- **Nada se duplica del motor dentro del mundo.** Todo lo genérico (opciones de personajes, la bocina, ambientes y efectos de sonido) va en `motor/` o en `herramientas/`. Lo específico de este mundo (la sala) va en `mundos/casa/`.
- **Diseño con criterio propio:** tú diseñas a los personajes y la sala desde cero, siguiendo las descripciones de abajo y el estilo visual que el proyecto ya tiene: personajes de bloques redondeados, caras dibujadas, colores limpios. Todo debe combinar con Claude y con los personajes de obra.
- **La bocina se llama Alexia.** Su diseño debe ser propio y no parecerse a ninguna bocina comercial real. En textos, ideas y guiones nunca se mencionan marcas reales (Amazon, Prime, Echo, etc.). Los pedidos llegan de «la tienda», en cajas genéricas sin logotipos.

---

# PARTE A · Diseñar personajes (y detenerse)

## A0 · Respaldo
Saca `npm run render -- obra/la-fila-40 --prueba=5,12,22,27.5,40` y guarda esas imágenes en `referencia/antes/`. Las vas a comparar al final de la Parte B.

## A1 · Opciones nuevas para humanos en el motor
Hoy todos los humanos llevan casco de obra y tienen proporciones de adulto. Agrega a `makeHuman` opciones genéricas (útiles para cualquier mundo futuro, como una oficina) para lograr lo que pide la familia:

- Quitar el casco.
- Varios peinados, al menos: corto, largo (con caída hasta los hombros y fleco), despeinado (con mechones parados) y dos chongos con moños.
- Lentes.
- Pestañas o párpado marcado, sutil (que no se vean adormilados).
- Pecas.
- Proporciones de niño: más bajito y con cabeza proporcionalmente más grande. La animación (caminar, apuntar, mirar, boca) y la altura de la cabeza para cámaras y miradas deben seguir funcionando con cualquier escala.

**Todas las opciones son opcionales.** Sin indicarlas, el resultado debe ser exactamente el de hoy. Todo lo que se dibuje en la cara (pestañas, pecas) debe hacerse dentro del dibujado normal de la cara, para que sobreviva al parpadeo y a la boca.

## A2 · La familia (descripción para diseñar)

| Personaje | Edad | Rasgos clave | Ropa y colores sugeridos | Personalidad |
|---|---|---|---|---|
| `papa` | Adulto | Lentes cuadrados oscuros, pelo corto, algo de panza | Playera tipo polo azul, pantalón caqui, zapatos cafés | Tranquilo y lógico. Trata de razonar con Alexia y siempre termina pagando. Se talla los ojos cuando ya no puede. |
| `mama` | Adulta | Pelo largo hasta los hombros con fleco, pestañas sutiles | Blusa rosa frambuesa, jeans | La que manda en la casa, directa y rápida. Su frase típica es «¿Quién pidió esto?». |
| `nino` | 8 años | Pelo café despeinado con mechones parados, pecas | Playera verde, jeans, tenis blancos | Travieso y seguro de sí mismo. Es el que le da órdenes a Alexia e inventa excusas. |
| `nina` | 5 años | Dos chongos con moños rosas, pestañas sutiles, la más bajita | Blusa lila, leggings rosas, zapatos rosas | Tierna. Repite lo que dice su hermano y sin querer empeora todo. Habla poco. |

Que se distingan de inmediato entre sí y de los personajes de obra.

## A3 · Alexia, la bocina (personaje)
Agrega al motor una función genérica para crear bocinas inteligentes como personaje, por ejemplo `makeBocina`, con su `tipo: 'bocina'` en el elenco.

- **Diseño:** un **domo** (media esfera baja) forrado de tela color **menta**, con base y botón superior blancos, de tamaño real de bocina sobre una mesita. Es diseño propio, no imita ninguna bocina comercial.
- **Cara:** es solo luz, en el frente del domo. Una barra luminosa que cambia de forma según su estado:
  - `apagada`
  - `escuchando`: barra que pulsa suave.
  - `procesando`: luz que recorre la barra como cargando.
  - `hablando`: la barra reacciona al volumen de su voz.
  - `feliz`: barra en sonrisa. Es la cara de «entendí perfecto», aunque haya entendido mal.
  - `confundida`: barra ondulada con un «?».
  - `pedido`: palomita ✓ de luz al confirmar una compra.
- **Brillo:** un resplandor tenue color menta alrededor, que sube al escuchar o hablar.
- **Control desde la coreografía:** el estado se cambia con fotogramas clave (`kf`). Mientras Alexia tiene voz, se pone sola en `hablando`.
- **Personalidad** (para los guiones): amable, plana y muy segura de sí misma. Entiende lo que se le da la gana, confirma todo con entusiasmo («¡Pedido confirmado!») y nunca admite el error.

## A4 · Hoja de personajes para revisión
Genera estas imágenes en `referencia_casa/`:

1. `hoja_familia.jpg`: los cuatro miembros de la familia de cuerpo completo, juntos, con Claude flotando cerca para comparar tamaños. Fondo neutro o una sala sencilla.
2. `hoja_caras.jpg`: un close-up de la cara de cada uno.
3. `hoja_alexia.jpg`: Alexia sobre una mesita, en 4 estados (`escuchando`, `procesando`, `feliz`, `pedido`).

**Detente aquí.** Muéstrame las rutas de las imágenes con una descripción breve de tus decisiones de diseño y espera mi aprobación o mis cambios. **No empieces la Parte B hasta que yo lo diga.**

---

# PARTE B · Construir el mundo (solo después de mi aprobación)

## B1 · Escenario `mundos/casa/set.js`
Diseña una **sala** de casa mexicana cálida e interior, en el estilo del proyecto, con:
- Piso de madera, muros cálidos y tapete.
- Sillón con cojines.
- **Mesita de centro donde va Alexia.**
- Tele con su mueble.
- Ventana luminosa y una planta.
- **Puerta de entrada con bisagra**, para poder abrirla en escena.

**Luz interior** cálida, con sombras suaves y sin cielo exterior. Como el set de obra, debe devolver `actualizarLuz(pos, look)`.

**Utilería oculta por defecto** (expuesta para que la coreografía la muestre o anime):
- `cajas`: cajas de cartón genéricas, sin logotipos, de varios tamaños, apilables, que pueden aparecer o caer.
- `puerta`: para abrirla y cerrarla.

## B2 · Archivos del mundo
- **`elenco.js`:** `papa`, `mama`, `nino`, `nina` (tipo humano, con las opciones aprobadas en la Parte A), `alexia` (tipo bocina) y `claude: { tipo: 'claude' }`. Las llaves deben coincidir con el campo `quien` de los episodios.
- **`mundo.json`:** mismo formato que el de obra.
  - Descripción del mundo: una familia con una bocina inteligente llamada Alexia que entiende lo que se le da la gana y hace cosas (sobre todo pedidos) que nadie pidió. Claude es el otro asistente de la casa, el sensato que ve venir el desastre, intenta advertir y siempre llega tarde, y al final explica las consecuencias con calma y una sugerencia práctica.
  - Elementos del escenario y chistes visuales posibles: la sala se llena de lo que se pidió, avalancha al abrir la puerta, Alexia sonriendo muy segura antes de equivocarse, los niños señalando a Alexia, los papás hundidos entre cajas.
  - Personajes con rol, personalidad (tabla A2 y A3) y voz sugerida para ElevenLabs:
    - Papá: masculina adulta y cálida.
    - Mamá: femenina adulta y firme.
    - Niño: voz infantil de niño.
    - Niña: voz infantil aguda.
    - Alexia: femenina neutra y algo robótica, distinta a Claude y sin imitar a ninguna asistente real.
    - Claude: la misma de siempre.
  - Capacidades.
- **`ideas.md`:** secciones `## Pendientes`, `## Usadas` y `## Descartadas`. En «Pendientes»:
  - «Música para dormir»: los niños piden música para dormir; Alexia entiende «40 almohadas»; al día siguiente llega una avalancha de cajas y la sala queda llena de almohadas; Alexia ofrece repetir el pedido; Claude sugiere desactivar las compras por voz y esconder la tarjeta.
  - «La tarea»: el niño pide la respuesta de su tarea de matemáticas y Alexia pide una calculadora gigante.
  - «El chiste»: la niña pide que le cuenten un chiste y Alexia contrata un payaso a domicilio.

## B3 · Sonido (`herramientas/sonido.mjs`)
- **Ambiente `'casa'`:** refrigerador muy bajo, tic-tac de reloj lejano, autos ocasionales por la ventana y pajaritos muy bajos. Todo generado por código.
- **Efectos nuevos:** `timbre` (ding-dong), `cajasCayendo` (golpes sordos de cartón), `alexiaEscucha` (tono suave ascendente) y `alexiaConfirma` (tono alegre de dos notas).
- **Voz de Alexia:** en la mezcla lleva un filtro que suene a bocina, distinto del tinte que tiene Claude.

## B4 · Episodio de prueba `casa/presentacion`
No requiere voces reales: crea voces de marcador con ffmpeg (tono suave o silencio de 1.2 a 2 s cada una).

Guion (con subtítulos):
1. `papa`: «Soy el papá.»
2. `mama`: «Yo soy la mamá.»
3. `nino`: «¡Yo soy el más grande!»
4. `nina`: «Y yo la más chiquita.»
5. `alexia`: «Hola, soy Alexia. ¿Desea hacer un pedido?»
6. `claude`: «Por favor, no.»

Coreografía:
- Plano general de la sala al inicio.
- Un plano medio por línea. Con los niños, la cámara baja a la altura de su cabeza.
- Close-up de Alexia sobre la mesita: `escuchando` → `procesando` → `hablando` → `pedido`.
- La niña saluda con la mano.
- Claude actúa con lo que ya soporta.
- Al final, plano general donde suena el timbre, se abre la puerta y caen unas cajas.

`sonidos.mjs` con ambiente `'casa'` y los efectos nuevos.

## B5 · Documentación
Reescribe `CLAUDE.md` completo, sin parches. Agrega:
- El mundo `casa`.
- Las opciones nuevas de humanos.
- La bocina con sus estados.
- La utilería de la casa.
- El ambiente y los efectos de sonido nuevos.
- Las reglas de encuadre para niños (cámara a la altura de su cabeza) y para Alexia (close-up desde la altura de la mesita).

Actualiza `README.md` si hace falta.

## B6 · Verificación (obligatoria)
1. `npm run mundos` muestra `obra` y `casa`.
2. **Obra intacto:** repite `npm run render -- obra/la-fila-40 --prueba=5,12,22,27.5,40` y compara contra `referencia/antes/`. Deben salir idénticas. Si alguna cambia, corrige el motor.
3. `npm run render -- casa/presentacion --prueba=…`, con un segundo dentro de cada plano:
   - La familia y Alexia se ven como en las hojas aprobadas.
   - Nadie cortado de forma rara y los niños bien encuadrados.
   - La puerta se abre y las cajas caen bien.
4. `npm run episodio -- casa/presentacion` genera el MP4 con audio, con ambiente de casa, timbre y cajas.
5. `npm run vista-previa -- casa/presentacion` reproduce bien.
6. Cierra la sesión y vuelve a abrir Claude Code. Comprueba que el skill `ideas-episodios` ve los dos mundos y propone ideas para `casa`. No crees episodios en esta prueba.
7. Borra `referencia/` (las imágenes de antes), **conserva `referencia_casa/`** y haz un commit llamado «Mundo casa: familia, Alexia y opciones nuevas de personajes».

Al terminar, dame un resumen corto: qué cambió, qué no salió exactamente como dice este documento y por qué, y las rutas de 2 o 3 imágenes de prueba representativas para revisarlas.
