'use client';

/**
 * PLATFORM-UX-REDESIGN fase 1 — buscador global (SHELL funcional, accesible y future-ready).
 *
 * Combobox accesible (role=combobox + listbox, aria-expanded/activedescendant, navegación con
 * teclado: ↑/↓, Enter, Escape). La ÚNICA fuente real hoy es la navegación a módulos (rutas
 * existentes), por lo que no se inventan resultados: cuando no hay coincidencia se muestra un estado
 * vacío honesto que anticipa la futura búsqueda de contenido. El motor (`runSources`) está
 * desacoplado para enchufar fuentes por módulo más adelante sin tocar este componente.
 */
import { useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconSearch } from './icons';
import { NAV_ITEMS } from './nav-config';
import {
  runSources,
  searchModules,
  type SearchResult,
  type SearchSource,
} from '@/features/navigation/global-search';

export function GlobalSearch({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Fuentes reales. Hoy solo módulos; el arreglo permite añadir documentos/registros/CAPA/… luego.
  const sources: SearchSource[] = useMemo(() => [(q) => searchModules(NAV_ITEMS, q)], []);
  const results = useMemo(() => runSources(sources, query), [sources, query]);

  const hasQuery = query.trim().length > 0;
  const showPanel = open && hasQuery;
  const activeId = showPanel && results[active] ? `${listId}-opt-${active}` : undefined;

  function navigateTo(result: SearchResult) {
    setOpen(false);
    setQuery('');
    setActive(0);
    onNavigate?.();
    router.push(result.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setQuery('');
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!showPanel || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      const chosen = results[active];
      if (chosen) {
        e.preventDefault();
        navigateTo(chosen);
      }
    }
  }

  return (
    <div className="gsearch">
      <span className="gsearch__icon" aria-hidden="true">
        <IconSearch />
      </span>
      <input
        ref={inputRef}
        type="search"
        className="gsearch__input"
        placeholder="Buscar módulos…"
        aria-label="Buscar en C3 Sentinel"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showPanel ? (
        <div className="gsearch__panel">
          {results.length > 0 ? (
            <ul className="gsearch__list" id={listId} role="listbox" aria-label="Resultados">
              {results.map((r, i) => (
                <li
                  key={r.id}
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`gsearch__option${i === active ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  // onMouseDown (no onClick): evita que el blur del input cancele la navegación.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    navigateTo(r);
                  }}
                >
                  <span className="gsearch__optlabel">{r.label}</span>
                  <span className="gsearch__optgroup">{r.group}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="gsearch__empty" role="status">
              <p className="gsearch__emptytitle">Sin coincidencias en módulos.</p>
              <p className="gsearch__hint">
                La búsqueda de contenido (documentos, registros, CAPA, auditorías…) llegará en una
                próxima fase.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
