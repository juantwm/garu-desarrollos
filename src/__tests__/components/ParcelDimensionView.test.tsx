// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { SourceLotMap } from '../../features/lot-map/SourceLotMap';
import { parseSourcePlan } from '../../features/lot-map/sourcePlan';
import { parseParcelDimensionCatalog } from '../../features/lot-map/parcelDimensions';
import source from '../../features/lot-map/source-plans/vista-alta-i.json';
import dims from '../../data/projects/dimensions/vista-alta-i.json';

afterEach(cleanup);
const plan = parseSourcePlan(source)!;
const dimensionCatalog = parseParcelDimensionCatalog(dims, plan)!;
const project = { id: 'vista-alta-i', name: 'Vista Alta Villa Bastías' } as const;

describe('Cotas al seleccionar parcela', () => {
  it('inicia limpio, actualiza ficha y sustituye las cotas al cambiar de parcela', () => {
    const { container } = render(<MemoryRouter><SourceLotMap project={project} plan={plan} appearance="editorial" dimensionCatalog={dimensionCatalog} /></MemoryRouter>);
    expect(container.querySelector('[data-parcel-dimensions]')).toBeNull();
    const select = screen.getByLabelText('Parcela', { exact: true });
    fireEvent.change(select, { target: { value: 'villa-a-01' } });
    expect(container.querySelectorAll('[data-dimension-side]')).toHaveLength(4);
    const detail = screen.getByRole('complementary', { name: 'Ficha de parcela' });
    expect(within(detail).getByText('272,51 m²')).toBeVisible();
    expect(within(detail).getByText('A confirmar con Ga/Ru')).toBeVisible();
    expect(within(detail).getByRole('link', { name: 'Consultar por WhatsApp' })).toHaveAttribute('href', expect.stringContaining('Manzana%20A'));
    fireEvent.change(select, { target: { value: 'villa-b-05' } });
    expect(container.querySelector('[data-parcel-dimensions="villa-a-01"]')).toBeNull();
    expect(container.querySelectorAll('[data-dimension-side]')).toHaveLength(3);
    expect(within(detail).getByText('336,99 m²')).toBeVisible();
    expect(within(detail).getByText('A confirmar', { exact: true })).toBeVisible();
    const notedParcel = dimensionCatalog.parcels['villa-b-05'];
    if (!notedParcel || !notedParcel.notes.length) throw new Error('La parcela de prueba debe conservar notas internas.');
    for (const note of notedParcel.notes) expect(within(detail).queryByText(note)).not.toBeInTheDocument();
  });
  it('no exhibe cotas en otras instancias que no reciben catálogo', () => {
    const { container } = render(<MemoryRouter><SourceLotMap project={project} plan={plan} /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Parcela'), { target: { value: 'villa-a-01' } });
    expect(container.querySelector('[data-parcel-dimensions]')).toBeNull();
    expect(screen.queryByText('272,51 m²')).not.toBeInTheDocument();
  });
});