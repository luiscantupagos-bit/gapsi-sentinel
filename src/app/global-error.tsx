'use client';

/**
 * Límite de error GLOBAL (SEC-001A §15). Sustituye al layout raíz cuando el error
 * ocurre en el propio layout, por lo que debe renderizar sus propios <html>/<body>.
 * Igual que `error.tsx`: UX segura, sin stack ni código fuente para el usuario.
 */
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Error global:', error);
  }, [error]);

  return (
    <html lang="es">
      <body>
        <main className="container">
          <section className="card" style={{ maxWidth: '32rem', margin: '4rem auto' }}>
            <h1>Algo salió mal</h1>
            <p className="muted">
              Ocurrió un error inesperado. Puedes reintentar; si el problema persiste, vuelve a
              intentarlo más tarde.
            </p>
            {error.digest && (
              <p className="muted" style={{ fontSize: '0.85rem' }}>
                Referencia: <span className="mono">{error.digest}</span>
              </p>
            )}
            <button className="button" type="button" onClick={() => reset()}>
              Reintentar
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
