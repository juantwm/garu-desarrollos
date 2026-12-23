import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Eyebrow } from '../../components/ui/Eyebrow';
import {
  areAllLotsUnavailable,
  getInitialSelectedLot,
  sortLotsAscending,
} from '../../lib/lots';
import type { ProjectData } from '../../types/project';
import { LotAuxiliarySelect } from './LotAuxiliarySelect';
import { LotDetailPanel } from './LotDetailPanel';
import { LotMapSvg } from './LotMapSvg';
import { getLocalSourcePlan, isLocalPlanPreview } from './sourcePlan';
import { SourceLotMap } from './SourceLotMap';

export interface LotMapSectionProps {
  readonly project: Pick<ProjectData, 'id' | 'name' | 'mapConfig' | 'lots'>;
}

export function LotMapSection(props: LotMapSectionProps) {
  const { project } = props;
  const plan = getLocalSourcePlan(project.id);
  return plan
    ? <SourceLotMap key={project.id} project={project} plan={plan} />
    : <SchematicLotMap {...props} />;
}

function SchematicLotMap({ project }: LotMapSectionProps) {
  const headingId = useId();
  const detailPanelId = useId();
  const detailHeadingRef = useRef<HTMLHeadingElement>(null);
  const schematic = isLocalPlanPreview();

  const orderedLots = useMemo(
    () => sortLotsAscending(project.lots),
    [project.lots],
  );
  const allUnavailable = useMemo(
    () => areAllLotsUnavailable(orderedLots),
    [orderedLots],
  );

  const [selectedLotId, setSelectedLotId] = useState<string | undefined>(
    () => (schematic ? undefined : getInitialSelectedLot(orderedLots)?.id),
  );

  // La demo no preselecciona; las otras vistas conservan RF-4.3.
  useEffect(() => {
    setSelectedLotId(schematic ? undefined : getInitialSelectedLot(orderedLots)?.id);
  }, [project.id, orderedLots, schematic]);

  const selectedLot = useMemo(
    () => orderedLots.find((lot) => lot.id === selectedLotId),
    [orderedLots, selectedLotId],
  );

  const viewSelectedLot = () => {
    const heading = detailHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  return (
    <section
      aria-labelledby={headingId}
      className="border-b border-line bg-cream py-14 md:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        {/* Cabecera y leyenda binaria */}
        <div className="flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            {!schematic && <Eyebrow>Plano interactivo</Eyebrow>}
            <h2
              id={headingId}
              className="mt-3 font-display text-[30px] leading-[1.05] tracking-[-0.025em] text-ink sm:text-[38px] lg:text-[44px]"
            >
              {schematic ? 'Del camino a la parcela' : 'Disponibilidad de parcelas'}
            </h2>
            <p className="mt-2 max-w-[58ch] font-sans text-[14px] text-ink">
              {schematic
                ? 'Ubicá una parcela en el plano o elegila por manzana o sector en la lista.'
                : 'Seleccioná un lote en el plano o desde el listado para ver su superficie, estado actual y consultar directamente por WhatsApp.'}
            </p>
          </div>

          {schematic ? (
            <p className="max-w-[37ch] font-sans text-[13px] leading-relaxed text-ink">
              Esquema orientativo. No representa límites catastrales ni informa disponibilidad.
            </p>
          ) : (
            <div
              aria-label="Leyenda de estados del plano"
              className="flex flex-wrap items-center gap-5"
            >
              <span className="inline-flex items-center gap-2 font-sans text-[12px] font-medium text-ink">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-none border border-ink/20 bg-lot-available-fill"
                />
                <span>Disponible</span>
              </span>
              <span className="inline-flex items-center gap-2 font-sans text-[12px] font-medium text-ink">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-none border border-ink/20 bg-lot-unavailable-fill"
                />
                <span>No disponible</span>
              </span>
            </div>
          )}
        </div>

        {/* Selector auxiliar sincronizado (móvil 360px + acceso rápido teclado) */}
        <div
          className={schematic
            ? 'mt-6 grid grid-cols-1 gap-y-3 border border-line bg-paper px-3 py-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:items-center sm:gap-x-5 sm:px-5'
            : 'mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'}
        >
          <LotAuxiliarySelect
            lots={orderedLots}
            selectedLotId={selectedLot?.id}
            onSelectLot={setSelectedLotId}
            className={schematic ? 'min-w-0' : 'sm:max-w-[380px]'}
            schematic={schematic}
          />
          {schematic ? (
            <div className="grid min-h-[68px] min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-t border-line sm:border-l sm:border-t-0 sm:pl-5">
              <p role="status" aria-atomic="true" className="min-w-0 py-1 font-sans text-[13px] leading-snug text-ink">
                {selectedLot ? (
                  <>
                    <span className="block text-[12px]">Parcela seleccionada</span>
                    <strong className="mt-0.5 block text-[14px] sm:text-[16px]">{selectedLot.label}</strong>
                  </>
                ) : 'Sin parcela seleccionada'}
              </p>
              {selectedLot && (
                <button
                  type="button"
                  aria-controls={detailPanelId}
                  onClick={viewSelectedLot}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center border border-green px-3 font-sans text-[13px] font-semibold text-green hover:bg-green hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                >
                  Ver ficha
                </button>
              )}
            </div>
          ) : (
            <a
              href={`#${detailPanelId}`}
              className="inline-flex min-h-[44px] items-center font-sans text-[12px] font-medium text-green underline underline-offset-4 transition-colors duration-150 hover:text-green-hover"
            >
              Ir al detalle de la parcela seleccionada
            </a>
          )}
        </div>

        {/* Plano SVG + Panel lateral */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
          <LotMapSvg
            mapConfig={project.mapConfig}
            lots={orderedLots}
            selectedLotId={selectedLot?.id}
            onSelectLot={setSelectedLotId}
            schematic={schematic}
          />
          <LotDetailPanel
            id={detailPanelId}
            projectName={project.name}
            projectId={project.id}
            lot={selectedLot}
            allUnavailable={allUnavailable}
            schematic={schematic}
            headingRef={detailHeadingRef}
          />
        </div>
      </div>
    </section>
  );
}
