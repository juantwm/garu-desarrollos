import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getButtonClasses } from '../components/ui/Button';
import { Eyebrow } from '../components/ui/Eyebrow';
import { SITE_COPY } from '../data/siteCopy';

export function NotFoundPage() {
  useEffect(() => {
    document.title = `Página no encontrada — ${SITE_COPY.brandName}`;
  }, []);

  const { notFound } = SITE_COPY;

  return (
    <section className="bg-cream py-20 md:py-28">
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        <div className="max-w-[54ch] border-t border-line pt-8">
          <Eyebrow>{notFound.eyebrow}</Eyebrow>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.04] tracking-[-0.025em] text-ink">
            {notFound.title}
          </h1>
          <p className="mt-4 font-sans text-[15px] leading-[1.65] text-ink">
            {notFound.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/" className={getButtonClasses({ variant: 'primary' })}>
              {notFound.backCta}
            </Link>
            <Link
              to="/vista-alta-i"
              className={getButtonClasses({ variant: 'secondary' })}
            >
              Vista Alta I
            </Link>
            <Link
              to="/vista-alta-el-peral"
              className={getButtonClasses({ variant: 'secondary' })}
            >
              Vista Alta El Peral
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
