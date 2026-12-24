// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DevelopmentLocation } from '../../components/development/DevelopmentEditorialSections';
import { HomeInstitutional } from '../../components/HomeInstitutional';
import { villaBastiasSections } from '../../data/projects/villaBastiasEditorial';
import { ContactSection } from '../../features/contact-form/ContactSection';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Revelados editoriales y accesibilidad de movimiento', () => {
  it('mantiene visibles las secciones si IntersectionObserver no existe', () => {
    render(
      <MemoryRouter>
        <DevelopmentLocation data={villaBastiasSections.location} anchorId="ubicacion-test" />
        <HomeInstitutional />
        <ContactSection />
      </MemoryRouter>,
    );

    const locationRegion = screen.getByRole('region', { name: villaBastiasSections.location.title });
    const contactRegion = screen.getByRole('region', { name: /Hablemos de tu próximo lugar/i });

    expect(locationRegion).not.toHaveAttribute('data-reveal');
    expect(contactRegion).not.toHaveAttribute('data-reveal');
  });

  it('revela secciones una sola vez al intersectar y desconecta el observador', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    const triggers: Array<() => void> = [];

    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          triggers.push(() =>
            callback(
              [{ isIntersecting: true } as IntersectionObserverEntry],
              this as unknown as IntersectionObserver,
            ),
          );
        }
        observe = observe;
        disconnect = disconnect;
      },
    );

    render(
      <MemoryRouter>
        <DevelopmentLocation data={villaBastiasSections.location} anchorId="ubicacion-test" />
        <ContactSection />
      </MemoryRouter>,
    );

    const locationRegion = screen.getByRole('region', { name: villaBastiasSections.location.title });
    const contactRegion = screen.getByRole('region', { name: /Hablemos de tu próximo lugar/i });

    expect(locationRegion).toHaveAttribute('data-reveal', 'pending');
    expect(contactRegion).toHaveAttribute('data-reveal', 'pending');
    expect(observe).toHaveBeenCalledTimes(2);

    act(() => {
      triggers.forEach((trigger) => trigger());
    });

    expect(locationRegion).toHaveAttribute('data-reveal', 'entered');
    expect(contactRegion).toHaveAttribute('data-reveal', 'entered');
    expect(disconnect).toHaveBeenCalledTimes(2);
  });

  it('revela inmediatamente si el elemento ya está visible en el viewport al montar', () => {
    const observe = vi.fn();
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = observe;
        disconnect = vi.fn();
      },
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 420,
      left: 0,
      right: 360,
      width: 360,
      height: 320,
      x: 0,
      y: 100,
      toJSON: () => ({}),
    });

    render(<DevelopmentLocation data={villaBastiasSections.location} anchorId="ubicacion-test" />);
    const locationRegion = screen.getByRole('region', { name: villaBastiasSections.location.title });

    expect(locationRegion).toHaveAttribute('data-reveal', 'entered');
    expect(observe).not.toHaveBeenCalled();
  });

  it('completa el revelado al instante ante foco por teclado (focusin)', () => {
    const disconnect = vi.fn();
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
      },
    );

    render(<DevelopmentLocation data={villaBastiasSections.location} anchorId="ubicacion-test" />);
    const locationRegion = screen.getByRole('region', { name: villaBastiasSections.location.title });
    const link = screen.getByRole('link', { name: villaBastiasSections.location.linkLabel });

    expect(locationRegion).toHaveAttribute('data-reveal', 'pending');
    fireEvent.focusIn(link);
    expect(locationRegion).toHaveAttribute('data-reveal', 'entered');
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('desactiva observadores y deja todo estático bajo prefers-reduced-motion: reduce', () => {
    const observerSpy = vi.fn();
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal('IntersectionObserver', observerSpy);

    render(
      <MemoryRouter>
        <DevelopmentLocation data={villaBastiasSections.location} anchorId="ubicacion-test" />
        <HomeInstitutional />
        <ContactSection />
      </MemoryRouter>,
    );

    expect(screen.getByRole('region', { name: villaBastiasSections.location.title })).not.toHaveAttribute('data-reveal');
    expect(screen.getByRole('region', { name: /Hablemos de tu próximo lugar/i })).not.toHaveAttribute('data-reveal');
    expect(observerSpy).not.toHaveBeenCalled();
  });
});
