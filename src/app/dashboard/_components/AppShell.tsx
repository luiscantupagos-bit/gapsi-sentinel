'use client';

/**
 * PLATFORM-UX-REDESIGN fase 1 — orquestador del chrome del área privada (fuente única del estado
 * de navegación). Gobierna el DRAWER móvil: apertura, cierre por Escape / clic en scrim / selección
 * de destino / cambio de ruta, trampa de foco razonable y devolución de foco al disparador. En
 * escritorio el sidebar es fijo (el estado del drawer se fuerza cerrado). Detecta el breakpoint con
 * matchMedia tras la hidratación: el render inicial es `mobile=false` en servidor y cliente, por lo
 * que no hay desajuste de hidratación.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AppSidebar } from './AppSidebar';
import { AppTopbar } from './AppTopbar';

const MOBILE_QUERY = '(max-width: 768px)';

export function AppShell({
  orgName,
  siteName,
  userName,
  role,
  children,
}: {
  orgName: string;
  siteName: string | null;
  userName: string;
  role: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);

  const closeDrawer = useCallback((returnFocus: boolean) => {
    setDrawerOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  }, []);

  // Breakpoint (solo cliente). matchMedia tras montar; el estado inicial coincide con el SSR.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // En escritorio el drawer no aplica: asegurar cerrado al cruzar a escritorio.
  useEffect(() => {
    if (!mobile) setDrawerOpen(false);
  }, [mobile]);

  // Cerrar al cambiar de ruta (p. ej. al navegar desde un enlace del sidebar o del buscador).
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Foco + Escape + trampa de foco mientras el drawer está abierto en móvil.
  useEffect(() => {
    if (!mobile || !drawerOpen) return;
    const node = sidebarRef.current;
    if (!node) return;
    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
        (el) => el.offsetParent !== null,
      );

    focusables()[0]?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key === 'Tab') {
        const items = focusables();
        if (items.length === 0) return;
        const first = items[0]!;
        const last = items[items.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobile, drawerOpen]);

  return (
    <div className={`shell${drawerOpen ? ' shell--drawer-open' : ''}`}>
      <AppSidebar
        ref={sidebarRef}
        open={drawerOpen}
        mobile={mobile}
        onNavigate={() => setDrawerOpen(false)}
      />
      {mobile && drawerOpen ? (
        <div className="shell__scrim" aria-hidden="true" onClick={() => closeDrawer(true)} />
      ) : null}
      <div className="shell__main">
        <AppTopbar
          orgName={orgName}
          siteName={siteName}
          userName={userName}
          role={role}
          menuOpen={drawerOpen}
          onToggleMenu={() => setDrawerOpen((o) => !o)}
          onNavigate={() => setDrawerOpen(false)}
          menuButtonRef={menuButtonRef}
        />
        <div className="shell__content">{children}</div>
      </div>
    </div>
  );
}
