import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PRIVACY_POLICY } from '../../data/privacyPolicy';
import type { PrivacyPolicyData } from '../../types/site';

export interface PrivacyModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly policy?: PrivacyPolicyData;
}

/**
 * Modal accesible con el texto completo del Aviso de Privacidad (Ley 25.326).
 * Reutilizable desde ContactForm y Footer sin afectar los datos cargados en el formulario.
 */
export function PrivacyModal({
  isOpen,
  onClose,
  policy = PRIVACY_POLICY,
}: PrivacyModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={policy.modalTitle}
      closeLabel="Cerrar aviso de privacidad"
      maxWidthClass="max-w-[720px]"
    >
      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
        Ley N.º 25.326 · Versión {policy.version}
      </p>

      <div className="mt-5 space-y-6">
        {policy.sections.map((section) => (
          <section
            key={section.heading}
            className="border-t border-line pt-4 first:border-t-0 first:pt-0"
          >
            <h3 className="font-display text-[22px] leading-[1.15] tracking-[-0.02em] text-ink">
              {section.heading}
            </h3>
            <div className="mt-2 space-y-2.5">
              {section.paragraphs.map((paragraph, index) => (
                <p
                  key={`${section.heading}-${index}`}
                  className="font-sans text-[14px] leading-[1.65] text-ink"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 flex justify-end border-t border-line pt-5">
        <Button variant="primary" onClick={onClose}>
          Entendido
        </Button>
      </div>
    </Modal>
  );
}
