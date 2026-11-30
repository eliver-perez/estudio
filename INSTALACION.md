# Instalación en Mac (una sola vez)

Necesitas macOS 13 o más reciente, unos 5 GB libres, una cuenta de Claude Pro o Max (para Claude Code) y una cuenta de ElevenLabs con plan de pago (para las voces).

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

## 6. Conecta ElevenLabs (para generar las voces)
Las voces de los personajes se generan con ElevenLabs desde la terminal (`npm run voces`). Para eso necesitas una clave de su API.

1. Entra a https://elevenlabs.io con tu cuenta. **Necesitas un plan de pago (Starter o mayor):** en el plan Free, ElevenLabs no deja usar por API las voces de su biblioteca pública, que son las que usan los personajes.
2. Abajo a la izquierda, abre **Settings → API Keys** y presiona **Create API Key**.
3. Ponle un nombre (por ejemplo `estudio-reels`). En los permisos, deja activados al menos **Text to Speech**, **Voices** (lectura y escritura), **Voice Generation** (para diseñar voces propias con Voice Design), **Models** y **User** (lectura). Crea la clave y **cópiala**: solo se muestra una vez.
4. Crea el archivo `.env` en la carpeta del proyecto a partir de la plantilla y ábrelo:
   ```bash
   cd ~/Documents/estudio-reels
   cp .env.example .env
   open -e .env
   ```
5. Cambia `pega_aqui_tu_clave` por tu clave, para que quede así (con tu clave real):
   ```
   ELEVENLABS_API_KEY=sk_...
   ```
   Guarda y cierra.
6. Comprueba que funciona (esto no gasta créditos):
   ```bash
   npm run voces -- --buscar "mexican"
   ```
   Debe mostrar una lista de voces. Si dice que la clave no es válida, revisa que la copiaste completa y sin espacios.

El archivo `.env` es privado: ya está en `.gitignore`, así que nunca se sube a git. No lo compartas ni lo mandes por mensaje.

## 7. Prueba que todo funciona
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

## 8. Trabaja con Claude Code
Dentro de la carpeta del proyecto escribe:
```bash
claude
```
La primera vez te pide iniciar sesión. Claude Code lee `CLAUDE.md` y ya sabe cómo está armado el proyecto. Ejemplos de lo que le puedes pedir:

- «Dame ideas para un episodio del mundo obra.»
- «Crea el episodio *el-cable* con este guion: …» (luego generas sus voces con `npm run voces -- obra/el-cable` y las escuchas con `--escuchar`).
- «En la-fila-40 haz que el jefe se tape la cara cuando Claude dice "nos vemos en marzo".»
- «Saca imágenes de prueba de cada plano de obra/el-cable y dime si algo se ve mal encuadrado.»
- «Renderiza obra/el-cable.»

## Si algo falla
- **`ffmpeg: command not found`**: repite el paso 3.
- **Error de Playwright o Chromium**: corre `npx playwright install chromium`.
- **`npm run voces` dice «Falta la clave de ElevenLabs»**: repite el paso 6.
- **`npm run voces` dice que tu plan no lo permite (`paid_plan_required`)**: las voces de la biblioteca necesitan un plan de pago de ElevenLabs.
- **`npm run voces` dice que no alcanzan los créditos**: espera al reinicio mensual de tu plan o súbelo; las voces que ya existen no se vuelven a generar.
- **El render se ve negro o muy lento**: prueba con menos navegadores en paralelo, por ejemplo `npm run render -- obra/la-fila-40 --hilos=2`.
