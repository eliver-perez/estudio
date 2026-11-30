# Estudio de reels

Episodios animados 3D cortos para Reels, TikTok y Shorts, hechos con código: three.js para el 3D, Node para las herramientas y ffmpeg para armar el video.

- **Instalar:** ver `INSTALACION.md`.
- **Cómo funciona y cómo hacer episodios nuevos:** ver `CLAUDE.md` (Claude Code lo lee solo).
- **Mundos:** cada mundo tiene su escenario, su elenco, sus ideas y sus episodios, y todos comparten el mismo motor. Hoy existen `obra` (episodio `la-fila-40`) y `casa` (episodio de prueba `presentacion`). Para verlos: `npm run mundos`.

```bash
npm run episodio -- obra/la-fila-40        # todo: línea de tiempo + sonido + render → salida/obra/la-fila-40.mp4
npm run vista-previa -- obra/la-fila-40    # revisar en tiempo real con audio
```

Elencos:

- **obra** (parque solar en construcción): el **jefe** (supervisor, casco blanco, barba), el **empleado** (casco amarillo, chaleco naranja) y **Claude** (robotcito de pantalla que flota y cambia de emoción).
- **casa** (sala de una casa mexicana): **papá** (lentes, polo azul), **mamá** (pelo largo, blusa frambuesa), el **niño** (8 años, pelo parado, pecas), la **niña** (5 años, chongos con moños), **Alexia** (bocina de tela menta con cara de luz, que hace pedidos que nadie pidió) y **Claude**. Hojas de personajes en `referencia_casa/`.
