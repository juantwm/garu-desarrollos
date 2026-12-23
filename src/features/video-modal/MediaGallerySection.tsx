import { useId, useState } from 'react';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { MediaPlaceholder } from '../../components/ui/MediaPlaceholder';
import type { MediaPhoto, ProjectVideo } from '../../types/project';
import { DriveVideoModal } from './DriveVideoModal';

export interface MediaGallerySectionProps {
  readonly projectName: string;
  readonly galleryPhotos: ReadonlyArray<MediaPhoto>;
  readonly videos: ReadonlyArray<ProjectVideo>;
}

export function MediaGallerySection({
  projectName,
  galleryPhotos,
  videos,
}: MediaGallerySectionProps) {
  const headingId = useId();
  const [activeVideo, setActiveVideo] = useState<ProjectVideo | null>(null);
  const originalLocalPreview =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    window.location.port === '5178' &&
    ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  const photosToShow = originalLocalPreview
    ? galleryPhotos.filter((photo) => photo.status === 'ready' && Boolean(photo.src?.trim()))
    : galleryPhotos;
  const videosToShow = originalLocalPreview
    ? videos.filter((video) => video.status === 'ready' && Boolean(video.driveFileId?.trim()))
    : videos;

  if (originalLocalPreview && !photosToShow.length && !videosToShow.length) return null;

  const previewMediaLabel = photosToShow.length
    ? (videosToShow.length ? 'Fotos y videos' : 'Fotografías')
    : 'Recorridos en video';

  return (
    <section
      aria-labelledby={headingId}
      className="border-b border-line bg-sand py-14 md:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        <div className="border-b border-line pb-6">
          {!originalLocalPreview && <Eyebrow>Galería y recorridos</Eyebrow>}
          <h2
            id={headingId}
            className="mt-3 font-display text-[30px] leading-[1.05] tracking-[-0.025em] text-ink sm:text-[38px] lg:text-[44px]"
          >
            {originalLocalPreview ? 'Entorno del desarrollo' : 'Entorno y avance de obra'}
          </h2>
          <p className="mt-2 max-w-[58ch] font-sans text-[14px] text-ink">
            {originalLocalPreview ? (
              <>{previewMediaLabel} de {projectName}.{videosToShow.length > 0 && ' Los videos se reproducen al abrirlos.'}</>
            ) : (
              <>Imágenes y recorridos audiovisuales de {projectName}. Los videos se
                reproducen únicamente al abrirlos para mantener una navegación ágil.</>
            )}
          </p>
        </div>

        {/* Fotografías del desarrollo */}
        {photosToShow.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {photosToShow.map((photo) =>
              photo.status === 'ready' && photo.src ? (
                <figure
                  key={photo.id}
                  className="overflow-hidden rounded-none border border-line bg-paper"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full rounded-none object-cover"
                  />
                  <figcaption className="border-t border-line px-5 py-3.5 font-sans text-[13px] text-muted">
                    {photo.alt}
                  </figcaption>
                </figure>
              ) : (
                <div
                  key={photo.id}
                  className="rounded-none border border-line bg-paper p-3"
                >
                  <MediaPlaceholder
                    kind="photo"
                    aspect="16/10"
                    label={photo.placeholderLabel}
                  />
                </div>
              ),
            )}
          </div>
        ) : null}

        {/* Material audiovisual bajo demanda */}
        {videosToShow.length > 0 ? (
          <div className="mt-10">
            <h3 className="font-display text-[24px] leading-[1.12] tracking-[-0.02em] text-ink sm:text-[28px]">
              Material audiovisual
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
              {videosToShow.map((video) => {
                const isReady =
                  video.status === 'ready' && Boolean(video.driveFileId);

                if (!isReady) {
                  return (
                    <article
                      key={video.id}
                      className="rounded-none border border-line bg-paper p-5 sm:p-6"
                    >
                      <MediaPlaceholder
                        kind="video"
                        aspect="video"
                        label={video.placeholderLabel}
                      />
                      <h4 className="mt-4 font-display text-[22px] leading-[1.15] text-ink">
                        {video.title}
                      </h4>
                      <p className="mt-1.5 font-sans text-[13px] leading-[1.55] text-muted">
                        {video.description}
                      </p>
                    </article>
                  );
                }

                return (
                  <article
                    key={video.id}
                    className="flex flex-col rounded-none border border-line bg-paper"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      aria-label={`Reproducir video: ${video.title}`}
                      className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-none border-b border-line bg-green-footer text-left"
                    >
                      {video.thumbnailSrc ? (
                        <img
                          src={video.thumbnailSrc}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover opacity-80 transition-opacity duration-150 ease-[var(--ease-editorial)] group-hover:opacity-90"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center bg-green-close"
                        />
                      )}

                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
                        <span className="inline-flex h-14 w-14 items-center justify-center rounded-none border border-paper bg-paper text-ink transition-colors duration-150 ease-[var(--ease-editorial)] group-hover:bg-green group-hover:text-paper">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="ml-0.5 h-5 w-5"
                            fill="currentColor"
                          >
                            <polygon points="7,4 20,12 7,20" />
                          </svg>
                        </span>
                        <span className="bg-green-footer/90 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-paper">
                          Ver video
                        </span>
                      </span>
                    </button>

                    <div className="p-5 sm:p-6">
                      <h4 className="font-display text-[22px] leading-[1.15] text-ink">
                        {video.title}
                      </h4>
                      <p className="mt-1.5 font-sans text-[13px] leading-[1.55] text-muted">
                        {video.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <DriveVideoModal
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
      />
    </section>
  );
}
