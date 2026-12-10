import { Link } from 'react-router';

const ESTILOS_CATEGORIA = {
  Cardio: 'bg-rose-100 text-rose-800',
  Fuerza: 'bg-amber-100 text-amber-800',
  Flexibilidad: 'bg-emerald-100 text-emerald-800',
};

export default function EntrenamientoCard({ entrenamiento }) {
  const claseBadge =
    ESTILOS_CATEGORIA[entrenamiento.categoria] || 'bg-slate-100 text-slate-800';

  return (
    <article
      data-testid={`workout-card-${entrenamiento.id}`}
      className="card-base flex flex-col justify-between border-t-4 border-t-color-primario hover:-translate-y-0.5"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`badge-estado ${claseBadge}`}>
            {entrenamiento.categoria}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {entrenamiento.nivel}
          </span>
        </div>

        <h3 className="text-xl font-bold text-color-oscuro mb-2">
          {entrenamiento.titulo}
        </h3>

        {entrenamiento.descripcion && (
          <p className="text-sm text-slate-600 mb-4">
            {entrenamiento.descripcion}
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-rose-50 flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-color-oscuro">
          ⏱️ {entrenamiento.duracion} min
        </span>

        <Link
          to={`/entrenamiento/${entrenamiento.id}`}
          data-testid={`btn-ver-detalle-${entrenamiento.id}`}
          className="btn-primario text-sm"
        >
          Ver rutina
        </Link>
      </div>
    </article>
  );
}
