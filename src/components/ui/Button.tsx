import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'inverted';

export interface ButtonStyleOptions {
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly className?: string;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'bg-green text-paper border border-green hover:bg-green-hover hover:border-green-hover',
  secondary:
    'bg-transparent text-ink border border-ink hover:bg-ink hover:text-paper',
  inverted:
    'bg-paper text-ink border border-paper hover:bg-cream hover:border-cream',
};

export function getButtonClasses({
  variant = 'primary',
  fullWidth = false,
  className = '',
}: ButtonStyleOptions = {}): string {
  return [
    'inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-3 rounded-none',
    'font-sans text-[13px] font-semibold tracking-[0.04em] leading-none',
    'transition-colors duration-150 ease-[var(--ease-editorial)]',
    'cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses({ variant, fullWidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
}
