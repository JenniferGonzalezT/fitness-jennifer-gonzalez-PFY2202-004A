import { describe, test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SelectorEjercicios from '../SelectorEjercicios';

describe('Componente SelectorEjercicios', () => {
  test('renderiza los campos de ejercicio, repeticiones y botón agregar sin lista borrador inicial', () => {
    render(
      <SelectorEjercicios ejercicios={[]} onChangeEjercicios={jest.fn()} />,
    );

    expect(screen.getByTestId('input-nombre-ejercicio')).toBeInTheDocument();
    expect(screen.getByTestId('input-reps-ejercicio')).toBeInTheDocument();
    expect(screen.getByTestId('btn-agregar-ejercicio')).toHaveTextContent('+ Añadir ejercicio');
    expect(screen.queryByTestId('error-ejercicio')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lista-ejercicios-borrador')).not.toBeInTheDocument();
  });

  test('muestra error y no llama a onChangeEjercicios si faltan nombre o repeticiones', async () => {
    const user = userEvent.setup();
    const onChangeEjercicios = jest.fn();

    render(
      <SelectorEjercicios
        ejercicios={[]}
        onChangeEjercicios={onChangeEjercicios}
      />,
    );

    // Intenta agregar con ambos campos vacíos o solo espacios
    await user.type(screen.getByTestId('input-nombre-ejercicio'), '   ');
    await user.click(screen.getByTestId('btn-agregar-ejercicio'));

    expect(screen.getByTestId('error-ejercicio')).toHaveTextContent(
      /ingresa el nombre del ejercicio y sus repeticiones o series/i,
    );
    expect(onChangeEjercicios).not.toHaveBeenCalled();

    // Completa nombre válido pero deja repeticiones vacías
    await user.clear(screen.getByTestId('input-nombre-ejercicio'));
    await user.type(screen.getByTestId('input-nombre-ejercicio'), 'Zancadas');
    await user.click(screen.getByTestId('btn-agregar-ejercicio'));

    expect(screen.getByTestId('error-ejercicio')).toBeInTheDocument();
    expect(onChangeEjercicios).not.toHaveBeenCalled();
  });

  test('agrega un ejercicio limpio (sin espacios extra), limpia inputs y borra error previo', async () => {
    const user = userEvent.setup();
    const onChangeEjercicios = jest.fn();
    const ejerciciosIniciales = [
      { nombre: 'Flexiones', repeticiones: '3 series x 12 reps' },
    ];

    render(
      <SelectorEjercicios
        ejercicios={ejerciciosIniciales}
        onChangeEjercicios={onChangeEjercicios}
      />,
    );

    // Provoca un error primero para confirmar que se limpia al agregar bien
    await user.click(screen.getByTestId('btn-agregar-ejercicio'));
    expect(screen.getByTestId('error-ejercicio')).toBeInTheDocument();

    const inputNombre = screen.getByTestId('input-nombre-ejercicio');
    const inputReps = screen.getByTestId('input-reps-ejercicio');

    await user.type(inputNombre, '  Sentadilla búlgara  ');
    await user.type(inputReps, '  3 series x 10 reps  ');
    await user.click(screen.getByTestId('btn-agregar-ejercicio'));

    expect(screen.queryByTestId('error-ejercicio')).not.toBeInTheDocument();
    expect(onChangeEjercicios).toHaveBeenCalledTimes(1);
    expect(onChangeEjercicios).toHaveBeenCalledWith([
      { nombre: 'Flexiones', repeticiones: '3 series x 12 reps' },
      {
        nombre: 'Sentadilla búlgara',
        repeticiones: '3 series x 10 reps',
      },
    ]);

    // Verifica que ambos campos se limpiaron tras añadir
    expect(inputNombre).toHaveValue('');
    expect(inputReps).toHaveValue('');
  });

  test('renderiza la lista borrador y elimina el ejercicio indicado al hacer clic en Quitar', async () => {
    const user = userEvent.setup();
    const onChangeEjercicios = jest.fn();
    const ejerciciosMock = [
      { nombre: 'Burpees', repeticiones: '4 x 12' },
      { nombre: 'Plancha', repeticiones: '3 x 45s' },
      { nombre: 'Remo', repeticiones: '3 x 15' },
    ];

    render(
      <SelectorEjercicios
        ejercicios={ejerciciosMock}
        onChangeEjercicios={onChangeEjercicios}
      />,
    );

    expect(screen.getByTestId('lista-ejercicios-borrador')).toBeInTheDocument();
    expect(screen.getByText('Burpees')).toBeInTheDocument();
    expect(screen.getByText('Plancha')).toBeInTheDocument();
    expect(screen.getByText('Remo')).toBeInTheDocument();

    // Quita el segundo elemento (índice 1)
    await user.click(screen.getByTestId('btn-quitar-ejercicio-1'));

    expect(onChangeEjercicios).toHaveBeenCalledTimes(1);
    expect(onChangeEjercicios).toHaveBeenCalledWith([
      { nombre: 'Burpees', repeticiones: '4 x 12' },
      { nombre: 'Remo', repeticiones: '3 x 15' },
    ]);
  });
});
