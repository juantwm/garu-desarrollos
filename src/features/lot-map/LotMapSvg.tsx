import { useState, type KeyboardEvent } from 'react';
import { getLotStatusLabel } from '../../lib/lots';
import type { LotParcel, ProjectMapConfig } from '../../types/project';

export interface LotMapSvgProps {
  readonly mapConfig: ProjectMapConfig;
  readonly lots: ReadonlyArray<LotParcel>;
  readonly selectedLotId: string | undefined;
  readonly onSelectLot: (lotId: string) => void;
  readonly schematic?: boolean;
}

export function LotMapSvg({
  mapConfig,
  lots,
  selectedLotId,
  onSelectLot,
  schematic = false,
}: LotMapSvgProps) {
  const [hoveredLotId, setHoveredLotId] = useState<string | null>(null);

  const handleLotKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    lotId: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectLot(lotId);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-none border border-line bg-map-canvas">
      {schematic && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line bg-paper px-3 py-2.5 font-sans text-[12px] text-ink sm:px-4">
          <p className="font-semibold">Plano orientativo</p>
          <p className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-3 border-2 border-ink bg-[#b7c6b3]" />
            Parcela seleccionada
          </p>
        </div>
      )}
      <svg
        viewBox={mapConfig.viewBox}
        role="group"
        aria-label={mapConfig.ariaLabel}
        className="block h-auto w-full select-none"
      >
        {/* Fondo aéreo definitivo (Hito B) si está disponible */}
        {mapConfig.backgroundPhoto.status === 'ready' &&
        mapConfig.backgroundPhoto.src ? (
          <image
            href={mapConfig.backgroundPhoto.src}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
            opacity="0.32"
          />
        ) : null}

        {/* Retícula territorial sutil de referencia */}
        <g aria-hidden="true" stroke="#232d29" strokeOpacity="0.07" strokeWidth="1">
          <line x1="0" y1="320" x2="1000" y2="320" strokeDasharray="6 6" />
          <line x1="500" y1="0" x2="500" y2="640" strokeDasharray="6 6" />
        </g>

        {/* Marca cardinal editorial discreta */}
        <g aria-hidden="true" transform="translate(952, 34)">
          <text
            x="0"
            y="0"
            textAnchor="middle"
            className="fill-muted font-sans text-[11px] font-bold tracking-[0.14em]"
          >
            N
          </text>
          <line
            x1="0"
            y1="6"
            x2="0"
            y2="20"
            stroke="#68736b"
            strokeWidth="1.25"
          />
          <polyline
            points="-3.5,10 0,6 3.5,10"
            fill="none"
            stroke="#68736b"
            strokeWidth="1.25"
          />
        </g>

        {/* Parcelas interactivas */}
        {lots.map((lot) => {
          const isSelected = lot.id === selectedLotId;
          const isHovered = lot.id === hoveredLotId;
          const isAvailable = lot.status === 'DISPONIBLE';
          const statusLabel = getLotStatusLabel(lot.status);
          const shortCode = String(lot.order).padStart(2, '0');

          const fillClass = schematic
            ? isSelected ? 'fill-[#b7c6b3]' : 'fill-paper'
            : isAvailable ? 'fill-lot-available-fill' : 'fill-lot-unavailable-fill';

          const strokeClass = isSelected
            ? 'stroke-lot-stroke-active'
            : isHovered
              ? 'stroke-lot-stroke-hover'
              : schematic ? 'stroke-muted' : 'stroke-paper';

          const strokeWidth = isSelected ? 3.25 : isHovered ? 2.25 : 1.5;

          const shapeProps = {
            className: [
              fillClass,
              strokeClass,
              schematic
                ? 'group-focus-visible/parcel:stroke-ink group-focus-visible/parcel:[stroke-width:3] group-focus-visible/parcel:[stroke-dasharray:3_2] transition-none'
                : 'transition-[fill,stroke,opacity] duration-150 ease-[var(--ease-editorial)]',
            ].join(' '),
            fillOpacity: isSelected ? 1 : isHovered ? 0.96 : 0.88,
            strokeWidth,
            vectorEffect: 'non-scaling-stroke' as const,
          };

          return (
            <g
              key={lot.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={schematic ? lot.label : `${lot.label}, ${lot.surfaceLabel}, ${statusLabel}`}
              data-lot-id={lot.id}
              data-lot-status={schematic ? undefined : lot.status}
              onClick={() => onSelectLot(lot.id)}
              onKeyDown={(event) => handleLotKeyDown(event, lot.id)}
              onMouseEnter={() => setHoveredLotId(lot.id)}
              onMouseLeave={() =>
                setHoveredLotId((current) =>
                  current === lot.id ? null : current,
                )
              }
              className={schematic ? 'group/parcel cursor-pointer focus-visible:outline-none' : 'cursor-pointer'}
            >
              {lot.geometry.kind === 'polygon' ? (
                <polygon points={lot.geometry.points} {...shapeProps} />
              ) : (
                <path d={lot.geometry.d} {...shapeProps} />
              )}

              <text
                x={lot.labelPoint.x}
                y={lot.labelPoint.y}
                textAnchor="middle"
                dominantBaseline="central"
                pointerEvents="none"
                className={[
                  'fill-ink font-sans tabular-nums',
                  schematic ? 'text-[26px] sm:text-[18px] lg:text-[15px]' : 'text-[13px]',
                  isSelected ? 'font-bold' : 'font-semibold',
                ].join(' ')}
              >
                {shortCode}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
