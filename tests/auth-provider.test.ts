import { afterEach, describe, expect, it } from 'vitest';
import { selectProvider } from '@/features/auth';

// Acceso tipado laxo a process.env para poder mutar y borrar variables en las
// pruebas sin fricción con los tipos estrictos de Node/Next.
const env = process.env as Record<string, string | undefined>;
const original = {
  NODE_ENV: env.NODE_ENV,
  APP_ENV: env.APP_ENV,
  AUTH_PROVIDER: env.AUTH_PROVIDER,
};

function restore(name: string, value: string | undefined): void {
  if (value === undefined) {
    delete env[name];
  } else {
    env[name] = value;
  }
}

/**
 * Fija NODE_ENV, APP_ENV (entorno lógico) y AUTH_PROVIDER. `appEnv` se controla
 * explícitamente porque el proveedor ahora depende del entorno lógico
 * (`resolveEnvScope`), no solo de NODE_ENV.
 */
function setEnv(
  nodeEnv: string,
  authProvider: string | undefined,
  appEnv: string | undefined = undefined,
): void {
  env.NODE_ENV = nodeEnv;
  restore('APP_ENV', appEnv);
  restore('AUTH_PROVIDER', authProvider);
}

afterEach(() => {
  restore('NODE_ENV', original.NODE_ENV);
  restore('APP_ENV', original.APP_ENV);
  restore('AUTH_PROVIDER', original.AUTH_PROVIDER);
});

describe('selectProvider', () => {
  it('selecciona el adaptador dev cuando AUTH_PROVIDER=dev en desarrollo', () => {
    setEnv('development', 'dev');
    expect(selectProvider().name).toBe('dev');
  });

  it('usa dev por defecto cuando AUTH_PROVIDER no está definido en desarrollo', () => {
    setEnv('development', undefined);
    expect(selectProvider().name).toBe('dev');
  });

  it('permite el adaptador dev en staging (servidor compilado, datos sintéticos)', () => {
    // NODE_ENV=production + APP_ENV=staging → entorno lógico "staging": el
    // servidor compilado puede arrancar con el login demo sin caer a next dev.
    setEnv('production', 'dev', 'staging');
    expect(selectProvider().name).toBe('dev');
  });

  it('permite dev por defecto en staging aunque NODE_ENV sea production', () => {
    setEnv('production', undefined, 'staging');
    expect(selectProvider().name).toBe('dev');
  });

  it('lanza un error claro ante un proveedor desconocido', () => {
    setEnv('development', 'auth0');
    expect(() => selectProvider()).toThrow(/no es un proveedor soportado/i);
  });

  it('falla en producción cuando AUTH_PROVIDER no está definido', () => {
    setEnv('production', undefined);
    expect(() => selectProvider()).toThrow(/producción/i);
  });

  it('rechaza el adaptador dev en producción (no hace fail-open)', () => {
    setEnv('production', 'dev');
    expect(() => selectProvider()).toThrow(/producción/i);
  });

  it('rechaza el adaptador dev cuando APP_ENV=production aunque NODE_ENV no lo sea', () => {
    // El entorno lógico manda: APP_ENV=production fuerza fail-closed.
    setEnv('development', 'dev', 'production');
    expect(() => selectProvider()).toThrow(/producción/i);
  });

  it('rechaza un proveedor desconocido también en producción', () => {
    setEnv('production', 'loquesea');
    expect(() => selectProvider()).toThrow(/no es un proveedor soportado/i);
  });
});
