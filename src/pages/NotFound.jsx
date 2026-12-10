import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section
      data-testid="vista-not-found"
      className="max-w-2xl mx-auto px-4 py-20 text-center"
    >
      <p className="text-6xl font-extrabold text-color-primario mb-4">404</p>
      <h1 className="text-3xl font-bold text-color-oscuro mb-3">
        Página no encontrada
      </h1>
      <p className="text-slate-600 mb-8">
        La ruta que intentas visitar no existe o fue movida. Vuelve al inicio para ver tus planes de entrenamiento.
      </p>
      <Link
        to="/"
        data-testid="btn-404-inicio"
        className="btn-primario inline-block"
      >
        Volver a entrenamientos
      </Link>
    </section>
  );
}
