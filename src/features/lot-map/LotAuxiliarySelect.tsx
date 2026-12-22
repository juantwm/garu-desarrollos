import { useId, type ChangeEvent } from 'react';
import { getLotStatusLabel, sortLotsAscending } from '../../lib/lots';
import type { LotParcel } from '../../types/project';

export interface LotAuxiliarySelectProps {
  readonly lots: ReadonlyArray<LotParcel>;
  readonly selectedLotId: string | undefined;
  readonly onSelectLot: (lotId: string) => void;
  readonly className?: string;
  readonly schematic?: boolean;
}

/**
 * Selector auxiliar de parcelas sincronizado con el plano SVG y el panel lateral (RF-4.4).
 * Facilita la selección precisa desde 360px y el acceso directo por teclado sin recorrer
 * secuencialmente las ~30 parcelas del plano.
 */
export function LotAuxiliarySelect({
  lots,
  selectedLotId,
  onSelectLot,
  className = '',
  schematic = false,
}: LotAuxiliarySelectProps) {
  const selectId = useId();
  const orderedLots = sortLotsAscending(lots);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextId = event.target.value;
    if (nextId) {
      onSelectLot(nextId);
    }
  };

  return (
    <div className={['w-full', className].filter(Boolean).join(' ')}>
      <label
        htmlFor={selectId}
        className="mb-2 block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
      >
        {schematic ? 'Parcela' : 'Seleccionar parcela por listado'}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={selectedLotId ?? ''}
          onChange={handleChange}
          className={schematic
            ? 'min-h-[44px] w-full cursor-pointer appearance-none rounded-none border border-muted bg-paper py-2.5 pl-4 pr-11 font-sans text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green'
            : 'min-h-[44px] w-full cursor-pointer appearance-none rounded-none border border-line bg-paper py-2.5 pl-4 pr-11 font-sans text-[14px] text-ink transition-colors duration-150 ease-[var(--ease-editorial)] hover:border-input-line focus:border-green'}
        >
          {schematic && (
            <option value="" disabled>Elegí una parcela</option>
          )}
          {orderedLots.map((lot) => (
            <option key={lot.id} value={lot.id}>
              {schematic ? lot.label : `${lot.label} — ${getLotStatusLabel(lot.status)}`}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-ink"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <polyline points="5,8 10,13 15,8" />
          </svg>
        </span>
      </div>
    </div>
  );
}
