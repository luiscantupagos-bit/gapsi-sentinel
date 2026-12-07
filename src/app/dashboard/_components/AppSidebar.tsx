'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { forwardRef } from 'react';
import { devSignOut } from '@/features/auth/dev-actions';
import { IconLogout } from './icons';
import { NAV_GROUPS, activeNavHref } from './nav-config';

/**
 * Barra lateral de navegación. En escritorio es un panel fijo siempre visible; en móvil/tablet
 * pequeño se comporta como DRAWER (fuera de lienzo por CSS; `is-open` lo desliza). El estado abierto
 * y el foco los gobierna `AppShell` (fuente única), que pasa `open`/`mobile` y `onNavigate` (cierra
 * el drawer al elegir un destino). Cuando está cerrado en móvil se marca `inert` para sacarlo del
 * orden de tabulación y de la accesibilidad.
 */
export const AppSidebar = forwardRef<
  HTMLElement,
  { open: boolean; mobile: boolean; onNavigate: () => void }
>(function AppSidebar({ open, mobile, onNavigate }, ref) {
  const pathname = usePathname();
  const active = activeNavHref(pathname);
  const hidden = mobile && !open;

  return (
    <nav
      ref={ref}
      id="app-sidebar"
      className={`sidebar${open ? ' is-open' : ''}`}
      aria-label="Navegación principal"
      inert={hidden || undefined}
    >
      <div className="sidebar__brand sidebar__brand--logo-only">
        <Link href="/dashboard" aria-label="C3 Sentinel — inicio" onClick={onNavigate}>
          <Image
            className="sidebar__logo-img"
            src="/logo.png"
            alt="C3 Sentinel"
            width={240}
            height={66}
            style={{ width: 'auto', height: 66 }}
            priority
          />
        </Link>
      </div>

      <div className="sidebar__scroll">
        {NAV_GROUPS.map((group, gi) => (
          <div key={group.title ?? `g${gi}`} className="sidebar__section">
            {group.title && <p className="sidebar__group">{group.title}</p>}
            <ul className="sidebar__nav">
              {group.items.map((it) => {
                const Icon = it.icon;
                const isActive = active === it.href;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      className={`sidebar__link${isActive ? ' is-active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={onNavigate}
                    >
                      <Icon className="sidebar__icon" />
                      <span>{it.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="sidebar__foot">
        <form action={devSignOut}>
          <button type="submit" className="sidebar__link sidebar__signout">
            <IconLogout className="sidebar__icon" />
            <span>Cerrar sesión</span>
          </button>
        </form>
      </div>
    </nav>
  );
});
