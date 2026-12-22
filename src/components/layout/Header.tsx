import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { getProjectBySlug } from '../../data/projects';
import '../HomeHeroMotion.css';
import './Header.css';

interface NavItem {
  readonly label: string;
  readonly to: string;
  readonly end?: boolean;
  readonly projectIndex?: string;
}

const developments = [
  { project: getProjectBySlug('vista-alta-i') },
  { project: getProjectBySlug('vista-alta-el-peral') },
] as const;

// The full sitemap remains available to the footer. The header presents a single
// disclosure for these two canonical project routes.
export const PRIMARY_NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: 'Inicio', to: '/', end: true },
  ...developments.map(({ project }, index) => ({
    label: project.name, to: '/' + project.id, projectIndex: String(index + 1).padStart(2, '0'),
  })),
];

export function scrollToContactSection(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const target = document.getElementById('contacto');
  if (!target) return;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  if (target instanceof HTMLElement) target.focus({ preventScroll: true });
}

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none">
      <path d="M3 12h17m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" className="garu-nav-chevron">
      <path d="m3.5 6 4.5 4.5L12.5 6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

type MenuState = 'desktop' | 'mobile' | null;

function ProjectLinks({ onNavigate }: { readonly onNavigate: (event: ReactMouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <ul className="garu-nav-projects">
      {developments.map(({ project }) => (
        <li key={project.id} className="garu-nav-project">
          <NavLink to={'/' + project.id} onClick={onNavigate} className="garu-nav-project-link">

            <span className="garu-nav-project-copy">
              <span className="garu-nav-project-name">{project.name}</span>
              <Arrow />
            </span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const home = location.pathname === '/';
  const [openMenu, setOpenMenu] = useState<MenuState>(null);
  const [pastTop, setPastTop] = useState(() => typeof window !== 'undefined' && window.scrollY > 24);
  const desktopOpen = openMenu === 'desktop';
  const mobileOpen = openMenu === 'mobile';
  const solid = !home || pastTop || openMenu !== null;
  const desktopMenuId = useId();
  const mobileMenuId = useId();
  const desktopButtonRef = useRef<HTMLButtonElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const focusDestinationRef = useRef(false);

  // A non-sticky, one-pixel document sentinel changes state only once in either
  // direction. No layout reads or scroll-driven renders on modern browsers.
  useLayoutEffect(() => {
    if (!home) return;
    const sentinel = sentinelRef.current;
    setPastTop(window.scrollY > 24);
    if (!sentinel) return;
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry) setPastTop(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      }, { threshold: 0 });
      observer.observe(sentinel);
      return () => observer.disconnect();
    }
    const update = () => setPastTop(window.scrollY > 24);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [home]);

  useEffect(() => {
    setOpenMenu(null);
    if (!focusDestinationRef.current) return;
    focusDestinationRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('contenido-principal')?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.key]);

  useEffect(() => {
    if (!openMenu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOpenMenu(null);
      (openMenu === 'desktop' ? desktopButtonRef : mobileButtonRef).current?.focus({ preventScroll: true });
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpenMenu(null);
    };

    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', outside);
    };
  }, [openMenu]);

  // When responsive navigation swaps, browsers can blur a hidden item to body
  // before the media-query change event. Remember the last responsive focus
  // region so keyboard users keep a visible navigation target after resizing.
  useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 1024px)');
    let focusedRegion: MenuState = null;
    const trackFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('.garu-nav-desktop')) focusedRegion = 'desktop';
      else if (event.target.closest('.garu-nav-toggle, .garu-nav-panel-mobile')) focusedRegion = 'mobile';
      else focusedRegion = null;
    };
    const trackPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element) ||
          !event.target.closest('.garu-nav-desktop, .garu-nav-toggle, .garu-nav-panel-mobile')) focusedRegion = null;
    };
    const viewportChange = (event: MediaQueryListEvent) => {
      const outgoing = event.matches ? 'mobile' : 'desktop';
      const active = document.activeElement;
      const shouldRestore = focusedRegion === outgoing &&
        (active === document.body || (active instanceof Node && headerRef.current?.contains(active)));
      setOpenMenu(null);
      if (shouldRestore) {
        (event.matches ? desktopButtonRef : mobileButtonRef).current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('focusin', trackFocus);
    document.addEventListener('pointerdown', trackPointer);
    breakpoint.addEventListener('change', viewportChange);
    return () => {
      document.removeEventListener('focusin', trackFocus);
      document.removeEventListener('pointerdown', trackPointer);
      breakpoint.removeEventListener('change', viewportChange);
    };
  }, []);
  const handleLinkNavigation = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (openMenu !== null && event.detail === 0) {
      focusDestinationRef.current = true;
    }
    setOpenMenu(null);
  };

  const handleContactNavigation = () => {
    setOpenMenu(null);
    if (home && location.hash === '#contacto') {
      // Generic contact clears a contextual query in every environment.
      if (location.search) navigate('/#contacto');
      scrollToContactSection();
      return;
    }
    navigate('/#contacto');
  };

  const projectActive = developments.some(({ project }) => location.pathname === '/' + project.id);

  return (
    <>
      {home && <span ref={sentinelRef} aria-hidden="true" className="garu-nav-sentinel" />}
      <header
        ref={headerRef}
        data-navbar-home={home ? '' : undefined}
        data-solid={solid ? '' : undefined}
        data-compact={!home || pastTop ? '' : undefined}
        className="garu-nav"
        onBlur={(event) => {
          if (openMenu && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
        }}
      >
        <div className="garu-nav-bar">
          <div className="garu-nav-inner">
            <Link to="/" aria-label="Ga/Ru Desarrollos — Inicio" className="garu-nav-brand" onClick={handleLinkNavigation}>
              <img src="/brand/garu-logo-dark.svg" alt="" width={258} height={44} className="garu-nav-logo-dark" decoding="async" />
              <img src="/brand/garu-logo-light.svg" alt="" width={258} height={44} className="garu-nav-logo-light" decoding="async" />
            </Link>
            <nav aria-label="Navegación principal" className="garu-nav-desktop">
              <NavLink to="/" end className="garu-nav-link" onClick={handleLinkNavigation}>Inicio</NavLink>
              <div className="garu-nav-disclosure" onBlur={(event) => {
                if (desktopOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
              }}>
                <button
                  ref={desktopButtonRef}
                  type="button"
                  aria-expanded={desktopOpen}
                  aria-controls={desktopMenuId}
                  data-active={projectActive ? '' : undefined}
                  className="garu-nav-link garu-nav-developments"
                  onClick={() => setOpenMenu(desktopOpen ? null : 'desktop')}
                >Desarrollos <Chevron /></button>
                <div id={desktopMenuId} hidden={!desktopOpen} className="garu-nav-panel garu-nav-panel-desktop" role="group" aria-label="Desarrollos vigentes">
                  <div className="garu-nav-panel-inner"><ProjectLinks onNavigate={handleLinkNavigation} /></div>
                </div>
              </div>
              <button type="button" onClick={handleContactNavigation} className="garu-nav-contact">Contacto</button>
            </nav>
            <button
              ref={mobileButtonRef}
              type="button"
              onClick={() => setOpenMenu(mobileOpen ? null : 'mobile')}
              aria-expanded={mobileOpen}
              aria-controls={mobileMenuId}
              aria-label={mobileOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              className="garu-nav-toggle"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
                {mobileOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>
          <nav id={mobileMenuId} hidden={!mobileOpen} aria-label="Navegación móvil" className="garu-nav-panel garu-nav-panel-mobile">
            <div className="garu-nav-panel-inner">
              <NavLink to="/" end onClick={handleLinkNavigation} className="garu-nav-mobile-home">Inicio</NavLink>
              <div role="group" aria-label="Desarrollos vigentes" className="garu-nav-mobile-developments">
                <p>Desarrollos</p>
                <ProjectLinks onNavigate={handleLinkNavigation} />
              </div>
              <button type="button" onClick={handleContactNavigation} className="garu-nav-contact">Contacto <Arrow /></button>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
