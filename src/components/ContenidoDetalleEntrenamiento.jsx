import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { GET_DETALLE_ENTRENAMIENTO } from '../graphql/queries';
import { useFetch } from '../hooks/useFetch';
import { calcularProgreso, validarDetalleEntrenamiento, validarEntrenamientos } from '../utils/validators';
import EstadoConsulta from './EstadoConsulta';
import ResumenProgresoEntrenamiento from './ResumenProgresoEntrenamiento';
import ListaEjercicios from './ListaEjercicios';

function obtenerProgresoGuardado(entrenamientoId) {
  if (!entrenamientoId || typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(`cherryfit_progreso_${entrenamientoId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ContenidoDetalleEntrenamiento({ id }) {
  const { data: listaData } = useFetch('/api/entrenamientos');
  const [errorReintento, setErrorReintento] = useState(null);

  const {
    data: gqlData,
    loading: gqlCargando,
    error: gqlError,
    refetch,
  } = useQuery(GET_DETALLE_ENTRENAMIENTO, {
    variables: { entrenamientoId: id },
    skip: !id,
  });

  const [completadosIds, setCompletadosIds] = useState(() =>
    obtenerProgresoGuardado(id),
  );

  useEffect(() => {
    if (!id || typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        `cherryfit_progreso_${id}`,
        JSON.stringify(completadosIds),
      );
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [id, completadosIds]);

  const entrenamientoBase = useMemo(() => {
    const validos = validarEntrenamientos(listaData);
    return validos.find((item) => item.id === id) || null;
  }, [listaData, id]);

  const detalleValidado = useMemo(
    () => validarDetalleEntrenamiento(gqlData?.detalleEntrenamiento),
    [gqlData],
  );

  const totalEjercicios = detalleValidado.ejercicios.length;
  const porcentajeProgreso = calcularProgreso(
    completadosIds.length,
    totalEjercicios,
  );

  const alternarEjercicio = (ejercicioId) => {
    setCompletadosIds((prev) =>
      prev.includes(ejercicioId)
        ? prev.filter((itemId) => itemId !== ejercicioId)
        : [...prev, ejercicioId],
    );
  };

  const desmarcarTodo = () => {
    setCompletadosIds([]);
  };

  const manejarReintentar = async () => {
    setErrorReintento(null);
    try {
      await refetch();
    } catch (err) {
      const msg =
        err?.message || 'No fue posible actualizar los detalles al reintentar.';
      setErrorReintento(msg);
      console.warn('Error al reintentar consulta GraphQL:', err);
    }
  };

  const mensajeErrorGraphql = errorReintento
    ? errorReintento
    : gqlError
      ? gqlError.message || 'No pudimos obtener los detalles del entrenamiento.'
      : null;

  return (
    <section className="page-container" data-testid="vista-detalle-entrenamiento">
      <div className="mb-6">
        <Link
          to="/"
          data-testid="link-volver-listado"
          className="text-sm font-semibold text-color-primario hover:text-color-secundario transition-colors"
        >
          ← Volver a entrenamientos
        </Link>
      </div>

      <EstadoConsulta
        cargando={gqlCargando}
        error={mensajeErrorGraphql}
        onReintentar={manejarReintentar}
        mensajeCarga="Cargando rutina y calorías..."
      >
        <ResumenProgresoEntrenamiento
          categoria={entrenamientoBase?.categoria}
          titulo={entrenamientoBase?.titulo}
          descripcion={entrenamientoBase?.descripcion}
          duracion={entrenamientoBase?.duracion}
          caloriasQuemadas={detalleValidado.caloriasQuemadas}
          completadosCount={completadosIds.length}
          totalEjercicios={totalEjercicios}
          porcentajeProgreso={porcentajeProgreso}
        />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-color-oscuro">
            Ejercicios y repeticiones
          </h2>

          {completadosIds.length > 0 && (
            <button
              type="button"
              data-testid="btn-desmarcar-todo"
              onClick={desmarcarTodo}
              className="btn-primario text-sm"
            >
              Desmarcar todo
            </button>
          )}
        </div>

        <ListaEjercicios
          ejercicios={detalleValidado.ejercicios}
          completadosIds={completadosIds}
          onAlternarEjercicio={alternarEjercicio}
        />
      </EstadoConsulta>
    </section>
  );
}
