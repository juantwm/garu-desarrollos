import type { SourcedParcel, SourcePlan } from './sourcePlan';
import { formatDocumentedNumber, placeDimensionLabels, type ParcelDimensionCatalog, type DocumentedParcelDimensions } from './parcelDimensions';
import './ParcelDimensions.css';

export function ParcelDimensionOverlay({ parcel, dimensions, plan, pixelsPerUnit }: {
  readonly parcel: SourcedParcel;
  readonly dimensions: DocumentedParcelDimensions;
  readonly plan: SourcePlan;
  readonly pixelsPerUnit: number;
}) {
  const labels = placeDimensionLabels(parcel.d, dimensions.sides, plan.viewBox, pixelsPerUnit, parcel.labelPoint, plan.parcels.filter((p) => p.id !== parcel.id).map((p) => p.labelPoint));
  if (!labels.length) return null;
  return (
    <g aria-hidden="true" pointerEvents="none" className="garu-parcel-dimensions" data-parcel-dimensions={parcel.id}>
      {labels.map((label) => (
        <g key={label.side} data-dimension-side={label.side}>
          <line x1={label.edgeX} y1={label.edgeY} x2={label.x} y2={label.y}
            stroke="#42584a" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
          <text x={label.x} y={label.y} fontSize={label.fontSize} strokeWidth={label.fontSize * .28}
            transform={`rotate(${label.angle} ${label.x} ${label.y})`}
            textAnchor="middle" dominantBaseline="central" className="garu-parcel-dimension-label">{label.text}</text>
        </g>
      ))}
    </g>
  );
}

export function ParcelDimensionDetails({ dimensions, source }: {
  readonly dimensions: DocumentedParcelDimensions;
  readonly source: ParcelDimensionCatalog['source'];
}) {
  const verified = dimensions.sides.filter(Boolean).length;
  return (
    <div className="garu-parcel-sheet">
      <dl className="garu-parcel-sheet__summary">
        <div>
          <dt>Superficie {source.status === 'anteproyecto' ? 'según anteproyecto' : 'documentada'}</dt>
          <dd className="garu-parcel-sheet__area">{dimensions.surfaceM2 ? formatDocumentedNumber(dimensions.surfaceM2) + ' m²' : 'A confirmar'}</dd>
        </div>
        <div>
          <dt>Disponibilidad</dt>
          <dd>{dimensions.availability ? (dimensions.availability === 'DISPONIBLE' ? 'Disponible' : 'No disponible') : 'A confirmar con Ga/Ru'}</dd>
        </div>
      </dl>
      <div className="garu-parcel-sheet__sides">
        <h4>Dimensiones de los lados</h4>
        <p>{verified} de {dimensions.sides.length} cotas documentadas en el trazado.</p>
        <dl>
          {dimensions.sides.map((side, i) => (
            <div key={i}><dt>Lado {i + 1}</dt><dd>{side ? formatDocumentedNumber(side) + ' m' : 'A confirmar'}</dd></div>
          ))}
        </dl>
      </div>
      <p className="garu-parcel-sheet__source">{source.title} · {source.date}.
        {source.status === 'anteproyecto' ? ' Documento sin visación confirmada. Medidas y superficie sujetas a validación definitiva.' : ''}
      </p>
    </div>
  );
}