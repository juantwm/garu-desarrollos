import { useEffect, useId } from 'react';
import { Link } from 'react-router-dom';
import { getButtonClasses } from '../components/ui/Button';
import { Eyebrow } from '../components/ui/Eyebrow';
import { MediaPlaceholder } from '../components/ui/MediaPlaceholder';
import { getProjectBySlug } from '../data/projects';
import { LotMapSection } from '../features/lot-map/LotMapSection';
import { ProjectAerialView } from '../features/lot-map/ProjectAerialView';
import { MediaGallerySection } from '../features/video-modal/MediaGallerySection';
import type { ProjectData, ProjectSlug } from '../types/project';

export interface ProjectPageProps {
  readonly projectId: ProjectSlug;
}

type PreviewProjectIntroProps = {
  readonly project: ProjectData;
  readonly aerialAnchorId: string;
  readonly mapAnchorId: string;
  readonly inquiryTarget: string;
};

function PreviewProjectIntro({
  project,
  aerialAnchorId,
  mapAnchorId,
  inquiryTarget,
}: PreviewProjectIntroProps) {
  return (
    <section className="border-b border-line bg-hero-project py-5 sm:py-6">
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        <Link
          to="/#desarrollos"
          className="inline-flex min-h-11 items-center gap-2 font-sans text-[13px] font-medium text-green-close underline-offset-4 hover:underline"
        >
          <span aria-hidden="true">←</span> Volver a Desarrollos
        </Link>
        <div className="mt-3 grid items-end gap-6 sm:gap-8 md:grid-cols-[minmax(0,1fr)_minmax(16rem,0.48fr)] lg:gap-16">
          <div>
            <h1 className="text-balance font-display text-[clamp(3rem,7vw,6rem)] leading-[0.9] tracking-[-0.045em] text-ink">
              {project.id === 'vista-alta-el-peral' ? 'El Peral' : project.name}
            </h1>
            <p className="mt-4 font-sans text-[15px] font-medium leading-relaxed text-green-close">
              {project.location}
            </p>
            <Link
              to={inquiryTarget}
              className="mt-2 inline-flex min-h-11 items-center font-sans text-sm font-semibold text-green-close underline decoration-green-close/40 underline-offset-4 hover:decoration-green-close"
            >
              {project.closingBand.ctaLabel}
            </Link>
          </div>

          <nav aria-label="Del camino a la parcela" className="min-w-0 border-t border-line pt-3">
            <p className="font-display text-2xl leading-tight tracking-[-0.02em] text-ink">
              Del camino a la parcela
            </p>
            <div className="mt-2 grid gap-x-3 min-[380px]:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
              <a href={`#${aerialAnchorId}`} className="flex min-h-11 items-center gap-2 border-b border-line font-sans text-sm font-semibold text-green-close underline-offset-4 hover:underline">
                <span className="font-normal tabular-nums">01</span>
                <span className="flex-1">Mirá el lugar</span>
                <span aria-hidden="true" className="hidden sm:inline">↓</span>
              </a>
              <a href={`#${mapAnchorId}`} className="flex min-h-11 items-center gap-2 border-b border-line font-sans text-sm font-semibold text-green-close underline-offset-4 hover:underline">
                <span className="font-normal tabular-nums">02</span>
                <span className="flex-1">Ubicá una parcela</span>
                <span aria-hidden="true" className="hidden sm:inline">↓</span>
              </a>
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}

export function ProjectPage({ projectId }: ProjectPageProps) {
  const project = getProjectBySlug(projectId);
  const closingHeadingId = useId();
  const mapAnchorId = `plano-${project.id}`;
  const aerialAnchorId = `vista-aerea-${project.id}`;
  const isLocalPreview =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    window.location.port === '5178' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const inquiryTarget = isLocalPreview ? `/?proyecto=${project.id}#contacto` : '/#contacto';
  const galleryPhotos = isLocalPreview
    ? project.galleryPhotos.filter((photo) => photo.status === 'ready' && photo.src)
    : project.galleryPhotos;
  const videos = isLocalPreview
    ? project.videos.filter((video) => video.status === 'ready' && video.driveFileId)
    : project.videos;
  const hasGallery = !isLocalPreview || galleryPhotos.length > 0 || videos.length > 0;

  useEffect(() => {
    document.title = `${project.name} — Ga/Ru Desarrollos S.A.S.`;
  }, [project.name]);

  useEffect(() => {
    if (!isLocalPreview || window.location.hash !== `#${aerialAnchorId}`) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(aerialAnchorId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [aerialAnchorId, isLocalPreview]);

  return (
    <>
      {isLocalPreview ? (
        <PreviewProjectIntro
          project={project}
          aerialAnchorId={aerialAnchorId}
          mapAnchorId={mapAnchorId}
          inquiryTarget={inquiryTarget}
        />
      ) : (
        <section className="border-b border-line bg-hero-project py-14 md:py-20 lg:py-24">
          <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-7">
                <Eyebrow>{project.eyebrow}</Eyebrow>
                <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] tracking-[-0.025em] text-ink">
                  {project.id === 'vista-alta-el-peral' ? 'El Peral' : <>{project.headline}{' '}<em className="font-normal italic">{project.headlineEmphasis}</em></>}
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
      )}

      {isLocalPreview && (
        <ProjectAerialView
          key={project.id}
          projectId={project.id}
          aerialAnchorId={aerialAnchorId}
          mapAnchorId={mapAnchorId}
        />
      )}

      {/* Plano interactivo + Selector auxiliar + Panel lateral */}
      <div id={mapAnchorId}>
        {isLocalPreview && (
          <div className="bg-green-close text-paper">
            <div className="mx-auto flex max-w-editorial flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6 lg:px-10">
              <h2 className="flex items-baseline gap-3 font-display text-[clamp(1.65rem,4vw,2.4rem)] leading-[1.05] tracking-[-0.02em]">
                <span className="font-sans text-sm font-medium tabular-nums">02</span>
                Ubicá una parcela
              </h2>
              <a
                href={`#${aerialAnchorId}`}
                className="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-medium underline decoration-paper/50 underline-offset-4 hover:decoration-paper"
              >
                <span aria-hidden="true">↑</span> {project.id === 'vista-alta-i' ? 'Volver a las fotos' : 'Volver a la vista aérea'}
              </a>
            </div>
          </div>
        )}
        <LotMapSection project={project} />
      </div>

      {/* Galería y videos bajo demanda */}
      {hasGallery && (
        <MediaGallerySection
          projectName={project.name}
          galleryPhotos={galleryPhotos}
          videos={videos}
        />
      )}

      {/* Banda de cierre comercial hacia formulario en Inicio */}
      <section
        aria-labelledby={closingHeadingId}
        className={
          isLocalPreview
            ? 'border-b border-[rgba(218,220,211,0.2)] bg-green-close py-8 text-paper md:py-12'
            : 'border-b border-[rgba(218,220,211,0.2)] bg-green-close py-14 text-paper md:py-20'
        }
      >
        <div className={
            isLocalPreview
              ? 'mx-auto flex max-w-editorial flex-col items-start justify-between gap-5 px-4 sm:px-6 md:flex-row md:items-center lg:px-10'
              : 'mx-auto flex max-w-editorial flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-10'
          }>
          <div>
            {!isLocalPreview && <Eyebrow tone="light">{project.closingBand.eyebrow}</Eyebrow>}
            <h2
              id={closingHeadingId}
              className={
                isLocalPreview
                  ? 'max-w-[24ch] font-display text-[28px] leading-[1.08] tracking-[-0.025em] text-paper sm:text-[36px]'
                  : 'mt-4 max-w-[24ch] font-display text-[30px] leading-[1.05] tracking-[-0.025em] text-paper sm:text-[40px]'
              }
            >
              {isLocalPreview ? '¿Querés más información?' : project.closingBand.title}
            </h2>
          </div>

          <Link
            to={inquiryTarget}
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
