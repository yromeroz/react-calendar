# AGENTS.md - Guía de contexto para agentes de desarrollo

## Propósito del proyecto

`react-calendar` es una aplicación web (Next.js App Router) para visualizar y gestionar reservas de salones y cursos en una institución educativa. Integra con un sistema externo legado (GeneXus) mediante handoff de token por `postMessage` y muestra detalles en iframes.

## Stack y runtime actual

- **Framework**: Next.js 15.5.x, React 18.3, TypeScript 5.
- **UI**: TailwindCSS 3, shadcn/ui, Radix UI, framer-motion, lucide-react.
- **Estado/datos**: Zustand, dayjs, SWR (instalado), fetch nativo para polling.
- **Backend/app**: App Router, Server Actions, Route Handlers en `app/api/*`.
- **DB**: MySQL/MariaDB con Drizzle ORM + mysql2; esquema en `db/schema.ts`.
- **Testing**: Vitest + Testing Library + jsdom.
- **Package manager**: pnpm (repo/CI). Docker usa npm. No cambiar gestores sin motivo explícito.
- **Runtime drift**: CI usa Node 22; Docker usa `node:18-alpine`; README/deploy manual recomienda Node 22. Considerar compatibilidad antes de cambios de runtime.

## Mapa rápido del repo

- `app/`: rutas App Router, layout/loading/error, API routes, server actions.
- `components/`: vistas de calendario, popovers, sidebar/header/footer, UI shadcn.
- `context/`: `AuthContext.tsx` (estado auth client-side desde token en `localStorage`).
- `hooks/`: `useReservasPolling.ts`, `usePostMessageAuth.ts`.
- `lib/`: queries DB (`data.ts`), stores Zustand (`store.ts`), utilidades/constantes.
- `db/`: `schema.ts`, `drizzle.ts`, `seed.ts`, migraciones.
- `tests/`: tests Vitest (9 archivos, 102 casos según conteo actual por `it/test`).
- `docs/calendar-desc.md`: descripción técnica funcional/infra.
- `README.md`: setup, scripts, Docker y deploy.
- `.github/workflows/update-version.yml`: release por tag `X.Y.Z` (build + GitHub Release, sin deploy).

## Comandos canónicos

Ejecutar desde la raíz del repo:

```sh
pnpm install
pnpm dev
pnpm build
pnpm start        # puerto 3000
pnpm test
pnpm test:watch
pnpm lint
pnpm db:seed
```

## Entorno y datos

- Usar `.env.example` como base. Para local, crear `.env.local`.
- `docker-compose.yml` referencia `.env.test`, pero ese archivo **no está trackeado**; crearlo localmente si se usa Docker Compose.
- Variables vistas en template: `NODE_ENV`, `DATABASE_URL`, `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`.
- **Cuidado**: `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN` no tienen uso evidente en el código actual; no asumir que habilitan comportamiento.
- Nunca exponer secretos, tokens o credenciales en commits, logs o documentación.

## Convenciones de trabajo

- Hacer cambios pequeños, enfocados y coherentes con patrones existentes.
- Mantener TypeScript estricto/práctico del proyecto; evitar `any` innecesario.
- Reusar componentes/utilidades existentes antes de agregar nuevos.
- No hacer refactors masivos no solicitados.
- Si se cambia comportamiento, actualizar docs relevantes (`README.md`, `docs/calendar-desc.md`, o este archivo) cuando corresponda.
- No crear commits ni mover cambios fuera del alcance pedido, salvo solicitud explícita del usuario.

## Validación esperada

- Para cambios de lógica/UI, correr al menos tests relevantes (`pnpm test` o subset) y `pnpm lint` cuando aplique.
- Si no se puede ejecutar validación (dependencias, entorno, DB), reportarlo claramente con lo que se intentó.
- No afirmar que algo “funciona” sin evidencia (tests, build, o verificación directa).

## Guardrails y cautelas del dominio

- **Auth actual es client-side**: token recibido por `postMessage`, guardado en `localStorage`, decode con `atob()`; reenviado a iframe. No hay verificación server-side de firma JWT.
- **API routes sin auth**: `/api/reservas`, `/api/reservas/version`, `/api/carreras` no validan autorización actualmente. No asumir protección inexistente.
- **Dependencias declaradas sin uso aparente**: `jsonwebtoken` y `bcryptjs` están en `package.json`, pero no se usan en código TS/TSX actual. Confirmar antes de eliminar o construir sobre ellas.
- **DOM frágil en day-view**: hay `querySelector('.rooms-column')` para posicionamiento; cambios de layout pueden romper alineación.
- **Dead/legacy artifacts**: `lib/axios.ts` está comentado; `components/add-user.tsx` está vacío; `components/header/UserProfile.tsx` no está importado. No eliminarlos sin pedido explícito.
- **Docker/CI drift**: Compose espera `.env.test` y red externa `localstack-net`; Docker usa npm/Node 18 mientras CI usa pnpm/Node 22.

## Fuentes de verdad

- Comportamiento/config real: código fuente + `package.json`.
- Descripción técnica: `docs/calendar-desc.md`.
- Setup/deploy: `README.md`.
- Este archivo: guía operativa para agentes; mantenerlo factual y actualizado.