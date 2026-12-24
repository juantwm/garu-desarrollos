import { useEffect, useId, type ReactNode } from 'react';
import { HomeHero } from '../components/HomeHero';
import { HomeDevelopments } from '../components/HomeDevelopments';
import { HomeInstitutional } from '../components/HomeInstitutional';
import { HomeInfrastructure } from '../components/HomeInfrastructure';
import { SharedMoments } from '../components/SharedMoments';
import { Eyebrow } from '../components/ui/Eyebrow';
import { SITE_COPY } from '../data/siteCopy';

export interface HomePageProps {
  readonly contactSection?: ReactNode;
}

const HOME_SECTION_HASHES = new Set([
  '#desarrollos',
  '#nuestra-desarrolladora',
  '#del-camino-a-la-parcela',
  '#momentos-compartidos',
]);

export function HomePage({ contactSection }: HomePageProps) {
  const contactHeadingId = useId();

  useEffect(() => {
    document.title = `${SITE_COPY.brandName} — ${SITE_COPY.locationShort}`;
  }, []);

  // Re-alinear el desplazamiento inicial si la carga de fuentes altera la altura
  // previa al ancla solicitada en Inicio.
  useEffect(() => {
    const target = window.location.hash;
    if (!HOME_SECTION_HASHES.has(target) || !document.fonts) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (active && window.scrollY === 0 && window.location.hash === target) {
        document.getElementById(target.slice(1))?.scrollIntoView({ block: 'start' });
      }
    });
    return () => { active = false; };
  }, []);

  return (
    <>
      <HomeHero />

      <HomeDevelopments />

      <HomeInstitutional />

      <HomeInfrastructure />

      <SharedMoments />

      {/* Sección única de formulario de contacto en Inicio */}
      {contactSection ?? (
        <section
          id="contacto"
          tabIndex={-1}
          aria-labelledby={contactHeadingId}
          className="bg-sand py-14 outline-none md:py-20 lg:py-28"
        >
          <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
            <Eyebrow>Contacto</Eyebrow>
            <h2
              id={contactHeadingId}
              className="mt-3 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-ink"
            >
              Dejanos tu consulta
            </h2>
          </div>
        </section>
      )}
    </>
  );
}
