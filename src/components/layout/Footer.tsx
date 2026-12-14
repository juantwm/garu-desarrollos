import { Link, useLocation, useNavigate } from 'react-router-dom';
import { buildFooterWhatsAppUrl } from '../../lib/whatsappUrl';
import { scrollToContactSection } from './Header';

export interface FooterProps {
  readonly onOpenPrivacy?: () => void;
}

export function Footer({ onOpenPrivacy }: FooterProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const whatsAppHref = buildFooterWhatsAppUrl();
  const currentYear = new Date().getFullYear();

  const handleContactClick = () => {
    if (location.pathname === '/') {
      if (location.hash !== '#contacto') {
        navigate('/#contacto');
      } else {
        scrollToContactSection();
      }
      return;
    }

    navigate('/#contacto');
  };

  return (
    <footer className="bg-green-footer text-cream">
      <div className="mx-auto max-w-editorial px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
          {/* Columna 1: Identidad */}
          <div className="space-y-3">
            <Link
              to="/"
              aria-label="Ga/Ru Desarrollos — Inicio"
              className="inline-flex min-h-[44px] items-center font-display text-[32px] leading-none tracking-[-0.025em] text-cream"
            >
              g<span className="text-clay">/</span>r
            </Link>
            <p className="font-sans text-[14px] font-medium text-paper">
              Ga/Ru Desarrollos S.A.S.
            </p>
            <p className="font-sans text-[13px] leading-[1.6] text-line">
              Desarrollos residenciales en Tupungato, Valle de Uco, Mendoza.
            </p>
          </div>

          {/* Columna 2: Navegación */}
          <div>
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-line">
              Navegación
            </p>
            <ul className="mt-4 space-y-1">
              <li>
                <Link
                  to="/"
                  className="inline-flex min-h-[44px] items-center font-sans text-[13px] text-cream transition-colors duration-150 hover:text-paper"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  to="/vista-alta-i"
                  className="inline-flex min-h-[44px] items-center font-sans text-[13px] text-cream transition-colors duration-150 hover:text-paper"
                >
                  Vista Alta I
                </Link>
              </li>
              <li>
                <Link
                  to="/vista-alta-el-peral"
                  className="inline-flex min-h-[44px] items-center font-sans text-[13px] text-cream transition-colors duration-150 hover:text-paper"
                >
                  Vista Alta El Peral
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleContactClick}
                  className="inline-flex min-h-[44px] cursor-pointer items-center font-sans text-[13px] text-cream transition-colors duration-150 hover:text-paper"
                >
                  Contacto
                </button>
              </li>
            </ul>
          </div>

          {/* Columna 3: WhatsApp general y Privacidad */}
          <div className="space-y-4">
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-line">
              Atención comercial
            </p>
            <div>
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-none border border-line/40 px-5 py-2.5 font-sans text-[13px] font-medium text-paper transition-colors duration-150 hover:border-paper hover:bg-green"
              >
                <span>Consultar por WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div>
              {onOpenPrivacy ? (
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="inline-flex min-h-[44px] cursor-pointer items-center font-sans text-[12px] text-line underline underline-offset-4 transition-colors duration-150 hover:text-paper"
                >
                  Aviso de privacidad (Ley 25.326)
                </button>
              ) : (
                <p className="font-sans text-[12px] leading-[1.5] text-line">
                  Protección de datos personales conforme a la Ley 25.326.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[rgba(218,220,211,0.2)] pt-6">
          <p className="font-sans text-[12px] text-line">
            © {currentYear} Ga/Ru Desarrollos S.A.S. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
