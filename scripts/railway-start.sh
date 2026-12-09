#!/bin/sh
# Entrypoint de STAGING remoto en Railway — runtime COMPILADO (producción).
#
# Railway usa el CMD del Dockerfile (no el startCommand de railway.json en este
# servicio), así que la secuencia de arranque se hornea aquí:
#   1. Aplica migraciones PENDIENTES (prisma migrate deploy; nunca db push).
#      No crea migraciones nuevas; si no hay pendientes, es un no-op.
#   2. Arranca la app COMPILADA (next start). NODE_ENV=production y
#      APP_ENV=staging vienen del entorno (ver Dockerfile.staging / variables
#      del servicio). El adaptador `dev` se permite por el entorno lógico
#      `staging` (ver src/features/auth/index.ts).
#
# NO siembra datos: el seed NO se ejecuta aquí para no re-insertar datos demo
# (los datos existentes se preservan; la carga de datos reales es otra tarea).
#
# El puerto se fija en 3000 para coincidir con el targetPort del dominio público.
set -e

echo "[railway-start] prisma migrate deploy (solo pendientes; no crea migraciones)"
npx prisma migrate deploy

# Bootstrap de archivos (DATA-001): extrae una sola vez los originales cargados
# como filas bytea hacia el volumen. No-op si no hay tabla o si ya corrió. Nunca
# bloquea el arranque (termina en 0 aunque falle).
echo "[railway-start] bootstrap de archivos documentales (una sola vez)"
node ./scripts/railway-bootstrap-storage.mjs || echo "[railway-start] bootstrap omitido/falló (continúa)"

echo "[railway-start] next start (compilado) en :3000"
exec npm run start -- --port 3000 --hostname 0.0.0.0
