import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

interface NavItem {
  readonly label: string;
  readonly to: string;
  readonly end?: boolean;
}

const PRIMARY_NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: 'Inicio', to: '/', end: true },
  { label: 'Vista Alta I', to: '/vista-alta-i' },
  { label: 'Vista Alta El Peral', to: '/vista-alta-el-peral' },
];

export function scrollToContactSection(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  const target = document.getElementById('contacto');
  if (!target) {
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });

  if (target instanceof HTMLElement) {
    target.focus({ preventScroll: true });
  }
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Cerrar menú móvil al cambiar de ruta o hash (RF-1.3)
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Cerrar menú móvil al presionar Escape o al pasar a ancho desktop (lg+)
  useEffect(() => {
    if (!menuOpen || typeof window === 'undefined') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    mediaQuery.addEventListener('change', handleViewportChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      mediaQuery.removeEventListener('change', handleViewportChange);
    };
  }, [menuOpen]);

  const handleContactNavigation = () => {
    setMenuOpen(false);

    if (location.pathname === '/') {
      if (location.hash !== '#contacto') {
        navigate('/#contacto');
      } else {
        scrollToContactSection();
      }
      return;
    }

    navigate('/#contacto');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream">
      <div className="mx-auto flex h-16 max-w-editorial items-center justify-between px-4 sm:px-6 lg:h-[76px] lg:px-10">
        <Link
          to="/"
          aria-label="Ga/Ru Desarrollos — Inicio"
          className="inline-flex min-h-[44px] items-center gap-3 text-ink transition-colors duration-150 ease-[var(--ease-editorial)] hover:text-green"
        >
          <span className="font-display text-[30px] leading-none tracking-[-0.025em] lg:text-[32px]">
            g<span className="text-clay">/</span>r
          </span>
          <span className="hidden border-l border-line pl-3 font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-green sm:inline-block">
            Ga/Ru Desarrollos
          </span>
        </Link>

        {/* Navegación desktop */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-8 lg:flex"
        >
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'inline-flex min-h-[44px] items-center border-b py-1 font-sans text-[13px] transition-colors duration-150 ease-[var(--ease-editorial)]',
                  isActive
                    ? 'border-green font-semibold text-green'
                    : 'border-transparent font-medium text-ink hover:text-green',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleContactNavigation}
            className="inline-flex min-h-[44px] cursor-pointer items-center border-b border-transparent py-1 font-sans text-[13px] font-medium text-ink transition-colors duration-150 ease-[var(--ease-editorial)] hover:text-green"
          >
            Contacto
          </button>
        </nav>

        {/* Botón menú móvil (>= 44x44px) */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={
            menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
          }
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-none border border-line bg-paper text-ink transition-colors duration-150 ease-[var(--ease-editorial)] hover:border-ink lg:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {menuOpen ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Panel móvil desplegable */}
      {menuOpen ? (
        <nav
          id={menuId}
          aria-label="Navegación móvil"
          className="border-t border-line bg-paper lg:hidden"
        >
          <ul className="mx-auto flex max-w-editorial flex-col px-4 sm:px-6">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <li key={item.to} className="border-b border-line">
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex min-h-[48px] w-full items-center py-3 font-sans text-[14px] transition-colors duration-150',
                      isActive
                        ? 'font-semibold text-green'
                        : 'font-medium text-ink hover:text-green',
                    ].join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={handleContactNavigation}
                className="flex min-h-[48px] w-full cursor-pointer items-center py-3 text-left font-sans text-[14px] font-medium text-ink transition-colors duration-150 hover:text-green"
              >
                Contacto
              </button>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
