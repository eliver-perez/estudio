# Estudio de reels

Episodios animados 3D cortos para Reels, TikTok y Shorts, hechos con código: three.js para el 3D, Node para las herramientas y ffmpeg para armar el video.

- **Instalar:** ver `INSTALACION.md`.
- **Cómo funciona y cómo hacer episodios nuevos:** ver `CLAUDE.md` (Claude Code lo lee solo).
- **Mundos:** cada mundo (obra, oficina…) tiene su escenario, su elenco, sus ideas y sus episodios, y todos comparten el mismo motor. Hoy existe `obra`, con el episodio `la-fila-40`. Para verlos: `npm run mundos`.

```bash
npm run episodio -- obra/la-fila-40        # todo: línea de tiempo + sonido + render → salida/obra/la-fila-40.mp4
npm run vista-previa -- obra/la-fila-40    # revisar en tiempo real con audio
```

Elenco: el **jefe** (supervisor, casco blanco, barba), el **empleado** (casco amarillo, chaleco naranja) y **Claude** (robotcito de pantalla que flota y cambia de emoción).
