'use client';

/**
 * AUDIT-005 — Formulario cliente que reutiliza las SERVER ACTIONS existentes de
 * auditoría y, al confirmarse en servidor (state.ok), invoca router.refresh()
 * para que el workspace vuelva a leer del servidor (fuente de verdad, §28) sin
 * recargar toda la página ni mantener estado paralelo (§15.1/§29). No hay
 * escritura por tecla: el guardado es explícito (botón).
 */
import { useActionState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { SubmitButton } from '../../../../documents/_components/SubmitButton';
import type { FormState } from '../../../actions';

type Action = (prev: FormState | null, fd: FormData) => Promise<FormState>;

export function WorkspaceActionForm({
  action,
  hidden,
  button,
  pendingLabel = 'Guardando…',
  variant = 'primary',
  className,
  children,
  onSuccess,
  resetOnSuccess = false,
}: {
  action: Action;
  hidden?: Record<string, string>;
  button: string;
  pendingLabel?: string;
  variant?: 'primary' | 'ghost';
  className?: string;
  children?: React.ReactNode;
  onSuccess?: () => void;
  resetOnSuccess?: boolean;
}) {
  const router = useRouter();
  const [state, formAction] = useActionState<FormState | null, FormData>(action, null);
  const formRef = useRef<HTMLFormElement>(null);
  const handled = useRef<FormState | null>(null);

  useEffect(() => {
    if (state && state.ok && state !== handled.current) {
      handled.current = state;
      if (resetOnSuccess) formRef.current?.reset();
      router.refresh();
      onSuccess?.();
    }
  }, [state, router, onSuccess, resetOnSuccess]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={`aw-form${className ? ` ${className}` : ''}`}
    >
      {hidden &&
        Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {children}
      <div className="aw-form__foot">
        <SubmitButton variant={variant} pendingLabel={pendingLabel}>
          {button}
        </SubmitButton>
        {state && (
          <span role="status" className={state.ok ? 'msg msg--ok' : 'msg msg--error'}>
            {state.message}
            {state.errors && state.errors.length > 0 ? ` — ${state.errors.join(' ')}` : ''}
          </span>
        )}
      </div>
    </form>
  );
}
