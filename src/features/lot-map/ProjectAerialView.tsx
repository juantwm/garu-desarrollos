import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { ProjectSlug } from '../../types/project';

type Scene = Readonly<{
  label: string;
  src: string;
  alt: string;
  title: string;
  note: string;
  width: number;
  height: number;
  rotated?: boolean;
  position?: string;
  preserveFrame?: boolean;
  maxZoom: number;
}>;

const villaPhotos: readonly [Scene] | readonly [Scene, Scene] = [
  {
    label: 'Desde arriba',
    src: '/developments/villa-bastias-aire.webp',
    alt: 'Vista cenital de parte de Villa Bastías: caminos de tierra rodean dos sectores alargados del predio.',
    title: 'Los caminos desde arriba',
    note: 'Los caminos de tierra rodean dos sectores alargados del predio.',
    width: 920,
    height: 910,
    preserveFrame: true,
    maxZoom: 2,
  },
  {
    label: 'Vista baja del camino',
    src: '/developments/villa-bastias-camino.webp',
    alt: 'Un camino de tierra curva hacia la izquierda en Villa Bastías, con la cordillera nevada al fondo.',
    title: 'La curva del camino',
    note: 'En primer plano, la curva del camino de tierra; al fondo, la cordillera nevada.',
    width: 928,
    height: 580,
    maxZoom: 2,
  },
];

const peralPhotos: readonly [Scene] = [
  {
    label: 'Vista aérea',
    src: '/developments/vista-alta-el-peral-original.png',
    alt: 'Vista aérea de Vista Alta El Peral: campos cultivados y caminos arbolados.',
    title: 'Entre campos y caminos arbolados',
    note: 'La toma muestra campos cultivados y caminos entre hileras de árboles.',
    width: 427,
    height: 712,
    rotated: true,
    maxZoom: 1.5,
  },
];
type View = Readonly<{ zoom: number; x: number; y: number }>;
type Drag = { id: number; x: number; y: number; width: number; height: number };

const initialView: View = { zoom: 1, x: 0, y: 0 };
const step = 0.12;
const control = 'inline-flex h-11 min-w-11 items-center justify-center border border-line bg-paper px-2 text-green-close hover:border-green-close disabled:opacity-50 disabled:hover:border-line';

const directions = [
  { symbol: '←', label: 'Ver hacia la izquierda', x: step, y: 0 },
  { symbol: '↑', label: 'Ver hacia arriba', x: 0, y: step },
  { symbol: '↓', label: 'Ver hacia abajo', x: 0, y: -step },
  { symbol: '→', label: 'Ver hacia la derecha', x: -step, y: 0 },
] as const;

const arrowPositions: Record<string, number> = {
  ArrowLeft: 0, ArrowUp: 1, ArrowDown: 2, ArrowRight: 3,
};

function limit(value: number, from: number, to: number) {
  return Math.min(to, Math.max(from, value));
}

function withinFrame(zoom: number, x: number, y: number): View {
  const edge = (zoom - 1) / 2;
  return { zoom, x: limit(x, -edge, edge), y: limit(y, -edge, edge) };
}

interface ProjectAerialViewProps {
  readonly projectId: ProjectSlug;
  readonly aerialAnchorId: string;
  readonly mapAnchorId: string;
}

export function ProjectAerialView({ projectId, aerialAnchorId, mapAnchorId }: ProjectAerialViewProps) {
  const headingId = useId();
  const helpId = useId();
  const viewportId = useId();
  const isPeral = projectId === 'vista-alta-el-peral';
  const photos = isPeral ? peralPhotos : villaPhotos;
  const [sceneIndex, setSceneIndex] = useState(0);
  const [views, setViews] = useState<Readonly<Record<string, View>>>({});
  const [failed, setFailed] = useState<Readonly<Record<string, boolean>>>({});
  const [aerialOpen, setAerialOpen] = useState(false);
  const drag = useRef<Drag | null>(null);

  const photo = photos[sceneIndex] ?? photos[0];
  const view = views[photo.src] ?? initialView;
  const hasImageError = failed[photo.src];
  const frameRatio = isPeral ? '712 / 427' : '16 / 10';

  function updateView(next: (current: View) => View) {
    setViews((previous) => ({ ...previous, [photo.src]: next(previous[photo.src] ?? initialView) }));
  }

  function zoomBy(delta: number) {
    updateView((current) => withinFrame(limit(current.zoom + delta, 1, photo.maxZoom), current.x, current.y));
  }

  function moveBy(x: number, y: number) {
    updateView((current) => withinFrame(current.zoom, current.x + x, current.y + y));
  }

  function selectScene(index: number) {
    if (index === sceneIndex) return;
    drag.current = null;
    setSceneIndex(index);
  }
  function onViewerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || hasImageError) return;
    const index = arrowPositions[event.key];
    const direction = index === undefined ? undefined : directions[index];
    if (view.zoom > 1 && direction) {
      event.preventDefault();
      moveBy(direction.x, direction.y);
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(0.25);
    } else if (event.key === '-') {
      event.preventDefault();
      zoomBy(-0.25);
    }
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (view.zoom <= 1 || hasImageError || !event.isPrimary || event.button !== 0) return;
    const { clientWidth, clientHeight } = event.currentTarget;
    if (!clientWidth || !clientHeight) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      width: clientWidth, height: clientHeight,
    };
  }

  function dragImage(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    moveBy((event.clientX - current.x) / current.width, (event.clientY - current.y) / current.height);
    current.x = event.clientX;
    current.y = event.clientY;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  const viewer = (
    <figure className="w-full min-w-0" style={{ maxWidth: isPeral ? 712 : 1120 }}>
      <div
        role="group"
        id={viewportId}
        aria-label={isPeral ? "Foto aérea interactiva" : "Foto interactiva de Villa Bastías"}
        aria-describedby={helpId}
        tabIndex={hasImageError ? undefined : 0}
        onKeyDown={onViewerKeyDown}
        onPointerDown={beginDrag}
        onPointerMove={dragImage}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        className={`relative overflow-hidden bg-green-close focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-close ${view.zoom > 1 ? 'touch-none select-none cursor-grab active:cursor-grabbing' : ''}`}
        style={{ aspectRatio: frameRatio }}
      >
        {photos.map((scene, index) => {
          const active = sceneIndex === index;
          const sceneView = views[scene.src] ?? initialView;
          return (
            <div
              key={scene.src}
              aria-hidden={!active || undefined}
              className={`pointer-events-none absolute inset-0 ${index === 0 ? '' : `z-10 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out ${active ? 'opacity-100' : 'opacity-0'}`}`}
            >
              <div
                className="absolute inset-0"
                style={{ transform: `translate(${sceneView.x * 100}%, ${sceneView.y * 100}%) scale(${sceneView.zoom})` }}
              >
                <img
                  src={scene.src}
                  width={scene.width}
                  height={scene.height}
                  alt={active ? scene.alt : ''}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onError={() => setFailed((previous) => ({ ...previous, [scene.src]: true }))}
                  className={scene.rotated
                    ? 'absolute left-1/2 top-1/2 h-auto max-w-none'
                    : scene.preserveFrame
                      ? 'block size-full bg-hero-project object-contain'
                      : 'block size-full object-cover'}
                  style={scene.rotated ? {
                    width: `${(scene.width / scene.height) * 100}%`,
                    transform: 'translate(-50%, -50%) rotate(-90deg)',
                  } : { objectPosition: scene.position ?? 'center' }}
                />
              </div>
            </div>
          );
        })}
        {hasImageError && (
          <p role="status" className="absolute inset-0 z-20 grid place-items-center bg-green-close p-5 text-center font-sans text-paper">
            La foto no se pudo cargar. El plano sigue disponible.
          </p>
        )}
      </div>

      {!hasImageError && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-x border-b border-line bg-cream px-2.5 py-2 text-sm sm:px-3">
          <div role="group" aria-label="Acercamiento" className="flex items-center gap-1">
            <button className={control} type="button" aria-label="Alejar" disabled={view.zoom === 1} onClick={() => zoomBy(-0.25)}>
              <span aria-hidden="true">−</span>
            </button>
            <output aria-live="polite" className="min-w-12 text-center tabular-nums text-green-close">
              {Math.round(view.zoom * 100)}%
            </output>
            <button className={control} type="button" aria-label="Acercar" disabled={view.zoom === photo.maxZoom} onClick={() => zoomBy(0.25)}>
              <span aria-hidden="true">+</span>
            </button>
            <button className={control + ' ml-1 px-2.5 font-medium'} type="button" disabled={view.zoom === 1} onClick={() => updateView(() => initialView)}>
              Restablecer
            </button>
          </div>
          <div role="group" aria-label="Mover el encuadre" className="flex items-center gap-1">
            {directions.map(({ symbol, label, x, y }) => (
              <button key={label} className={control} type="button" aria-label={label} disabled={view.zoom === 1} onClick={() => moveBy(x, y)}>
                <span aria-hidden="true">{symbol}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <figcaption id={helpId} className="mt-2 max-w-[65ch] font-sans text-[13px] leading-relaxed text-green-close">
        {hasImageError ? null : 'Acercá con + y arrastrá la foto o usá las flechas para cambiar el encuadre.'}
      </figcaption>
    </figure>
  );

  return (
    <section
      id={aerialAnchorId}
      aria-labelledby={headingId}
      className="scroll-mt-[88px] border-b border-line bg-paper py-6 sm:py-7"
    >
      <div className="mx-auto max-w-editorial px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 border-b border-line pb-2">
          <h2
            id={headingId}
            className="flex items-baseline gap-3 font-display text-[clamp(1.9rem,4vw,3.35rem)] leading-[1] tracking-[-0.025em] text-ink"
          >
            <span className="font-sans text-sm font-medium tabular-nums text-green-close">01</span>
            Mirá el lugar
          </h2>
          {photos.length === 2 ? (
            <div role="group" aria-label="Elegí una vista de Villa Bastías" className="grid w-full grid-cols-2 border border-line sm:w-auto">
              {photos.map((scene, index) => (
                <button
                  key={scene.src}
                  type="button"
                  aria-controls={viewportId}
                  aria-pressed={sceneIndex === index}
                  onClick={() => selectScene(index)}
                  className="relative min-h-11 px-2.5 py-1.5 text-center font-sans text-sm font-semibold leading-tight text-green-close underline-offset-4 hover:underline aria-pressed:bg-green-close aria-pressed:text-paper focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-close sm:px-4"
                >
                  {scene.label}
                </button>
              ))}
            </div>
          ) : (
            <span className="font-sans text-[13px] leading-relaxed text-green-close">
              Vista aérea orientativa
            </span>
          )}
        </div>
        <div className={`mt-4 grid items-start gap-5 sm:gap-8 ${isPeral ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : 'md:grid-cols-[minmax(0,2.65fr)_minmax(0,1fr)]'}`}>
          {isPeral ? (
            <details
              className="group min-w-0 border-y border-line bg-hero-project"
              onToggle={(event) => setAerialOpen(event.currentTarget.open)}
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 font-sans text-sm font-semibold text-green-close hover:underline [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Ver foto orientativa</span>
                <span className="hidden group-open:inline">Ocultar foto orientativa</span>
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 shrink-0 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out">
                  <path d="m3.5 6 4.5 4.5L12.5 6" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </summary>
              {aerialOpen && <div className="border-t border-line p-3">{viewer}</div>}
            </details>
          ) : viewer}

          <aside className="min-w-0 border-t-2 border-green-close bg-cream p-5 sm:p-6">
            <p className="font-sans text-[13px] font-medium text-green-close">
              {isPeral ? 'El Peral · Tupungato' : 'Villa Bastías · Tupungato'}
            </p>
            <div aria-live={isPeral ? undefined : 'polite'} aria-atomic={isPeral ? undefined : true}>
              <p className="mt-3 max-w-[16ch] font-display text-[clamp(1.9rem,3vw,2.8rem)] leading-[1.05] tracking-[-0.025em] text-ink">
                {photo.title}
              </p>
              <p className="mt-3 max-w-[37ch] font-sans text-[15px] leading-relaxed text-ink">
                {photo.note}
              </p>
            </div>
            <p className="mt-4 font-sans text-[13px] leading-relaxed text-green-close">
              {isPeral ? 'La imagen no delimita parcelas.' : 'Las fotos muestran el entorno; los lotes se ubican en el plano.'}
            </p>
            <a
              href={`#${mapAnchorId}`}
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold text-green-close underline underline-offset-4"
            >
              Ver plano de parcelas <span aria-hidden="true">↓</span>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}

