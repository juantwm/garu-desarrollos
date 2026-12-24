// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ArchitecturalLotMap } from '../../features/lot-map/ArchitecturalLotMap';
import { parseSourcePlan } from '../../features/lot-map/sourcePlan';
import { parseParcelDimensionCatalog, polygonVertices } from '../../features/lot-map/parcelDimensions';
import rawPlan from '../../features/lot-map/source-plans/vista-alta-el-peral.json';
import rawDimensions from '../../data/projects/dimensions/vista-alta-el-peral.json';
afterEach(cleanup);
const plan=parseSourcePlan(rawPlan)!;
const catalog=parseParcelDimensionCatalog(rawDimensions,plan)!;
describe('El Peral: proyecto de mensura y loteo',()=>{
  it('conserva las 98 referencias, datos literales y cotas repetidas trazables',()=>{
    expect(plan.parcels).toHaveLength(98);
    expect(Object.keys(catalog.parcels)).toHaveLength(98);
    expect(Object.values(catalog.parcels).filter(x=>x.surfaceM2!==null)).toHaveLength(34);
    expect(Object.values(catalog.parcels).flatMap(x=>x.sides).filter(Boolean)).toHaveLength(249);
    expect(Object.values(catalog.parcels).every(x=>!x.availability)).toBe(true);
    for(const p of plan.parcels)expect(catalog.parcels[p.id]!.sides).toHaveLength(polygonVertices(p.d).length);
    expect(polygonVertices('M1371,296 L1477,318 1459,361 1345,360 Z')).toHaveLength(4);
    expect(catalog.parcels['peral-a-01']!.sides[1]).toBe('11.60');
    expect(catalog.parcels['peral-a-16']!.sides).toEqual(['11.80','23.00','11.80','23.00']);
    expect(catalog.parcels['peral-b-03']!.sides).toEqual([null,'12.40',null,null,null]);
    expect(catalog.parcels['peral-d-03']!.sides).toEqual(['22.00','11.40','22.00','11.40']);
    expect(catalog.parcels['peral-f-02']!.sides).toEqual([null,'11.20',null,'11.20']);
    const sources = rawDimensions.repeatedSideSources as Record<string, Record<string, {parcel:string;side:number;method:string}>>;
    expect(Object.values(sources).flatMap(Object.values)).toHaveLength(133);
    for (const [id,sides] of Object.entries(sources)) for(const [index,source] of Object.entries(sides)) {
      expect(sources[source.parcel]?.[source.side]).toBeUndefined();
      expect(catalog.parcels[id]!.sides[Number(index)]).toBe(catalog.parcels[source.parcel]!.sides[source.side]);
    }
  });
  it('muestra las medidas y contexto real, sin simular datos faltantes',()=>{
    const {container}=render(<MemoryRouter><ArchitecturalLotMap project={{id:'vista-alta-el-peral',name:'Vista Alta El Peral'}} plan={plan} dimensionCatalog={catalog}/></MemoryRouter>);
    const select=screen.getByLabelText('Elegí una parcela');
    fireEvent.change(select,{target:{value:'peral-a-01'}});
    expect(screen.getByText('357 m²')).toBeVisible();
    expect(screen.getByText('Sin información')).toBeVisible();
    expect(container.querySelectorAll('[data-dimension-side]')).toHaveLength(2);
    expect(screen.getByRole('link',{name:/consultar mediante formulario/i})).toHaveAttribute('href','/?proyecto=vista-alta-el-peral&parcela=peral-a-01#contacto');
    fireEvent.change(select,{target:{value:'peral-f-02'}});
    expect(container.querySelectorAll('[data-dimension-side]')).toHaveLength(2);
    expect(screen.getAllByText('Sin información')).toHaveLength(2);
    fireEvent.change(select,{target:{value:'peral-b-03'}});
    expect(screen.getByText('371 m²')).toBeVisible();
    expect(container.querySelectorAll('[data-dimension-side="1"]')).toHaveLength(1);
    expect(container.querySelector('[data-dimension-side="1"] text')).toHaveTextContent('12,40 m');
    expect(screen.getByText('1 de 5 cotas documentadas.')).toBeVisible();
  });
});
