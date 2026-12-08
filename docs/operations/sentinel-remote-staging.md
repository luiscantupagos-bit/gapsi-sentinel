# C3 Sentinel — Staging / Acceso privado remoto (`sentinel.c3digital.com.mx`)

> **Qué es:** un entorno **remoto y privado** para que Luis abra C3 Sentinel desde
> otra PC o el teléfono y revise el avance. **No es producción** ni un lanzamiento.
> Datos **sintéticos** únicamente. No se contrata nada ni se toca DNS/servidor hasta
> que Luis lo autorice; este documento y los archivos de configuración **preparan**
> todo sin ejecutarlo.
>
> Base: `main` en `ccdb6e1` (MAIN_AFTER_AUDIT_009). AUDIT ENGINE y PLATFORM UX cerrados.

---

## 0. Estado ACTIVO — desplegado en Railway (2026-12-08)

Luis pidió desplegar en **Railway** (no había VPS; solo el subdominio creado). Entorno
en vivo:

- **Proyecto Railway:** `c3-sentinel-staging` · entorno `production`.
- **Servicios:** `Postgres` (plantilla oficial, red privada, sin puerto público) +
  `sentinel-app` (build con `Dockerfile.staging`, rama `chore/sentinel-remote-staging`
  fijada al commit desplegado).
- **URL (HTTPS de plataforma):** `https://sentinel-app-production-5147951d.up.railway.app`
- **Barrera de acceso:** Basic Auth del middleware (`STAGING_BASIC_AUTH`) — el HTTPS lo
  da Railway, el Basic Auth lo pone la app porque no hay reverse proxy delante.
- **Arranque:** `scripts/railway-start.sh` (CMD del Dockerfile) = `prisma migrate deploy`
  → `db:seed` (idempotente/aditivo) → `next dev` en :3000. Railway **ignora**
  `deploy.startCommand` de `railway.json` en este servicio, por eso la secuencia va en el
  entrypoint. El seed corre en cada arranque pero es idempotente (no borra nada).
- **Datos:** 36 migraciones aplicadas + seed demo (orgs, usuarios, documentos, CAPA,
  auditorías, HACCP, registros…). Sintéticos.
- **Almacenamiento:** volumen persistente `sentinel-staging-storage` en `/app/storage`.
- **Verificado:** `/api/health` → `ok`/`db:true`/`configOk:true`; `/` sin credenciales →
  401; `/login` con credenciales → 200; `/api/health` exento del Basic Auth.
- **Pendiente opcional:** apuntar el subdominio `sentinel.c3digital.com.mx` a Railway
  (dominio personalizado en Railway + CNAME en Hostinger). Hoy se usa la URL `up.railway.app`.

El resto de este documento describe la topología de referencia (VPS/Caddy) y el fallback
de túnel, que siguen válidos como alternativas. La sección de Railway de arriba es el
estado real desplegado.

---

## 1. Hallazgos de infraestructura (auditados en el repo)

| Capa                   | Estado real hoy                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App                    | Next.js 15.5.22 (App Router) · React 19 · Node 24. `next.config.mjs` mínimo (sin `output: standalone`).                                                           |
| DB                     | Postgres 16 solo con `compose.yml` de **desarrollo** (sin contenedor de app, sin servicio de staging).                                                            |
| Auth                   | **Solo adaptador `dev`** (sesión simulada por cookie). `selectProvider()` **lanza error** bajo `NODE_ENV=production`. Proveedor real = **PLATFORM-003 (futuro)**. |
| Archivos               | Almacenamiento **local en disco** (`storage/`, `DOCUMENTS_STORAGE_DIR`). PLATFORM-002 ya soporta S3/R2, pero el runtime usa `local`.                              |
| Jobs                   | Processor determinista manual. **Sin scheduler** (no se necesita para staging).                                                                                   |
| Reverse proxy / deploy | **No existía** Dockerfile, proxy ni scripts de despliegue. Un solo job CI `validate`.                                                                             |
| Secretos               | `.env.example` solo placeholders; catálogo tipado en `src/server/env.ts`.                                                                                         |

**Consecuencia central:** la app **no puede** correr en `NODE_ENV=production` con login
usable (el único proveedor es `dev` y está bloqueado en producción por diseño). Hasta
PLATFORM-003, un entorno remoto **debe** correr en modo desarrollo y protegerse con una
**segunda barrera** de acceso (Basic Auth en el reverse proxy + HTTPS).

> **No se conoce ningún VPS/servidor/nube en el repositorio.** La topología recomendada
> y el veredicto final dependen de qué infraestructura tenga Luis disponible (ver §12).

---

## 2. Topología recomendada

```
        internet
           │  HTTPS (TLS Let's Encrypt)
           ▼
   ┌──────────────────────┐   Basic Auth (barrera real de acceso)
   │  Caddy (reverse proxy)│
   └──────────┬───────────┘
              │ red privada del compose
              ▼
   ┌──────────────────────┐
   │  app  (next dev)      │  NODE_ENV=development · proveedor `dev`
   └──────────┬───────────┘
              │ red privada (puerto NO publicado)
              ▼
   ┌──────────────────────┐
   │  db  (Postgres 16)    │  datos sintéticos · volumen persistente
   └──────────────────────┘
```

Solo **Caddy** publica puertos (80/443). La app (3000) y Postgres quedan **internos**.
Reúsa el proveedor de almacenamiento `local` sobre un volumen persistente. **No** hace
falta Redis ni worker (no hay scheduler en staging).

### Opción A — VPS / VM (recomendada: no depende de la PC de Luis)

Despliegue con `docker-compose.staging.yml` en un servidor pequeño (1–2 vCPU, 2 GB RAM).
Durable, reproducible, encendido 24/7. Es la opción recomendada si Luis **tiene o puede
conseguir** un VPS (o una cuenta de nube existente). No se contrata nada en esta fase.

### Opción B — Cloudflare Tunnel desde la PC de Luis (temporal)

Si **no** hay VPS, un **Cloudflare Tunnel** expone la app local sin IP pública ni abrir
puertos; Cloudflare aporta el borde HTTPS. **Claramente temporal**: la PC de Luis debe
permanecer encendida y conectada. Igual se mantiene el Basic Auth del túnel/proxy. Ver §10.

> No se recomienda PaaS de pago (Railway/Render/Vercel) en esta fase porque implicaría
> contratar; además Vercel no encaja con `next dev` persistente. Quedan como camino de
> **producción** (PLATFORM-003/008), no de este staging.

---

## 3. Dominio y DNS (requiere acción de Luis — no se toca aquí)

- Registro **A** (o **AAAA**) `sentinel.c3digital.com.mx` → IP del VPS (Opción A), **o**
- Registro **CNAME** gestionado por Cloudflare Tunnel (Opción B).

No se crea ni modifica ningún registro DNS en esta tarea.

## 4. HTTPS

Automático vía Caddy + Let's Encrypt (`deploy/Caddyfile.staging`). Requiere que el DNS
ya apunte al servidor y que los puertos 80/443 sean alcanzables. Sin certificados manuales.

## 5. Autenticación (decisión explícita)

- El login interno es el adaptador **`dev`** (un clic, sin contraseña). **No** es
  suficiente como única barrera en una URL remota.
- **No se puede desactivar el bypass `dev`** para el dominio remoto sin romper el acceso
  (no hay proveedor real todavía). Por eso **se reporta** (como pide la tarea) y se
  **compensa** con **Basic Auth en Caddy** + HTTPS como verdadera barrera de acceso.
- El hash de Basic Auth se genera con `caddy hash-password` (bcrypt); nunca en claro ni
  en el repo. Vive solo en `.env.staging` del servidor.
- **Camino a producción:** PLATFORM-003 sustituye el adaptador `dev` por Auth.js
  (contraseñas con hash, recuperación, expiración/revocación de sesión, MFA/SSO futuros),
  lo que habilitará `next start` en modo producción. Fuera de alcance de este staging.

## 6. Base de datos

- Postgres 16 en la red privada del compose; **puerto no publicado**.
- Migraciones con **`prisma migrate deploy`** (`npm run db:migrate`), nunca `db push`.
- Semilla **explícita y opcional** (`scripts/deploy-staging.sh --seed`), no automática.
- **RLS:** en staging la app se conecta como propietario (igual que en dev), por lo que
  **RLS queda omitido**; la separación por organización sigue garantizada en la **capa de
  servidor** (`withOrgContext`). Es aceptable para un revisor único con datos sintéticos.
  El endurecimiento con el rol `gapsi_app` es trabajo de producción (PLATFORM-008).

## 7. Almacenamiento

Proveedor `local` sobre el volumen `sentinel_staging_storage` (`/app/storage`). Persistente
entre despliegues. S3/R2 (PLATFORM-002) queda para producción.

## 8. Despliegue (en el servidor remoto)

```bash
cp .env.staging.example .env.staging     # y completar valores + hash de Basic Auth
docker compose -f docker-compose.staging.yml --env-file .env.staging up -d --build
./scripts/deploy-staging.sh --seed        # primera vez (con semilla); luego sin --seed
```

Se despliega **`main`** directamente (ya pasa los gates). Flujo del script:
`up --build → espera a Postgres → migrate deploy → (opcional) seed → health check`.

## 9. Flujo de revisión remota de Luis

1. Abrir `https://sentinel.c3digital.com.mx` en otra PC o el teléfono.
2. Pasar el **Basic Auth** (usuario + contraseña que Luis definió).
3. Entrar con el login `dev` y revisar el avance (datos sintéticos).

## 10. Opción B — Cloudflare Tunnel (temporal, si no hay VPS)

1. En la PC de Luis, arrancar solo `app` + `db` del compose (sin Caddy) **o** `npm run dev`.
2. Instalar `cloudflared` y crear un túnel apuntando a `http://localhost:3000`.
3. Asociar `sentinel.c3digital.com.mx` al túnel (Cloudflare gestiona DNS + HTTPS).
4. Mantener el Basic Auth (regla de Cloudflare Access o el propio Caddy delante de la app).

**Limitación:** la PC debe quedar encendida y conectada. Es un puente, no un hosting.

## 11. Seguridad mínima (cumplida por este diseño)

- [x] HTTPS obligatorio (Caddy + Let's Encrypt).
- [x] Barrera de acceso (Basic Auth del proxy; segunda capa sobre el login `dev`).
- [x] Secretos fuera del repo (`.env.staging` ignorado por git; solo plantillas `*.example`).
- [x] Base de datos privada (sin puerto publicado).
- [x] Sin servicios internos expuestos (solo 80/443 de Caddy).
- [x] Sin Prisma Studio ni puertos de desarrollo públicos.
- [x] Sin credenciales embebidas en el repositorio.
- [x] Cabeceras de seguridad básicas (HSTS, nosniff, anti-clickjacking).

## 12. Acción requerida de Luis (antes de desplegar)

1. **Decidir hosting:** ¿Opción A (VPS/VM propio o de nube) u Opción B (túnel temporal)?
   El repo no tiene información de ningún servidor; sin esto no hay topología final.
2. **DNS:** apuntar `sentinel.c3digital.com.mx` al servidor/túnel elegido.
3. **Secretos:** crear `.env.staging` desde la plantilla y generar el hash de Basic Auth.
4. **Autorizar** push/PR/merge de esta rama y, por separado, el despliegue real.

## 13. Autorización de despliegue requerida

Nada de lo anterior se ejecuta sin autorización explícita de Luis. Esta rama solo
**prepara** la configuración; no cambia DNS, no contrata servicios y no arranca servidores.
