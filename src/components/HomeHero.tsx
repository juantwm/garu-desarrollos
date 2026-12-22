import { useEffect, useRef, useState } from 'react';
import { SITE_COPY } from '../data/siteCopy';
import { scrollToContactSection } from './layout/Header';
import { getButtonClasses } from './ui/Button';
import { Eyebrow } from './ui/Eyebrow';

const { homeHero } = SITE_COPY;
const { video } = homeHero;
const portraitQuery = '(max-aspect-ratio: 4/5)';
// Keep the ridge above the title on wide screens and short phones.
const framing = [
  'size-full object-cover landscape:object-[50%_12%]',
  'max-sm:portrait:object-bottom max-sm:portrait:origin-bottom',
  'max-sm:portrait:[@media(max-height:47rem)]:scale-115',
].join(' ');

function useHeroClip() {
  const [clip, setClip] = useState<typeof video.landscape | null>(null);
  const [isPortrait, setIsPortrait] = useState(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(portraitQuery).matches);

  useEffect(() => {
    if (!window.matchMedia) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const portrait = window.matchMedia(portraitQuery);
    const selectClip = () => {
      setIsPortrait(portrait.matches);
      const selected = portrait.matches ? video.portrait : video.landscape;
      setClip(motion.matches ? selected : null);
    };

    selectClip();
    motion.addEventListener('change', selectClip);
    portrait.addEventListener('change', selectClip);
    return () => {
      motion.removeEventListener('change', selectClip);
      portrait.removeEventListener('change', selectClip);
    };
  }, []);

  return { clip, isPortrait };
}

export function HomeHero() {
  const { clip, isPortrait } = useHeroClip();
  const heroRef = useRef<HTMLElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeRef = useRef(false);
  const [posterSettled, setPosterSettled] = useState(false);
  const [active, setActive] = useState(false);
  const [startedSrc, setStartedSrc] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const showVideo = clip && clip.src === startedSrc && clip.src !== failedSrc;

  // Keep the poster mounted and give the browser a chance to paint it before
  // requesting video bytes. This avoids competition with the initial LCP.
  useEffect(() => {
    if (posterRef.current?.complete) setPosterSettled(true);
  }, []);

  useEffect(() => {
    if (!clip) {
      setStartedSrc(undefined);
      return;
    }
    if (!posterSettled || !active || clip.src === startedSrc || clip.src === failedSrc) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        if (activeRef.current && !document.hidden) setStartedSrc(clip.src);
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [clip, posterSettled, active, startedSrc, failedSrc]);

  // Native muted playback can be allowed or denied by the browser. A rejected
  // attempt leaves the poster visible; no reload or timer-based retry loop.
  function playVisible(element: HTMLVideoElement) {
    if (!activeRef.current || document.hidden || !element.paused) return;
    element.muted = true;
    void element.play().then(() => {
      if (!activeRef.current || document.hidden || videoRef.current !== element) element.pause();
    }).catch(() => {});
  }

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    let intersecting = rect.bottom > 0 && rect.top < window.innerHeight;

    const sync = () => {
      const next = intersecting && !document.hidden;
      activeRef.current = next;
      setActive(next);
      const element = videoRef.current;
      if (element) {
        if (next) playVisible(element);
        else {
          element.pause();
        }
      }
    };

    // An observer only wakes on visibility changes, never on every scroll.
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          if (!entry) return;
          intersecting = entry.isIntersecting && entry.intersectionRatio > 0;
          sync();
        }, { threshold: [0, 0.001] })
      : null;
    const fallback = () => {
      const currentRect = hero.getBoundingClientRect();
      intersecting = currentRect.bottom > 0 && currentRect.top < window.innerHeight;
      sync();
    };

    if (observer) observer.observe(hero);
    else {
      window.addEventListener('scroll', fallback, { passive: true });
      window.addEventListener('resize', fallback, { passive: true });
    }
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      activeRef.current = false;
      observer?.disconnect();
      window.removeEventListener('scroll', fallback);
      window.removeEventListener('resize', fallback);
      document.removeEventListener('visibilitychange', sync);
      videoRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (!showVideo || !videoRef.current) return;
    const element = videoRef.current;
    playVisible(element);
    return () => {
      element.pause();
    };
  }, [showVideo]);

  // Once the sequence settles (or is interrupted), never replay it on blur or preference changes.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !window.matchMedia) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => {
      if (motion.matches) hero.setAttribute('data-home-horizon-settled', '');
    };
    settle();
    motion.addEventListener('change', settle);
    return () => motion.removeEventListener('change', settle);
  }, []);

  return (
    <section
      ref={heroRef}
      data-home-horizon
      onFocusCapture={(event) => event.currentTarget.setAttribute('data-home-horizon-settled', '')}
      onAnimationEnd={(event) => {
        if (event.animationName === 'garu-horizon-point') {
          event.currentTarget.setAttribute('data-home-horizon-settled', '');
        }
      }}
      className="relative isolate flex min-h-[calc(100svh-65px)] items-end overflow-hidden bg-ink pt-24 text-paper lg:min-h-[calc(100svh-77px)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
        <picture>
          <source media={portraitQuery} srcSet={video.portrait.poster} width={640} height={1138} />
          <img
            ref={posterRef}
            src={isPortrait ? video.portrait.poster : video.landscape.poster}
            alt=""
            width={isPortrait ? 640 : 1440}
            height={isPortrait ? 1138 : 810}
            fetchPriority="high"
            onLoad={() => setPosterSettled(true)}
            onError={() => setPosterSettled(true)}
            className={framing}
          />
        </picture>
        {showVideo && (
          <video
            ref={videoRef}
            key={clip.src}
            src={clip.src}
            muted
            preload="none"
            playsInline
            loop
            onPlaying={(event) => { event.currentTarget.style.opacity = '1'; }}
            onError={() => setFailedSrc(clip.src)}
            className={framing + ' absolute inset-0'}
            style={{ opacity: 0 }}
          />
        )}
      </div>

      <div className="relative w-full">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 -top-36 bottom-0 -z-10 bg-linear-to-b from-ink/0 via-ink/65 via-[9rem] to-ink/80 lg:mask-r-from-55%"
        />
        <div className="mx-auto max-w-editorial px-5 pb-9 sm:px-6 sm:pb-14 lg:px-10 lg:pb-[clamp(3rem,9svh,7rem)]">
          <Eyebrow tone="light" className="text-paper! home-horizon-eyebrow">{homeHero.eyebrow}</Eyebrow>
          <h1 className="mt-3 max-w-[9.6em] font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.025em] sm:mt-4">
            {homeHero.titlePrefix}{' '}
            <em className="font-normal italic">{homeHero.titleEmphasis}</em>{' '}
            {homeHero.titleSuffix}
          </h1>
          <p className="home-horizon-subtitle mt-4 max-w-[54ch] text-pretty text-[15px] leading-[1.55] sm:mt-6 sm:text-[16px] sm:leading-[1.65]">
            {homeHero.subtitle}
          </p>
          <div className="home-horizon-cta mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:gap-4">
            <a
              href="#desarrollos"
              className={getButtonClasses({ variant: 'inverted' })}
            >
              {homeHero.primaryCta}
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2v12m-5-5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </a>
            <button
              type="button"
              onClick={scrollToContactSection}
              className="min-h-11 cursor-pointer border border-paper/80 px-7 py-3 text-[13px] leading-none font-semibold tracking-[0.04em] transition-colors hover:bg-paper hover:text-ink"
            >
              {homeHero.secondaryCta}
            </button>
          </div>
        </div>
      </div>

    </section>
  );
}
