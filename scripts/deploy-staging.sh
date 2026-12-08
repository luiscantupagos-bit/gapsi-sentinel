#!/usr/bin/env bash
# C3 Sentinel — despliegue reproducible de STAGING (acceso privado remoto).
#
# Se ejecuta EN EL SERVIDOR REMOTO (VPS/VM), no en la PC de desarrollo.
# Requiere: Docker + Docker Compose v2, y un archivo .env.staging configurado
# (a partir de .env.staging.example). Ver docs/operations/sentinel-remote-staging.md.
#
# Qué hace (y qué NO hace):
#   - Construye/arranca los contenedores (db privada, app, caddy).
#   - Aplica migraciones con `prisma migrate deploy` (NUNCA `db push`).
#   - NO siembra datos automáticamente: la semilla es un paso explícito opcional
#     (--seed) para no reescribir datos en cada despliegue.
#   - NO toca DNS ni certificados manualmente (Caddy gestiona TLS).

set -euo pipefail

COMPOSE_FILE="docker-compose.staging.yml"
ENV_FILE=".env.staging"
RUN_SEED="false"

for arg in "$@"; do
  case "$arg" in
    --seed) RUN_SEED="true" ;;
    *) echo "Argumento no reconocido: $arg" >&2; exit 2 ;;
  esac
done

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: falta $ENV_FILE. Copia .env.staging.example y complétalo." >&2
  exit 1
fi

compose() { docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"; }

echo "==> Construyendo y arrancando contenedores (db, app, caddy)…"
compose up -d --build

echo "==> Esperando a que Postgres esté saludable…"
# depends_on: service_healthy ya lo garantiza al arrancar `app`; esta espera es defensiva.
for _ in $(seq 1 30); do
  if compose exec -T db pg_isready -q; then break; fi
  sleep 2
done

echo "==> Aplicando migraciones (prisma migrate deploy)…"
compose exec -T app npm run db:migrate

if [[ "$RUN_SEED" == "true" ]]; then
  echo "==> Sembrando datos sintéticos (paso explícito --seed)…"
  compose exec -T app npm run db:seed
else
  echo "==> (omitido) Semilla. Ejecuta con --seed solo la primera vez si la quieres."
fi

echo "==> Verificando health check interno…"
compose exec -T app node -e "fetch('http://localhost:3000/api/health').then(r=>r.json()).then(j=>{console.log(JSON.stringify(j));process.exit(j.status==='ok'?0:1)}).catch(e=>{console.error(e);process.exit(1)})" || {
  echo "ADVERTENCIA: el health check no respondió 'ok'. Revisa: docker compose -f $COMPOSE_FILE logs app" >&2
}

echo "==> Listo. La app queda detrás de Caddy (HTTPS + Basic Auth) en https://\${STAGING_DOMAIN}."
echo "    Logs:   docker compose -f $COMPOSE_FILE logs -f"
echo "    Parar:  docker compose -f $COMPOSE_FILE down        (conserva volúmenes/datos)"
