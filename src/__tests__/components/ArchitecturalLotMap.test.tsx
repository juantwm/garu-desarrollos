// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArchitecturalLotMap } from '../../features/lot-map/ArchitecturalLotMap';
import { parseSourcePlan } from '../../features/lot-map/sourcePlan';
import { parseParcelDimensionCatalog } from '../../features/lot-map/parcelDimensions';
import source from '../../features/lot-map/source-plans/vista-alta-i.json';
import dims from '../../data/projects/dimensions/vista-alta-i.json';
afterEach(cleanup);
const plan=parseSourcePlan(source)!;
const dimensionCatalog=parseParcelDimensionCatalog(dims,plan)!;
const project={id:'vista-alta-i',name:'Vista Alta Villa Bastías'} as const;
describe('Plano arquitectónico A+B',()=>{
  it('conserva la geometría completa, cotas aisladas y enlaces contextualizados',()=>{
    const selection=vi.fn();
    const {container}=render(<MemoryRouter><ArchitecturalLotMap project={project} plan={plan} dimensionCatalog={dimensionCatalog} onParcelSelect={selection}/></MemoryRouter>);
    expect(container.querySelectorAll('.arch-map__master path[data-source-parcel]')).toHaveLength(100);
    for(const p of plan.parcels)expect(container.querySelector('[data-source-parcel="'+p.id+'"]')).toHaveAttribute('d',p.d);
    expect(container.querySelector('[data-isolated-parcel]')).toBeNull();
    const select=screen.getByLabelText('Elegí una parcela');
    fireEvent.change(select,{target:{value:'villa-a-17'}});
    expect(container.querySelector('[data-isolated-parcel="villa-a-17"]')).toBeInTheDocument();
    expect(container.querySelectorAll('.arch-map__master [data-dimension-side]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-dimension-side]')).toHaveLength(5);
    const detail=screen.getByRole('complementary',{name:'Ficha de parcela'});
    expect(within(detail).getByText('272,92 m²')).toBeVisible();
    expect(within(detail).getByRole('link',{name:/consultar mediante formulario/i})).toHaveAttribute('href','/?proyecto=vista-alta-i&parcela=villa-a-17#contacto');
    expect(within(detail).getByRole('link',{name:/consultar por whatsapp/i})).toHaveAttribute('href',expect.stringContaining('Manzana%20A'));
    fireEvent.change(select,{target:{value:'villa-b-05'}});
    expect(container.querySelectorAll('[data-dimension-side]')).toHaveLength(3);
    expect(within(detail).getByText('Sin cota',{exact:true})).toBeVisible();
    expect(within(detail).queryByText('Observaciones del plano')).not.toBeInTheDocument();
    const notedParcel = dimensionCatalog.parcels['villa-b-05'];
    if (!notedParcel || !notedParcel.notes.length) throw new Error('La parcela de prueba debe conservar notas internas.');
    for (const note of notedParcel.notes) expect(within(detail).queryByText(note)).not.toBeInTheDocument();
    fireEvent.click(within(detail).getByRole('button',{name:'Limpiar'}));
    expect(selection).toHaveBeenLastCalledWith(undefined);
    expect(container.querySelector('[data-isolated-parcel]')).toBeNull();
    expect(select).toHaveValue('');
  });
  it('solo desplaza y enfoca la ficha cuando el visitante solicita verla',()=>{
    const original=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'scrollIntoView');
    const scroll=vi.fn();
    Object.defineProperty(HTMLElement.prototype,'scrollIntoView',{configurable:true,value:scroll});
    try{
      render(<MemoryRouter><ArchitecturalLotMap project={project} plan={plan} dimensionCatalog={dimensionCatalog}/></MemoryRouter>);
      expect(screen.queryByRole('button',{name:/Ver ficha de/})).not.toBeInTheDocument();
      fireEvent.change(screen.getByLabelText('Elegí una parcela'),{target:{value:'villa-b-05'}});
      expect(scroll).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button',{name:'Ver ficha de Manzana B, lote 5'}));
      expect(scroll).toHaveBeenCalledOnce();
      expect(scroll).toHaveBeenCalledWith(expect.objectContaining({block:'start'}));
      expect(screen.getByRole('heading',{name:'Lote 5'})).toHaveFocus();
      scroll.mockClear();
      fireEvent.click(screen.getByRole('button',{name:'Manzana A, lote 18'}));
      expect(scroll).not.toHaveBeenCalled();
      const mapAccess=screen.getAllByRole('button',{name:'Ver ficha de Manzana A, lote 18'});
      expect(mapAccess).toHaveLength(1);
      expect(mapAccess[0]?.closest('.arch-map__mobile-access--map')).not.toBeNull();
      fireEvent.click(mapAccess[0]!);
      expect(scroll).toHaveBeenCalledOnce();
      expect(screen.getByRole('heading',{name:'Lote 18'})).toHaveFocus();
    }finally{
      if(original)Object.defineProperty(HTMLElement.prototype,'scrollIntoView',original);
      else Reflect.deleteProperty(HTMLElement.prototype,'scrollIntoView');
    }
  });
  it('permite elegir desde el SVG con teclado',()=>{
    const {container}=render(<MemoryRouter><ArchitecturalLotMap project={project} plan={plan} dimensionCatalog={dimensionCatalog}/></MemoryRouter>);
    const first=container.querySelector('[data-source-parcel="villa-a-01"]')!;
    fireEvent.keyDown(first,{key:'ArrowRight'});
    const second=container.querySelector('[data-source-parcel="villa-a-02"]')!;
    expect(second).toHaveAttribute('tabindex','0');
    fireEvent.keyDown(second,{key:'Enter'});
    expect(screen.getByLabelText('Elegí una parcela')).toHaveValue('villa-a-02');
  });
});
