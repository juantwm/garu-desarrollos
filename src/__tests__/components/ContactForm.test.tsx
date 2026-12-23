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
  fireEvent.change(screen.getByLabelText(/localidad/i), { target: { value: '  Tupungato  ' } });
  fireEvent.click(screen.getByRole('checkbox'));
}

describe('ContactForm', () => {
  it('impide envío si faltan obligatorios y permite envío exitoso con Localidad obligatoria y E-mail vacío', async () => {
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
    expect(screen.getByLabelText(/localidad/i)).toBeRequired();
    expect(screen.getByLabelText('E-mail (opcional)')).toBeInTheDocument();

    fillRequiredFields();
    fireEvent.change(screen.getByLabelText(/localidad/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));
    expect(submitMock).not.toHaveBeenCalled();
    expect(screen.getByText(/ingresá tu localidad/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/localidad/i), { target: { value: '  Tupungato  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /consulta recibida correctamente/i,
      );
    });

    expect(submitMock).toHaveBeenCalledTimes(1);
    const sentPayload = submitMock.mock.calls[0]?.[0];
    expect(sentPayload?.nombre).toBe('María Gómez');
    expect(sentPayload?.localidad).toBe('Tupungato');
    expect(sentPayload?.email).toBeUndefined();
    expect(sentPayload?.versionAviso).toBe('v1.0-2026');

    // Tras éxito, el formulario se limpia
    expect(screen.getByLabelText(/nombre y apellido/i)).toHaveValue('');
  });

  it('muestra consentimiento breve y obligatorio, sin duplicar el acceso al aviso del Footer', () => {
    render(<ContactForm />);
    const consent = screen.getByRole('checkbox', { name: /acepto el uso de mis datos para responder mi consulta/i });
    expect(consent).toBeRequired();
    expect(consent).not.toBeChecked();
    expect(screen.queryByRole('button', { name: /leer aviso de privacidad completo/i })).not.toBeInTheDocument();
    fireEvent.click(consent);
    expect(consent).toBeChecked();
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

  it.each([
    { outcome: { status: 'success', idConsulta: 'TEST-ONLY' }, role: 'status' },
    { outcome: { status: 'rate_limited', message: 'Límite de prueba.' }, role: 'alert' },
    { outcome: { status: 'error', message: 'Error 502 de prueba.' }, role: 'alert' },
    { outcome: { status: 'offline', message: 'Sin conexión de prueba.' }, role: 'alert' },
  ] satisfies Array<{ outcome: ContactSubmitResult; role: string }>)(
    'restaura el foco al resultado $outcome.status tras el envío',
    async ({ outcome, role }) => {
      let resolve!: (result: ContactSubmitResult) => void;
      const submitMock = vi.fn<(payload: ContactPayload) => Promise<ContactSubmitResult>>(
        () => new Promise((done) => { resolve = done; }),
      );
      render(<ContactForm submitFn={submitMock} />);
      fillRequiredFields();
      const button = screen.getByRole('button', { name: 'Enviar consulta' });
      button.focus();
      fireEvent.click(button);
      expect(button).toBeDisabled();
      button.blur(); // Chrome can blur a newly disabled control.
      resolve(outcome);
      await waitFor(() => expect(screen.getByRole(role)).toHaveFocus());
      expect(submitMock).toHaveBeenCalledTimes(1);
    },
  );

  it('no roba el foco si el visitante cambia de campo durante el envío', async () => {
    let resolve!: (result: ContactSubmitResult) => void;
    const submitMock = vi.fn<(payload: ContactPayload) => Promise<ContactSubmitResult>>(
      () => new Promise((done) => { resolve = done; }),
    );
    render(<ContactForm submitFn={submitMock} />);
    fillRequiredFields();
    const button = screen.getByRole('button', { name: 'Enviar consulta' });
    button.focus();
    fireEvent.click(button);
    const email = screen.getByLabelText('E-mail (opcional)');
    email.focus();
    resolve({ status: 'error', message: 'Error 502 de prueba.' });
    await screen.findByRole('alert');
    expect(email).toHaveFocus();
  });

  it('enfoca el primer campo invalidado por el servidor y conserva los datos', async () => {
    const submitMock = vi.fn<(payload: ContactPayload) => Promise<ContactSubmitResult>>(
      async () => ({
        status: 'validation_error',
        message: 'Datos inválidos.',
        fieldErrors: { localidad: 'Localidad inválida de prueba.' },
      }),
    );
    render(<ContactForm submitFn={submitMock} />);
    fillRequiredFields();
    const button = screen.getByRole('button', { name: 'Enviar consulta' });
    button.focus();
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByLabelText(/localidad/i)).toHaveFocus());
    expect(screen.getByLabelText(/localidad/i)).toHaveValue('  Tupungato  ');
    expect(screen.getByRole('alert')).toHaveTextContent('Datos inválidos.');
  });

  it('muestra error y restaura el foco también ante una promesa rechazada', async () => {
    const submitMock = vi.fn<(payload: ContactPayload) => Promise<ContactSubmitResult>>(
      async () => { throw new Error('Fallo de conexión simulado'); },
    );
    render(<ContactForm submitFn={submitMock} />);
    fillRequiredFields();
    const button = screen.getByRole('button', { name: 'Enviar consulta' });
    button.focus();
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveFocus());
    expect(button).toBeEnabled();
    expect(screen.getByLabelText(/localidad/i)).toHaveValue('  Tupungato  ');
  });
});
