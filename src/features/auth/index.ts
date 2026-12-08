/**
 * Punto de acceso único al adaptador de autenticación activo.
 *
 * El resto de la aplicación importa `authProvider` desde aquí y nunca conoce
 * el proveedor concreto. Para añadir un proveedor real en el futuro basta con
 * implementar `AuthProvider` y seleccionarlo según `AUTH_PROVIDER`.
 */
import { resolveEnvScope } from '@/server/env';
import { devAuthProvider } from './dev-provider';
import type { AuthProvider } from './types';

/** Nombre de la cookie de sesión. Debe coincidir con `.env.example`. */
export const SESSION_COOKIE_NAME = process.env.AUTH_SESSION_COOKIE ?? 'gapsi_session';

/** Proveedores de autenticación soportados hoy. Aún no existe uno real. */
export const SUPPORTED_AUTH_PROVIDERS = ['dev'] as const;

/**
 * Resuelve el adaptador de autenticación según `AUTH_PROVIDER` y el entorno lógico.
 *
 * Reglas (fail-closed por defecto):
 * - `dev` o sin definir → adaptador de desarrollo SIMULADO.
 *   - Permitido en `local` (desarrollo) y en `staging` (demo con datos
 *     sintéticos, tras la barrera de acceso del entorno remoto). Esto deja que
 *     el servidor COMPILADO (`next start`, NODE_ENV=production) arranque sin
 *     caer en modo desarrollo solo para mantener el login demo.
 *   - NUNCA es válido en `production` real: ahí lanza, forzando configurar un
 *     proveedor de auth verdadero (PLATFORM-003). No degrada en silencio
 *     (evita "fail-open").
 * - Cualquier valor desconocido lanza un error claro.
 *
 * El entorno lógico se resuelve con `resolveEnvScope()` (APP_ENV y, si no,
 * NODE_ENV): un despliegue "pelón" con NODE_ENV=production y sin APP_ENV se
 * resuelve como `production` y falla cerrado; solo `APP_ENV=staging` habilita
 * el adaptador simulado en un servidor compilado.
 *
 * No implementa todavía ningún proveedor real; eso corresponde a una tarea
 * futura que solo deberá añadir su caso aquí.
 */
export function selectProvider(): AuthProvider {
  const configured = process.env.AUTH_PROVIDER;
  const scope = resolveEnvScope();

  if (configured === undefined || configured === 'dev') {
    if (scope === 'production') {
      throw new Error(
        'Configuración de autenticación inválida: el adaptador "dev" es simulado y solo ' +
          'puede usarse en desarrollo o staging (datos sintéticos), no en producción real. ' +
          'Define un AUTH_PROVIDER real.',
      );
    }
    return devAuthProvider;
  }

  throw new Error(
    `Configuración de autenticación inválida: AUTH_PROVIDER="${configured}" no es un ` +
      `proveedor soportado (${SUPPORTED_AUTH_PROVIDERS.join(', ')}).`,
  );
}

/**
 * Resolución diferida y memorizada: `selectProvider()` se ejecuta en el primer
 * uso real (tiempo de request), no al importar el módulo. Así el `build` no
 * evalúa la configuración de producción, pero cualquier request con una
 * configuración inválida en producción falla de inmediato.
 */
let cachedProvider: AuthProvider | null = null;
function resolveProvider(): AuthProvider {
  cachedProvider ??= selectProvider();
  return cachedProvider;
}

export const authProvider: AuthProvider = {
  get name() {
    return resolveProvider().name;
  },
  getSession(rawToken) {
    return resolveProvider().getSession(rawToken);
  },
};

export type { AuthProvider, Session } from './types';
export { encodeDevToken } from './dev-provider';
