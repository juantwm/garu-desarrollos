// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactSection } from '../../features/contact-form/ContactSection';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function openHome(url: string) {
  render(<MemoryRouter initialEntries={[url]}><ContactSection /></MemoryRouter>);
}

function whatsappMessage() {
  const href = screen.getByRole('link', { name: /consultar por whatsapp/i }).getAttribute('href');
  return new URL(href ?? '').searchParams.get('text');
}

describe('Contexto de la consulta del Home', () => {
  it('recibe referencia válida sin depender de host, puerto ni modo de compilación', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(
      JSON.stringify({ ok: true, idConsulta: 'PRUEBA-MOCK' }), { status: 201 },
    ));
    vi.stubGlobal('fetch', fetchMock);
    openHome('/?proyecto=vista-alta-i&parcela=villa-a-01#contacto');

    expect(screen.getByText('Vista Alta Villa Bastías', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText('Manzana A, lote 1')).toBeInTheDocument();
    expect(whatsappMessage()).toContain('por la parcela Manzana A, lote 1 en Vista Alta Villa Bastías');

    fireEvent.change(screen.getByLabelText(/nombre y apellido/i), { target: { value: 'Persona de prueba' } });
    fireEvent.change(screen.getByLabelText(/teléfono/i), { target: { value: '+54 9 2622 555123' } });
    fireEvent.change(screen.getByLabelText(/localidad/i), { target: { value: 'Tupungato' } });
    fireEvent.change(screen.getByLabelText(/¿en qué podemos ayudarte\?/i), { target: { value: 'Consulta sintética de prueba automatizada.' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/consulta recibida/i));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const init = fetchMock.mock.calls[0]?.[1];
    expect(JSON.parse(String(init?.body)).consulta).toBe('Consulta sobre Vista Alta Villa Bastías · Manzana A, lote 1.\n\nConsulta sintética de prueba automatizada.');
  });

  it.each([
    '/?proyecto=desconocido&parcela=VA1-01#contacto',
    '/?proyecto=vista-alta-i&proyecto=vista-alta-el-peral#contacto',
    '/?proyecto=vista-alta-i&parcela=VA1-01#desarrollos',
  ])('ignora un proyecto inválido, duplicado o fuera del ancla de contacto: %s', (url) => {
    openHome(url);
    expect(screen.queryByText('Referencia de la consulta')).not.toBeInTheDocument();
    expect(whatsappMessage()).not.toContain('Villa Bastías');
  });

  it.each([
    '/?proyecto=vista-alta-i&parcela=INEXISTENTE#contacto',
    '/?proyecto=vista-alta-i&parcela=VA1-01&parcela=VA1-02#contacto',
  ])('conserva proyecto válido e ignora parcela inválida o duplicada: %s', (url) => {
    openHome(url);
    expect(whatsappMessage()).toContain('por el desarrollo Vista Alta Villa Bastías');
    expect(screen.queryByRole('button', { name: 'Quitar parcela' })).not.toBeInTheDocument();
  });

  it('permite quitar parcela y convertir la consulta a general', () => {
    openHome('/?proyecto=vista-alta-i&parcela=villa-a-01#contacto');
    fireEvent.click(screen.getByRole('button', { name: 'Quitar parcela' }));
    expect(whatsappMessage()).toContain('por el desarrollo Vista Alta Villa Bastías');
    fireEvent.click(screen.getByText('Cambiar desarrollo'));
    fireEvent.change(screen.getByLabelText('Desarrollo de la consulta'), { target: { value: '' } });
    expect(whatsappMessage()).not.toContain('Villa Bastías');
  });
  it('conserva la referencia real del plano fuente de Villa Bastías', async () => {
    const fetchMock=vi.fn<typeof fetch>(async()=>new Response(JSON.stringify({ok:true,idConsulta:'MOCK'}),{status:201}));
    vi.stubGlobal('fetch',fetchMock);
    openHome('/?proyecto=vista-alta-i&parcela=villa-b-05#contacto');
    expect(screen.getByText('Manzana B, lote 5')).toBeInTheDocument();
    expect(whatsappMessage()).toContain('Manzana B, lote 5');
    fireEvent.change(screen.getByLabelText(/nombre y apellido/i),{target:{value:'Prueba local'}});
    fireEvent.change(screen.getByLabelText(/teléfono/i),{target:{value:'+54 9 2622 555123'}});
    fireEvent.change(screen.getByLabelText(/localidad/i),{target:{value:'Tupungato'}});
    fireEvent.change(screen.getByLabelText(/¿en qué podemos ayudarte\?/i),{target:{value:'Consulta sintética de prueba automatizada.'}});
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button',{name:'Enviar consulta'}));
    await waitFor(()=>expect(screen.getByRole('status')).toHaveTextContent(/consulta recibida/i));
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).consulta).toContain('Vista Alta Villa Bastías · Manzana B, lote 5');
  });
  it('valida la referencia fuente del lote El Peral', () => {
    openHome('/?proyecto=vista-alta-el-peral&parcela=peral-f-15#contacto');
    expect(screen.getByText('Manzana F, lote 15')).toBeInTheDocument();
    expect(whatsappMessage()).toContain('Manzana F, lote 15 en Vista Alta El Peral');
  });
});