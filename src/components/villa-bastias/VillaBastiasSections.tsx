import { Link } from 'react-router-dom';

import type { DevelopmentPhoto } from '../../data/projects/developmentEditorial';

function Arrow({ direction = 'right' }: { readonly direction?: 'left' | 'right' | 'down' | 'up-right' }) {
  const paths = {
    left: 'M21 12H3m7-7-7 7 7 7',
    right: 'M3 12h18m-7-7 7 7-7 7',
    down: 'M12 3v18m-7-7 7 7 7-7',
    'up-right': 'M5 19 19 5M8 5h11v11',
  } as const;
  return (
    <svg className="villa-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none">
      <path d={paths[direction]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EditorialPhoto({ photo, className, eager = false }: {
  readonly photo: DevelopmentPhoto;
  readonly className: string;
  readonly eager?: boolean;
}) {
  return (
    <figure className={className}>
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes={photo.sizes}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    </figure>
  );
}

export function DevelopmentHero({ titleLines, location, photo, copy, headingId, mapAnchorId, inquiryAnchorId }: { readonly titleLines: readonly string[]; readonly location: string; readonly photo: DevelopmentPhoto; readonly copy: string; readonly headingId: string; readonly mapAnchorId: string; readonly inquiryAnchorId: string }) {
  return (
    <section className="villa-hero" aria-labelledby={headingId}>
      <div className="villa-wrap villa-hero__inner">
        <EditorialPhoto photo={photo} className="villa-hero__image" eager />
        <div className="villa-hero__copy">
          <Link className="villa-back" to="/#desarrollos"><Arrow direction="left" /> Volver a Desarrollos</Link>
          <h1 className="villa-hero__title" id={headingId}>
            {titleLines.map(line=><span key={line}>{line}</span>)}
          </h1>
          <p className="villa-eyebrow">{location}</p>
          <p className="villa-hero__description">{copy}</p>
          <div className="villa-hero__actions">
            <a className="villa-button villa-button--primary" href={'#'+mapAnchorId}>
              Explorar parcelas <Arrow direction="down" />
            </a>
            <a className="villa-button villa-button--text" href={'#'+inquiryAnchorId}>
              Consultar por el desarrollo <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
