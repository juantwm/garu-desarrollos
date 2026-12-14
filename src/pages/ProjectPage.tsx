import { useEffect, useId } from 'react';
import { Link } from 'react-router-dom';
import { getButtonClasses } from '../components/ui/Button';
import { Eyebrow } from '../components/ui/Eyebrow';
import { MediaPlaceholder } from '../components/ui/MediaPlaceholder';
import { getProjectBySlug } from '../data/projects';
import { LotMapSection } from '../features/lot-map/LotMapSection';
import { MediaGallerySection } from '../features/video-modal/MediaGallerySection';
import type { ProjectSlug } from '../types/project';

export interface ProjectPageProps {
  readonly projectId: ProjectSlug;
}

export function ProjectPage({ projectId }: ProjectPageProps) {
  const project = getProjectBySlug(projectId);
  const closingHeadingId = useId();
  const mapAnchorId = `plano-${project.id}`;

  useEffect(() => {
    document.title = `${project.name} — Ga/Ru Desarrollos S.A.S.`;
  }, [project.name]);

  return (
    <>
      {/* Hero dividido de proyecto */}
      <section className="border-b border-line bg-hero-project py-14 md:py-20 lg:py-24">
        <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow>{project.eyebrow}</Eyebrow>
              <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] tracking-[-0.025em] text-ink">
                {project.headline}{' '}
                <em className="font-normal italic">
                  {project.headlineEmphasis}
                </em>
              </h1>
              <p className="mt-5 max-w-[56ch] font-sans text-[15px] leading-[1.65] text-ink">
                {project.summary}
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-line pt-6 sm:grid-cols-3">
                {project.highlights.map((item) => (
                  <div key={item.label}>
                    <dt className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-green">
                      {item.label}
                    </dt>
                    <dd className="mt-1.5 font-sans text-[14px] font-medium text-ink">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={`#${mapAnchorId}`}
                  className={getButtonClasses({ variant: 'primary' })}
                >
                  <span>Explorar plano interactivo</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/#contacto"
                  className={getButtonClasses({ variant: 'secondary' })}
                >
                  {project.closingBand.ctaLabel}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {project.heroPhoto.status === 'ready' && project.heroPhoto.src ? (
                <figure className="overflow-hidden rounded-none border border-line bg-paper">
                  <img
                    src={project.heroPhoto.src}
                    alt={project.heroPhoto.alt}
                    decoding="async"
                    className="aspect-[4/3] w-full rounded-none object-cover"
                  />
                </figure>
              ) : (
                <div className="rounded-none border border-line bg-paper p-3">
                  <MediaPlaceholder
                    kind="photo"
                    aspect="4/3"
                    label={project.heroPhoto.placeholderLabel}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Plano interactivo + Selector auxiliar + Panel lateral */}
      <div id={mapAnchorId}>
        <LotMapSection project={project} />
      </div>

      {/* Galería y videos bajo demanda */}
      <MediaGallerySection
        projectName={project.name}
        galleryPhotos={project.galleryPhotos}
        videos={project.videos}
      />

      {/* Banda de cierre comercial hacia formulario en Inicio */}
      <section
        aria-labelledby={closingHeadingId}
        className="border-b border-[rgba(218,220,211,0.2)] bg-green-close py-14 text-paper md:py-20"
      >
        <div className="mx-auto flex max-w-editorial flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-10">
          <div>
            <Eyebrow tone="light">{project.closingBand.eyebrow}</Eyebrow>
            <h2
              id={closingHeadingId}
              className="mt-4 max-w-[24ch] font-display text-[30px] leading-[1.05] tracking-[-0.025em] text-paper sm:text-[40px]"
            >
              {project.closingBand.title}
            </h2>
          </div>

          <Link
            to="/#contacto"
            className={getButtonClasses({ variant: 'inverted' })}
          >
            <span>{project.closingBand.ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
