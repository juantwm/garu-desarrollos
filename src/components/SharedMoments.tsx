import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import './SharedMoments.css';

const photos = [
  { id: '05', width: 2000, height: 1336, label: 'Grupo en el terreno', alt: 'Cinco personas sostienen un cartel de Vista Alta al aire libre, con las montañas al fondo.', motion: [-19,-9,-5,0,-18,-17,6] },
  { id: '06', width: 1315, height: 2000, label: 'Retrato con el cartel de Vista Alta', alt: 'Dos mujeres abrazadas sostienen un cartel de Vista Alta en el terreno.', motion: [23,13,6,.07,24,-12,4] },
  { id: '04', width: 2000, height: 1239, label: 'Retrato de grupo en el encuentro', alt: 'Un grupo posa frente al fondo de Vista Alta; una mujer sostiene a un niño.', motion: [10,-17,3,.025,14,-22,5] },
  { id: '01', width: 1623, height: 2000, label: 'Retrato de dos asistentes', alt: 'Dos hombres posan ante el fondo de Ga/Ru; uno sostiene una botella.', motion: [-28,17,-7,.045,-22,9,3] },
  { id: '02', width: 1613, height: 2000, label: 'Retrato con botella', alt: 'Una mujer y un hombre sonríen frente al fondo de Vista Alta; él sostiene una botella.', motion: [18,24,5,.10,18,25,2] },
  { id: '03', width: 1598, height: 2000, label: 'Retrato ante el fondo de Vista Alta', alt: 'Una mujer y un hombre posan juntos frente al fondo de Ga/Ru y Vista Alta.', motion: [-9,27,-3,.12,-18,24,1] },
] as const;

type Photo = (typeof photos)[number];
const url = (photo: Photo) => '/institutional/momentos/garu-galeria-' + photo.id + '.webp';
// The original 2000px image is reserved for the full-size viewer.  The
// print candidates use the same composition and aspect ratio at display sizes.
const printVariant = (photo: Photo, width: number) => url(photo).replace('.webp', '-' + width + '.webp');
const printSourceSet = (photo: Photo) => [400, 640, 960, 1280].map(width => printVariant(photo, width) + ' ' + width + 'w').join(', ');
const printSizes: Record<Photo['id'], string> = {
  '05': '(max-width: 620px) calc(62vw - 37px), (max-width: 820px) 36vw, 355px',
  '06': '(max-width: 620px) calc(38vw - 23px), (max-width: 820px) 25vw, 240px',
  '04': '(max-width: 620px) calc(55vw - 33px), (max-width: 820px) 32vw, 315px',
  '01': '(max-width: 620px) calc(45vw - 27px), (max-width: 820px) 21vw, 205px',
  '02': '(max-width: 620px) calc(55vw - 33px), (max-width: 820px) 25vw, 245px',
  '03': '(max-width: 620px) calc(45vw - 27px), (max-width: 820px) 25vw, 240px',
};
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (t: number) => t*t*(3-2*t);
type MobileMotion = { start: number; end: number; left: number; right: number; top: number; bottom: number; width: number; height: number };
type Card = { el: HTMLElement; dx: number; dy: number; scale: number; rot: number; delay: number; arcX: number; arcY: number; z: number; mobile?: MobileMotion };
const bounded = (value: number, min: number, max: number) => min <= max ? Math.max(min, Math.min(max, value)) : (min + max) / 2;

export function SharedMoments() {
  const headingId = useId();
  const fieldId = useId();
  const eventId = useId();
  const dialogId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const originRef = useRef<HTMLAnchorElement | null>(null);
  const flightRef = useRef<DOMRect | null>(null);
  const [selected, setSelected] = useState<Photo | null>(null);
  const [imageError, setImageError] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current, layout = layoutRef.current, stage = stageRef.current, dialog = dialogRef.current;
    if (!section || !layout || !stage || !dialog || !window.matchMedia || !('IntersectionObserver' in window)) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-width: 820px)');
    const small = matchMedia('(max-width: 620px)');
    const prints = Array.from(stage.querySelectorAll<HTMLElement>('[data-photo]')).flatMap(el => {
      const photo = photos.find(item => item.id === el.dataset.photo);
      return photo ? [{el, values: photo.motion}] : [];
    });
    const header = document.querySelector('header');
    let frame = 0, focusFrame = 0, near = false, dirty = true, last = -1, disposed = false, keyboardFocused = false;
    let geometry: { start: number; end: number; cards: Card[] } | null = null;
    const resetTransforms = () => {
      stage.removeAttribute('data-unfolding');
      for (const {el} of prints) {
        el.style.removeProperty('transform'); el.style.removeProperty('will-change'); el.style.removeProperty('z-index');
      }
      last = -1;
    };

    function measure() {
      if (!section || !layout || !stage) return;
      resetTransforms();
      const viewport = window.innerHeight;
      const headerHeight = Math.round(header?.getBoundingClientRect().height ?? 0);
      section.style.setProperty('--moments-top', headerHeight + 'px');
      const pin = !compact.matches && !reduced.matches && layout.offsetHeight <= viewport - headerHeight + 1;
      section.toggleAttribute('data-pin', pin);
      const scroll = window.scrollY, box = stage.getBoundingClientRect(), outer = section.getBoundingClientRect();
      const cx = box.width * .5;
      const cy = small.matches ? Math.min(box.height * .5, viewport * .35) : box.height * .49;
      const pileWidth = small.matches ? Math.min(158, box.width * .45) : Math.min(220, box.width * .29);
      const offsetScale = small.matches ? .68 : 1;
      const stickyStart = outer.top + scroll - headerHeight;
      // At handset sizes each collection unfolds inside its own panel. This
      // preserves the editorial labels and avoids crossing another collection.
      const mobilePlanes = small.matches ? Array.from(stage.querySelectorAll<HTMLElement>('.plane')).map(el => {
        const rect = el.getBoundingClientRect();
        const label = el.querySelector('.key')!.getBoundingClientRect();
        const top = label.bottom + 6;
        return {
          el, left: rect.left + 5, right: rect.right - 5, top, bottom: rect.bottom - 5,
          start: rect.top + scroll - viewport * .78,
          end: rect.top + scroll - viewport * .15,
        };
      }) : [];
      geometry = {
        start: mobilePlanes.length ? Math.min(...mobilePlanes.map(plane => plane.start)) : pin ? stickyStart - viewport * .55 : box.top + scroll - viewport * .66,
        end: mobilePlanes.length ? Math.max(...mobilePlanes.map(plane => plane.end)) : pin ? stickyStart + section.offsetHeight - layout.offsetHeight - 54 : box.top + scroll - viewport * .02,
        cards: prints.map(({el, values}) => {
          const r = el.getBoundingClientRect();
          const [ox, oy, rot, delay, arcX, arcY, z] = values;
          const plane = mobilePlanes.find(item => item.el === el.parentElement);
          const centerX = r.left + r.width/2, centerY = r.top + r.height/2;
          const targetX = plane ? (plane.left + plane.right) / 2 : box.left + cx;
          const targetY = plane ? (plane.top + plane.bottom) / 2 : box.top + cy;
          return { el, dx: targetX-centerX+ox*offsetScale,
            dy: targetY-centerY+oy*offsetScale,
            scale: Math.min(1, pileWidth/r.width)*(1-(6-z)*.016),
            rot, delay, arcX: arcX*offsetScale, arcY: arcY*offsetScale, z,
            mobile: plane ? {
              start: plane.start, end: plane.end,
              left: plane.left-centerX, right: plane.right-centerX,
              top: plane.top-centerY, bottom: plane.bottom-centerY,
              width: r.width, height: r.height,
            } : undefined };
        }),
      };
      dirty = false;
    }

    function render() {
      frame = 0;
      if (disposed || !stage || !dialog || !section) return;
      if (reduced.matches) { resetTransforms(); section.removeAttribute('data-pin'); return; }
      if (!near || dialog.open) return;
      if (dirty || !geometry) measure();
      if (keyboardFocused) { resetTransforms(); return; }
      if (!geometry) return;
      const p = clamp((window.scrollY-geometry.start)/Math.max(1,geometry.end-geometry.start));
      if (p === last) return;
      last = p;
      stage.toggleAttribute('data-unfolding', p < 1);
      stage.dataset.progress = p.toFixed(3);
      for (const c of geometry.cards) {
        // The approved three-stage choreography is fully reversible and scroll-driven.
        const progress = c.mobile ? clamp((window.scrollY-c.mobile.start)/Math.max(1,c.mobile.end-c.mobile.start)) : p;
        const raw = clamp((progress-.20-c.delay)/(.65-c.delay));
        const spread = .92*smooth(raw)+.08*smooth(clamp((progress-.85)/.15));
        const curve = Math.sin(Math.PI*smooth(raw));
        if (progress >= 1) {
          c.el.style.removeProperty('transform'); c.el.style.removeProperty('will-change'); c.el.style.removeProperty('z-index');
        } else {
          let x = c.dx*(1-spread)+c.arcX*curve;
          let dy = c.dy*(1-spread)+c.arcY*curve;
          const scale = c.scale+(1-c.scale)*spread;
          if (c.mobile) {
            // Clamp the rotated print's bounding box, not just its center,
            // using cached geometry; no per-frame layout reads or clipping.
            const angle = c.rot*(1-spread)*Math.PI/180;
            const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
            const halfW = (c.mobile.width*cos+c.mobile.height*sin)*scale/2;
            const halfH = (c.mobile.width*sin+c.mobile.height*cos)*scale/2;
            x = bounded(x,c.mobile.left+halfW,c.mobile.right-halfW);
            dy = bounded(dy,c.mobile.top+halfH,c.mobile.bottom-halfH);
          }
          c.el.style.zIndex = String(c.z);
          c.el.style.transform = 'translate3d('+x.toFixed(2)+'px,'+dy.toFixed(2)+'px,0) rotate('+(c.rot*(1-spread)).toFixed(3)+'deg) scale('+scale.toFixed(4)+')';
          if (progress > .2) c.el.style.willChange = 'transform'; else c.el.style.removeProperty('will-change');
        }
      }
    }
    function queue() { if (!disposed && !frame && near && !reduced.matches && !dialog?.open) frame = requestAnimationFrame(render); }
    function invalidate() { dirty = true; last = -1; queue(); }
    function onPreferenceChange() {
      resetTransforms();
      section?.removeAttribute('data-pin');
      dirty = true;
      if (!reduced.matches) { measure(); queue(); }
    }
    const observer = new IntersectionObserver(([entry]) => {
      near = Boolean(entry?.isIntersecting);
      if (near) {
        // Motion groups all six prints in one pile, so have their small
        // derivatives ready near the start. The static layout can stay lazy.
        if (!reduced.matches) stage.querySelectorAll('img').forEach(image => { if (!image.complete) image.loading = 'eager'; });
        invalidate();
      } else {
        cancelAnimationFrame(frame); frame = 0;
        prints.forEach(({el}) => el.style.removeProperty('will-change'));
      }
    }, {rootMargin: '280px 0px'});
    observer.observe(section);
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(invalidate) : null;
    resize?.observe(stage); resize?.observe(layout);
    if (header) resize?.observe(header);
    // Previous sections can shift when fonts or media load.
    let sibling = section.previousElementSibling;
    while (sibling) { resize?.observe(sibling); sibling = sibling.previousElementSibling; }
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches(':focus-visible')) {
        keyboardFocused = true; resetTransforms();
      }
    };
    const onBlur = () => {
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(() => {
        if (!stage.contains(document.activeElement)) { keyboardFocused = false; invalidate(); }
      });
    };
    const rect = section.getBoundingClientRect();
    near = rect.top < innerHeight + 280 && rect.bottom > -280;
    if (!reduced.matches) { measure(); if (near) render(); }
    window.addEventListener('scroll', queue, {passive:true});
    window.addEventListener('resize', invalidate, {passive:true});
    compact.addEventListener('change', onPreferenceChange);
    small.addEventListener('change', onPreferenceChange);
    reduced.addEventListener('change', onPreferenceChange);
    stage.addEventListener('focusin', onFocus); stage.addEventListener('focusout', onBlur);
    dialog.addEventListener('close', invalidate);
    document.fonts?.ready.then(() => { if (!disposed) invalidate(); });
    return () => {
      disposed = true; cancelAnimationFrame(frame); cancelAnimationFrame(focusFrame);
      observer.disconnect(); resize?.disconnect();
      window.removeEventListener('scroll', queue); window.removeEventListener('resize', invalidate);
      compact.removeEventListener('change', onPreferenceChange); small.removeEventListener('change', onPreferenceChange);
      reduced.removeEventListener('change', onPreferenceChange);
      stage.removeEventListener('focusin', onFocus); stage.removeEventListener('focusout', onBlur);
      dialog.removeEventListener('close', invalidate);
      section.removeAttribute('data-pin'); section.style.removeProperty('--moments-top'); resetTransforms();
    };
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current, image = imageRef.current, first = flightRef.current;
    if (!selected || !dialog || !image || typeof dialog.showModal !== 'function') return;
    if (!dialog.open) dialog.showModal();
    if (!first || !image.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = image.getBoundingClientRect();
    if (!target.width || !target.height) return;
    const x = first.x + first.width / 2 - target.x - target.width / 2;
    const y = first.y + first.height / 2 - target.y - target.height / 2;
    const scale = Math.min(first.width / target.width, first.height / target.height, 1);
    const flight = image.animate([
      { transform: 'translate('+x+'px,'+y+'px) scale('+scale+')' },
      { transform: 'translate(0,0) scale(1)' },
    ], {duration:340,easing:'cubic-bezier(.16,1,.3,1)'});
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => { if (reduced.matches) flight.cancel(); };
    reduced.addEventListener('change', stop);
    return () => { flight.cancel(); reduced.removeEventListener('change', stop); };
  }, [selected]);

  function openPhoto(event: MouseEvent<HTMLAnchorElement>, photo: Photo) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 ||
        typeof dialogRef.current?.showModal !== 'function') return;
    event.preventDefault();
    originRef.current = event.currentTarget;
    flightRef.current = event.currentTarget.querySelector('img')?.getBoundingClientRect() ?? null;
    setImageError(false); setSelected(photo);
  }
  function closePhoto() {
    setSelected(null); flightRef.current = null;
    originRef.current?.focus({preventScroll:true}); originRef.current = null;
  }
  function print(photo: Photo) {
    return (
      <div key={photo.id} className={'print print--'+photo.id} data-photo={photo.id}>
        <a className="print-link" href={url(photo)} aria-haspopup="dialog" aria-label={'Ampliar: '+photo.label} onClick={event => openPhoto(event,photo)}>
          <img src={printVariant(photo, 640)} srcSet={printSourceSet(photo)} sizes={printSizes[photo.id]} width={photo.width} height={photo.height} style={{ aspectRatio: photo.width + " / " + photo.height }} alt={photo.alt} loading="lazy" decoding="async" />
          <span className="look" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 16 16"><path d="M4 8h8M8 4v8" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg></span>
        </a>
      </div>
    );
  }

  return (
    <section id="momentos-compartidos" className="shared-moments exhibition" ref={sectionRef} aria-labelledby={headingId}>
      <div className="frame main" ref={layoutRef}>
        <div className="copy">
          <h2 id={headingId}><span>Cada terreno,</span>{' '}<span>una historia</span>{' '}<span>que comienza.</span></h2>
          <p className="form-name">Momentos compartidos</p>
          <p className="intro">Acompañamos a quienes dan el primer paso hacia su lugar propio.</p>
          <p className="guide"><svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.9" stroke="currentColor" strokeWidth="1.2"/><path d="m11 11 4 4M4.7 7h4.6M7 4.7v4.6" stroke="currentColor" strokeWidth="1.2"/></svg>Elegí una foto para verla de cerca.</p>
        </div>
        <div className="stage" ref={stageRef} role="region" aria-label="Galería de momentos compartidos">
          <section className="plane plane--field" aria-labelledby={fieldId}>
            <h3 id={fieldId} className="key key--field">En el terreno</h3>
            {photos.slice(0,2).map(print)}
          </section>
          <section className="plane plane--gathering" aria-labelledby={eventId}>
            <h3 id={eventId} className="key key--gathering">En el encuentro</h3>
            {photos.slice(2).map(print)}
          </section>
        </div>
      </div>
      <dialog className="viewer" ref={dialogRef} aria-labelledby={dialogId} onClose={closePhoto}>
        <div className="viewer-top">
          <h3 className="sr-only" id={dialogId}>{selected?.label ?? 'Foto ampliada'}</h3>
          <form method="dialog"><button className="close" autoFocus aria-label="Cerrar foto y volver a la galería">Volver <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.4"/></svg></button></form>
        </div>
        {selected && <img ref={imageRef} className="viewer-image" width={selected.width} height={selected.height} alt={selected.alt} src={url(selected)} hidden={imageError} onError={() => setImageError(true)} />}
        {imageError && <p className="viewer-error">No se pudo abrir la foto. Podés volver a la galería.</p>}
      </dialog>
    </section>
  );
}
