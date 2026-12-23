// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DriveVideoModal,
  VIDEO_LOAD_TIMEOUT_MS,
} from '../../features/video-modal/DriveVideoModal';
import type { ProjectVideo } from '../../types/project';

const READY_VIDEO: ProjectVideo = {
  id: 'va1-vid-1',
  title: 'Recorrido aéreo Vista Alta I',
  description: 'Avance de obra en Villa Bastías.',
  status: 'ready',
  driveFileId: 'abc123DriveId',
  placeholderLabel: 'Video pendiente',
};

function ModalHarness({ video = READY_VIDEO }: { readonly video?: ProjectVideo }) {
  const [activeVideo, setActiveVideo] = useState<ProjectVideo | null>(null);

  return (
    <div>
      <button type="button" onClick={() => setActiveVideo(video)}>
        Reproducir video
      </button>
      <DriveVideoModal
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
      />
    </div>
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('DriveVideoModal', () => {
  it('no monta ningún iframe antes de abrir el modal y lo desmonta al cerrar con Escape devolviendo el foco', () => {
    render(<ModalHarness />);

    expect(document.querySelector('iframe')).toBeNull();

    const trigger = screen.getByRole('button', { name: 'Reproducir video' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', {
      name: 'Recorrido aéreo Vista Alta I',
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByText('Cargando video...')).toBeInTheDocument();

    const iframe = document.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toBe(
      'https://drive.google.com/file/d/abc123DriveId/preview',
    );

    // Simular carga exitosa del iframe
    fireEvent.load(iframe!);
    expect(screen.queryByText('Cargando video...')).not.toBeInTheDocument();

    // Cerrar con Escape: desmonta iframe, restaura scroll y devuelve el foco al disparador
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(trigger);
  });

  it('muestra error con Reintentar y enlace externo si supera los 8 segundos sin responder (RF-6.4)', () => {
    vi.useFakeTimers();

    render(<ModalHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Reproducir video' }));

    expect(screen.getByText('Cargando video...')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(VIDEO_LOAD_TIMEOUT_MS);
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();

    const externalLink = screen.getByRole('link', {
      name: /abrir video en nueva pestaña/i,
    });
    expect(externalLink).toHaveAttribute(
      'href',
      'https://drive.google.com/file/d/abc123DriveId/view',
    );
    expect(externalLink).toHaveAttribute('target', '_blank');
    expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Al pulsar Reintentar vuelve al estado de carga y monta un nuevo iframe
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(screen.getByText('Cargando video...')).toBeInTheDocument();
    expect(document.querySelector('iframe')).not.toBeNull();
  });

  it('muestra estado de error si el iframe emite error directo', () => {
    render(<ModalHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Reproducir video' }));

    const iframe = document.querySelector('iframe');
    expect(iframe).not.toBeNull();
    fireEvent.error(iframe!);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument();
  });
});
