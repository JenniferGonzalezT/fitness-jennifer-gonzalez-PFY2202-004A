export default function FiltrosEntrenamientos({
  categorias,
  categoriaActiva,
  onSeleccionarCategoria,
  busqueda,
  onCambiarBusqueda,
}) {
  return (
    <div
      data-testid="barra-filtros"
      className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-rose-100 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
    >
      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="flex flex-wrap gap-2"
      >
        {categorias.map((cat) => {
          const activa = categoriaActiva === cat;
          return (
            <button
              key={cat}
              type="button"
              data-testid={`filtro-categoria-${cat}`}
              aria-pressed={activa}
              onClick={() => onSeleccionarCategoria(cat)}
              className={
                activa
                  ? 'btn-primario text-sm'
                  : 'px-3.5 py-1.5 rounded-lg text-sm font-medium border border-rose-200 text-color-oscuro hover:bg-rose-50 transition-colors'
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="w-full md:w-72">
        <label htmlFor="buscar-entrenamiento" className="sr-only">
          Buscar entrenamiento
        </label>
        <input
          id="buscar-entrenamiento"
          data-testid="input-buscar-entrenamiento"
          type="search"
          value={busqueda}
          onChange={(e) => onCambiarBusqueda(e.target.value)}
          placeholder="Buscar por nombre..."
          className="input-form mt-0"
        />
      </div>
    </div>
  );
}
