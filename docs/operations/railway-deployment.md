# Railway — runtime de producción (SEC-001A)

Este documento define el **contrato de arranque productivo** de C3 Sentinel y cómo
verificar que la instancia remota corre como aplicación **compilada** (no en modo
desarrollo). No contiene valores de secretos: solo **nombres** de variables.

> Alcance: SEC-001A prepara el código. El cambio de ajustes en el panel de Railway
> lo realiza una persona con acceso (ver §6). Esta tarea **no** despliega.

## 1. Contrato de arranque

La aplicación debe ejecutarse como build compilado, equivalente a:

```
npm ci
npm run build          # next build
npm run start          # next start  (fuerza NODE_ENV=production)
```

**Nunca** usar `npm run dev` (`next dev`) como servicio remoto permanente: expone el
indicador de desarrollo de Next, el overlay de errores con código fuente y rutas, y
no es un runtime de producción.

Las migraciones se aplican con el comando ya existente `npm run db:migrate`
(`prisma migrate deploy`). En un servicio de **una sola instancia** puede
anteponerse al arranque:

```
npm run db:migrate && npm run start
```

> Si en el futuro se escala a varias instancias, mover `db:migrate` a un paso de
> _release_/pre-deploy único en vez del Start Command (evita migraciones en carrera).

## 2. Entorno lógico y autenticación

El proveedor de autenticación se resuelve por **entorno lógico** (`resolveEnvScope`,
`src/server/env.ts`), que lee `APP_ENV` y, si no, `NODE_ENV`:

| `APP_ENV`     | `NODE_ENV`  | Entorno lógico | Login demo (`dev`)            |
| ------------- | ----------- | -------------- | ----------------------------- |
| (sin definir) | development | `local`        | permitido                     |
| `staging`     | production  | `staging`      | **permitido** (compilado)     |
| (sin definir) | production  | `production`   | **rechazado** (falla cerrado) |
| `production`  | production  | `production`   | **rechazado** (falla cerrado) |

- **Staging remoto (hoy):** `APP_ENV=staging`. Permite que el servidor **compilado**
  arranque con el login de demostración (`dev`) sobre **datos sintéticos**. Debe
  servirse **detrás de la barrera de acceso** del entorno remoto (Basic Auth), que
  vive en la rama de staging. El adaptador `dev` es simulado; no es auth real.
- **Producción real (futuro, PLATFORM-003):** `APP_ENV=production` + un
  `AUTH_PROVIDER` real. Mientras no exista, un despliegue con `APP_ENV=production`
  **falla cerrado** a propósito (no degrada a auth simulada).

Un despliegue "pelón" (NODE_ENV=production, sin `APP_ENV`) se resuelve como
`production` y **rechaza** el adaptador `dev`: seguro por defecto.

## 3. Variables de entorno requeridas (solo nombres)

Catálogo completo en `src/server/env.ts` y `.env.example`. Requeridas en staging/prod:

- `DATABASE_URL` — conexión Prisma (secreto).
- `DIRECT_URL` — conexión directa para migraciones (secreto).
- `AUTH_SECRET` — reservada para el proveedor real (secreto).
- `APP_URL` — URL pública.
- `APP_ENV` — `staging` o `production` (define el entorno lógico, ver §2).
- `STORAGE_BUCKET` — bucket de binarios (cuando el storage no es local).

`NEXT_PUBLIC_APP_NAME` es la única variable pública (nombre visible); nunca debe
contener secretos. No añadir secretos bajo el prefijo `NEXT_PUBLIC_*`.

El health check reporta **presencia** (nunca valores): `configOk:false` indica que
faltan variables requeridas del entorno lógico actual.

## 4. Health endpoint

`GET /api/health` (ya existe, `src/app/api/health/route.ts`). Responde sin revelar
versiones, URL de BD, stack ni secretos:

```json
{
  "status": "ok",
  "app": "alive",
  "db": true,
  "env": { "scope": "staging", "configOk": true, "missingRequired": 0 },
  "time": "..."
}
```

`status` = `ok` (200) si hay BD; `degraded` (503) si no. Útil como healthcheck de Railway.

## 5. Cómo verificar modo producción

1. `GET /api/health` → `env.scope` = `staging` o `production` (no `local`).
2. La UI **no** muestra el indicador de desarrollo de Next ni el overlay de errores
   con código fuente (son exclusivos de `next dev`). Si aparecen, el servicio está
   corriendo `next dev` — corregir el Start Command (§1).
3. Un error de runtime muestra la UX segura de `src/app/error.tsx` /
   `global-error.tsx` (mensaje genérico + reintentar), nunca stack ni fuente.

Verificación local equivalente:

```
APP_ENV=staging npm run build && APP_ENV=staging npm run start
```

`next dev` **no** sirve como prueba de aceptación de producción.

## 6. Ajustes a aplicar en Railway (acción manual)

En el servicio de la app → **Settings → Deploy**:

- **Build Command:** `npm run build`
- **Start Command:** `npm run db:migrate && npm run start`
- **Variables:** `NODE_ENV=production`, `APP_ENV=staging` (instancia staging),
  `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `APP_URL`, más la variable del gate
  de acceso del entorno remoto. (No definir valores en el repo.)
- **Healthcheck Path:** `/api/health`

> Si el servicio usa un `Dockerfile`/entrypoint propio (rama de staging), el arranque
> `migrate → start` debe reflejarse en ese script, no en `next dev`.

## 7. Dev remoto vs. estable (recomendación)

- **Estable (producción/staging):** servicio Railway estable (o
  `sentinel.c3digital.com.mx`), compilado, detrás del gate de acceso. **Nunca**
  `next dev` público.
- **Desarrollo remoto vivo:** usar un **servicio o deploy de rama separado**
  (p. ej. `sentinel-dev`) para iterar sin tocar la instancia estable. No crear ese
  segundo servicio sin autorización; aquí solo se documenta la configuración.
