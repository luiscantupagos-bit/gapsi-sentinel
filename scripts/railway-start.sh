#!/bin/sh
# Entrypoint de STAGING en Railway.
#
# Railway usa el CMD del Dockerfile (no el startCommand de railway.json en este
# servicio), así que la secuencia de arranque se hornea aquí:
#   1. Aplica migraciones pendientes (prisma migrate deploy; nunca db push).
#   2. Siembra datos demo (idempotente y aditivo: solo inserta lo que falta,
#      no borra nada; ver prisma/seed.ts).
#   3. Arranca la app en modo desarrollo (el proveedor `dev` exige
#      NODE_ENV != production; ver src/features/auth/index.ts).
#
# El puerto se fija en 3000 para coincidir con el targetPort del dominio público.
set -e

echo "[railway-start] prisma migrate deploy"
npx prisma migrate deploy

echo "[railway-start] db:seed (idempotente)"
npm run db:seed

echo "[railway-start] next dev en :3000"
exec npm run dev -- --port 3000 --hostname 0.0.0.0
