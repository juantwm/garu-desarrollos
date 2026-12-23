import { useId, useLayoutEffect, useRef, type CSSProperties } from 'react';
import type {
  DevelopmentGalleryData,
  DevelopmentLocationData,
  DevelopmentOverviewData,
  DevelopmentServiceDiagram,
} from '../../data/projects/developmentEditorial';
import './DevelopmentSections.css';
function ServiceIllustration({ diagram }: { readonly diagram: DevelopmentServiceDiagram }) {
  return (
    <svg className="development-info__diagram" viewBox="0 0 144 80" aria-hidden="true" focusable="false" fill="none" stroke="currentColor">
      {diagram === 'water' ? <>
        <path pathLength="1" d="M14 47 48 27Q53 24 58 27L84 42Q89 45 94 42L126 24" />
        <path pathLength="1" d="M20 57 53 37 80 53Q89 58 98 52L132 32" />
        <path pathLength="1" d="M57 27V10M65 31V13M57 10Q61 6 65 13M126 24Q135 23 132 32" />
        <path pathLength="1" d="M77 50 77 65 101 78M87 55 87 61 107 73M101 78Q108 79 107 73" />
        <ellipse pathLength="1" cx="17" cy="52" rx="5" ry="7" transform="rotate(-29 17 52)" />
        <path pathLength="1" d="M39 32 45 42M43 30 49 40M106 35 112 45M110 33 116 43" />
      </> : diagram === 'electricity' ? <>
        <path pathLength="1" d="M26 69V18M30 67V17M18 22 38 18M18 25 38 21M23 21V17M33 19V15" />
        <path pathLength="1" d="M70 51V10M73 50V10M63 14 80 11M63 16 80 13M67 13V10M76 11V8" />
        <path pathLength="1" d="M114 35V6M116 34V6M109 9 122 7M109 11 122 9M112 8V5M119 7V4" />
        <path pathLength="1" d="M23 17Q46 33 67 10Q90 23 112 5M33 15Q53 29 76 8Q97 20 119 4" />
        <path pathLength="1" d="M8 76 134 27M23 72 37 72M67 53 80 53M110 37 122 37" />
      </> : <>
        <path pathLength="1" d="M10 46 86 3 96 9 20 52Z" />
        <path pathLength="1" d="M20 52V60L31 66 44 68 55 74V79L10 55V46" />
        <path pathLength="1" d="M96 9V17L107 23 120 25 131 31V36L55 79" />
        <path pathLength="1" d="M20 60 96 17M31 66 107 23M44 68 120 25M55 74 131 31" />
        <path pathLength="1" d="M49 24 59 30M49 32 59 38M73 46 83 51M98 32 109 37" />
      </>}
    </svg>
  );
}


/** Información relacionada en un único bloque; no depende de disponer de fotos. */
export function DevelopmentOverview({ data }: { readonly data: DevelopmentOverviewData }) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const registerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const register = registerRef.current;
    if (!section || !register || !('IntersectionObserver' in window) || !window.matchMedia) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    // Content is static by default. Only opt into the reveal when supported.
    section.dataset.reveal = 'pending';
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        section.dataset.reveal = 'entered';
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(register);
    const onMotionChange = () => {
      if (motion.matches) {
        delete section.dataset.reveal;
        observer.disconnect();
      }
    };
    motion.addEventListener('change', onMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
      delete section.dataset.reveal;
    };
  }, []);

  return (
    <section className="development-info" ref={sectionRef} aria-labelledby={headingId}>
      <div className="development-wrap">
        <div className="development-info__intro">
          <h2 className="development-title" id={headingId}>{data.title}</h2>
          <p className="development-body">{data.description}</p>
        </div>
        <div className="development-info__register" ref={registerRef}>
          <div className="development-info__heading">
            <h3>{data.infrastructureTitle}</h3>
            <p className="development-body">{data.infrastructureDescription}</p>
          </div>
          <ul className="development-info__services">
            {data.services.map((service) => (
              <li className="development-info__service" key={service.diagram}>
                <ServiceIllustration diagram={service.diagram} />
                <h4>{service.name}</h4>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Con 0 imágenes no se monta ninguna galería; 1, 2 o N conservan su composición. */
export function DevelopmentGallery({ data, anchorId }: {
  readonly data: DevelopmentGalleryData;
  readonly anchorId: string;
}) {
  const headingId = useId();
  const photos = [...new Map(data.photos.map((photo) => [photo.src, photo])).values()];
  if (photos.length === 0) return null;

  const columns = photos.length <= 3
    ? photos.map((photo) => `minmax(0, ${photo.width / photo.height}fr)`).join(' ')
    : undefined;

  return (
    <section className="development-gallery" id={anchorId} tabIndex={-1} aria-labelledby={headingId}>
      <div className="development-wrap">
        <div className="development-gallery__heading">
          <h2 className="development-title" id={headingId}>{data.title}</h2>
          <p className="development-body">{data.description}</p>
        </div>
        <div className="development-gallery__grid" data-photo-count={Math.min(photos.length, 3)} style={{ '--development-photo-columns': columns } as CSSProperties}>
          {photos.map((photo) => (
            <figure className="development-gallery__photo" key={photo.src}>
              <img src={photo.src} srcSet={photo.srcSet} sizes={photo.sizes} alt={photo.alt}
                width={photo.width} height={photo.height} loading="lazy" decoding="async" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DevelopmentLocation({ data, anchorId }: {
  readonly data: DevelopmentLocationData;
  readonly anchorId: string;
}) {
  const headingId = useId();
  return (
    <section className="development-location" id={anchorId} tabIndex={-1} aria-labelledby={headingId}>
      <div className="development-wrap development-location__inner">
        <div>
          <h2 className="development-title" id={headingId}>{data.title}</h2>
          <p className="development-body">{data.description}</p>
        </div>
        <a className="development-location__link" href={data.linkUrl} target="_blank" rel="noopener noreferrer">
          {data.linkLabel}
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none">
            <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </section>
  );
}