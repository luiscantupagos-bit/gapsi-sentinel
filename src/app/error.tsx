'use client';

/**
 * Límite de error de segmento (SEC-001A §15). Muestra una UX de error SEGURA: un
 * mensaje genérico y una acción de reintento, sin exponer el stack ni el código
 * fuente al usuario. En producción Next ya oculta el detalle; este componente
 * garantiza además un mensaje útil y consistente. El detalle real queda en los
 * logs del servidor/navegador, no en la interfaz.
 */
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Registrar en consola para diagnóstico; no se renderiza al usuario.
    console.error('Error de segmento:', error);
  }, [error]);

  return (
    <main className="container">
      <section className="card" style={{ maxWidth: '32rem', margin: '4rem auto' }}>
        <h1>Algo salió mal</h1>
        <p className="muted">
          Ocurrió un error inesperado al mostrar esta sección. Puedes reintentar; si el problema
          persiste, vuelve a intentarlo más tarde.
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
  );
}
