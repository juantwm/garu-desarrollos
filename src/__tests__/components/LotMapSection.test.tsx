// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LotMapSection } from '../../features/lot-map/LotMapSection';
import type { LotParcel, ProjectData } from '../../types/project';

afterEach(() => {
  cleanup();
});

function buildTestProject(lots: ReadonlyArray<LotParcel>): Pick<
  ProjectData,
  'id' | 'name' | 'mapConfig' | 'lots'
> {
  return {
    id: 'vista-alta-i',
    name: 'Vista Alta I',
    mapConfig: {
      viewBox: '0 0 400 200',
      ariaLabel: 'Plano interactivo de Vista Alta I',
      backgroundPhoto: {
        id: 'bg-test',
        status: 'pending',
        alt: 'Fondo aéreo',
        placeholderLabel: 'Pendiente',
      },
    },
    lots,
  };
}

const SAMPLE_LOTS: ReadonlyArray<LotParcel> = [
  {
    id: 'VA1-03',
    order: 3,
    label: 'Lote 03',
    surfaceLabel: '410 m²',
    status: 'DISPONIBLE',
    price: 'A consultar',
    geometry: { kind: 'polygon', points: '210,10 290,10 290,90 210,90' },
    labelPoint: { x: 250, y: 50 },
  },
  {
    id: 'VA1-01',
    order: 1,
    label: 'Lote 01',
    surfaceLabel: '380 m²',
    status: 'NO_DISPONIBLE',
    price: 'A consultar',
    geometry: { kind: 'polygon', points: '10,10 90,10 90,90 10,90' },
    labelPoint: { x: 50, y: 50 },
  },
  {
    id: 'VA1-02',
    order: 2,
    label: 'Lote 02',
    surfaceLabel: '350 m²',
    status: 'DISPONIBLE',
    price: 'A consultar',
    geometry: { kind: 'polygon', points: '110,10 190,10 190,90 110,90' },
    labelPoint: { x: 150, y: 50 },
  },
];

describe('LotMapSection', () => {
  it('muestra leyenda estrictamente binaria y preselecciona el primer lote DISPONIBLE en orden numérico ascendente', () => {
    render(<LotMapSection project={buildTestProject(SAMPLE_LOTS)} />);

    const legend = screen.getByLabelText('Leyenda de estados del plano');
    expect(within(legend).getByText('Disponible')).toBeInTheDocument();
    expect(within(legend).getByText('No disponible')).toBeInTheDocument();

    const panel = screen.getByRole('complementary', {
      name: /detalle de la parcela seleccionada/i,
    });
    expect(within(panel).getByRole('heading', { name: 'Lote 02' })).toBeInTheDocument();
    expect(within(panel).getByText('350 m²')).toBeInTheDocument();
    expect(within(panel).getByText('A consultar')).toBeInTheDocument();

    const select = screen.getByLabelText(/seleccionar parcela por listado/i);
    expect(select).toHaveValue('VA1-02');

    const cta = within(panel).getByRole('link', {
      name: /consultar este lote por whatsapp/i,
    });
    expect(cta).toHaveAttribute('target', '_blank');
    expect(cta).toHaveAttribute('rel', 'noopener noreferrer');
    expect(cta.getAttribute('href')).toContain('https://wa.me/');
    expect(decodeURIComponent(cta.getAttribute('href') ?? '')).toContain('Lote 02');
  });

  it('sincroniza selección entre plano SVG, selector auxiliar y panel lateral, y cambia el enlace de WhatsApp para NO_DISPONIBLE', () => {
    render(<LotMapSection project={buildTestProject(SAMPLE_LOTS)} />);

    // 1. Seleccionar Lote 01 (NO_DISPONIBLE) desde el plano SVG
    const lot1Svg = screen.getByRole('button', {
      name: /lote 01, 380 m², no disponible/i,
    });
    fireEvent.click(lot1Svg);

    expect(lot1Svg).toHaveAttribute('aria-pressed', 'true');
    const select = screen.getByLabelText(/seleccionar parcela por listado/i);
    expect(select).toHaveValue('VA1-01');

    const panel = screen.getByRole('complementary', {
      name: /detalle de la parcela seleccionada/i,
    });
    expect(within(panel).getByRole('heading', { name: 'Lote 01' })).toBeInTheDocument();
    expect(within(panel).getByText('A consultar')).toBeInTheDocument();

    const altCta = within(panel).getByRole('link', {
      name: /consultar otros lotes disponibles/i,
    });
    expect(decodeURIComponent(altCta.getAttribute('href') ?? '')).toContain(
      'otros lotes disponibles',
    );

    // 2. Cambiar a Lote 03 desde el selector auxiliar
    fireEvent.change(select, { target: { value: 'VA1-03' } });

    expect(within(panel).getByRole('heading', { name: 'Lote 03' })).toBeInTheDocument();
    const lot3Svg = screen.getByRole('button', {
      name: /lote 03, 410 m², disponible/i,
    });
    expect(lot3Svg).toHaveAttribute('aria-pressed', 'true');
  });

  it('soporta selección con teclado (Enter y Space) sobre parcelas SVG', () => {
    render(<LotMapSection project={buildTestProject(SAMPLE_LOTS)} />);

    const lot3Svg = screen.getByRole('button', {
      name: /lote 03, 410 m², disponible/i,
    });
    fireEvent.keyDown(lot3Svg, { key: 'Enter' });
    expect(lot3Svg).toHaveAttribute('aria-pressed', 'true');

    const lot1Svg = screen.getByRole('button', {
      name: /lote 01, 380 m², no disponible/i,
    });
    fireEvent.keyDown(lot1Svg, { key: ' ' });
    expect(lot1Svg).toHaveAttribute('aria-pressed', 'true');
  });

  it('maneja el caso límite de 100% parcelas NO_DISPONIBLE preseleccionando la primera ascendente con aviso claro', () => {
    const allUnavailableLots: ReadonlyArray<LotParcel> = [
      { ...SAMPLE_LOTS[0]!, status: 'NO_DISPONIBLE' },
      { ...SAMPLE_LOTS[1]!, status: 'NO_DISPONIBLE' },
    ];

    render(<LotMapSection project={buildTestProject(allUnavailableLots)} />);

    const panel = screen.getByRole('complementary', {
      name: /detalle de la parcela seleccionada/i,
    });
    expect(within(panel).getByRole('heading', { name: 'Lote 01' })).toBeInTheDocument();
    expect(
      within(panel).getByText(/actualmente no hay lotes disponibles/i),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('link', {
        name: /consultar otros lotes disponibles/i,
      }),
    ).toBeInTheDocument();
  });
});
