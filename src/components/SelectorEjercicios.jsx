import { useState } from 'react';
import CampoFormulario from './CampoFormulario';

export default function SelectorEjercicios({ ejercicios, onChangeEjercicios }) {
  const [nombre, setNombre] = useState('');
  const [repeticiones, setRepeticiones] = useState('');
  const [error, setError] = useState('');

  const manejarAgregar = () => {
    const nombreLimpio = nombre.trim();
    const repsLimpias = repeticiones.trim();

    if (!nombreLimpio || !repsLimpias) {
      setError('Ingresa el nombre del ejercicio y sus repeticiones o series.');
      return;
    }

    setError('');
    onChangeEjercicios([
      ...ejercicios,
      { nombre: nombreLimpio, repeticiones: repsLimpias },
    ]);
    setNombre('');
    setRepeticiones('');
  };

  const manejarEliminar = (indice) => {
    onChangeEjercicios(ejercicios.filter((_, idx) => idx !== indice));
  };

  return (
    <div className="mt-6 pt-5 border-t border-rose-100">
      <p className="text-sm font-semibold text-color-oscuro mb-3">
        Ejercicios del plan (opcional — si no agregas, se asignará una base)
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
        <CampoFormulario
          id="nombre-ejercicio"
          testId="nombre-ejercicio"
          label="Ejercicio"
        >
          <input
            id="nombre-ejercicio"
            data-testid="input-nombre-ejercicio"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Sentadilla búlgara"
            className="input-form"
          />
        </CampoFormulario>

        <CampoFormulario
          id="reps-ejercicio"
          testId="reps-ejercicio"
          label="Repeticiones / series"
        >
          <input
            id="reps-ejercicio"
            data-testid="input-reps-ejercicio"
            type="text"
            value={repeticiones}
            onChange={(e) => setRepeticiones(e.target.value)}
            placeholder="Ej. 3 series x 10 reps"
            className="input-form"
          />
        </CampoFormulario>

        <div className="sm:mt-6">
          <button
            type="button"
            data-testid="btn-agregar-ejercicio"
            onClick={manejarAgregar}
            className="btn-secundario text-sm w-full sm:w-auto"
          >
            + Añadir ejercicio
          </button>
        </div>
      </div>

      {error && (
        <p data-testid="error-ejercicio" className="error-form">
          {error}
        </p>
      )}

      {ejercicios.length > 0 && (
        <ul data-testid="lista-ejercicios-borrador" className="mt-3 space-y-2">
          {ejercicios.map((ej, idx) => (
            <li
              key={`${ej.nombre}-${idx}`}
              className="flex items-center justify-between bg-rose-50/70 px-3 py-2 rounded-lg text-sm"
            >
              <span>
                <strong className="text-color-oscuro">{ej.nombre}</strong>{' '}
                <span className="text-slate-600">({ej.repeticiones})</span>
              </span>
              <button
                type="button"
                data-testid={`btn-quitar-ejercicio-${idx}`}
                onClick={() => manejarEliminar(idx)}
                className="text-xs font-semibold text-color-primario hover:underline"
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
