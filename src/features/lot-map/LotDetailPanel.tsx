import { getButtonClasses } from '../../components/ui/Button';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { StatusPill } from '../../components/ui/StatusPill';
import { buildLotWhatsAppUrl } from '../../lib/whatsappUrl';
import type { LotParcel } from '../../types/project';

export interface LotDetailPanelProps {
  readonly projectName: string;
  readonly lot: LotParcel | undefined;
  readonly allUnavailable: boolean;
  readonly id?: string;
}

export function LotDetailPanel({
  projectName,
  lot,
  allUnavailable,
  id,
}: LotDetailPanelProps) {
  if (!lot) {
    return (
      <aside
        id={id}
        aria-label="Detalle de la parcela seleccionada"
        className="rounded-none border border-line bg-paper p-6 sm:p-7"
      >
        <Eyebrow>Ficha de parcela</Eyebrow>
        <p className="mt-4 font-sans text-[14px] text-muted">
          Seleccioná una parcela en el plano para ver su detalle.
        </p>
      </aside>
    );
  }

  const isAvailable = lot.status === 'DISPONIBLE';
  const whatsAppUrl = buildLotWhatsAppUrl(projectName, lot);
  const ctaLabel = isAvailable
    ? 'Consultar este lote por WhatsApp'
    : 'Consultar otros lotes disponibles';

  return (
    <aside
      id={id}
      aria-label="Detalle de la parcela seleccionada"
      className="flex flex-col justify-between rounded-none border border-line bg-paper p-6 sm:p-7"
    >
      <div>
        {allUnavailable ? (
          <div
            role="status"
            className="mb-5 rounded-none border border-lot-unavailable-text/25 bg-lot-unavailable-bg px-4 py-3 font-sans text-[13px] leading-[1.5] text-lot-unavailable-text"
          >
            Actualmente no hay lotes disponibles en {projectName}. Podés
            escribirnos por WhatsApp para consultar por próximas
            disponibilidades o por nuestro otro desarrollo.
          </div>
        ) : null}

        <div aria-live="polite" aria-atomic="true">
          <Eyebrow>{projectName}</Eyebrow>
          <h3 className="mt-3 font-display text-[28px] leading-[1.08] tracking-[-0.02em] text-ink">
            {lot.label}
          </h3>

          <dl className="mt-6 border-t border-line">
            <div className="flex items-center justify-between gap-4 border-b border-line py-3.5">
              <dt className="font-sans text-[13px] text-muted">Estado</dt>
              <dd>
                <StatusPill status={lot.status} />
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-line py-3.5">
              <dt className="font-sans text-[13px] text-muted">Superficie</dt>
              <dd className="font-sans text-[14px] font-medium tabular-nums text-ink">
                {lot.surfaceLabel}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-line py-3.5">
              <dt className="font-sans text-[13px] text-muted">Precio</dt>
              <dd className="font-sans text-[14px] font-medium text-ink">
                {lot.price}
              </dd>
            </div>
          </dl>

          {!isAvailable && !allUnavailable ? (
            <p className="mt-4 font-sans text-[13px] leading-[1.55] text-muted">
              Esta parcela ya no se encuentra disponible. Podés consultarnos por
              WhatsApp por otros lotes disponibles en {projectName}.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={getButtonClasses({ variant: 'primary', fullWidth: true })}
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">↗</span>
        </a>
        <p className="font-sans text-[12px] leading-[1.45] text-muted">
          Abre WhatsApp en una nueva pestaña con el detalle de tu consulta.
        </p>
      </div>
    </aside>
  );
}
