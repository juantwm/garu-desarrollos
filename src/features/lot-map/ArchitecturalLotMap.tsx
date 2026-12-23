import { useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import type { ProjectData } from '../../types/project';
import { WHATSAPP_CONFIG } from '../../data/whatsapp';
import { buildContextWhatsAppUrl } from '../../lib/whatsappUrl';
import { polygonVertices, placeDimensionLabels, formatDocumentedNumber, type ParcelDimensionCatalog, type DocumentedParcelDimensions } from './parcelDimensions';
import type { SourcePlan, SourcedParcel } from './sourcePlan';
import './ArchitecturalLotMap.css';

const palette = ['#efdfbf', '#dcd5c7', '#d5dfc1', '#cccfca', '#f8f0df', '#e6d6cd'] as const;
function groupName(parcel: SourcedParcel) {
  return parcel.label.split(',')[0]?.trim() || 'Parcelas';
}
function lotNumber(parcel: SourcedParcel) {
  return parcel.label.match(/\blote\s+([\da-z-]+)$/iu)?.[1] ?? parcel.label;
}
function groupLetter(parcel: SourcedParcel) {
  return groupName(parcel).replace(/^Manzana\s+/i, '');
}
function measure(value: string | null | undefined, unit: string) {
  return value ? formatDocumentedNumber(value) + ' ' + unit : unit === 'm' ? 'Sin cota' : 'Sin información';
}

/** Uniform fit in a separate drawing field. Physical lengths are never derived from SVG coordinates. */
export function ParcelArchitecturalDrawing({ parcel, dimensions }: {
  readonly parcel: SourcedParcel;
  readonly dimensions?: DocumentedParcelDimensions;
}) {
  const drawing = useMemo(() => {
    const vertices = polygonVertices(parcel.d);
    if (vertices.length < 3) return null;
    const xs = vertices.map((p) => p.x), ys = vertices.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const scale = Math.min(228 / Math.max(1,maxX-minX), 150 / Math.max(1,maxY-minY));
    const tx = 170 - (minX+maxX)*scale/2, ty = 110 - (minY+maxY)*scale/2;
    const points = vertices.map(p => ({x:p.x*scale+tx,y:p.y*scale+ty}));
    const normalized = 'M '+points[0]!.x.toFixed(4)+','+points[0]!.y.toFixed(4)+' L '+points.slice(1).map(p=>p.x.toFixed(4)+','+p.y.toFixed(4)).join(' ')+' Z';
    const marker = {x:parcel.labelPoint.x*scale+tx,y:parcel.labelPoint.y*scale+ty};
    const labels = placeDimensionLabels(normalized, dimensions?.sides ?? [], '0 0 340 220', .92, marker);
    return { tx,ty,scale,marker,labels,normalized };
  }, [parcel,dimensions]);
  if (!drawing) return <p className="arch-map__empty-copy">Geometría ampliada no disponible.</p>;
  const transform = 'translate('+drawing.tx+' '+drawing.ty+') scale('+drawing.scale+')';
  return (
    <svg viewBox="0 0 340 220" className="arch-map__drawing" role="img"
      aria-label={'Parcela ampliada: '+parcel.label+'. Dimensiones documentadas en la ficha.'}
      data-isolated-parcel={parcel.id}>
      <path d={parcel.d} transform={transform} className="arch-map__drawing-fill" vectorEffect="non-scaling-stroke" />
      <path d={drawing.normalized} className="arch-map__drawing-outline" pathLength="1" fill="none" />
      <text x={drawing.marker.x} y={drawing.marker.y} className="arch-map__drawing-number" textAnchor="middle" dominantBaseline="central">{groupLetter(parcel)}-{lotNumber(parcel)}</text>
      {drawing.labels.map((label,i)=>(
        <g key={label.side} className="arch-map__cota" data-dimension-side={label.side}
          style={{'--cota-delay':(90+i*45)+'ms'} as CSSProperties}>
          <line x1={label.edgeX} y1={label.edgeY} x2={label.x} y2={label.y} className="arch-map__cota-line" />
          <text x={label.x} y={label.y} transform={'rotate('+label.angle+' '+label.x+' '+label.y+')'}
            dominantBaseline="central" textAnchor="middle" className="arch-map__cota-label">{label.text}</text>
        </g>
      ))}
    </svg>
  );
}
interface Props {
  readonly project: Pick<ProjectData,'id'|'name'>;
  readonly plan: SourcePlan;
  readonly dimensionCatalog?: ParcelDimensionCatalog;
  readonly onParcelSelect?: (parcel: SourcedParcel | undefined) => void;
}

export function ArchitecturalLotMap({project,plan,dimensionCatalog,onParcelSelect}:Props) {
  const headingId=useId(), selectId=useId(), detailId=useId(), keyboardHint=useId();
  const [selectedId,setSelectedId]=useState('');
  const [selectionOrigin,setSelectionOrigin]=useState<'selector'|'map'>('selector');
  const [activeIndex,setActiveIndex]=useState(0);
  const shapeRefs=useRef<(SVGPathElement|null)[]>([]);
  const selector=useRef<HTMLSelectElement>(null);
  const selectedHeading=useRef<HTMLHeadingElement>(null);
  const groups=useMemo(()=>{
    const result=new Map<string,SourcedParcel[]>();
    for(const p of plan.parcels){const g=groupName(p);result.set(g,[...(result.get(g)??[]),p]);}
    return Array.from(result);
  },[plan]);
  const groupColors=useMemo(()=>new Map(groups.map(([name],i)=>[name,palette[i%palette.length]])),[groups]);
  const selected=plan.parcels.find(p=>p.id===selectedId);
  const dimensions=selected ? dimensionCatalog?.parcels[selected.id] : undefined;
  const markerSize=Math.min(plan.width/70,plan.height/47);
  function choose(id:string,origin:'selector'|'map'='map'){
    const index=plan.parcels.findIndex(p=>p.id===id);
    if(index<0){setSelectedId('');onParcelSelect?.(undefined);return;}
    const parcel=plan.parcels[index]!;
    setSelectionOrigin(origin);setSelectedId(id);setActiveIndex(index);onParcelSelect?.(parcel);
  }
  function key(event:KeyboardEvent<SVGPathElement>,index:number){
    if(event.key==='Enter'||event.key===' '){event.preventDefault();choose(plan.parcels[index]!.id);return;}
    const count=plan.parcels.length;
    const next=event.key==='Home'?0:event.key==='End'?count-1:event.key==='ArrowRight'||event.key==='ArrowDown'?(index+1)%count:event.key==='ArrowLeft'||event.key==='ArrowUp'?(index+count-1)%count:undefined;
    if(next===undefined)return;
    event.preventDefault();setActiveIndex(next);shapeRefs.current[next]?.focus({preventScroll:true});
  }
  function clear(){choose('');selector.current?.focus({preventScroll:true});}
  function showSelectedSheet(){
    const heading=selectedHeading.current;
    if(!heading)return;
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    heading.focus({preventScroll:true});
    heading.scrollIntoView?.({block:'start',behavior:reduced?'instant':'smooth'});
  }
  const selectedSheetButton=selected ? <button type="button" aria-controls={detailId} aria-label={'Ver ficha de '+selected.label} onClick={showSelectedSheet}>Ver ficha <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v11m-4-4 4 4 4-4" /></svg></button> : null;
  return (
    <section className="arch-map" aria-labelledby={headingId}>
      <div className="arch-map__wrap">
        <div className="arch-map__heading">
          <h2 id={headingId}>Encontrá tu lugar.</h2>
          <div className="arch-map__selector">
            <label htmlFor={selectId}>Elegí una parcela</label>
            <select id={selectId} ref={selector} value={selectedId} onChange={e=>choose(e.currentTarget.value,'selector')}>
              <option value="">Sin selección</option>
              {groups.map(([name,parcels])=><optgroup key={name} label={name}>{parcels.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</optgroup>)}
            </select>
            <div className="arch-map__mobile-access">
              {selected ? (
                <><span>Parcela seleccionada</span>{selectionOrigin==='selector' && selectedSheetButton}</>
              ) : <span>También podés elegir por manzana y número en la lista.</span>}
            </div>
          </div>
        </div>
        <div className="arch-map__workspace">
          <div className="arch-map__general">
            <div className="arch-map__legend" aria-label="Colores por manzana, no indican disponibilidad"><span className="arch-map__legend-title">Manzanas</span>
              {groups.map(([name])=><span key={name}><i aria-hidden="true" style={{background:groupColors.get(name)}} />{name}</span>)}
            </div>
            <p id={keyboardHint} className="sr-only">Usá flechas para recorrer las parcelas, Enter o espacio para elegir. También podés usar el selector.</p>
            <svg viewBox={plan.viewBox} preserveAspectRatio="xMidYMid meet" className="arch-map__master" style={{'--arch-map-aspect':plan.width+' / '+plan.height} as CSSProperties} role="group" aria-label={'Plano interactivo de '+project.name} aria-describedby={keyboardHint}>
              {plan.linework.map((line,i)=><path key={i} d={line.d} className={'arch-map__line arch-map__line--'+line.kind} fill="none" vectorEffect="non-scaling-stroke" aria-hidden="true"/>)}
              {plan.parcels.map((parcel,index)=>{
                const active=parcel.id===selectedId, unavailable=dimensionCatalog?.parcels[parcel.id]?.availability==='NO DISPONIBLE';
                return <g key={parcel.id}>
                  <path ref={node=>{shapeRefs.current[index]=node;}} d={parcel.d} data-source-parcel={parcel.id}
                    role="button" tabIndex={activeIndex===index?0:-1} aria-label={parcel.label}
                    aria-pressed={active} className="arch-map__parcel" data-unavailable={unavailable||undefined}
                    style={{'--parcel-fill':groupColors.get(groupName(parcel))} as CSSProperties}
                    vectorEffect="non-scaling-stroke" onClick={()=>choose(parcel.id)} onFocus={()=>setActiveIndex(index)} onKeyDown={event=>key(event,index)}/>
                  <text aria-hidden="true" x={parcel.labelPoint.x} y={parcel.labelPoint.y}
                    className={'arch-map__number'+(active||unavailable?' arch-map__number--light':'')} fontSize={lotNumber(parcel).length>1?markerSize*.91:markerSize*.99} style={{'--arch-map-number-size':(lotNumber(parcel).length>1?markerSize*.91:markerSize*.99)+'px'} as CSSProperties}
                    textAnchor="middle" dominantBaseline="central" pointerEvents="none">{groupLetter(parcel)}{lotNumber(parcel)}</text>
                </g>;
              })}
            </svg>
            {selected && selectionOrigin==='map' && <div className="arch-map__mobile-access arch-map__mobile-access--map"><span>{selected.label}</span>{selectedSheetButton}</div>}
          </div>
          <aside className="arch-map__sheet" aria-label="Ficha de parcela" id={detailId}>
            <p className="arch-map__eyebrow">Ficha arquitectónica</p>
            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{selected ? selected.label+' seleccionada. Superficie '+measure(dimensions?.surfaceM2,'m²') : 'Sin parcela seleccionada'}</p>
            {selected ? (
              <div key={selected.id} className="arch-map__selected">
                <div className="arch-map__sheet-head"><div><h3 ref={selectedHeading} tabIndex={-1} className="arch-map__sheet-title">Lote {lotNumber(selected)}</h3><p>{groupName(selected)}</p></div><button type="button" className="arch-map__clear" onClick={clear}>Limpiar</button></div>
                <dl className="arch-map__facts">
                  <div><dt>Superficie documentada</dt><dd>{measure(dimensions?.surfaceM2,'m²')}</dd></div>
                  <div><dt>Disponibilidad</dt><dd className="arch-map__availability" data-unavailable={dimensions?.availability==='NO DISPONIBLE'||undefined}>{dimensions?.availability==='DISPONIBLE'?'Disponible':dimensions?.availability==='NO DISPONIBLE'?'No disponible':'Sin información'}</dd></div>
                </dl>
                <ParcelArchitecturalDrawing parcel={selected} dimensions={dimensions}/>
                <dl className="sr-only" aria-label="Cotas por lado">
                  {dimensions?.sides.map((side,i)=><div key={i}><dt>Lado {i+1}</dt><dd>{measure(side,'m')}</dd></div>)}
                </dl>
                {dimensions?.sides.some(side=>!side) && <p className="arch-map__pending">{dimensions.sides.filter(Boolean).length} de {dimensions.sides.length} cotas documentadas.</p>}
                <div className="arch-map__actions">
                  {!WHATSAPP_CONFIG.isPlaceholderNumber && <a className="arch-map__primary" href={buildContextWhatsAppUrl(project.name,selected.label)} target="_blank" rel="noopener noreferrer">Consultar por WhatsApp <span aria-hidden="true">↗</span></a>}
                  <Link className="arch-map__form" to={'/?'+new URLSearchParams({proyecto:project.id,parcela:selected.id})+'#contacto'}>Consultar mediante formulario <span aria-hidden="true">↗</span></Link>
                </div>
              </div>
            ):(
              <div className="arch-map__empty">
                <svg viewBox="0 0 114 84" aria-hidden="true" fill="none"><path d="M18 12 92 5 106 60 36 79Z" stroke="currentColor" strokeWidth="1.2"/><path d="m18 12 18 67M92 5 106 60M9 13 25 80M100 2 114 58" stroke="currentColor" strokeWidth=".65" strokeDasharray="3 4"/><path d="M56 31v23m-11-12h23" stroke="currentColor" strokeWidth="1.1"/></svg>
                <h3>Elegí tu parcela.</h3><p className="arch-map__empty-copy">Seleccioná un lote en el plano o en la lista para ver su ficha, superficie y medidas documentadas.</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
