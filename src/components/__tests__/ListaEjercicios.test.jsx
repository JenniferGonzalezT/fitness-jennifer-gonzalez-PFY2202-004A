import { describe, test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ListaEjercicios from '../ListaEjercicios';

describe('Componente ListaEjercicios', () => {
  const ejerciciosMock = [
    { id: 'ej-1', nombre: 'Sentadillas', repeticiones: '4 series x 12 reps' },
    { id: 'ej-2', nombre: 'Plancha frontal', repeticiones: '3 series x 45 seg' },
  ];

  test('muestra el estado vacío cuando ejercicios es un arreglo vacío o no es un arreglo', () => {
    const { rerender } = render(
      <ListaEjercicios
        ejercicios={[]}
        completadosIds={[]}
        onAlternarEjercicio={jest.fn()}
      />,
    );

    expect(screen.getByTestId('sin-ejercicios')).toHaveTextContent(
      /este entrenamiento aún no tiene ejercicios registrados/i,
    );
    expect(screen.queryByTestId('lista-ejercicios')).not.toBeInTheDocument();

    // Verifica guarda defensiva si llega null o undefined
    rerender(
      <ListaEjercicios
        ejercicios={null}
        completadosIds={[]}
        onAlternarEjercicio={jest.fn()}
      />,
    );
    expect(screen.getByTestId('sin-ejercicios')).toBeInTheDocument();
  });

  test('renderiza la lista de ejercicios con nombre, repeticiones y estado completado/pendiente', () => {
    render(
      <ListaEjercicios
        ejercicios={ejerciciosMock}
        completadosIds={['ej-1']}
        onAlternarEjercicio={jest.fn()}
      />,
    );

    expect(screen.getByTestId('lista-ejercicios')).toBeInTheDocument();
    expect(screen.getByTestId('ejercicio-item-ej-1')).toBeInTheDocument();
    expect(screen.getByTestId('ejercicio-item-ej-2')).toBeInTheDocument();

    // Verifica textos de nombre y repeticiones
    expect(screen.getByText('Sentadillas')).toBeInTheDocument();
    expect(screen.getByText('4 series x 12 reps')).toBeInTheDocument();
    expect(screen.getByText('Plancha frontal')).toBeInTheDocument();
    expect(screen.getByText('3 series x 45 seg')).toBeInTheDocument();

    // Ejercicio completado: checkbox marcado y texto tachado
    const checkboxCompletado = screen.getByTestId('checkbox-ejercicio-ej-1');
    expect(checkboxCompletado).toBeChecked();
    expect(screen.getByText('Sentadillas')).toHaveClass('line-through');

    // Ejercicio pendiente: checkbox desmarcado y sin tachado
    const checkboxPendiente = screen.getByTestId('checkbox-ejercicio-ej-2');
    expect(checkboxPendiente).not.toBeChecked();
    expect(screen.getByText('Plancha frontal')).not.toHaveClass('line-through');
  });

  test('llama a onAlternarEjercicio con el id correspondiente al marcar o desmarcar un checkbox', async () => {
    const user = userEvent.setup();
    const onAlternarEjercicio = jest.fn();

    render(
      <ListaEjercicios
        ejercicios={ejerciciosMock}
        completadosIds={['ej-1']}
        onAlternarEjercicio={onAlternarEjercicio}
      />,
    );

    // Desmarcar ejercicio ya completado
    await user.click(screen.getByTestId('checkbox-ejercicio-ej-1'));
    expect(onAlternarEjercicio).toHaveBeenCalledTimes(1);
    expect(onAlternarEjercicio).toHaveBeenCalledWith('ej-1');

    // Marcar ejercicio pendiente
    await user.click(screen.getByTestId('checkbox-ejercicio-ej-2'));
    expect(onAlternarEjercicio).toHaveBeenCalledTimes(2);
    expect(onAlternarEjercicio).toHaveBeenLastCalledWith('ej-2');
  });
});
