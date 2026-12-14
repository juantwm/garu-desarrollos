import type { MediaPhoto } from './project';

export interface WhatsAppTemplates {
  readonly availableLot: string;
  readonly unavailableLotAlternative: string;
  readonly footerGeneral: string;
  readonly formErrorFallback: string;
}

export interface WhatsAppConfig {
  readonly phoneE164: string;
  readonly isPlaceholderNumber: boolean;
  readonly templates: WhatsAppTemplates;
}

export interface PrivacyPolicySection {
  readonly heading: string;
  readonly paragraphs: ReadonlyArray<string>;
}

export interface PrivacyPolicyData {
  readonly version: string;
  readonly isFinalLegalText: boolean;
  readonly shortSummary: string;
  readonly linkLabel: string;
  readonly modalTitle: string;
  readonly sections: ReadonlyArray<PrivacyPolicySection>;
}

export interface ProcessStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export interface InstitutionalBlock {
  readonly title: string;
  readonly body: string;
}

export interface SiteCopyData {
  readonly brandName: 'Ga/Ru Desarrollos S.A.S.';
  readonly monogram: 'g/r';
  readonly locationShort: string;
  readonly homeHero: {
    readonly eyebrow: string;
    readonly titlePrefix: string;
    readonly titleEmphasis: string;
    readonly titleSuffix: string;
    readonly subtitle: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly heroPhoto: MediaPhoto;
  };
  readonly institutional: {
    readonly eyebrow: string;
    readonly title: string;
    readonly history: InstitutionalBlock;
    readonly mission: InstitutionalBlock;
    readonly vision: InstitutionalBlock;
  };
  readonly process: {
    readonly eyebrow: string;
    readonly title: string;
    readonly steps: ReadonlyArray<ProcessStep>;
  };
  readonly notFound: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly backCta: string;
  };
}
