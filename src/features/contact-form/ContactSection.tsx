import { useId } from 'react';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { buildFooterWhatsAppUrl } from '../../lib/whatsappUrl';
import { ContactForm } from './ContactForm';

export function ContactSection() {
  const headingId = useId();
  const whatsAppUrl = buildFooterWhatsAppUrl();

  return (
    <section
      id="contacto"
      tabIndex={-1}
      aria-labelledby={headingId}
      className="bg-sand py-14 outline-none md:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5">
            <Eyebrow>Contacto directo</Eyebrow>
            <h2
              id={headingId}
              className="mt-3 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-ink"
            >
              Dejanos tu consulta
            </h2>
            <p className="mt-4 max-w-[44ch] font-sans text-[14px] leading-[1.65] text-ink">
              Completá el formulario y el equipo comercial de Ga/Ru Desarrollos
              se comunicará personalmente para brindarte información sobre
              disponibilidad, ubicaciones y visitas al predio en Tupungato.
            </p>

            <div className="mt-8 space-y-4 border-t border-line pt-6">
              <div>
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-green">
                  Ubicación
                </p>
                <p className="mt-1 font-sans text-[14px] text-ink">
                  Tupungato, Valle de Uco, Mendoza
                </p>
              </div>
              <div>
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-green">
                  Atención inmediata
                </p>
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 font-sans text-[14px] font-semibold text-green underline underline-offset-4 transition-colors duration-150 hover:text-green-hover"
                >
                  <span>Consultar por WhatsApp</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
