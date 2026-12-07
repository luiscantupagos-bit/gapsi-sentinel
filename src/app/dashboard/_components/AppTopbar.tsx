'use client';

import type { RefObject } from 'react';
import { usePathname } from 'next/navigation';
import { pageMeta } from '@/features/navigation/page-meta';
import { GlobalSearch } from './GlobalSearch';
import { IconMenu } from './icons';

const ROLE_LABEL: Record<string, string> = {
  owner: 'Propietario',
  admin: 'Administrador',
  evaluator: 'Evaluador',
  viewer: 'Lector',
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || 'U';
}

/**
 * Barra superior. Izquierda: botón de menú (solo móvil, controla el drawer), título y contexto de
 * la página (derivados de la ruta, sin hardcodes dispersos). Centro: buscador global. Derecha:
 * organización/sitio activos (contexto, no selectores falsos) y usuario con su rol. El título se
 * renderiza como texto de chrome (no `<h1>`) para no competir con el encabezado de cada página.
 */
export function AppTopbar({
  orgName,
  siteName,
  userName,
  role,
  menuOpen,
  onToggleMenu,
  onNavigate,
  menuButtonRef,
}: {
  orgName: string;
  siteName: string | null;
  userName: string;
  role: string;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onNavigate: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
}) {
  const pathname = usePathname();
  const { title, subtitle } = pageMeta(pathname);

  return (
    <header className="topbar">
      <div className="topbar__lead">
        <button
          ref={menuButtonRef}
          type="button"
          className="topbar__menu"
          aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}
          aria-expanded={menuOpen}
          aria-controls="app-sidebar"
          onClick={onToggleMenu}
        >
          <IconMenu />
        </button>
        <div className="topbar__heading">
          <p className="topbar__title">{title}</p>
          {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar__search">
        <GlobalSearch onNavigate={onNavigate} />
      </div>

      <div className="topbar__right">
        <div className="topbar__context">
          <div className="topbar__ctxitem">
            <span className="topbar__ctxlabel">Organización</span>
            <span className="topbar__ctxvalue">{orgName}</span>
          </div>
          {siteName && (
            <div className="topbar__ctxitem">
              <span className="topbar__ctxlabel">Sitio</span>
              <span className="topbar__ctxvalue">{siteName}</span>
            </div>
          )}
        </div>
        <div className="topbar__user">
          <span className="avatar" aria-hidden>
            {initials(userName)}
          </span>
          <span className="topbar__userinfo">
            <span className="topbar__username">{userName}</span>
            <span className="topbar__userrole">{ROLE_LABEL[role] ?? role}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
