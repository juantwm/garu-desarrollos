import { useEffect, useId, useMemo, useState } from 'react';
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

export interface LotMapSectionProps {
  readonly project: Pick<ProjectData, 'id' | 'name' | 'mapConfig' | 'lots'>;
}

export function LotMapSection({ project }: LotMapSectionProps) {
  const headingId = useId();
  const detailPanelId = useId();

  const orderedLots = useMemo(
    () => sortLotsAscending(project.lots),
    [project.lots],
  );
  const allUnavailable = useMemo(
    () => areAllLotsUnavailable(orderedLots),
    [orderedLots],
  );

  const [selectedLotId, setSelectedLotId] = useState<string | undefined>(
    () => getInitialSelectedLot(orderedLots)?.id,
  );

  // Al cambiar de desarrollo, recalcular la preselección inicial (RF-4.3)
  useEffect(() => {
    setSelectedLotId(getInitialSelectedLot(orderedLots)?.id);
  }, [project.id, orderedLots]);

  const selectedLot = useMemo(
    () => orderedLots.find((lot) => lot.id === selectedLotId),
    [orderedLots, selectedLotId],
  );

  return (
    <section
      aria-labelledby={headingId}
      className="border-b border-line bg-cream py-14 md:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        {/* Cabecera y leyenda binaria */}
        <div className="flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>Plano interactivo</Eyebrow>
            <h2
              id={headingId}
              className="mt-3 font-display text-[30px] leading-[1.05] tracking-[-0.025em] text-ink sm:text-[38px] lg:text-[44px]"
            >
              Disponibilidad de parcelas
            </h2>
            <p className="mt-2 max-w-[58ch] font-sans text-[14px] text-ink">
              Seleccioná un lote en el plano o desde el listado para ver su
              superficie, estado actual y consultar directamente por WhatsApp.
            </p>
          </div>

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
        </div>

        {/* Selector auxiliar sincronizado (móvil 360px + acceso rápido teclado) */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <LotAuxiliarySelect
            lots={orderedLots}
            selectedLotId={selectedLot?.id}
            onSelectLot={setSelectedLotId}
            className="sm:max-w-[380px]"
          />
          <a
            href={`#${detailPanelId}`}
            className="inline-flex min-h-[44px] items-center font-sans text-[12px] font-medium text-green underline underline-offset-4 transition-colors duration-150 hover:text-green-hover"
          >
            Ir al detalle de la parcela seleccionada
          </a>
        </div>

        {/* Plano SVG + Panel lateral */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
          <LotMapSvg
            mapConfig={project.mapConfig}
            lots={orderedLots}
            selectedLotId={selectedLot?.id}
            onSelectLot={setSelectedLotId}
          />
          <LotDetailPanel
            id={detailPanelId}
            projectName={project.name}
            lot={selectedLot}
            allUnavailable={allUnavailable}
          />
        </div>
      </div>
    </section>
  );
}
