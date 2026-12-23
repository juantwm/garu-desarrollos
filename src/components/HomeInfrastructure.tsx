import { useEffect, useId, useRef } from 'react';
import './HomeInfrastructure.css';

export function HomeInfrastructure() {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !window.matchMedia || typeof IntersectionObserver === 'undefined') return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        section.classList.add('entered');
        observer.disconnect();
      }
    }, { threshold: .16 });
    const onMotionChange = () => {
      if (motion.matches) {
        observer.disconnect();
        section.classList.remove('entered');
      }
    };
    observer.observe(section);
    motion.addEventListener('change', onMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <section id="del-camino-a-la-parcela" className="home-infrastructure" aria-labelledby={headingId} ref={sectionRef}>
      <div className="home-infrastructure__inner">
        <div className="home-infrastructure__copy">
          <p className="home-infrastructure__label">Nuestro compromiso</p>
          <h2 id={headingId}>Mucho más que un terreno.</h2>
          <p className="home-infrastructure__description">Ambos desarrollos se entregan con infraestructura para que puedas proyectar tu futuro.</p>
        </div>
        <ul className="home-infrastructure__services">
          <li className="home-infrastructure__service">
            <svg className="home-infrastructure__diagram" viewBox="0 0 144 80" aria-hidden="true" focusable="false">
              {/* Continuous pipe network with two branches, rendered conceptually in axonometric projection. */}
              <path pathLength="1" d="M14 47 48 27Q53 24 58 27L84 42Q89 45 94 42L126 24"/>
              <path pathLength="1" d="M20 57 53 37 80 53Q89 58 98 52L132 32"/>
              <path pathLength="1" d="M57 27V10M65 31V13"/>
              <path pathLength="1" d="M57 10Q61 6 65 13M126 24Q135 23 132 32"/>
              <path pathLength="1" d="M77 50 77 65 101 78M87 55 87 61 107 73"/>
              <path pathLength="1" d="M101 78Q108 79 107 73"/>
              <ellipse pathLength="1" cx="17" cy="52" rx="5" ry="7" transform="rotate(-29 17 52)"/>
              <path className="home-infrastructure__detail" pathLength="1" d="M39 32 45 42M43 30 49 40M106 35 112 45M110 33 116 43"/>
              <path className="home-infrastructure__secondary" pathLength="1" d="M26 65 49 52M109 11 135 26M44 69 56 76"/>
            </svg>
            <h3>Agua</h3>
          </li>
          <li className="home-infrastructure__service">
            <svg className="home-infrastructure__diagram" viewBox="0 0 144 80" aria-hidden="true" focusable="false">
              {/* Three utility poles recede along a shared perspective axis. */}
              <path pathLength="1" d="M26 69V18M30 67V17M18 22 38 18M18 25 38 21M23 21V17M33 19V15"/>
              <path pathLength="1" d="M70 51V10M73 50V10M63 14 80 11M63 16 80 13M67 13V10M76 11V8"/>
              <path pathLength="1" d="M114 35V6M116 34V6M109 9 122 7M109 11 122 9M112 8V5M119 7V4"/>
              <path pathLength="1" d="M23 17Q46 33 67 10Q90 23 112 5M33 15Q53 29 76 8Q97 20 119 4"/>
              <path className="home-infrastructure__detail" pathLength="1" d="M28 37 35 22M28 40 21 25M72 26 78 14M72 28 66 16M115 19 120 10"/>
              <path className="home-infrastructure__secondary" pathLength="1" d="M8 76 134 27M23 72 37 72M67 53 80 53M110 37 122 37"/>
            </svg>
            <h3>Electricidad</h3>
          </li>
          <li className="home-infrastructure__service">
            <svg className="home-infrastructure__diagram" viewBox="0 0 144 80" aria-hidden="true" focusable="false">
              {/* Axonometric curb and shallow gutter; conceptual only, without dimensions. */}
              <path pathLength="1" d="M10 46 86 3 96 9 20 52Z"/>
              <path pathLength="1" d="M20 52V60L31 66 44 68 55 74V79L10 55V46"/>
              <path pathLength="1" d="M96 9V17L107 23 120 25 131 31V36L55 79"/>
              <path pathLength="1" d="M20 60 96 17M31 66 107 23M44 68 120 25M55 74 131 31"/>
              <path className="home-infrastructure__detail" pathLength="1" d="M49 24 59 30M49 32 59 38M73 46 83 51M98 32 109 37"/>
              <path className="home-infrastructure__secondary" pathLength="1" d="M66 77 140 35M6 64 20 73"/>
            </svg>
            <h3>Cordón cuneta</h3>
          </li>
        </ul>
      </div>
    </section>
  );
}
