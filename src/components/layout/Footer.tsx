import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { WHATSAPP_CONFIG } from '../../data/whatsapp';
import { buildFooterWhatsAppUrl } from '../../lib/whatsappUrl';
import { PRIMARY_NAV_ITEMS, scrollToContactSection } from './Header';

export interface FooterProps {
  readonly onOpenPrivacy?: () => void;
}

export function Footer(_props: FooterProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const handleContactClick = () => {
    if (location.pathname === '/' && location.hash === '#contacto') {
      if (location.search) navigate('/#contacto');
      scrollToContactSection();
      return;
    }
    navigate('/#contacto');
  };

  return (
    <footer className="bg-green-footer text-cream">
      <div className="mx-auto max-w-editorial px-5 py-8 sm:px-6 md:py-10 lg:px-10 lg:py-11">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1fr] lg:grid-cols-[1.15fr_1fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <Link
              to="/"
              aria-label="Ga/Ru Desarrollos - Inicio"
              className="inline-flex min-h-11 min-w-11 items-center gap-3 focus-visible:outline-cream"
            >
              <img
                src="/brand/garu-logo-light.svg"
                alt=""
                width={258}
                height={44}
                className="block h-auto w-[min(258px,100%)] max-w-full"
                decoding="async"
              />
            </Link>
            <p className="mt-2 max-w-[32ch] font-sans text-[14px] leading-[1.6] text-line">
              Desarrollos residenciales en Tupungato, Valle de Uco, Mendoza.
            </p>
          </div>

          <nav aria-label="Navegación del pie de página" className="min-w-0">
            <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-line">Navegación</p>
            <ul className="mt-1">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className="inline-flex min-h-11 items-center font-sans text-[15px] text-cream underline-offset-4 hover:underline aria-[current=page]:underline focus-visible:outline-cream"
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={handleContactClick}
                  className="inline-flex min-h-11 cursor-pointer items-center font-sans text-[15px] text-cream underline-offset-4 hover:underline focus-visible:outline-cream"
                >
                  Contacto
                </button>
              </li>
            </ul>
          </nav>

          <div className="min-w-0 md:col-span-2 lg:col-span-1">
            <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-line">Atención comercial</p>
            <div className="mt-2 flex flex-col items-start gap-1">
              {WHATSAPP_CONFIG.isPlaceholderNumber ? (
                <p className="font-sans text-[13px] leading-snug text-line">WhatsApp pendiente de confirmar</p>
              ) : (
                <a
                  href={buildFooterWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-3 border border-line/55 px-4 py-2.5 font-sans text-[14px] font-semibold text-paper transition-colors hover:bg-green focus-visible:outline-cream"
                >
                  Consultar por WhatsApp
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
              )}
              <a
                href="https://www.instagram.com/garu_desarrollos/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-sans text-[14px] text-cream underline-offset-4 hover:underline focus-visible:outline-cream"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" className="shrink-0"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
                Instagram · @garu_desarrollos
              </a>
            </div>
          </div>
        </div>
        <div className="mt-6 border-t border-line/25 pt-4 lg:mt-7">
          <p className="font-sans text-[12px] text-line">© {currentYear} Ga/Ru Desarrollos S.A.S. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
