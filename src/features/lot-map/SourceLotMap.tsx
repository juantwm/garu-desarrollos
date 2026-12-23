import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { getButtonClasses } from '../../components/ui/Button';
import type { ProjectData } from '../../types/project';
import { WHATSAPP_CONFIG } from '../../data/whatsapp';
import { buildContextWhatsAppUrl } from '../../lib/whatsappUrl';
import type { SourcePlan, SourcedParcel } from './sourcePlan';
import './SourceLotMapEditorial.css';
import type { ParcelDimensionCatalog } from './parcelDimensions';
import { ParcelDimensionDetails, ParcelDimensionOverlay } from './ParcelDimensionView';

const zoomSteps = [1, 1.5, 2, 3, 4] as const;
const sourceMapMotion = `
  @keyframes garu-source-plot-trace {
    0% { stroke-dashoffset: 1; opacity: .95; }
    68% { stroke-dashoffset: 0; opacity: .95; }
    100% { stroke-dashoffset: 0; opacity: 0; }
  }
  @keyframes garu-source-label-ink {
    from { opacity: .78; }
    to { opacity: 1; }
  }
  .garu-source-plot-trace {
    opacity: 0;
    animation: garu-source-plot-trace 260ms cubic-bezier(.22,.76,.25,1) both;
  }
  .garu-source-label-ink {
    animation: garu-source-label-ink 180ms ease-out both;
  }
  @media (prefers-reduced-motion: reduce) {
    .garu-source-plot-trace { display: none; animation: none; }
    .garu-source-label-ink { animation: none; }
  }
`;
type ZoomAnchor = { readonly kind: 'parcel' | 'viewport'; readonly x: number; readonly y: number };

const controlClass = 'inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border border-green px-3 font-sans text-[13px] font-semibold text-green hover:bg-green hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green aria-disabled:cursor-default aria-disabled:border-line aria-disabled:bg-paper aria-disabled:text-ink';

interface SourceLotMapProps {
  readonly project: Pick<ProjectData, 'id' | 'name'>;
  readonly plan: SourcePlan;
  readonly appearance?: 'editorial';
  readonly dimensionCatalog?: ParcelDimensionCatalog;
  readonly onParcelSelect?: (parcel: SourcedParcel) => void;
}

export function SourceLotMap({ project, plan, appearance, dimensionCatalog, onParcelSelect }: SourceLotMapProps) {
  const editorial = appearance === 'editorial';
  const headingId = useId();
  const selectId = useId();
  const detailId = useId();
  const hintId = useId();
  const [selectedId, setSelectedId] = useState('');
  const [selectionMark, setSelectionMark] = useState(0);
  const [mapIndex, setMapIndex] = useState(0);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [canvasFit, setCanvasFit] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const focusHeading = useRef<HTMLHeadingElement>(null);
  const shapeRefs = useRef<Array<SVGPathElement | null>>([]);
  const zoomAnchor = useRef<ZoomAnchor | undefined>(undefined);
  const selected = plan.parcels.find((parcel) => parcel.id === selectedId);
  const scale = zoomSteps[zoomIndex] ?? 1;
  const markerSize = Math.min(plan.width / 65, plan.height / 40);
  const selectedDimensions = selected ? dimensionCatalog?.parcels[selected.id] : undefined;

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element || !dimensionCatalog) return;
    const measure = () => {
      const fit = Math.min(element.clientWidth / plan.width, element.clientHeight / plan.height);
      if (fit > 0) setCanvasFit(fit);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(element);
    if (!observer) window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', measure);
    };
  }, [dimensionCatalog, plan.width, plan.height]);

  const choose = (id: string, fromList = false) => {
    const index = plan.parcels.findIndex((parcel) => parcel.id === id);
    const parcel = plan.parcels[index];
    if (!parcel) return;
    // At higher zoom, a selection from the list may lie outside the map viewport.
    // Reuse the zoom anchor; never scroll the page or steal focus from the select.
    if (editorial && fromList && zoomIndex > 0) {
      zoomAnchor.current = { kind: 'parcel', x: parcel.labelPoint.x, y: parcel.labelPoint.y };
    }
    setSelectedId(id);
    setSelectionMark((mark) => mark + 1);
    setMapIndex(index);
    onParcelSelect?.(parcel);
  };

  const changeZoom = (next: number) => {
    const element = stage.current;
    if (!element || next === zoomIndex || next < 0 || next >= zoomSteps.length) return;
    zoomAnchor.current = selected && next > 0
      ? { kind: 'parcel', x: selected.labelPoint.x, y: selected.labelPoint.y }
      : {
          kind: 'viewport',
          x: (element.scrollLeft + element.clientWidth / 2) / element.scrollWidth,
          y: (element.scrollTop + element.clientHeight / 2) / element.scrollHeight,
        };
    setZoomIndex(next);
  };

  useLayoutEffect(() => {
    const element = stage.current;
    const point = zoomAnchor.current;
    if (!element || !point) return;
    if (point.kind === 'parcel') {
      const center = () => {
        const svg = element.querySelector('svg');
        if (!svg) return;
        const [originX = 0, originY = 0] = plan.viewBox.split(' ').map(Number);
        // Match xMidYMid meet, including letterbox; do not fold a previous scroll into the transform.
        const fit = Math.min(svg.clientWidth / plan.width, svg.clientHeight / plan.height);
        const x = (svg.clientWidth - plan.width * fit) / 2 + (point.x - originX) * fit;
        const y = (svg.clientHeight - plan.height * fit) / 2 + (point.y - originY) * fit;
        element.scrollTo({ left: x - element.clientWidth / 2, top: y - element.clientHeight / 2, behavior: 'instant' });
      };
      center();
      const nextFrame = window.requestAnimationFrame(center);
      zoomAnchor.current = undefined;
      return () => window.cancelAnimationFrame(nextFrame);
    } else {
      element.scrollTo({
        left: point.x * element.scrollWidth - element.clientWidth / 2,
        top: point.y * element.scrollHeight - element.clientHeight / 2,
        behavior: 'instant',
      });
    }
    zoomAnchor.current = undefined;
  }, [zoomIndex, plan.viewBox, plan.width, plan.height, editorial ? selectionMark : 0]);

  const onParcelKey = (event: KeyboardEvent<SVGPathElement>, index: number) => {
    const count = plan.parcels.length;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const parcel = plan.parcels[index];
      if (parcel) choose(parcel.id);
      return;
    }
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1
      : event.key === 'ArrowRight' || event.key === 'ArrowDown' ? (index + 1) % count
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? (index + count - 1) % count
      : undefined;
    if (next === undefined) return;
    event.preventDefault();
    const target = shapeRefs.current[next];
    const element = stage.current;
    if (!target) return;
    setMapIndex(next);
    target.focus({ preventScroll: true });
    if (!element) return;
    const box = target.getBoundingClientRect();
    const frame = element.getBoundingClientRect();
    const left = box.left < frame.left ? box.left - frame.left - 4
      : box.right > frame.right ? box.right - frame.right + 4 : 0;
    const top = box.top < frame.top ? box.top - frame.top - 4
      : box.bottom > frame.bottom ? box.bottom - frame.bottom + 4 : 0;
    if (left || top) element.scrollBy({ left, top, behavior: 'instant' });
  };

  const viewDetail = () => {
    focusHeading.current?.focus({ preventScroll: true });
    focusHeading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const parcelGroups = new Map<string, SourcedParcel[]>();
  if (editorial) {
    for (const parcel of plan.parcels) {
      const group = parcel.label.split(',')[0]?.trim() || 'Parcelas';
      const entries = parcelGroups.get(group) ?? [];
      entries.push(parcel);
      parcelGroups.set(group, entries);
    }
  }

  return (
    <section aria-labelledby={headingId} className={`border-b border-line bg-cream py-7 sm:py-14 md:py-20 lg:py-24 ${editorial ? 'garu-source-editorial' : ''}`}>
      <style>{sourceMapMotion}</style>
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        <div className={`flex flex-col gap-2 border-b border-line pb-4 sm:gap-3 sm:pb-6 md:flex-row md:items-end md:justify-between ${editorial ? 'garu-source-editorial__heading' : ''}`}>
          <div>
            <h2 id={headingId} className="font-display text-[30px] leading-[1.05] tracking-[-0.025em] text-ink sm:text-[38px] lg:text-[44px]">
              {editorial ? 'Encontrá tu lugar.' : 'Plano de parcelas'}
            </h2>
            <p className={`mt-2 font-sans text-[14px] text-ink ${editorial ? '' : 'hidden sm:block'}`}>
              {editorial ? 'Elegí una parcela en el plano o buscala por manzana.' : 'Elegí una referencia en el dibujo o en la lista.'}
            </p>
          </div>
          {!editorial && (
            <p className="max-w-[39ch] font-sans text-[13px] leading-relaxed text-ink">
              Trazado según el plano fuente. No certifica límites ni informa disponibilidad.
            </p>
          )}
        </div>

        <div className={`mt-4 grid grid-cols-1 gap-y-2 border border-line bg-paper px-3 py-2 sm:mt-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:items-center sm:gap-x-5 sm:px-5 sm:py-3 ${editorial ? 'garu-source-editorial__query' : ''}`}>
          <div className="min-w-0">
            <label htmlFor={selectId} className="mb-2 block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">Parcela</label>
            <select
              id={selectId}
              value={selectedId}
              onChange={(event) => choose(event.currentTarget.value, true)}
              className="min-h-[44px] w-full cursor-pointer border border-muted bg-paper px-3 py-2.5 font-sans text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              <option value="" disabled>Elegí una parcela</option>
              {editorial
                ? Array.from(parcelGroups, ([group, parcels]) => (
                  <optgroup key={group} label={group}>
                    {parcels.map((parcel) => <option key={parcel.id} value={parcel.id}>{parcel.label}</option>)}
                  </optgroup>
                ))
                : plan.parcels.map((parcel) => <option key={parcel.id} value={parcel.id}>{parcel.label}</option>)}
            </select>
          </div>
          <div className={`grid min-h-[54px] min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-t border-line sm:min-h-[68px] sm:border-l sm:border-t-0 sm:pl-5 ${editorial ? 'garu-source-editorial__summary' : ''}`}>
            <p role="status" aria-atomic="true" className="min-w-0 py-1 font-sans text-[13px] leading-snug text-ink">
              {selected ? (
                <>
                  <span className="block text-[12px]">Parcela seleccionada</span>
                  <strong key={selectionMark} className="garu-source-label-ink mt-0.5 block text-[14px] sm:text-[16px]">
                    {selected.label}
                  </strong>
                </>
              ) : 'Elegí una parcela en el plano o en la lista'}
            </p>
            {selected && <button type="button" onClick={viewDetail} aria-controls={detailId} className={controlClass}>Ver ficha</button>}
          </div>
        </div>

        <div className={`mt-4 grid min-w-0 grid-cols-1 gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8 ${editorial ? 'garu-source-editorial__workspace' : ''}`}>
          <div className={`min-w-0 border border-line bg-paper ${editorial ? 'garu-source-editorial__canvas' : ''}`}>
            <div className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#c8b89e] bg-[#f4ead8] px-3 py-1.5 sm:px-4 sm:py-2.5 ${editorial ? 'garu-source-editorial__toolbar' : ''}`}>
              <p className="hidden font-sans text-[12px] font-semibold text-ink sm:block">{editorial ? 'Plano de parcelas' : 'Según plano fuente'}</p>
              <div role="group" aria-label="Zoom del plano" className="flex max-w-full flex-wrap items-center gap-1.5">
                <button type="button" className={controlClass} aria-label="Alejar plano" aria-disabled={zoomIndex === 0} onClick={() => changeZoom(zoomIndex - 1)}>−</button>
                <button type="button" className={controlClass} aria-label="Acercar plano" aria-disabled={zoomIndex === zoomSteps.length - 1} onClick={() => changeZoom(zoomIndex + 1)}>+</button>
                <button type="button" className={controlClass} aria-disabled={zoomIndex === 0} onClick={() => changeZoom(0)}>Ajustar</button>
                <span className="min-w-[4ch] text-right font-sans text-[12px] tabular-nums text-ink" role="status">{Math.round(scale * 100)}%</span>
              </div>
            </div>
            <p id={hintId} className="sr-only">Usá las flechas para recorrer parcelas y Enter o espacio para elegir. También podés usar la lista.</p>
            <div
              className={`relative min-h-48 w-full min-w-0 max-w-full max-h-[min(60svh,38rem)] overflow-hidden bg-[#ead9b8] transition-none ${editorial ? 'garu-source-editorial__viewport' : ''}`}
              style={{
                aspectRatio: `${plan.width} / ${plan.height}`,
                backgroundImage: editorial ? undefined : 'radial-gradient(ellipse at 25% 16%, #fcf0d9, #ecdaba 62%, #dfc7a1)',
              }}
            >
              <div aria-hidden="true" hidden={editorial} className="pointer-events-none absolute inset-2 text-[#806848]/65">
                <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-current" />
                <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-current" />
                <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-current" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-current" />
              </div>
              <div
                ref={stage}
                className={`absolute inset-0 transition-none [overflow-anchor:none] ${scale > 1 ? 'overflow-auto' : 'overflow-hidden'}`}
              >
                <svg
                  role="group"
                  aria-label={`Plano fuente interactivo de ${project.name}`}
                  aria-describedby={hintId}
                  viewBox={plan.viewBox}
                  preserveAspectRatio="xMidYMid meet"
                  style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }}
                  className="block max-w-none select-none transition-none"
                >
                  {plan.linework.map((line, index) => (
                    <path key={index} aria-hidden="true" d={line.d} fill="none" stroke={editorial ? (line.kind === 'boundary' ? '#42584a' : '#68736b') : (line.kind === 'boundary' ? '#605942' : '#887457')} strokeWidth={1} vectorEffect="non-scaling-stroke" />
                  ))}
                  {plan.parcels.map((parcel, index) => {
                    const active = selectedId === parcel.id;
                    const marker = parcel.label.match(/\blote\s+([\da-z-]+)$/iu)?.[1] ?? (parcel.label.length <= 7 ? parcel.label : '');
                    return (
                      <g key={parcel.id}>
                        <path
                          ref={(node) => { shapeRefs.current[index] = node; }}
                          d={parcel.d}
                          role="button"
                          tabIndex={index === mapIndex ? 0 : -1}
                          aria-label={parcel.label}
                          aria-pressed={active}
                          data-source-parcel={parcel.id}
                          vectorEffect="non-scaling-stroke"
                          onClick={() => choose(parcel.id)}
                          onKeyDown={(event) => onParcelKey(event, index)}
                          className={`cursor-pointer transition-none hover:stroke-ink focus-visible:stroke-ink focus-visible:[stroke-dasharray:3_2] focus-visible:[stroke-width:3] focus-visible:outline-none ${active ? 'fill-[#e3b873] stroke-ink [stroke-width:2.6]' : 'fill-[#fffaf0] stroke-[#655d49] [stroke-width:1.1]'}`}
                        />
                        {marker && (
                          <text aria-hidden="true" x={parcel.labelPoint.x} y={parcel.labelPoint.y} textAnchor="middle" dominantBaseline="central" pointerEvents="none" fontSize={markerSize} className={`fill-ink font-sans tabular-nums ${active ? 'font-bold' : 'font-medium'}`}>{marker}</text>
                        )}
                      </g>
                    );
                  })}
                  {selected && (
                    <path
                      key={selectionMark}
                      d={selected.d}
                      data-source-selection-accent=""
                      aria-hidden="true"
                      className="garu-source-plot-trace"
                      fill="none"
                      stroke="#a65329"
                      strokeWidth={3.2}
                      pathLength={1}
                      strokeDasharray={1}
                      vectorEffect="non-scaling-stroke"
                      pointerEvents="none"
                    />
                  )}
                  {selected && selectedDimensions && (
                    <ParcelDimensionOverlay key={selected.id} parcel={selected} dimensions={selectedDimensions}
                      plan={plan} pixelsPerUnit={canvasFit * scale} />
                  )}
                </svg>
              </div>
            </div>
          </div>

          <aside id={detailId} aria-label="Ficha de parcela" className={`min-w-0 border p-5 sm:p-7 ${selected ? 'border-[#c8b89e] bg-[#fff9ee]' : 'border-line bg-paper'} ${editorial ? 'garu-source-editorial__detail' : ''}`}>
            <h3
              ref={focusHeading}
              tabIndex={selected ? -1 : undefined}
              className="scroll-mt-[88px] font-display text-[30px] leading-tight text-ink focus:outline-2 focus:outline-offset-4 focus:outline-green sm:text-[38px]"
            >
              {selected ? selected.label : 'Ficha de parcela'}
            </h3>
            {editorial && selected ? (
              <>
                <p className="mt-2 font-sans text-[14px] font-semibold text-green">{project.name}</p>
                {selectedDimensions && dimensionCatalog ? <ParcelDimensionDetails dimensions={selectedDimensions} source={dimensionCatalog.source} /> : <p className="garu-source-editorial__pending">Superficie y disponibilidad a confirmar con Ga/Ru.</p>}
                {!WHATSAPP_CONFIG.isPlaceholderNumber && (
                  <a
                    href={buildContextWhatsAppUrl(project.name, selected.label)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={getButtonClasses({ variant: 'primary', fullWidth: true, className: 'garu-source-editorial__cta' })}
                  >
                    Consultar por WhatsApp
                    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" className="shrink-0"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </a>
                )}
                <Link to={`/?${new URLSearchParams({ proyecto: project.id })}#contacto`} className="garu-source-editorial__form-link">
                  Consultar mediante formulario
                </Link>
                <p className="mt-2 font-sans text-[12px] leading-relaxed text-ink">El formulario conserva el desarrollo. Añadí la referencia de parcela a tu consulta.</p>
              </>
            ) : selected ? (
              <>
                <p className="mt-2 font-sans text-[14px] font-semibold text-ink">{project.name}</p>
                <p className="mt-5 border-t border-line pt-4 font-sans text-[14px] leading-relaxed text-ink">
                  Referencia tal como figura en el plano fuente. El formulario indica el proyecto; podés copiar esta referencia en tu consulta.
                </p>
                <Link to={`/?${new URLSearchParams({ proyecto: project.id })}#contacto`} className={`${getButtonClasses({ variant: 'primary' })} mt-5`}>
                  Consultar por el desarrollo
                </Link>
                {!WHATSAPP_CONFIG.isPlaceholderNumber && (
                  <div className="mt-3">
                    <a
                      href={buildContextWhatsAppUrl(project.name, selected.label)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={getButtonClasses({ variant: 'secondary', fullWidth: true })}
                    >
                      Consultar por WhatsApp
                    </a>
                  </div>
                )}
              </>
            ) : (
              <p className="mt-3 font-sans text-[14px] leading-relaxed text-ink">{editorial ? 'Seleccioná una parcela para consultar por ese lugar. La referencia aparecerá acá.' : 'Al elegir una parcela, acá aparece la referencia que figura en el plano.'}</p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
