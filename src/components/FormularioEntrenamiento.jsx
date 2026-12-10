import { useState } from 'react';
import { CATEGORIAS_ENTRENAMIENTO, NIVELES_ENTRENAMIENTO, validarFormularioEntrenamiento } from '../utils/validators';
import CampoFormulario from './CampoFormulario';
import SelectorEjercicios from './SelectorEjercicios';

const ESTADO_INICIAL = {
  titulo: '',
  duracion: '',
  categoria: 'Cardio',
  nivel: 'Principiante',
  caloriasQuemadas: '',
  descripcion: '',
};

export default function FormularioEntrenamiento({ onEntrenamientoCreado }) {
  const [formData, setFormData] = useState(ESTADO_INICIAL);
  const [ejercicios, setEjercicios] = useState([]);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState(null);

  const actualizarCampo = (campo) => (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [campo]: value }));
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setErrorServidor(null);

    const erroresValidacion = validarFormularioEntrenamiento({
      titulo: formData.titulo,
      duracion: formData.duracion,
      categoria: formData.categoria,
      caloriasQuemadas: formData.caloriasQuemadas,
    });

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      return;
    }

    setErrores({});
    setEnviando(true);

    try {
      const base =
        (typeof window !== 'undefined' && window.__APP_BASE_URL__) || '/';
      const respuesta = await fetch(`${base}api/entrenamientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: formData.titulo.trim(),
          duracion: Number(formData.duracion),
          categoria: formData.categoria,
          nivel: formData.nivel,
          caloriasQuemadas:
            formData.caloriasQuemadas !== ''
              ? Number(formData.caloriasQuemadas)
              : undefined,
          descripcion: formData.descripcion.trim(),
          ejercicios: ejercicios.length > 0 ? ejercicios : undefined,
        }),
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo registrar el entrenamiento en este momento.');
      }

      const creado = await respuesta.json();
      setFormData(ESTADO_INICIAL);
      setEjercicios([]);

      if (onEntrenamientoCreado) {
        onEntrenamientoCreado(creado);
      }
    } catch (err) {
      setErrorServidor(err.message || 'Error al guardar el entrenamiento.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form
      onSubmit={manejarSubmit}
      noValidate
      data-testid="form-nuevo-entrenamiento"
      className="bg-white rounded-2xl p-6 shadow-sm border border-rose-100 mb-10"
    >
      <h2 className="text-xl font-bold text-color-oscuro mb-4">
        Registrar nuevo plan de entrenamiento
      </h2>

      {errorServidor && (
        <div
          role="alert"
          data-testid="error-formulario"
          className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-color-primario font-medium"
        >
          {errorServidor}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <CampoFormulario
          id="titulo-entrenamiento"
          testId="titulo"
          label="Título del plan *"
          error={errores.titulo}
          errorTestId="error-titulo"
        >
          <input
            id="titulo-entrenamiento"
            data-testid="input-titulo"
            type="text"
            value={formData.titulo}
            onChange={actualizarCampo('titulo')}
            placeholder="Ej. Cardio Matutino"
            className="input-form"
          />
        </CampoFormulario>

        <CampoFormulario
          id="duracion-entrenamiento"
          testId="duracion"
          label="Duración (minutos) *"
          error={errores.duracion}
          errorTestId="error-duracion"
        >
          <input
            id="duracion-entrenamiento"
            data-testid="input-duracion"
            type="number"
            min="5"
            max="240"
            value={formData.duracion}
            onChange={actualizarCampo('duracion')}
            placeholder="Ej. 30"
            className="input-form"
          />
        </CampoFormulario>

        <CampoFormulario
          id="categoria-entrenamiento"
          testId="categoria"
          label="Categoría *"
          error={errores.categoria}
          errorTestId="error-categoria"
          esSelect
        >
          <select
            id="categoria-entrenamiento"
            data-testid="select-categoria"
            value={formData.categoria}
            onChange={actualizarCampo('categoria')}
            className="select-form"
          >
            {CATEGORIAS_ENTRENAMIENTO.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </CampoFormulario>

        <CampoFormulario
          id="nivel-entrenamiento"
          testId="nivel"
          label="Nivel"
          esSelect
        >
          <select
            id="nivel-entrenamiento"
            data-testid="select-nivel"
            value={formData.nivel}
            onChange={actualizarCampo('nivel')}
            className="select-form"
          >
            {NIVELES_ENTRENAMIENTO.map((niv) => (
              <option key={niv} value={niv}>
                {niv}
              </option>
            ))}
          </select>
        </CampoFormulario>

        <CampoFormulario
          id="calorias-entrenamiento"
          testId="calorias"
          label="Calorías estimadas (opcional)"
          error={errores.caloriasQuemadas}
          errorTestId="error-calorias"
        >
          <input
            id="calorias-entrenamiento"
            data-testid="input-calorias"
            type="number"
            min="0"
            max="3000"
            value={formData.caloriasQuemadas}
            onChange={actualizarCampo('caloriasQuemadas')}
            placeholder="Ej. 250"
            className="input-form"
          />
        </CampoFormulario>

        <CampoFormulario
          id="descripcion-entrenamiento"
          testId="descripcion"
          label="Descripción (opcional)"
        >
          <input
            id="descripcion-entrenamiento"
            data-testid="input-descripcion"
            type="text"
            value={formData.descripcion}
            onChange={actualizarCampo('descripcion')}
            placeholder="Breve objetivo de la sesión"
            className="input-form"
          />
        </CampoFormulario>
      </div>

      <SelectorEjercicios
        ejercicios={ejercicios}
        onChangeEjercicios={setEjercicios}
      />

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={enviando}
          data-testid="btn-guardar-entrenamiento"
          className="btn-primario"
        >
          {enviando ? 'Guardando...' : 'Agregar entrenamiento'}
        </button>
      </div>
    </form>
  );
}
