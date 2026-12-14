import { useEffect, useRef, useState } from 'react';
import { Button, getButtonClasses } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import type { ProjectVideo } from '../../types/project';

export const VIDEO_LOAD_TIMEOUT_MS = 8000;

export function getDrivePreviewUrl(driveFileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(driveFileId)}/preview`;
}

export function getDriveExternalUrl(driveFileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(driveFileId)}/view`;
}

export interface DriveVideoModalProps {
  readonly video: ProjectVideo | null;
  readonly onClose: () => void;
}

type VideoLoadState = 'loading' | 'loaded' | 'error';

export function DriveVideoModal({ video, onClose }: DriveVideoModalProps) {
  const [loadState, setLoadState] = useState<VideoLoadState>('loading');
  const [attempt, setAttempt] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const driveFileId = video?.status === 'ready' ? video.driveFileId : undefined;
  const isOpen = Boolean(video && driveFileId);

  // Reiniciar estado de carga al abrir o cambiar de video
  useEffect(() => {
    setLoadState('loading');
    setAttempt(0);
  }, [video?.id, driveFileId]);

  // Listener nativo de error sobre <iframe> (React 19 no delega onError en iframe)
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!isOpen || !iframe || loadState === 'error') {
      return;
    }

    const handleIframeError = () => {
      setLoadState('error');
    };

    iframe.addEventListener('error', handleIframeError);
    return () => {
      iframe.removeEventListener('error', handleIframeError);
    };
  }, [isOpen, loadState, attempt, driveFileId]);

  // Timeout de 8 segundos si el reproductor no responde (RF-6.4)
  useEffect(() => {
    if (!isOpen || loadState !== 'loading') {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setLoadState('error');
    }, VIDEO_LOAD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isOpen, loadState, attempt]);

  const handleRetry = () => {
    setLoadState('loading');
    setAttempt((current) => current + 1);
  };

  if (!isOpen || !video || !driveFileId) {
    return null;
  }

  const previewUrl = getDrivePreviewUrl(driveFileId);
  const externalUrl = getDriveExternalUrl(driveFileId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={video.title}
      closeLabel="Cerrar video"
      maxWidthClass="max-w-[960px]"
    >
      {video.description ? (
        <p className="mb-4 font-sans text-[14px] text-muted">
          {video.description}
        </p>
      ) : null}

      <div className="relative aspect-video w-full overflow-hidden rounded-none border border-line bg-ink">
        {loadState !== 'error' ? (
          <iframe
            ref={iframeRef}
            key={`${driveFileId}-${attempt}`}
            src={previewUrl}
            title={video.title}
            allow="autoplay; fullscreen"
            allowFullScreen
            onLoad={() => setLoadState('loaded')}
            className="h-full w-full border-0"
          />
        ) : null}

        {loadState === 'loading' ? (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center bg-paper px-6 text-center"
          >
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-green">
              Preparando reproducción
            </p>
            <p className="mt-2 font-sans text-[14px] text-ink">
              Cargando video...
            </p>
          </div>
        ) : null}

        {loadState === 'error' ? (
          <div
            role="alert"
            className="flex h-full w-full flex-col items-center justify-center bg-paper px-6 py-8 text-center"
          >
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-lot-unavailable-text">
              Error de reproducción
            </p>
            <p className="mt-2 max-w-[46ch] font-sans text-[14px] text-ink">
              No pudimos cargar el video en este momento. Podés reintentar o
              abrirlo directamente en una nueva pestaña.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button variant="primary" onClick={handleRetry}>
                Reintentar
              </Button>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClasses({ variant: 'secondary' })}
              >
                <span>Abrir video en nueva pestaña</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
