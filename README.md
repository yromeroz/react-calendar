# react-calendar

Aplicación web tipo Google Calendar para visualizar y gestionar reservas de salones y cursos en una institución educativa. Incluye integración con un sistema externo legado (GeneXus) mediante handoff de token JWT por `postMessage` e iframes para ver detalles de reservas.

## Funcionalidades

- **Vistas de calendario**: Día, Semana y Mes, con transiciones animadas.
- **Actualización en tiempo real**: polling adaptativo de reservas (`useReservasPolling`) con backoff exponencial.
- **Filtros**: por salón, materia/curso y tipo de reserva.
- **Leyenda de colores**: tipos de reserva y carreras.
- **Integración de autenticación**: token recibido desde ventana padre vía `postMessage`, guardado en `localStorage` y reenviado a iframes. No hay verificación server-side del token en las rutas API actuales.
- **Solicitud de reservas**: formulario con validación (react-hook-form + Zod) y server action.
- **Detalle de eventos**: popover resumen + iframe autenticado al sistema externo.
- **UI en español** y diseño responsive.

## Stack actual

- **Framework**: Next.js 15 (App Router) + React 18 + TypeScript
- **Estilos/UI**: TailwindCSS, shadcn/ui, Radix UI, framer-motion
- **Estado**: Zustand
- **DB/ORM**: MySQL/MariaDB + Drizzle ORM + mysql2
- **Fechas**: dayjs
- **Testing**: Vitest + Testing Library
- **Notificaciones**: sonner

> Para más detalle técnico, ver [`docs/calendar-desc.md`](docs/calendar-desc.md).

## Prerrequisitos

- [Node.js](https://nodejs.org/) 22.x recomendado para alinear con CI/despliegue manual documentado.
  - Docker usa `node:18-alpine` (hay drift de runtime; ver sección Docker).
- [pnpm](https://pnpm.io/) (recomendado para desarrollo local/CI; el repo incluye `pnpm-lock.yaml`).
- [MySQL](https://dev.mysql.com/) 8.x o compatible (MariaDB en producción según entorno).
- Docker + Docker Compose (opcional, para ejecución containerizada).

## Instalación local

```sh
git clone https://github.com/yromeroz/react-calendar.git
cd react-calendar
pnpm install
```

> También podés habilitar pnpm con Corepack:
> `corepack enable && corepack prepare pnpm@latest --activate`

## Configuración de entorno

Usá [`.env.example`](.env.example) como base. Para desarrollo local, creá `.env.local`:

```env
NODE_ENV=development
DATABASE_URL='mysql://dbuser:dbpass@host:3306/calendardb'
PORT=3000
JWT_SECRET='your-jwt-secret'
JWT_EXPIRES_IN=1800
```

Notas:
- `DATABASE_URL` es requerida para consultas Drizzle/MySQL.
- `PORT` está en el template, pero la app no lo lee actualmente; `pnpm start` fuerza el puerto `3000`.
- `JWT_SECRET` y `JWT_EXPIRES_IN` están en el template, pero no se usan en el código actual de la app.

## Scripts

```sh
pnpm dev          # servidor de desarrollo
pnpm build        # build de producción
pnpm start        # servidor de producción en puerto 3000
pnpm test         # tests (Vitest)
pnpm test:watch   # tests en modo watch
pnpm lint         # lint
pnpm db:seed      # seed de DB (npx tsx db/seed.ts)
```

El proyecto local queda disponible en `http://localhost:3000`.

## Docker (opcional)

El repo incluye `Dockerfile` y `docker-compose.yml`.

- **Dockerfile**: build en dos etapas con `node:18-alpine`, usa `npm install`/`npm run build`.
- **docker-compose.yml**: expone `3000:3000`, carga `env_file: .env.test` y usa la red externa `localstack-net`.

Antes de usar Compose:

1. Crear un archivo `.env.test` (no está trackeado en el repo). Podés partir de `.env.example`.
2. Asegurar que exista la red externa `localstack-net`, o ajustar `docker-compose.yml` a tu entorno.

Ejemplo:

```sh
docker compose up --build
```

## Deploy en VM (Ubuntu 24.04)

### 1. Instalar Node.js

La CI usa Node 22. Para alinear el despliegue manual, se recomienda Node 22.x:

```sh
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v
npm -v
```

> Si mantenés compatibilidad con Node 20.x en tu entorno, validalo antes de desplegar. Evitá `apt install nodejs` sin NodeSource en Ubuntu 24.04.

### 2. Instalar pnpm

**Opción A — Corepack (recomendada):**

```sh
corepack enable
corepack prepare pnpm@latest --activate
pnpm -v
```

**Opción B — Script standalone:**

```sh
curl -fsSL https://get.pnpm.io/install.sh | sh -
source ~/.bashrc
pnpm -v
```

> Nota pnpm 10+: la configuración de seguridad/workspace está en [`pnpm-workspace.yaml`](pnpm-workspace.yaml) (`minimumReleaseAge`, `allowBuilds`). [`.npmrc`](.npmrc) solo contiene settings de auth/registry.

### 3. Clonar y construir

```sh
git clone https://github.com/yromeroz/react-calendar.git /opt/calendar
cd /opt/calendar
pnpm install
pnpm build
```

### 4. Configurar variables de entorno

Crear `/etc/calendar/.env` (o el path que use tu servicio):

```env
DATABASE_URL='mysql://dbuser:dbpass@host:3306/calendardb'
NODE_ENV=production
PORT=3000
```

> `PORT` no es consumido por la app actualmente; `pnpm start` expone en 3000.

### 5. Servicio systemd (ejemplo)

Crear `/etc/systemd/system/calendar.service`:

```ini
[Unit]
Description=React Calendar Next.js Server
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/opt/calendar
EnvironmentFile=/etc/calendar/.env
ExecStart=/usr/bin/pnpm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Iniciar:

```sh
sudo systemctl daemon-reload
sudo systemctl enable calendar
sudo systemctl start calendar
sudo systemctl status calendar
```

Logs:

```sh
sudo journalctl -u calendar -f
```

### 6. Script alternativo `deploy.sh`

El repo incluye [`deploy.sh`](deploy.sh) con comandos simples `start/stop` usando `nohup`/`pkill` y logs en `/var/log/my-app/`. Revisalo antes de usarlo en producción, ya que es un enfoque más básico que systemd.

## CI/CD

El workflow [`.github/workflows/update-version.yml`](.github/workflows/update-version.yml) se ejecuta al pushear tags con formato `[0-9]+.[0-9]+.[0-9]+` (sin prefijo `v`). El pipeline:

- instala dependencias con pnpm,
- setea un `DATABASE_URL` dummy para build,
- actualiza la versión de `package.json` desde el tag,
- ejecuta `pnpm build`,
- crea un GitHub Release con notas generadas.

No hay pasos de deploy automatizado en ese workflow.