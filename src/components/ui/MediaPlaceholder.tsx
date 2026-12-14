export type MediaPlaceholderAspect = '16/10' | '4/3' | 'video';

export interface MediaPlaceholderProps {
  readonly label: string;
  readonly kind?: 'photo' | 'video';
  readonly aspect?: MediaPlaceholderAspect;
  readonly className?: string;
}

const ASPECT_CLASSES: Readonly<Record<MediaPlaceholderAspect, string>> = {
  '16/10': 'aspect-[16/10]',
  '4/3': 'aspect-[4/3]',
  video: 'aspect-video',
};

/**
 * Marcador visual inerte (no clickeable) permitido exclusivamente durante
 * Hito A (revisión interna) para fotografías o videos pendientes de entrega del cliente.
 */
export function MediaPlaceholder({
  label,
  kind = 'photo',
  aspect = '16/10',
  className = '',
}: MediaPlaceholderProps) {
  const badgeText = kind === 'video' ? 'Video pendiente' : 'Fotografía pendiente';

  return (
    <div
      role="img"
      aria-label={label}
      className={[
        'relative flex w-full flex-col items-center justify-center overflow-hidden',
        'rounded-none border border-line bg-sage-soft px-6 py-8 text-center select-none',
        ASPECT_CLASSES[aspect],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="mb-3 h-7 w-7 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        {kind === 'video' ? (
          <>
            <rect x="3" y="6" width="26" height="20" />
            <polygon points="13,11 22,16 13,21" />
          </>
        ) : (
          <>
            <rect x="3" y="5" width="26" height="22" />
            <circle cx="11" cy="12" r="2.2" />
            <polyline points="4,23 12,16 18,21 23,17 28,23" />
          </>
        )}
      </svg>
      <span className="font-sans text-[10px] font-bold uppercase tracking-[0.21em] text-green">
        {badgeText}
      </span>
      <p className="mt-2 max-w-[38ch] font-sans text-[13px] leading-[1.5] text-ink">
        {label}
      </p>
    </div>
  );
}
