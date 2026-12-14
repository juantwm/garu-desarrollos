import { getLotStatusLabel } from '../../lib/lots';
import type { LotStatus } from '../../types/project';

export interface StatusPillProps {
  readonly status: LotStatus;
  readonly className?: string;
}

/** Única excepción con border-radius rounded-full en todo el sistema (DESIGN.md) */
export function StatusPill({ status, className = '' }: StatusPillProps) {
  const isAvailable = status === 'DISPONIBLE';
  const label = getLotStatusLabel(status);

  return (
    <span
      className={[
        'inline-flex items-center gap-2 rounded-full px-3 py-1',
        'font-sans text-[12px] font-semibold leading-none tracking-[0.01em]',
        isAvailable
          ? 'bg-lot-available-bg text-lot-available-text'
          : 'bg-lot-unavailable-bg text-lot-unavailable-text',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        aria-hidden="true"
        className={[
          'inline-block h-2 w-2 shrink-0 rounded-full',
          isAvailable ? 'bg-lot-available-fill' : 'bg-lot-unavailable-fill',
        ].join(' ')}
      />
      <span>{label}</span>
    </span>
  );
}
