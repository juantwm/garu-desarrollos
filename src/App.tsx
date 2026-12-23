import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { scrollToContactSection } from './components/layout/Header';
import { SiteLayout } from './components/layout/SiteLayout';
import { ContactSection } from './features/contact-form/ContactSection';
import { PrivacyModal } from './features/contact-form/PrivacyModal';
import { HomePage } from './pages/HomePage';
const ElPeralPage = lazy(() => import('./pages/ElPeralPage').then((module) => ({ default: module.ElPeralPage })));
const VillaBastiasPage = lazy(() => import('./pages/VillaBastiasPage').then((module) => ({ default: module.VillaBastiasPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));

function RouteLoading() {
  return (
    <div className="flex min-h-[calc(100svh-77px)] items-center justify-center bg-cream px-5 text-sm text-green" role="status" aria-live="polite">
      Cargando…
    </div>
  );
}

const projectPaths = ['/vista-alta-i', '/vista-alta-el-peral'];

interface CardActivation {
  homeKey: string;
  projectPath: string;
  offsetTop: number;
  restoreFocus: boolean;
}

interface CardReturnPoint extends CardActivation {
  destinationKey: string;
}

function rememberCardReturn(points: Map<string, CardReturnPoint>, point: CardReturnPoint) {
  points.delete(point.homeKey);
  points.set(point.homeKey, point);
  if (points.size > 8) {
    const oldest = points.keys().next();
    if (!oldest.done) points.delete(oldest.value);
  }
}

function restoreCardPosition(point: CardActivation) {
  let finalFocusFrame = 0;
  const isCurrentHome = () => window.location.pathname === '/' && (window.history.state?.key ?? 'default') === point.homeKey;

  // Native history can apply its fragment scroll/focus after React's commit.
  const frame = window.requestAnimationFrame(() => {
    if (!isCurrentHome()) return;
    const link = document.querySelector<HTMLAnchorElement>(
      '#desarrollos a.home-developments__project[href="' + point.projectPath + '"]',
    );
    if (!link) return;

    const rect = link.getBoundingClientRect();
    const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    const visibleHeight = Math.min(44, rect.height);
    // Keyboard return keeps the card top in view; pointer return preserves the
    // original offset unless too little of the card would remain visible.
    const minTop = point.restoreFocus ? headerBottom + 8 : headerBottom + 8 + visibleHeight - rect.height;
    const maxTop = Math.max(minTop, window.innerHeight - 8 - (point.restoreFocus ? rect.height : visibleHeight));
    const desiredTop = Math.max(minTop, Math.min(point.offsetTop, maxTop));
    const scrollDelta = rect.top - desiredTop;
    if (Math.abs(scrollDelta) > 2) {
      window.scrollTo({ top: window.scrollY + scrollDelta, behavior: 'instant' });
    }

    function restoreFocus() {
      if (!isCurrentHome() || !link?.isConnected) return;
      const active = document.activeElement;
      if (point.restoreFocus && (active === document.body || active === document.documentElement || active === link.closest('#desarrollos'))) {
        link.focus({ preventScroll: true });
      }
    }
    restoreFocus();
    if (point.restoreFocus) finalFocusFrame = window.requestAnimationFrame(restoreFocus);
  });

  return () => {
    window.cancelAnimationFrame(frame);
    window.cancelAnimationFrame(finalFocusFrame);
  };
}
function ScrollManager() {
  const { pathname, hash, search, key } = useLocation();
  const navigationType = useNavigationType();
  const localPreviewNavigation =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    window.location.port === '5178' &&
    ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname);
  const previousEntry = useRef({ pathname, hash, key });
  const previousScroll = useRef<(typeof previousEntry.current & { search: string }) | null>(null);
  const restoredKey = useRef<string | null>(null);
  const pendingCard = useRef<CardActivation | null>(null);
  const cardReturns = useRef(new Map<string, CardReturnPoint>());

  // Only a matching project history entry can restore a Home card.
  useLayoutEffect(() => {
    const from = previousEntry.current;
    previousEntry.current = { pathname, hash, key };
    if (from.key === key && from.pathname === pathname && from.hash === hash) return;
    restoredKey.current = null;

    const activation = pendingCard.current;
    pendingCard.current = null;
    if (
      activation &&
      activation.homeKey === from.key &&
      pathname === activation.projectPath &&
      navigationType === 'PUSH'
    ) {
      rememberCardReturn(cardReturns.current, { ...activation, destinationKey: key });
    }

    if (navigationType !== 'POP' || pathname !== '/') {
      return;
    }

    const point = cardReturns.current.get(key);
    if (!point || point.projectPath !== from.pathname || point.destinationKey !== from.key) return;

    restoredKey.current = key;
    return restoreCardPosition(point);
  }, [pathname, hash, key, navigationType]);

  useEffect(() => {
    const from = previousScroll.current;
    previousScroll.current = { pathname, hash, key, search };
    // A genuine query-only change must not move focus or scroll. The same URL can be activated again.
    if (
      from?.key !== key && from?.pathname === pathname &&
      from.hash === hash && from.search !== search
    ) {
      return undefined;
    }

    if (restoredKey.current === key) return undefined;

    if (hash === '#contacto') {
      const frame = window.requestAnimationFrame(() => {
        scrollToContactSection();
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const isDevelopmentsAnchor = pathname === '/' && hash === '#desarrollos';
    const isHomeAnchor = pathname === '/' && ['#desarrollos', '#nuestra-desarrolladora', '#del-camino-a-la-parcela', '#momentos-compartidos'].includes(hash);
    const isProjectPlanAnchor = projectPaths.includes(pathname) && hash === '#plano-' + pathname.slice(1);
    if (isHomeAnchor || (localPreviewNavigation && isProjectPlanAnchor)) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        const frame = window.requestAnimationFrame(() => {
          const margin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
          // Native scrolling may already have reached an in-page link.
          if (Math.abs(target.getBoundingClientRect().top - margin) > 2) {
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
          if (isDevelopmentsAnchor) {
            target.focus({ preventScroll: true });
          }
        });
        return () => window.cancelAnimationFrame(frame);
      }
      // A direct local project hash may arrive before its route chunk has
      // mounted. Preserve the anchor, without polling or changing Home.
      if (isProjectPlanAnchor && typeof MutationObserver !== 'undefined') {
        const main = document.getElementById('contenido-principal');
        if (main) {
          let frame = 0;
          const observer = new MutationObserver(() => {
            const delayedTarget = document.getElementById(hash.slice(1));
            if (!delayedTarget) return;
            observer.disconnect();
            frame = window.requestAnimationFrame(() => {
              delayedTarget.scrollIntoView({ block: 'start', behavior: 'instant' });
            });
          });
          observer.observe(main, { childList: true, subtree: true });
          // Also check after registration in case the route just committed.
          if (document.getElementById(hash.slice(1))) {
            observer.disconnect();
            frame = window.requestAnimationFrame(() => {
              document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' });
            });
          }
          return () => {
            observer.disconnect();
            window.cancelAnimationFrame(frame);
          };
        }
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [pathname, hash, key, search, navigationType, localPreviewNavigation]);

  useEffect(() => {
    if (pathname !== '/') return;

    const developments = document.getElementById('desarrollos');
    if (!developments) return;

    const rememberCard = (event: MouseEvent) => {
      if (
        event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        !(event.target instanceof Element)
      ) return;

      const link = event.target.closest<HTMLAnchorElement>('a.home-developments__project[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const projectPath = link.getAttribute('href');
      if (!projectPath || !projectPaths.includes(projectPath)) return;
      const activation = {
        homeKey: key,
        projectPath,
        offsetTop: link.getBoundingClientRect().top,
        restoreFocus: event.detail === 0,
      };
      pendingCard.current = activation;

    };

    // Observe at the end of bubbling, after React Router's link handler has
    // issued a real push. A microtask from capture can precede that handler.
    function confirmCardPush() {
      const activation = pendingCard.current;
      if (!activation || activation.homeKey !== key) return;
      const destinationKey = window.history.state?.key;
      if (window.location.pathname === activation.projectPath && typeof destinationKey === 'string' && destinationKey !== key) {
        rememberCardReturn(cardReturns.current, { ...activation, destinationKey });
      } else {
        pendingCard.current = null;
      }
    }

    let cancelRapidReturn: (() => void) | undefined;
    function onRapidReturn() {
      const activation = pendingCard.current;
      const homeKey = window.history.state?.key ?? 'default';
      if (!activation || window.location.pathname !== '/' || homeKey !== activation.homeKey) return;
      // Before a deferred destination commit, Home remains mounted and
      // useLocation() may never change away from this history entry.
      const point = cardReturns.current.get(homeKey);
      if (!point || point.projectPath !== activation.projectPath || previousEntry.current.key !== homeKey ||
          previousEntry.current.pathname !== '/') return;
      pendingCard.current = null;
      restoredKey.current = homeKey;
      cancelRapidReturn?.();
      cancelRapidReturn = restoreCardPosition(point);
    }

    // Only observe eligible activations. React Router and native links still own navigation.
    developments.addEventListener('click', rememberCard, { capture: true, passive: true });
    window.addEventListener('click', confirmCardPush, { passive: true });
    window.addEventListener('popstate', onRapidReturn);
    return () => {
      developments.removeEventListener('click', rememberCard, true);
      window.removeEventListener('click', confirmCardPush);
      window.removeEventListener('popstate', onRapidReturn);
      cancelRapidReturn?.();
    };
  }, [pathname, key]);

  return null;
}

export function App() {
  const [isFooterPrivacyOpen, setIsFooterPrivacyOpen] = useState(false);

  return (
    <SiteLayout onOpenPrivacy={() => setIsFooterPrivacyOpen(true)}>
      <ScrollManager />
      <Routes>
        <Route
          path="/"
          element={<HomePage contactSection={<ContactSection />} />}
        />
        <Route
          path="/vista-alta-i"
          element={<Suspense fallback={<RouteLoading />}><VillaBastiasPage /></Suspense>}
        />
        <Route
          path="/vista-alta-el-peral"
          element={<Suspense fallback={<RouteLoading />}><ElPeralPage /></Suspense>}
        />
        <Route path="*" element={<Suspense fallback={<RouteLoading />}><NotFoundPage /></Suspense>} />
      </Routes>
      <PrivacyModal
        isOpen={isFooterPrivacyOpen}
        onClose={() => setIsFooterPrivacyOpen(false)}
      />
    </SiteLayout>
  );
}

export default App;
