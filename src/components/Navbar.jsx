import { Link, NavLink } from 'react-router';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-white border-b-2 border-color-primario pb-1 font-semibold transition-colors'
      : 'text-rose-100 hover:text-white pb-1 transition-colors';

  return (
    <header className="bg-color-oscuro text-white shadow-md sticky top-0 z-50">
      <nav
        aria-label="Navegación principal"
        className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4"
      >
        <Link
          to="/"
          data-testid="nav-logo"
          className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2"
        >
          <span aria-hidden="true">🍒</span>
          <span>
            <span className="text-color-primario">Cherry</span>
            <span className="text-color-secundario">Fit</span>
          </span>
        </Link>

        <div className="flex items-center gap-6 text-sm sm:text-base">
          <NavLink to="/" end data-testid="nav-inicio" className={linkClass}>
            Entrenamientos
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
