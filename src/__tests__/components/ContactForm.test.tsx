// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from '../../features/contact-form/ContactForm';
import type { ContactPayload, ContactSubmitResult } from '../../types/contact';

afterEach(() => {
  cleanup();
});

function fillRequiredFields() {
  fireEvent.change(screen.getByLabelText(/nombre y apellido/i), {
    target: { value: 'María Gómez' },
  });
  fireEvent.change(screen.getByLabelText(/teléfono/i), {
    target: { value: '+54 9 2622 555123' },
  });
  fireEvent.change(screen.getByLabelText(/¿en qué podemos ayudarte\?/i), {
    target: { value: 'Quisiera consultar por lotes disponibles en Tupungato.' },
  });
  fireEvent.click(screen.getByRole('checkbox'));
}

describe('ContactForm', () => {
  it('impide envío si faltan obligatorios y permite envío exitoso con Localidad y E-mail vacíos', async () => {
    const submitMock = vi.fn<
      (payload: ContactPayload) => Promise<ContactSubmitResult>
    >(async () => ({
      status: 'success',
      idConsulta: 'GARU-20261214-001',
    }));

    render(<ContactForm submitFn={submitMock} />);

    // Intento vacío: bloquea envío
    fireEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));
    expect(submitMock).not.toHaveBeenCalled();
    expect(screen.getByText(/ingresá tu nombre y apellido/i)).toBeInTheDocument();

    // Verificar rótulos explícitos de opcionales
    expect(screen.getByLabelText('Localidad (opcional)')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail (opcional)')).toBeInTheDocument();

    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /consulta recibida correctamente/i,
      );
    });

    expect(submitMock).toHaveBeenCalledTimes(1);
    const sentPayload = submitMock.mock.calls[0]?.[0];
    expect(sentPayload?.nombre).toBe('María Gómez');
    expect(sentPayload?.localidad).toBeUndefined();
    expect(sentPayload?.email).toBeUndefined();
    expect(sentPayload?.versionAviso).toBe('v1.0-2026');

    // Tras éxito, el formulario se limpia
    expect(screen.getByLabelText(/nombre y apellido/i)).toHaveValue('');
  });

  it('abre y cierra el modal de privacidad (Ley 25.326) sin perder los datos cargados (RF-9.4)', () => {
    render(<ContactForm />);

    fillRequiredFields();
    fireEvent.click(
      screen.getByRole('button', { name: /leer aviso de privacidad completo/i }),
    );

    expect(
      screen.getByRole('dialog', { name: /aviso de privacidad/i }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/nombre y apellido/i)).toHaveValue(
      'María Gómez',
    );
    expect(screen.getByLabelText(/¿en qué podemos ayudarte\?/i)).toHaveValue(
      'Quisiera consultar por lotes disponibles en Tupungato.',
    );
  });

  it('conserva los datos ante error/timeout, no muestra éxito y ofrece Reintentar + WhatsApp genérico sin datos personales (RF-8.5)', async () => {
    const submitMock = vi
      .fn<(payload: ContactPayload) => Promise<ContactSubmitResult>>()
      .mockResolvedValueOnce({
        status: 'timeout',
        message: 'La solicitud demoró demasiado sin respuesta.',
      })
      .mockResolvedValueOnce({
        status: 'success',
        idConsulta: 'GARU-20261214-002',
      });

    render(<ContactForm submitFn={submitMock} />);

    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /no pudimos registrar tu consulta/i,
      );
    });

    // Nunca muestra éxito y conserva los datos escritos
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/nombre y apellido/i)).toHaveValue(
      'María Gómez',
    );
    expect(screen.getByLabelText(/teléfono/i)).toHaveValue('+54 9 2622 555123');

    // Enlace de WhatsApp genérico sin datos personales
    const waLink = screen.getByRole('link', { name: /escribir por whatsapp/i });
    const decodedHref = decodeURIComponent(waLink.getAttribute('href') ?? '');
    expect(decodedHref).toContain('https://wa.me/');
    expect(decodedHref).not.toContain('María Gómez');
    expect(decodedHref).not.toContain('2622 555123');

    // Reintentar vuelve a enviar y confirma éxito
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /consulta recibida correctamente/i,
      );
    });
    expect(submitMock).toHaveBeenCalledTimes(2);
  });

  it('muestra aviso específico ante rate-limit (429) con WhatsApp de respaldo y bloquea doble envío simultáneo', async () => {
    let resolvePending: ((res: ContactSubmitResult) => void) | null = null;
    const submitMock = vi.fn<
      (payload: ContactPayload) => Promise<ContactSubmitResult>
    >(
      () =>
        new Promise((resolve) => {
          resolvePending = resolve;
        }),
    );

    render(<ContactForm submitFn={submitMock} />);
    fillRequiredFields();

    const submitButton = screen.getByRole('button', {
      name: 'Enviar consulta',
    });
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);

    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Enviando consulta...' }),
    ).toBeDisabled();

    resolvePending!({
      status: 'rate_limited',
      message: 'Superaste el límite temporal de envíos.',
      retryAfterSeconds: 300,
    });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /límite temporal alcanzado/i,
      );
    });
    expect(
      screen.getByRole('link', { name: /escribir por whatsapp/i }),
    ).toBeInTheDocument();
  });
});
