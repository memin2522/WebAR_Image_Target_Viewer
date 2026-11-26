# WebAR Image Target Viewer

Aplicación web de realidad aumentada que reconoce una **imagen impresa**
(image target) con la cámara del teléfono y muestra encima un **modelo 3D
anclado a la imagen**. Opcionalmente registra cada detección en una API HTTP.
Está construida con el motor de 8th Wall (XR8 + ECS) y Three.js.

Versión 1.0.0 · Semillero de investigación Gamedev · 2026

## Qué hace

- Reconoce la imagen de `image-targets/main-target.json` con el seguimiento
  del mundo (SLAM) desactivado: el contenido se ancla directo a la pose de la
  imagen, sin deriva y con menos uso de CPU.
- Muestra la escena de `src/.expanse.json` (escena de 8th Wall Studio con el
  modelo `src/assets/Modelo optimizado.glb`) sobre la imagen.
- Módulos del pipeline de cámara (`src/modules/`):

| Módulo | Qué hace |
|---|---|
| `hide-loader` | Quita los avisos de permisos y la pantalla de carga cuando llega el video, y corrige el tamaño del lienzo en iOS |
| `fps-counter` | Contador de FPS discreto arriba a la derecha |
| `keep-awake` | Mantiene la pantalla encendida (Screen Wake Lock) |
| `back-button` | Flecha de regresar a una URL configurable; sin URL no aparece |
| `target-prompt` | Aviso "Apunta a la imagen" mientras no se detecta la imagen |
| `init-scene` | Prepara la escena, sigue la pose de la imagen y dispara el registro |

- En navegadores no compatibles (los que van dentro de apps de redes
  sociales), XRExtras invita a abrir el enlace en Chrome o Safari.
- Registro opcional: en cada detección envía `POST` con `interactive`,
  `target`, `session`, `device` y `os` (compatible con *Interaction Register
  API*).

## Requisitos

- Navegador móvil con cámara (Chrome en Android o Safari en iOS).
- **HTTPS** o `localhost` para acceder a la cámara.
- Internet: XRExtras y la landing page se cargan desde `cdn.8thwall.com`.
- La imagen impresa (o mostrada en otra pantalla).
- Para compilar: Node.js 22.12+.

## Ejecución con Docker

```bash
cp .env.example .env
docker compose up --build -d
curl http://localhost:8000/health     # OK
```

Abre `http://localhost:8000`. Para probar desde el teléfono, publica el
contenedor detrás de HTTPS (proxy inverso o túnel) o despliega `dist/` en un
hosting estático con HTTPS.

## Ejecución sin Docker

```bash
npm ci
npm run serve      # desarrollo, con recarga en caliente
npm run build      # producción, en dist/
```

Sin Docker, la configuración se edita en `src/assets/env.js` (o en
`dist/assets/env.js` después de compilar).

## Configuración

| Variable (`.env`) | Por defecto | Descripción |
|---|---|---|
| `WEB_PORT` | `8000` | Puerto publicado |
| `BACK_BUTTON_URL` | (vacío: sin botón) | URL a la que lleva la flecha de regresar |
| `REGISTER_API_URL` | (vacío: no registra) | Endpoint de registro, p. ej. `http://localhost:3000/api/register` |
| `REGISTER_INTERACTIVE_ID` | `image-target-viewer` | Campo `interactive` del registro (el despliegue original usaba `mapa-ar`) |
| `REGISTER_TARGET_ID` | `main-target` | Campo `target` del registro (el original usaba `mapa-ar`) |

El contenedor genera `assets/env.js` con estos valores al arrancar.

## Cambiar la imagen o el modelo

- **Imagen:** genera el image target con las herramientas de 8th Wall y
  reemplaza los archivos de `image-targets/`, con el nombre `main-target`
  (o actualiza el `require` de `src/app.js` y el `imageTarget.name` de
  `src/.expanse.json`).
- **Modelo:** reemplaza `src/assets/Modelo optimizado.glb` o cambia la ruta
  en el objeto del modelo dentro de `src/.expanse.json`.

## Pruebas

```bash
npm ci
npm test     # 11 pruebas: módulos de interfaz, registro, configuración, archivos, env.sh
```

La experiencia AR completa se prueba en un teléfono real.

## Estructura

```
src/app.js            Configuración de XR8 y composición del pipeline
src/modules/          Módulos del pipeline de cámara
src/register.js       Registro de interacciones
src/config.js         Configuración en tiempo de ejecución
src/.expanse.json     Escena (luces, cámara, image target, modelo)
src/assets/           Modelo 3D y env.js
image-targets/        Datos de la imagen reconocida
config/               Compilación (plantilla de 8th Wall, licencia MIT)
docker/               nginx (con /health) y generación de env.js
extras/models/        Modelo 3D adicional del equipo (no se compila)
tests/                Pruebas (node:test)
```

## Avisos

- El registro se envía cada vez que se recupera la imagen, no una vez por
  sesión, e incluye el userAgent del navegador.
- Los errores de red del registro no se capturan (solo salen en la consola).
- `init-scene` ancla un grupo vacío: el modelo visible lo pone la escena de
  `src/.expanse.json`.
- Con *Interaction Register API*, el origen de esta app debe estar en
  `ALLOWED_ORIGINS` sin barra final, o los registros reciben 403.
