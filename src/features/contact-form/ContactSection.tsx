import { useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getButtonClasses } from '../../components/ui/Button';
import { getProjectBySlug } from '../../data/projects';
import { WHATSAPP_CONFIG } from '../../data/whatsapp';
import { useEditorialReveal } from '../../lib/useEditorialReveal';
import { buildContextWhatsAppUrl } from '../../lib/whatsappUrl';
import type { ProjectSlug } from '../../types/project';
import { ContactForm } from './ContactForm';
import './ContactSection.css';
import villaSource from '../lot-map/source-plans/vista-alta-i.json';
import peralSource from '../lot-map/source-plans/vista-alta-el-peral.json';

function isProjectSlug(value: string | undefined): value is ProjectSlug {
  return value === 'vista-alta-i' || value === 'vista-alta-el-peral';
}

export function ContactSection() {
  const headingId = useId();
  const selectorId = useId();
  const location = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  const contextControl = useRef<HTMLElement>(null);
  useEditorialReveal(sectionRef);
  const [projectChoice, setProjectChoice] = useState<{
    readonly locationKey: string;
    readonly project: ProjectSlug | null;
  }>();

  const params = location.pathname === '/' && location.hash === '#contacto'
    ? new URLSearchParams(location.search)
    : null;
  const entries = params?.getAll('proyecto') ?? [];
  const entry = entries.length === 1 ? entries[0] : undefined;
  const incomingProject = isProjectSlug(entry) ? entry : null;
  const lotEntries = params?.getAll('parcela') ?? [];
  const requestedLotId = lotEntries.length === 1 ? lotEntries[0] : undefined;
  const incomingLot = incomingProject && requestedLotId
    ? (incomingProject === 'vista-alta-i' ? villaSource : peralSource).parcels.find((parcel) => parcel.id === requestedLotId)
    : undefined;
  const hasProjectChoice = projectChoice?.locationKey === location.key;
  const selectedProject = incomingProject && hasProjectChoice
    ? projectChoice.project
    : incomingProject;
  const projectName = selectedProject ? getProjectBySlug(selectedProject).name : null;
  const lotLabel = projectName && !hasProjectChoice ? incomingLot?.label : undefined;
  const whatsAppUrl = buildContextWhatsAppUrl(projectName, lotLabel);

  function chooseProject(project: ProjectSlug | null) {
    setProjectChoice({ locationKey: location.key, project });
  }

  const noteActionClass =
    'inline-flex min-h-11 items-center gap-2 font-sans text-[13px] font-semibold text-green underline underline-offset-4 focus-visible:outline-green';

  return (
    <section
      id="contacto"
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      className="contact-section bg-sand py-9 outline-none md:py-12 lg:py-16"
    >
      <div className="mx-auto grid max-w-editorial grid-cols-1 gap-5 px-5 sm:px-6 md:gap-8 lg:grid-cols-12 lg:items-start lg:gap-14 lg:px-10">
        <div className="contact-section__intro min-w-0 lg:col-span-5 lg:pt-3">
          <h2
            id={headingId}
            className="font-display text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.02] tracking-[-0.025em] text-ink text-balance max-w-[13ch]"
          >
            Hablemos de tu próximo lugar.
          </h2>
          <p className="mt-3 max-w-[38ch] font-sans text-[15px] leading-relaxed text-ink sm:text-base lg:mt-5">
            Consultanos por nuestros desarrollos, los lotes disponibles o para coordinar una visita.
          </p>

          <div className="mt-5 lg:mt-7">
            {!WHATSAPP_CONFIG.isPlaceholderNumber ? (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClasses({ variant: 'primary', className: 'contact-section__wa-cta w-full sm:w-fit text-center leading-[1.25] focus-visible:outline-green-close' })}
              >
                Consultar por WhatsApp
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" className="contact-section__wa-arrow shrink-0"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
            ) : (
              <p className="font-sans text-[13px] leading-snug text-ink/75">WhatsApp pendiente de confirmar</p>
            )}
          </div>

          {incomingProject ? (
            <div key={location.key} className="mt-5 max-w-[26rem] border-t border-green/45 pt-3 text-ink lg:mt-9 lg:pt-4">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.13em] text-green">
                Referencia de la consulta
              </p>
              <div aria-live="polite" className="mt-1">
                <p className="font-display text-[clamp(1.5rem,4vw,2rem)] leading-[1.12] tracking-[-0.015em]">
                  {projectName ?? 'Consulta general'}
                </p>
                {lotLabel ? <p className="mt-1 font-sans text-sm leading-snug">{lotLabel}</p> : null}
              </div>
              {projectName ? (
                <p className="mt-1 font-sans text-[13px] leading-snug text-ink/75">
                  Se agrega al mensaje al enviarlo.
                </p>
              ) : null}
              <div className="mt-0.5 flex flex-wrap items-start gap-x-5">
                <details className="group w-fit max-w-full open:w-full">
                  <summary ref={contextControl} className={noteActionClass}>
                    Cambiar desarrollo
                    <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true" className="group-open:rotate-180">
                      <path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <label htmlFor={selectorId} className="block font-sans text-sm font-medium">
                    Desarrollo de la consulta
                  </label>
                  <select
                    id={selectorId}
                    value={selectedProject ?? ''}
                    onChange={(event) => {
                      const value = event.target.value;
                      chooseProject(isProjectSlug(value) ? value : null);
                    }}
                    className="mt-2 min-h-11 w-full border border-muted bg-paper px-3 font-sans text-base text-ink focus-visible:outline-green"
                  >
                    <option value="">Consulta general (sin desarrollo)</option>
                    <option value="vista-alta-i">{getProjectBySlug('vista-alta-i').name}</option>
                    <option value="vista-alta-el-peral">{getProjectBySlug('vista-alta-el-peral').name}</option>
                  </select>
                </details>
                {lotLabel ? (
                  <button
                    type="button"
                    onClick={() => {
                      chooseProject(selectedProject);
                      contextControl.current?.focus({ preventScroll: true });
                    }}
                    className={noteActionClass}
                  >
                    Quitar parcela
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="contact-section__form min-w-0 lg:col-span-7">
          <ContactForm preview={{ projectName, lotLabel }} />
        </div>
      </div>
    </section>
  );
}
