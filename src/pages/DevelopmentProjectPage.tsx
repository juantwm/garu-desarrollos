import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { WHATSAPP_CONFIG } from '../data/whatsapp';
import { useEditorialReveal } from '../lib/useEditorialReveal';
import { buildContextWhatsAppUrl, buildWhatsAppUrl } from '../lib/whatsappUrl';
import { ArchitecturalLotMap } from '../features/lot-map/ArchitecturalLotMap';
import type { SourcePlan, SourcedParcel } from '../features/lot-map/sourcePlan';
import type { ParcelDimensionCatalog } from '../features/lot-map/parcelDimensions';
import type { ProjectData } from '../types/project';
import type { DevelopmentPhoto, DevelopmentOverviewData, DevelopmentLocationData } from '../data/projects/developmentEditorial';
import { DevelopmentHero } from '../components/villa-bastias/VillaBastiasSections';
import { DevelopmentOverview, DevelopmentLocation } from '../components/development/DevelopmentEditorialSections';
import '../components/villa-bastias/VillaBastias.css';

function useDevelopmentAnchors(projectId: string, mapAnchorId: string, inquiryAnchorId: string, locationAnchorId: string) {
  const { hash } = useLocation();

  useEffect(() => {
    const allowedAnchors = new Set([mapAnchorId,inquiryAnchorId,locationAnchorId]);
    let frame = 0;
    let settleFrame = 0;
    let generation = 0;
    let userMoved = false;
    let disposed = false;

    const alignAnchor = (requested: string, moveFocus: boolean) => {
      if (window.location.pathname !== '/' + projectId || window.location.hash !== '#' + requested) return;
      const target = document.getElementById(requested);
      if (!target) return;
      const margin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - margin) > 2) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      if (moveFocus) target.focus({ preventScroll: true });
    };

    const restoreAnchor = () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(settleFrame);
      const currentGeneration = ++generation;
      userMoved = false;
      const requested = window.location.hash.slice(1);
      if (!allowedAnchors.has(requested)) return;

      // El chunk y sus tipografías pueden modificar la altura de los bloques
      // anteriores al destino. Alinear al montar y, si aún no hubo interacción,
      // una sola vez tras completar la carga de las fuentes.
      frame = window.requestAnimationFrame(() => {
        if (!disposed && !userMoved && currentGeneration === generation) {
          alignAnchor(requested, true);
        }
      });
      if (document.fonts) {
        void document.fonts.ready.then(() => {
          if (disposed || userMoved || currentGeneration !== generation) return;
          settleFrame = window.requestAnimationFrame(() => {
            if (!disposed && !userMoved && currentGeneration === generation) {
              alignAnchor(requested, false);
            }
          });
        });
      }
    };

    const stopSettling = () => { userMoved = true; };
    restoreAnchor();
    window.addEventListener('hashchange', restoreAnchor);
    window.addEventListener('wheel', stopSettling, { passive: true });
    window.addEventListener('pointerdown', stopSettling, { passive: true });
    window.addEventListener('touchstart', stopSettling, { passive: true });
    window.addEventListener('keydown', stopSettling);
    return () => {
      disposed = true;
      window.removeEventListener('hashchange', restoreAnchor);
      window.removeEventListener('wheel', stopSettling);
      window.removeEventListener('pointerdown', stopSettling);
      window.removeEventListener('touchstart', stopSettling);
      window.removeEventListener('keydown', stopSettling);
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(settleFrame);
    };
  }, [hash,projectId,mapAnchorId,inquiryAnchorId,locationAnchorId]);
}

interface Props {
  readonly project: Pick<ProjectData,'id'|'name'|'location'>;
  readonly titleLines: readonly string[];
  readonly hero: DevelopmentPhoto;
  readonly heroCopy: string;
  readonly overview: DevelopmentOverviewData;
  readonly location: DevelopmentLocationData;
  readonly plan?: SourcePlan;
  readonly dimensionCatalog?: ParcelDimensionCatalog;
  readonly inquiryAnchorId: string;
  readonly headingPrefix: string;
  readonly metaDescription?: string;
}
export function DevelopmentProjectPage({project,titleLines,hero,heroCopy,overview,location,plan,dimensionCatalog,inquiryAnchorId,headingPrefix,metaDescription}:Props) {
  const [selectedParcel, setSelectedParcel] = useState<SourcedParcel>();
  const closingRef = useRef<HTMLElement>(null);
  useEditorialReveal(closingRef);
  const mapAnchorId='plano-'+project.id;
  const locationAnchorId='ubicacion-'+project.id;
  useDevelopmentAnchors(project.id,mapAnchorId,inquiryAnchorId,locationAnchorId);
  useEffect(()=>{
    document.title=project.name+' - Ga/Ru Desarrollos S.A.S.';
    if(!metaDescription)return;
    const meta=document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const original=meta?.content;
    if(meta)meta.content=metaDescription;
    return ()=>{if(meta&&original!==undefined)meta.content=original;};
  },[project.name,metaDescription]);
  const consultationUrl = buildContextWhatsAppUrl(project.name, selectedParcel?.label);
  const visitSubject = selectedParcel
    ? 'la parcela ' + selectedParcel.label + ' en ' + project.name
    : 'el desarrollo ' + project.name;
  const visitUrl = buildWhatsAppUrl(
    WHATSAPP_CONFIG.phoneE164,
    'Hola, te hablo desde la página de Ga/Ru Desarrollos. Quisiera coordinar una visita para conocer ' + visitSubject + '.',
  );

  return (
    <div className="villa-bastias" data-development={project.id}>
      <DevelopmentHero titleLines={titleLines} location={project.location} photo={hero} copy={heroCopy} headingId={headingPrefix+"-title"} mapAnchorId={mapAnchorId} inquiryAnchorId={inquiryAnchorId} />
      <DevelopmentOverview data={overview} />


      <div id={mapAnchorId} className="villa-bastias__map" tabIndex={-1}>
        {plan ? (
          <ArchitecturalLotMap
            project={project}
            plan={plan}

            dimensionCatalog={dimensionCatalog}
            onParcelSelect={setSelectedParcel}
          />
        ) : (
          <section className="mx-auto max-w-editorial px-4 py-14 sm:px-6" aria-labelledby="villa-plan-pending-heading">
            <h2 className="font-display text-[clamp(2rem,5vw,3.75rem)]" id="villa-plan-pending-heading">Encontrá tu lugar.</h2>
            <p className="mt-3 font-sans leading-relaxed">El plano necesita verificación. Podés consultar por el desarrollo mientras tanto.</p>
            <a href={'#' + inquiryAnchorId} className="mt-4 inline-flex min-h-11 items-center font-sans font-semibold underline underline-offset-4">Consultar por {project.name}</a>
          </section>
        )}
      </div>

      <DevelopmentLocation data={location} anchorId={locationAnchorId} />

      <section
        id={inquiryAnchorId}
        ref={closingRef}
        className="villa-bastias__closing"
        tabIndex={-1}
        aria-labelledby={headingPrefix+"-closing-title"}
      >
        <div className="villa-bastias__closing-inner">
          <div className="villa-bastias__closing-copy">
            <h2 id={headingPrefix+"-closing-title"} className="villa-bastias__closing-title">
              Vení a conocer <em>tu próximo lugar.</em>
            </h2>
            <p className="villa-bastias__closing-description">
              Consultanos por {project.name} o coordiná una visita para conocer el desarrollo.
            </p>
          </div>
          {!WHATSAPP_CONFIG.isPlaceholderNumber && (
            <div className="villa-bastias__closing-actions">
              <a
                href={visitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="villa-bastias__closing-cta"
              >
                Coordinar una visita
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none">
                  <path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a
                href={consultationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="villa-bastias__closing-cta villa-bastias__closing-cta--secondary"
              >
                Consultar por WhatsApp
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
