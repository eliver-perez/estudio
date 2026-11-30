# Instalación en Mac (una sola vez)

Necesitas macOS 13 o más reciente, unos 5 GB libres y una cuenta de Claude Pro o Max (para Claude Code).

## 1. Abre la Terminal
Presiona ⌘ + Espacio, escribe **Terminal** y presiona Enter.

## 2. Instala Homebrew (si no lo tienes)
Pega esto y sigue las instrucciones (te va a pedir la contraseña de tu Mac):
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```
Al terminar, Homebrew te muestra dos o tres líneas que empiezan con `echo` o `eval`. Cópialas y pégalas también.

## 3. Instala Node y ffmpeg
```bash
brew install node ffmpeg
```

## 4. Instala Claude Code
```bash
brew install --cask claude-code
```
(Instrucciones oficiales, por si algo cambia: https://code.claude.com/docs/en/setup)

## 5. Prepara el proyecto
Descomprime `estudio-reels.zip`, por ejemplo en tu carpeta de Documentos, y luego:
```bash
cd ~/Documents/estudio-reels
npm install
npx playwright install chromium
```

## 6. Prueba que todo funciona
```bash
npm run episodio -- obra/la-fila-40
```
Al terminar tendrás `salida/obra/la-fila-40.mp4`. Para verlo:
```bash
open salida/obra/la-fila-40.mp4
```
Para revisarlo en tiempo real con audio, con un botón de reproducir y una barra de tiempo:
```bash
npm run vista-previa -- obra/la-fila-40
```

## 7. Trabaja con Claude Code
Dentro de la carpeta del proyecto escribe:
```bash
claude
```
La primera vez te pide iniciar sesión. Claude Code lee `CLAUDE.md` y ya sabe cómo está armado el proyecto. Ejemplos de lo que le puedes pedir:

- «Dame ideas para un episodio del mundo obra.»
- «Crea el episodio *el-cable* con este guion: … Las voces ya están en mundos/obra/episodios/el-cable/voces.»
- «En la-fila-40 haz que el jefe se tape la cara cuando Claude dice "nos vemos en marzo".»
- «Saca imágenes de prueba de cada plano de obra/el-cable y dime si algo se ve mal encuadrado.»
- «Renderiza obra/el-cable.»

## Si algo falla
- **`ffmpeg: command not found`**: repite el paso 3.
- **Error de Playwright o Chromium**: corre `npx playwright install chromium`.
- **El render se ve negro o muy lento**: prueba con menos navegadores en paralelo, por ejemplo `npm run render -- obra/la-fila-40 --hilos=2`.
