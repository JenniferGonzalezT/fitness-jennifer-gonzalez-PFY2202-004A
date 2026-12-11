import { describe, test, expect, jest } from '@jest/globals';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderConProveedores } from '../../test-utils/renderConProveedores';
import EstadoConsulta from '../EstadoConsulta';

describe('Componente EstadoConsulta', () => {
  test('muestra Spinner con mensaje por defecto o personalizado cuando cargando es true', () => {
    const { rerender } = renderConProveedores(
      <EstadoConsulta cargando={true}>
        <div data-testid="contenido-hijo">Contenido cargado</div>
      </EstadoConsulta>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Cargando...');
    expect(screen.queryByTestId('contenido-hijo')).not.toBeInTheDocument();

    rerender(
      <EstadoConsulta
        cargando={true}
        mensajeCarga="Cargando rutinas de CherryFit..."
      >
        <div data-testid="contenido-hijo">Contenido cargado</div>
      </EstadoConsulta>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Cargando rutinas de CherryFit...',
    );
  });

  test('muestra MensajeError con opción de reintentar y respeta mostrarInicioEnError', async () => {
    const user = userEvent.setup();
    const onReintentar = jest.fn();

    const { rerender } = renderConProveedores(
      <EstadoConsulta
        cargando={false}
        error="Error al consultar los entrenamientos"
        onReintentar={onReintentar}
      >
        <div data-testid="contenido-hijo">Contenido cargado</div>
      </EstadoConsulta>,
    );

    const alerta = screen.getByRole('alert');
    expect(alerta).toHaveTextContent('Error al consultar los entrenamientos');
    expect(screen.queryByTestId('contenido-hijo')).not.toBeInTheDocument();

    const enlaceInicio = screen.queryByRole('link');
    expect(enlaceInicio).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(onReintentar).toHaveBeenCalledTimes(1);

    // Con mostrarInicioEnError={false} no se muestra enlace de retorno
    rerender(
      <EstadoConsulta
        cargando={false}
        error="Falla sin enlace de inicio"
        onReintentar={onReintentar}
        mostrarInicioEnError={false}
      >
        <div data-testid="contenido-hijo">Contenido cargado</div>
      </EstadoConsulta>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Falla sin enlace de inicio');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  test('muestra estado vacío cuando vacio es true y no hay carga ni error', () => {
    const { rerender } = renderConProveedores(
      <EstadoConsulta cargando={false} error={null} vacio={true}>
        <div data-testid="contenido-hijo">Contenido cargado</div>
      </EstadoConsulta>,
    );

    expect(screen.getByTestId('estado-vacio')).toHaveTextContent(
      'No se encontraron resultados disponibles.',
    );
    expect(screen.queryByTestId('contenido-hijo')).not.toBeInTheDocument();

    rerender(
      <EstadoConsulta
        cargando={false}
        error={null}
        vacio={true}
        mensajeVacio="No hay entrenamientos para este filtro."
      >
        <div data-testid="contenido-hijo">Contenido cargado</div>
      </EstadoConsulta>,
    );

    expect(screen.getByTestId('estado-vacio')).toHaveTextContent(
      'No hay entrenamientos para este filtro.',
    );
  });

  test('renderiza children cuando no está cargando, no hay error y no está vacío', () => {
    renderConProveedores(
      <EstadoConsulta cargando={false} error={null} vacio={false}>
        <div data-testid="contenido-hijo">Rutinas listas</div>
      </EstadoConsulta>,
    );

    expect(screen.getByTestId('contenido-hijo')).toHaveTextContent('Rutinas listas');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('estado-vacio')).not.toBeInTheDocument();
  });
});
