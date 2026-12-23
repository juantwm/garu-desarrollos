// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DevelopmentGallery, DevelopmentOverview, DevelopmentLocation } from '../../components/development/DevelopmentEditorialSections';
import { villaBastiasSections } from '../../data/projects/villaBastiasEditorial';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe('Secciones editoriales reutilizables', () => {
  const gallery = villaBastiasSections.gallery;
  it('no monta una galería vacía', () => {
    render(<DevelopmentGallery data={{ ...gallery, photos: [] }} anchorId="galeria-test" />);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });
  it.each([1, 2, 3])('adapta %i fotografías reales sin duplicaciones', (count) => {
    const photos = gallery.photos.slice(0, count);
    render(<DevelopmentGallery data={{ ...gallery, photos: [...photos, gallery.photos[0]] }} anchorId="galeria-test" />);
    const section = screen.getByRole('region', { name: gallery.title });
    expect(section).toHaveAttribute('id', 'galeria-test');
    expect(within(section).getAllByRole('img')).toHaveLength(count);
    expect(section.querySelector('[data-photo-count]')).toHaveAttribute('data-photo-count', String(count));
  });
  it('presenta infraestructura sin fotos y ubicación sin mapa provisional', () => {
    render(<><DevelopmentOverview data={villaBastiasSections.overview} /><DevelopmentLocation data={villaBastiasSections.location} anchorId="ubicacion-test" /></>);
    const info = screen.getByRole('region', { name: villaBastiasSections.overview.title });
    expect(within(info).queryByRole('img')).not.toBeInTheDocument();
    expect(info.querySelectorAll('svg')).toHaveLength(3);
    expect(screen.getByRole('link', { name: villaBastiasSections.location.linkLabel })).toHaveAttribute('href', villaBastiasSections.location.linkUrl);
  });
});
describe('Presentación e infraestructura prevista', () => {
  const overview = villaBastiasSections.overview;

  it('conserva el copy aprobado, tres servicios y una sola aclaración', () => {
    render(<DevelopmentOverview data={overview} />);
    const region = screen.getByRole('region', { name: 'Un lugar para construir tu futuro.' });
    expect(within(region).getByText('Vista Alta Villa Bastías es un desarrollo residencial ubicado en Tupungato, en el Valle de Uco, pensado para quienes buscan acceder a un terreno propio.')).toBeInTheDocument();
    expect(within(region).getByRole('heading', { name: 'Infraestructura prevista' })).toBeInTheDocument();
    expect(within(region).getAllByText('Consultanos por el estado actual de las obras y los servicios.')).toHaveLength(1);
    const services = within(region).getAllByRole('listitem');
    expect(services.map((item) => item.textContent)).toEqual(['Agua', 'Electricidad', 'Cordón cuneta']);
    expect(region.querySelectorAll('svg')).toHaveLength(3);
    expect(region.querySelectorAll('img')).toHaveLength(0);
  });

  it('activa la coreografía al entrar y desconecta el observador', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    let enter: (() => void) | undefined;
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: IntersectionObserverCallback) {
        enter = () => callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      observe = observe;
      disconnect = disconnect;
    });
    render(<DevelopmentOverview data={overview} />);
    const region = screen.getByRole('region', { name: overview.title });
    expect(region).toHaveAttribute('data-reveal', 'pending');
    expect(observe).toHaveBeenCalledTimes(1);
    act(() => { enter?.(); });
    expect(region).toHaveAttribute('data-reveal', 'entered');
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('mantiene contenido estático cuando se prefiere movimiento reducido', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const observer = vi.fn();
    vi.stubGlobal('IntersectionObserver', observer);
    render(<DevelopmentOverview data={overview} />);
    const region = screen.getByRole('region', { name: overview.title });
    expect(region).not.toHaveAttribute('data-reveal');
    expect(within(region).getAllByRole('listitem')).toHaveLength(3);
    expect(observer).not.toHaveBeenCalled();
  });
});
