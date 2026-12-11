import { describe, test, expect } from '@jest/globals';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { renderConProveedores } from '../../test-utils/renderConProveedores';
import NotFound from '../NotFound';

describe('Página NotFound (404)', () => {
  test('renderiza el mensaje 404 y el enlace para volver al inicio', () => {
    renderConProveedores(<NotFound />);

    const vista = screen.getByTestId('vista-not-found');
    expect(vista).toBeInTheDocument();
    expect(vista).toHaveTextContent('404');
    expect(
      screen.getByRole('heading', { name: /página no encontrada/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/la ruta que intentas visitar no existe o fue movida/i),
    ).toBeInTheDocument();

    const enlaceInicio = screen.getByTestId('btn-404-inicio');
    expect(enlaceInicio).toBeInTheDocument();
    expect(enlaceInicio).toHaveAttribute('href', '/');
    expect(enlaceInicio).toHaveTextContent(/volver a entrenamientos/i);
  });

  test('navega a "/" al hacer clic en "Volver a entrenamientos" desde una ruta inexistente', async () => {
    const user = userEvent.setup();

    renderConProveedores(
      <Routes>
        <Route
          path="/"
          element={<div data-testid="vista-inicio">Listado de entrenamientos</div>}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>,
      { rutaInicial: '/ruta-que-no-existe' },
    );

    expect(screen.getByTestId('vista-not-found')).toBeInTheDocument();

    await user.click(screen.getByTestId('btn-404-inicio'));

    expect(await screen.findByTestId('vista-inicio')).toBeInTheDocument();
  });
});
