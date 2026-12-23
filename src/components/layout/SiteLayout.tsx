import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';

export interface SiteLayoutProps {
  readonly children: ReactNode;
  readonly onOpenPrivacy?: () => void;
}

export function SiteLayout({ children, onOpenPrivacy }: SiteLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-ink focus:bg-paper focus:px-4 focus:py-3 focus:font-sans focus:text-[13px] focus:font-semibold focus:text-ink"
      >
        Saltar al contenido principal
      </a>
      <Header />
      <main
        id="contenido-principal"
        tabIndex={-1}
        className="flex-1 outline-none"
      >
        {children}
      </main>
      <Footer onOpenPrivacy={onOpenPrivacy} />
    </div>
  );
}
