import { useMemo, useState } from 'react';
import { useFetch, limpiarCacheFetch } from '../hooks/useFetch';
import { CATEGORIAS_ENTRENAMIENTO, filtrarEntrenamientos, validarEntrenamientos } from '../utils/validators';
import EstadoConsulta from '../components/EstadoConsulta';
import FormularioEntrenamiento from '../components/FormularioEntrenamiento';
import FiltrosEntrenamientos from '../components/FiltrosEntrenamientos';
import EntrenamientoCard from '../components/EntrenamientoCard';
import Toast from '../components/Toast';

export default function Home() {
  const { data, cargando, error, reintentar } = useFetch('/api/entrenamientos');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [avisoExito, setAvisoExito] = useState('');

  const entrenamientosValidos = useMemo(
    () => validarEntrenamientos(data),
    [data],
  );

  const entrenamientosFiltrados = useMemo(
    () =>
      filtrarEntrenamientos(entrenamientosValidos, {
        categoria: categoriaActiva,
        busqueda,
      }),
    [entrenamientosValidos, categoriaActiva, busqueda],
  );

  const manejarEntrenamientoCreado = (nuevoPlan) => {
    limpiarCacheFetch();
    reintentar();
    setAvisoExito(`Plan "${nuevoPlan.titulo}" agregado correctamente.`);
  };

  const categoriasFiltro = ['Todas', ...CATEGORIAS_ENTRENAMIENTO];

  return (
    <section className="page-container">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-color-oscuro mb-2">
          Planes de Entrenamiento
        </h1>
        <p className="text-slate-600 text-base">
          Explora rutinas disponibles, registra tus propios planes y haz seguimiento de cada ejercicio.
        </p>
      </div>

      <Toast mensaje={avisoExito} onCerrar={() => setAvisoExito('')} />

      <FormularioEntrenamiento onEntrenamientoCreado={manejarEntrenamientoCreado} />

      <FiltrosEntrenamientos
        categorias={categoriasFiltro}
        categoriaActiva={categoriaActiva}
        onSeleccionarCategoria={setCategoriaActiva}
        busqueda={busqueda}
        onCambiarBusqueda={setBusqueda}
      />

      <EstadoConsulta
        cargando={cargando}
        error={error}
        onReintentar={reintentar}
        mensajeCarga="Cargando planes de entrenamiento..."
        vacio={!cargando && !error && entrenamientosFiltrados.length === 0}
        mensajeVacio="No hay entrenamientos que coincidan con el filtro seleccionado."
      >
        <div
          data-testid="grid-entrenamientos"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {entrenamientosFiltrados.map((entrenamiento) => (
            <EntrenamientoCard
              key={entrenamiento.id}
              entrenamiento={entrenamiento}
            />
          ))}
        </div>
      </EstadoConsulta>
    </section>
  );
}
