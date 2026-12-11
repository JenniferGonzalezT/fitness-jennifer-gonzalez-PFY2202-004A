import { describe, test, expect, afterEach, jest } from '@jest/globals';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Toast from '../Toast';

describe('Componente Toast', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test('no renderiza nada cuando mensaje es vacío, null o undefined', () => {
    const { rerender } = render(
      <Toast mensaje="" onCerrar={jest.fn()} />,
    );
    expect(
      screen.queryByTestId('toast-notificacion'),
    ).not.toBeInTheDocument();

    rerender(<Toast mensaje={null} onCerrar={jest.fn()} />);
    expect(
      screen.queryByTestId('toast-notificacion'),
    ).not.toBeInTheDocument();

    rerender(<Toast mensaje={undefined} onCerrar={jest.fn()} />);
    expect(
      screen.queryByTestId('toast-notificacion'),
    ).not.toBeInTheDocument();
  });

  test('renderiza el mensaje con atributos accesibles y testId personalizado', () => {
    render(
      <Toast
        mensaje="Entrenamiento guardado con éxito"
        onCerrar={jest.fn()}
        testId="toast-custom"
      />,
    );

    const toast = screen.getByTestId('toast-custom');
    expect(toast).toBeInTheDocument();
    expect(toast).toHaveRole('status');
    expect(toast).toHaveAttribute('aria-live', 'polite');
    expect(toast).toHaveClass('toast-exito');
    expect(toast).toHaveTextContent('Entrenamiento guardado con éxito');
  });

  test('ejecuta onCerrar al hacer clic en el botón de cerrar notificación', async () => {
    const user = userEvent.setup();
    const onCerrar = jest.fn();

    render(
      <Toast
        mensaje="Rutina eliminada"
        onCerrar={onCerrar}
      />,
    );

    await user.click(screen.getByTestId('btn-cerrar-toast'));
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });

  test('cierra automáticamente tras duracionMs y limpia el timer al desmontar', () => {
    jest.useFakeTimers();
    const onCerrar = jest.fn();

    const { unmount } = render(
      <Toast
        mensaje="Notificación temporal"
        onCerrar={onCerrar}
        duracionMs={3000}
      />,
    );

    expect(screen.getByTestId('toast-notificacion')).toBeInTheDocument();

    // Antes de cumplir los 3000 ms aún no se dispara
    act(() => {
      jest.advanceTimersByTime(2999);
    });
    expect(onCerrar).not.toHaveBeenCalled();

    // Al completar los 3000 ms se dispara onCerrar
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(onCerrar).toHaveBeenCalledTimes(1);

    // Verifica que desmontar limpia el temporizador pendiente
    unmount();
    act(() => {
      jest.runAllTimers();
    });
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });
});
