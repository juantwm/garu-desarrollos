import { useLayoutEffect, type RefObject } from 'react';

interface RevealOptions {
  /** Elemento observado por IntersectionObserver (por defecto, el propio contenedor). */
  readonly observeRef?: RefObject<HTMLElement | null>;
  /** Umbral de intersección (por defecto, 0.08 para disparar de forma confiable en desktop y mobile). */
  readonly threshold?: number;
  /** Margen del viewport de observación (por defecto, '0px'). */
  readonly rootMargin?: string;
}

/**
 * Hook de revelado editorial discreto mediante `data-reveal="pending" | "entered"`.
 * - Sin IntersectionObserver o matchMedia, el contenido queda estático y visible.
 * - Con `prefers-reduced-motion: reduce`, el contenido se muestra en su estado final de inmediato.
 * - Si el bloque ya está en el viewport al montar (ej. navegación por ancla), se revela sin ocultarse.
 * - Ante foco por teclado (`focusin`), completa el estado final al instante.
 */
export function useEditorialReveal(
  containerRef: RefObject<HTMLElement | null>,
  options: RevealOptions = {},
): void {
  const { observeRef, threshold = 0.08, rootMargin = '0px' } = options;

  useLayoutEffect(() => {
    const container = containerRef.current;
    const target = observeRef?.current ?? container;
    if (!container || !target || !('IntersectionObserver' in window) || !window.matchMedia) {
      return;
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const rect = target.getBoundingClientRect();
    if (rect.height > 0 && rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      container.dataset.reveal = 'entered';
      return;
    }

    container.dataset.reveal = 'pending';

    const finish = () => {
      container.dataset.reveal = 'entered';
      observer.disconnect();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          finish();
        }
      },
      { threshold, rootMargin },
    );

    const onFocusIn = () => {
      if (container.dataset.reveal === 'pending') {
        finish();
      }
    };

    const onMotionChange = () => {
      if (motion.matches) {
        delete container.dataset.reveal;
        observer.disconnect();
      }
    };

    observer.observe(target);
    container.addEventListener('focusin', onFocusIn);
    motion.addEventListener?.('change', onMotionChange);

    return () => {
      observer.disconnect();
      container.removeEventListener('focusin', onFocusIn);
      motion.removeEventListener?.('change', onMotionChange);
      delete container.dataset.reveal;
    };
  }, [containerRef, observeRef, threshold, rootMargin]);
}
