import { useId, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS_LIST } from '../data/projects';
import { useEditorialReveal } from '../lib/useEditorialReveal';
import './HomeDevelopments.css';

type HomeDevelopment = (typeof PROJECTS_LIST)[number];

function DevelopmentCard({ project }: { readonly project: HomeDevelopment }) {
  const isPeral = project.id === 'vista-alta-el-peral';
  const photo = isPeral
    ? { src: '/developments/vista-alta-el-peral-home.webp', alt: 'Vista aérea de Vista Alta El Peral, con terrenos cultivados y caminos arbolados.' }
    : { src: '/developments/villa-bastias-home.webp', alt: 'Vista aérea del terreno de Vista Alta Villa Bastías, con la cordillera al fondo.' };
  const photoVariant = (width: number) => photo.src.replace('.webp', '-' + width + '.webp');
  const sourceSet = [400, 640, 960, 1280, 1440].map(width => photoVariant(width) + ' ' + width + 'w').join(', ');
  const prefix = 'Vista Alta ';
  const hasPrefix = project.name.startsWith(prefix);

  return (
    <Link to={'/' + project.id} className="home-developments__project">
      <div className="home-developments__photo">
        <img src={photoVariant(960)} srcSet={sourceSet} sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 41vw" alt={photo.alt} width={1440} height={1080} loading="lazy" decoding="async" />
        <span className="home-developments__shutter" aria-hidden="true" />
        <span className="home-developments__shutter home-developments__shutter--end" aria-hidden="true" />
      </div>
      <div className="home-developments__project-copy">
        <p className="home-developments__location">{project.location}</p>
        <h3>{hasPrefix ? <><span>Vista Alta</span>{' '}{project.name.slice(prefix.length)}</> : project.name}</h3>
        <span className="home-developments__cta">
          Conocer el desarrollo
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M2 12h19m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.5" /></svg>
        </span>
      </div>
    </Link>
  );
}

const desktopQuery = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';

export function HomeDevelopments() {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const mastRef = useRef<HTMLDivElement>(null);
  const spreadRef = useRef<HTMLDivElement>(null);
  useEditorialReveal(mastRef);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const mast = mastRef.current;
    const spread = spreadRef.current;
    const firstPhoto = spread?.querySelector('.home-developments__photo');
    if (!section || !mast || !spread || !firstPhoto || !window.matchMedia ||
        !window.CSS?.supports('clip-path', 'polygon(0 0,100% 0,100% 100%)')) return;

    const preference = window.matchMedia(desktopQuery);
    let frame = 0;
    let near = typeof IntersectionObserver === 'undefined';
    let dirty = true;
    let start = 0;
    let end = 0;
    let valid = false;
    let last = -1;
    let disposed = false;
    const clamp = (value: number) => Math.min(1, Math.max(0, value));

    function measure() {
      dirty = false;
      const top = firstPhoto!.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      start = Math.max(0, top - window.innerHeight * 0.78);
      end = Math.min(maxScroll, Math.max(start + 140, top - Math.min(72, window.innerHeight * 0.1)));
      valid = end > start + 1;
      last = -1;
    }

    function paint() {
      frame = 0;
      if (disposed) return;
      if (!preference.matches) {
        spread!.removeAttribute('data-motion');
        spread!.removeAttribute('data-near');
        spread!.style.setProperty('--open', '1');
        return;
      }
      if (dirty) measure();
      const t = valid ? clamp((window.scrollY - start) / (end - start)) : 1;
      const progress = t * t * (3 - 2 * t);
      if (Math.abs(last - progress) < 0.0001 && progress !== 0 && progress !== 1) return;
      if (progress === last) return;
      last = progress;
      spread!.style.setProperty('--open', progress.toFixed(4));
      spread!.toggleAttribute('data-motion', valid);
      spread!.toggleAttribute('data-near', valid && near && progress > 0 && progress < 1);
    }

    function queue() {
      if (!disposed && !frame) frame = window.requestAnimationFrame(paint);
    }
    function invalidate() {
      dirty = true;
      queue();
    }
    function onScroll() {
      if (near && preference.matches) queue();
    }
    const proximity = typeof IntersectionObserver === 'undefined' ? null
      : new IntersectionObserver(([entry]) => {
          near = Boolean(entry?.isIntersecting);
          if (near) invalidate();
          else {
            spread.removeAttribute('data-near');
            if (frame) window.cancelAnimationFrame(frame);
            frame = 0;
          }
        }, { rootMargin: '260px' });
    proximity?.observe(spread);

    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(invalidate);
    resize?.observe(mast);
    resize?.observe(spread);
    // The hero and any preceding content can change the absolute start without resizing the spread.
    let sibling = section.previousElementSibling;
    while (sibling) {
      resize?.observe(sibling);
      sibling = sibling.previousElementSibling;
    }
    const header = document.querySelector('header');
    if (header) resize?.observe(header);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    preference.addEventListener('change', invalidate);
    void document.fonts?.ready.then(() => { if (!disposed) invalidate(); });
    paint();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      proximity?.disconnect();
      resize?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', invalidate);
      preference.removeEventListener('change', invalidate);
      spread.removeAttribute('data-motion');
      spread.removeAttribute('data-near');
      spread.style.removeProperty('--open');
    };
  }, []);

  return (
    <section id="desarrollos" ref={sectionRef} tabIndex={-1} aria-labelledby={headingId} className="home-developments">
      <div className="home-developments__mast" ref={mastRef}>
        <p className="home-developments__eyebrow">Desarrollos vigentes</p>
        <h2 id={headingId}>Dos loteos <em>en Tupungato</em></h2>
        <p className="home-developments__description">Explorá los planos de cada desarrollo y conocé las superficies de sus parcelas.</p>
      </div>
      <div className="home-developments__spread" ref={spreadRef}>
        {PROJECTS_LIST.map((project) => <DevelopmentCard key={project.id} project={project} />)}
      </div>
    </section>
  );
}
