import { useEffect, useId, useRef } from 'react';
import './HomeInstitutional.css';

export function HomeInstitutional() {
  const headingId = useId();
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const intro = introRef.current;
    if (!intro || !window.matchMedia || typeof IntersectionObserver === 'undefined') return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        intro.classList.add('entered');
        observer.disconnect();
      }
    }, { threshold: .08 });
    const onMotionChange = () => {
      if (motion.matches) {
        observer.disconnect();
        intro.classList.remove('entered');
      }
    };
    observer.observe(intro);
    motion.addEventListener('change', onMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <section id="nuestra-desarrolladora" aria-labelledby={headingId} className="home-institutional">
      <div className="home-institutional__editorial">
        <div ref={introRef} className="home-institutional__intro">
          <p className="home-institutional__label">Nuestra desarrolladora</p>
          <h2 id={headingId}>Desarrollamos loteos.<br /><em>Construimos oportunidades.</em></h2>
        </div>
        <div className="home-institutional__body">
          <figure className="home-institutional__team">
            <img src="/institutional/equipo-garu-hd.webp" alt="Cinco personas posan en el predio con un cartel de Vista Alta, Villa Bastías." width={1200} height={900} loading="lazy" decoding="async" />
          </figure>
          <div className="home-institutional__statement">
            <p>En Ga/Ru Desarrollos creemos que acceder a un terreno propio es el comienzo de un futuro mejor. Impulsamos proyectos residenciales en el Valle de Uco, acompañando el crecimiento de las familias y la comunidad.</p>
            <div className="home-institutional__principles">
              <article><h3>Nuestra misión</h3><p>Generar oportunidades para que más familias puedan acceder a un terreno propio, construir su patrimonio y proyectar su futuro.</p></article>
              <article><h3>Nuestra visión</h3><p>Ser una desarrolladora de referencia en la región, reconocida por la calidad de sus proyectos, la atención personalizada y su compromiso con la comunidad.</p></article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
