import { describe, test, expect } from '@jest/globals';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { renderConProveedores } from '../../test-utils/renderConProveedores';
import Home from '../Home';

describe('Página Home (Integración REST + Filtros + Formulario)', () => {
  test('carga entrenamientos desde la API, filtra por categoría y búsqueda y muestra estado vacío', async () => {
    const user = userEvent.setup();

    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json([
          {
            id: '1',
            titulo: 'Cardio HIIT',
            categoria: 'Cardio',
            nivel: 'Intermedio',
            duracion: 30,
            descripcion: 'Intervalos intensos',
          },
          {
            id: '2',
            titulo: 'Fuerza Tren Superior',
            categoria: 'Fuerza',
            nivel: 'Avanzado',
            duracion: 45,
            descripcion: 'Pecho y espalda',
          },
          // Elemento inválido que validarEntrenamientos debe filtrar
          {
            id: '3',
            titulo: '',
            categoria: 'Cardio',
            duracion: 0,
          },
        ]),
      ),
    );

    renderConProveedores(<Home />);

    expect(
      screen.getByText(/cargando planes de entrenamiento/i),
    ).toBeInTheDocument();

    expect(await screen.findByText('Cardio HIIT')).toBeInTheDocument();
    expect(screen.getByText('Fuerza Tren Superior')).toBeInTheDocument();
    expect(screen.queryByTestId('workout-card-3')).not.toBeInTheDocument();

    // Filtra por categoría Fuerza
    await user.click(screen.getByTestId('filtro-categoria-Fuerza'));
    expect(screen.getByText('Fuerza Tren Superior')).toBeInTheDocument();
    expect(screen.queryByText('Cardio HIIT')).not.toBeInTheDocument();

    // Vuelve a Todas y busca por texto
    await user.click(screen.getByTestId('filtro-categoria-Todas'));
    const inputBusqueda = screen.getByTestId('input-buscar-entrenamiento');
    await user.type(inputBusqueda, 'HIIT');
    expect(screen.getByText('Cardio HIIT')).toBeInTheDocument();
    expect(screen.queryByText('Fuerza Tren Superior')).not.toBeInTheDocument();

    // Búsqueda sin coincidencias muestra estado vacío
    await user.clear(inputBusqueda);
    await user.type(inputBusqueda, 'PilatesInexistente');
    expect(screen.getByTestId('estado-vacio')).toHaveTextContent(
      /no hay entrenamientos que coincidan con el filtro seleccionado/i,
    );
  });

  test('muestra error si falla GET /api/entrenamientos y permite recuperar al hacer clic en Reintentar', async () => {
    const user = userEvent.setup();
    let intento = 0;

    server.use(
      http.get('*/api/entrenamientos', () => {
        intento += 1;
        if (intento === 1) {
          return HttpResponse.json(
            { message: 'Falla temporal' },
            { status: 500 },
          );
        }
        return HttpResponse.json([
          {
            id: '10',
            titulo: 'Yoga Restaurativo',
            categoria: 'Flexibilidad',
            nivel: 'Principiante',
            duracion: 25,
          },
        ]);
      }),
    );

    renderConProveedores(<Home />);

    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reintentar/i }));

    expect(await screen.findByText('Yoga Restaurativo')).toBeInTheDocument();
  });

  test('crea un nuevo plan desde el formulario, refresca el listado, muestra Toast y permite cerrarlo', async () => {
    const user = userEvent.setup();
    let planesActuales = [
      {
        id: '1',
        titulo: 'Cardio Base',
        categoria: 'Cardio',
        nivel: 'Principiante',
        duracion: 20,
      },
    ];

    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json(planesActuales),
      ),
      http.post('*/api/entrenamientos', async ({ request }) => {
        const body = await request.json();
        const creado = {
          id: '2',
          ...body,
        };
        planesActuales = [...planesActuales, creado];
        return HttpResponse.json(creado, { status: 201 });
      }),
    );

    renderConProveedores(<Home />);

    expect(await screen.findByText('Cardio Base')).toBeInTheDocument();

    await user.type(screen.getByTestId('input-titulo'), 'Full Body Casa');
    await user.type(screen.getByTestId('input-duracion'), '35');
    await user.selectOptions(screen.getByTestId('select-categoria'), 'Fuerza');
    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    expect(await screen.findByTestId('toast-notificacion')).toHaveTextContent(
      /plan "full body casa" agregado correctamente/i,
    );

    await waitFor(() => {
      expect(screen.getByText('Full Body Casa')).toBeInTheDocument();
    });

    // Cierra la notificación Toast para cubrir su callback onCerrar
    await user.click(screen.getByTestId('btn-cerrar-toast'));
    expect(
      screen.queryByTestId('toast-notificacion'),
    ).not.toBeInTheDocument();
  });
});
