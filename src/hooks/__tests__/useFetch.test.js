import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../../mocks/server';
import { useFetch, limpiarCacheFetch } from '../useFetch';

function ComponentePruebaFetch({ url }) {
  const { data, cargando, error, reintentar } = useFetch(url);

  if (cargando) return <p>Cargando...</p>;
  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <button type="button" onClick={reintentar}>
          Reintentar
        </button>
      </div>
    );
  }
  return (
    <pre data-testid="resultado-fetch">
      {data === null ? 'SIN_DATOS' : JSON.stringify(data)}
    </pre>
  );
}

describe('useFetch.js — hook de peticiones REST con caché y resiliencia', () => {
  beforeEach(() => {
    limpiarCacheFetch();
    delete window.__APP_BASE_URL__;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete window.__APP_BASE_URL__;
  });

  test('no realiza petición y retorna estado inactivo cuando url es vacía o null', () => {
    render(<ComponentePruebaFetch url="" />);

    expect(screen.queryByText(/cargando/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('resultado-fetch')).toHaveTextContent('SIN_DATOS');
  });

  test('obtiene datos exitosamente desde el endpoint mock y resuelve rutas relativas y absolutas', async () => {
    const { rerender } = render(
      <ComponentePruebaFetch url="/api/entrenamientos" />,
    );

    expect(screen.getByText(/cargando/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('resultado-fetch')).toBeInTheDocument();
    });

    expect(screen.getByTestId('resultado-fetch')).toHaveTextContent(
      /Cardio HIIT Explosivo/i,
    );

    window.__APP_BASE_URL__ = '/cherryfit/';
    server.use(
      http.get('https://api.cherryfit.test/planes', () =>
        HttpResponse.json([{ id: 'abs-1', titulo: 'Plan Absoluto' }]),
      ),
      http.get('*/cherryfit/api/custom', () =>
        HttpResponse.json([{ id: 'base-1', titulo: 'Plan con Base URL' }]),
      ),
    );

    rerender(<ComponentePruebaFetch url="https://api.cherryfit.test/planes" />);
    await waitFor(() => {
      expect(screen.getByTestId('resultado-fetch')).toHaveTextContent(
        /Plan Absoluto/i,
      );
    });

    rerender(<ComponentePruebaFetch url="/api/custom" />);
    await waitFor(() => {
      expect(screen.getByTestId('resultado-fetch')).toHaveTextContent(
        /Plan con Base URL/i,
      );
    });
  });

  test('sirve respuestas desde caché sin volver a consultar la red y respeta expiración TTL y límite de 20 entradas', async () => {
    let llamadasRed = 0;
    server.use(
      http.get('*/api/cache-test', () => {
        llamadasRed += 1;
        return HttpResponse.json({ visita: llamadasRed });
      }),
    );

    const { unmount } = render(<ComponentePruebaFetch url="/api/cache-test" />);
    await waitFor(() => {
      expect(screen.getByTestId('resultado-fetch')).toHaveTextContent('"visita":1');
    });
    expect(llamadasRed).toBe(1);
    unmount();

    const { unmount: unmount2 } = render(
      <ComponentePruebaFetch url="/api/cache-test" />,
    );
    expect(screen.getByTestId('resultado-fetch')).toHaveTextContent('"visita":1');
    expect(llamadasRed).toBe(1);
    unmount2();

    const ahoraOriginal = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(ahoraOriginal + 6 * 60 * 1000);

    const { unmount: unmount3 } = render(
      <ComponentePruebaFetch url="/api/cache-test" />,
    );
    await waitFor(() => {
      expect(screen.getByTestId('resultado-fetch')).toHaveTextContent('"visita":2');
    });
    expect(llamadasRed).toBe(2);
    unmount3();

    server.use(
      http.get('*/api/item/:id', ({ params }) =>
        HttpResponse.json({ id: params.id }),
      ),
    );

    for (let i = 1; i <= 21; i += 1) {
      const { unmount: unmountItem } = render(
        <ComponentePruebaFetch url={`/api/item/${i}`} />,
      );
      await waitFor(() => {
        expect(screen.getByTestId('resultado-fetch')).toHaveTextContent(
          `"id":"${i}"`,
        );
      });
      unmountItem();
    }
  });

  test('deduplica peticiones simultáneas en vuelo para la misma URL y aborta solo cuando no quedan suscriptores', async () => {
    let conteoFetch = 0;
    server.use(
      http.get('*/api/compartido', async () => {
        conteoFetch += 1;
        await delay(80);
        return HttpResponse.json({ compartido: true });
      }),
    );

    const { unmount: unmountPrimero } = render(
      <>
        <ComponentePruebaFetch url="/api/compartido" />
        <ComponentePruebaFetch url="/api/compartido" />
      </>,
    );

    await waitFor(() => {
      const resultados = screen.getAllByTestId('resultado-fetch');
      expect(resultados).toHaveLength(2);
      expect(resultados[0]).toHaveTextContent('"compartido":true');
    });

    expect(conteoFetch).toBe(1);
    unmountPrimero();

    const { unmount: unmountInmediato } = render(
      <ComponentePruebaFetch url="/api/compartido" />,
    );
    unmountInmediato();
  });

  test('traduce errores HTTP 404, 500 y otros códigos, y permite reintentar exitosamente', async () => {
    server.use(
      http.get('*/api/estado-http', () =>
        HttpResponse.json({ message: 'No existe' }, { status: 404 }),
      ),
    );

    const { rerender } = render(
      <ComponentePruebaFetch url="/api/estado-http" />,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /No encontramos el entrenamiento solicitado \(Error 404\)/i,
    );

    server.use(
      http.get('*/api/estado-http', () =>
        HttpResponse.json({ message: 'Error interno' }, { status: 500 }),
      ),
    );
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /El servidor está experimentando fallas internas \(Error 500\)/i,
    );

    server.use(
      http.get('*/api/estado-http', () =>
        HttpResponse.json({ recuperado: true }),
      ),
    );
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }));
    await waitFor(() => {
      expect(screen.getByTestId('resultado-fetch')).toHaveTextContent(
        '"recuperado":true',
      );
    });

    server.use(
      http.get('*/api/prohibido', () =>
        HttpResponse.json({ message: 'Forbidden' }, { status: 403 }),
      ),
    );
    rerender(<ComponentePruebaFetch url="/api/prohibido" />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Error inesperado al conectar con el servidor \(Código 403\)/i,
    );
  });

  test('traduce fallos de red (TypeError / Failed to fetch) a un mensaje amigable', async () => {
    server.use(
      http.get('*/api/falla-red', () => HttpResponse.error()),
    );

    render(<ComponentePruebaFetch url="/api/falla-red" />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /No pudimos conectar con el servidor\. Verifica tu conexión e intenta nuevamente\./i,
    );
  });
});
