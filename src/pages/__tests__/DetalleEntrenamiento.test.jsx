import { describe, test, expect, beforeEach } from '@jest/globals';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { graphql, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { renderConProveedores } from '../../test-utils/renderConProveedores';
import DetalleEntrenamiento from '../DetalleEntrenamiento';

describe('Página DetalleEntrenamiento (REST + GraphQL + Progreso + localStorage)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('renderiza detalle del entrenamiento, calcula progreso, guarda en localStorage y permite desmarcar todo', async () => {
    const user = userEvent.setup();

    renderConProveedores(
      <Routes>
        <Route
          path="/entrenamiento/:id"
          element={<DetalleEntrenamiento />}
        />
      </Routes>,
      { rutaInicial: '/entrenamiento/cardio-hiit' },
    );

    expect(
      await screen.findByTestId('detalle-titulo'),
    ).toHaveTextContent('Cardio HIIT Explosivo');
    expect(screen.getByTestId('detalle-duracion')).toHaveTextContent(
      '⏱️ 30 min',
    );
    expect(screen.getByTestId('detalle-calorias')).toHaveTextContent(
      '🔥 380 kcal',
    );
    expect(screen.getByTestId('texto-progreso')).toHaveTextContent(
      'Progreso del entrenamiento: 0 de 3 ejercicios',
    );
    expect(screen.getByTestId('porcentaje-progreso')).toHaveTextContent('0%');
    expect(
      screen.queryByTestId('btn-desmarcar-todo'),
    ).not.toBeInTheDocument();

    // Marca el primer ejercicio (1 de 3 -> 33%)
    const checkboxPrimero = screen.getByTestId('checkbox-ejercicio-ej-1');
    await user.click(checkboxPrimero);

    expect(checkboxPrimero).toBeChecked();
    expect(screen.getByTestId('texto-progreso')).toHaveTextContent(
      'Progreso del entrenamiento: 1 de 3 ejercicios',
    );
    expect(screen.getByTestId('porcentaje-progreso')).toHaveTextContent('33%');
    expect(screen.getByTestId('barra-progreso')).toHaveStyle({ width: '33%' });
    expect(screen.getByTestId('btn-desmarcar-todo')).toBeInTheDocument();

    await waitFor(() => {
      expect(
        JSON.parse(
          window.localStorage.getItem('cherryfit_progreso_cardio-hiit') || '[]',
        ),
      ).toEqual(['ej-1']);
    });

    // Marca el segundo ejercicio (2 de 3 -> 67%)
    const checkboxSegundo = screen.getByTestId('checkbox-ejercicio-ej-2');
    await user.click(checkboxSegundo);

    expect(screen.getByTestId('texto-progreso')).toHaveTextContent(
      'Progreso del entrenamiento: 2 de 3 ejercicios',
    );
    expect(screen.getByTestId('porcentaje-progreso')).toHaveTextContent('67%');

    await waitFor(() => {
      expect(
        JSON.parse(
          window.localStorage.getItem('cherryfit_progreso_cardio-hiit') || '[]',
        ),
      ).toEqual(['ej-1', 'ej-2']);
    });

    // Al hacer clic en "Desmarcar todo", limpia completados, vuelve a 0% y oculta el botón
    await user.click(screen.getByTestId('btn-desmarcar-todo'));

    expect(checkboxPrimero).not.toBeChecked();
    expect(checkboxSegundo).not.toBeChecked();
    expect(screen.getByTestId('texto-progreso')).toHaveTextContent(
      'Progreso del entrenamiento: 0 de 3 ejercicios',
    );
    expect(screen.getByTestId('porcentaje-progreso')).toHaveTextContent('0%');
    expect(screen.getByTestId('barra-progreso')).toHaveStyle({ width: '0%' });
    expect(
      screen.queryByTestId('btn-desmarcar-todo'),
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(
        JSON.parse(
          window.localStorage.getItem('cherryfit_progreso_cardio-hiit') || '[]',
        ),
      ).toEqual([]);
    });
  });

  test('recupera el progreso previamente guardado en localStorage al cargar la vista', async () => {
    window.localStorage.setItem(
      'cherryfit_progreso_cardio-hiit',
      JSON.stringify(['ej-2']),
    );

    renderConProveedores(
      <Routes>
        <Route
          path="/entrenamiento/:id"
          element={<DetalleEntrenamiento />}
        />
      </Routes>,
      { rutaInicial: '/entrenamiento/cardio-hiit' },
    );

    const checkboxSegundo = await screen.findByTestId(
      'checkbox-ejercicio-ej-2',
    );
    expect(checkboxSegundo).toBeChecked();
    expect(screen.getByTestId('checkbox-ejercicio-ej-1')).not.toBeChecked();
    expect(screen.getByTestId('texto-progreso')).toHaveTextContent(
      'Progreso del entrenamiento: 1 de 3 ejercicios',
    );
    expect(screen.getByTestId('porcentaje-progreso')).toHaveTextContent('33%');
    expect(screen.getByTestId('btn-desmarcar-todo')).toBeInTheDocument();
  });

  test('muestra error de GraphQL, permite reintentar y permite volver al listado', async () => {
    const user = userEvent.setup();

    server.use(
      graphql.query(
        'GetDetalleEntrenamiento',
        () =>
          HttpResponse.json({
            errors: [{ message: 'Falla al consultar detalle GraphQL' }],
          }),
        { once: true },
      ),
    );

    renderConProveedores(
      <Routes>
        <Route
          path="/"
          element={<div data-testid="pagina-inicio">Inicio</div>}
        />
        <Route
          path="/entrenamiento/:id"
          element={<DetalleEntrenamiento />}
        />
      </Routes>,
      { rutaInicial: '/entrenamiento/cardio-hiit' },
    );

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(/falla al consultar detalle graphql/i);

    // Reintenta consulta GraphQL y carga el detalle normal
    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(
      await screen.findByTestId('detalle-titulo'),
    ).toHaveTextContent('Cardio HIIT Explosivo');

    // Vuelve al listado desde el enlace superior
    await user.click(screen.getByTestId('link-volver-listado'));
    expect(await screen.findByTestId('pagina-inicio')).toBeInTheDocument();
  });
});
