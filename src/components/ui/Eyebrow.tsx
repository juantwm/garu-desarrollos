import type { ReactNode } from 'react';

export type EyebrowTone = 'editorial' | 'green' | 'light';

export interface EyebrowProps {
  readonly children: ReactNode;
  readonly showRule?: boolean;
  readonly tone?: EyebrowTone;
  readonly className?: string;
}

const TEXT_TONE_CLASSES: Readonly<Record<EyebrowTone, string>> = {
  editorial: 'text-green',
  green: 'text-green',
  light: 'text-line',
};

const RULE_TONE_CLASSES: Readonly<Record<EyebrowTone, string>> = {
  editorial: 'bg-clay',
  green: 'bg-green',
  light: 'bg-clay',
};

export function Eyebrow({
  children,
  showRule = true,
  tone = 'editorial',
  className = '',
}: EyebrowProps) {
  return (
    <p
      className={[
        'inline-flex items-center gap-3 font-sans text-[10px] font-bold uppercase tracking-[0.21em] leading-[1.4]',
        TEXT_TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {showRule ? (
        <span
          aria-hidden="true"
          className={`inline-block h-px w-[23px] shrink-0 ${RULE_TONE_CLASSES[tone]}`}
        />
      ) : null}
      <span>{children}</span>
    </p>
  );
}
