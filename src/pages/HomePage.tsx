import { useEffect, useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { scrollToContactSection } from '../components/layout/Header';
import { Button, getButtonClasses } from '../components/ui/Button';
import { Eyebrow } from '../components/ui/Eyebrow';
import { MediaPlaceholder } from '../components/ui/MediaPlaceholder';
import { PROJECTS_LIST } from '../data/projects';
import { SITE_COPY } from '../data/siteCopy';

export interface HomePageProps {
  readonly contactSection?: ReactNode;
}

export function HomePage({ contactSection }: HomePageProps) {
  const projectsHeadingId = useId();
  const institutionalHeadingId = useId();
  const processHeadingId = useId();
  const contactHeadingId = useId();

  useEffect(() => {
    document.title = `${SITE_COPY.brandName} — ${SITE_COPY.locationShort}`;
  }, []);

  const { homeHero, institutional, process } = SITE_COPY;
  const institutionalItems = [
    institutional.history,
    institutional.mission,
    institutional.vision,
  ];

  return (
    <>
      {/* Hero principal */}
      <section className="border-b border-line bg-cream py-14 md:py-20 lg:py-28">
        <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow>{homeHero.eyebrow}</Eyebrow>
              <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.025em] text-ink">
                {homeHero.titlePrefix}{' '}
                <em className="font-normal italic">{homeHero.titleEmphasis}</em>{' '}
                {homeHero.titleSuffix}
              </h1>
              <p className="mt-6 max-w-[54ch] font-sans text-[16px] leading-[1.65] text-ink">
                {homeHero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#desarrollos"
                  className={getButtonClasses({ variant: 'primary' })}
                >
                  <span>{homeHero.primaryCta}</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <Button
                  variant="secondary"
                  onClick={() => scrollToContactSection()}
                >
                  {homeHero.secondaryCta}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              {homeHero.heroPhoto.status === 'ready' &&
              homeHero.heroPhoto.src ? (
                <figure className="overflow-hidden rounded-none border border-line bg-paper">
                  <img
                    src={homeHero.heroPhoto.src}
                    alt={homeHero.heroPhoto.alt}
                    decoding="async"
                    className="aspect-[16/10] w-full rounded-none object-cover"
                  />
                </figure>
              ) : (
                <div className="rounded-none border border-line bg-paper p-3">
                  <MediaPlaceholder
                    kind="photo"
                    aspect="16/10"
                    label={homeHero.heroPhoto.placeholderLabel}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tarjetas de desarrollos */}
      <section
        id="desarrollos"
        aria-labelledby={projectsHeadingId}
        className="border-b border-line bg-sand py-14 md:py-20 lg:py-28"
      >
        <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
          <div className="border-b border-line pb-6">
            <Eyebrow>Desarrollos vigentes</Eyebrow>
            <h2
              id={projectsHeadingId}
              className="mt-3 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-ink"
            >
              Dos loteos en Tupungato
            </h2>
            <p className="mt-2 max-w-[56ch] font-sans text-[14px] text-ink">
              Explorá el plano interactivo de cada emprendimiento para conocer
              disponibilidad actualizada y superficies por parcela.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {PROJECTS_LIST.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col rounded-none border border-line bg-paper transition-colors duration-150 ease-[var(--ease-editorial)] hover:border-input-line"
              >
                {project.heroPhoto.status === 'ready' &&
                project.heroPhoto.src ? (
                  <img
                    src={project.heroPhoto.src}
                    alt={project.heroPhoto.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full rounded-none border-b border-line object-cover"
                  />
                ) : (
                  <div className="border-b border-line p-3">
                    <MediaPlaceholder
                      kind="photo"
                      aspect="16/10"
                      label={project.heroPhoto.placeholderLabel}
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <Eyebrow showRule={false}>{project.location}</Eyebrow>
                    <h3 className="mt-2.5 font-display text-[28px] leading-[1.1] tracking-[-0.02em] text-ink">
                      {project.name}
                    </h3>
                    <p className="mt-3 font-sans text-[14px] leading-[1.65] text-muted">
                      {project.summary}
                    </p>

                    <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
                      {project.highlights.slice(0, 2).map((item) => (
                        <div key={item.label}>
                          <dt className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-muted">
                            {item.label}
                          </dt>
                          <dd className="mt-1 font-sans text-[13px] font-medium text-ink">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="mt-6 border-t border-line pt-5">
                    <Link
                      to={`/${project.id}`}
                      className={getButtonClasses({
                        variant: 'primary',
                        fullWidth: true,
                      })}
                    >
                      <span>Ver plano y lotes de {project.name}</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-150 ease-[var(--ease-editorial)] group-hover:translate-x-[3px]"
                      >
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Propuesta institucional: Historia, Misión y Visión */}
      <section
        aria-labelledby={institutionalHeadingId}
        className="border-b border-line bg-cream py-14 md:py-20 lg:py-28"
      >
        <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
          <div className="max-w-[68ch]">
            <Eyebrow>{institutional.eyebrow}</Eyebrow>
            <h2
              id={institutionalHeadingId}
              className="mt-3 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-ink"
            >
              {institutional.title}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
            {institutionalItems.map((block) => (
              <article
                key={block.title}
                className="border-t border-line pt-6"
              >
                <h3 className="font-display text-[26px] leading-[1.12] tracking-[-0.02em] text-ink">
                  {block.title}
                </h3>
                <p className="mt-3 font-sans text-[14px] leading-[1.65] text-ink">
                  {block.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pasos del proceso de adquisición */}
      <section
        aria-labelledby={processHeadingId}
        className="border-b border-line bg-sage-soft py-14 md:py-20 lg:py-28"
      >
        <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
          <div className="max-w-[60ch]">
            <Eyebrow>{process.eyebrow}</Eyebrow>
            <h2
              id={processHeadingId}
              className="mt-3 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-ink"
            >
              {process.title}
            </h2>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {process.steps.map((step) => (
              <li
                key={step.number}
                className="border-t border-line pt-5"
              >
                <div className="flex items-center gap-3">
                  <span className="block font-display text-[32px] leading-none tabular-nums text-green">
                    {step.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-px w-[23px] bg-clay"
                  />
                </div>
                <h3 className="mt-4 font-display text-[22px] leading-[1.15] tracking-[-0.02em] text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 font-sans text-[14px] leading-[1.65] text-ink">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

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
