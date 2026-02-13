import { NavLink, Link } from 'react-router-dom';
import { Scissors, LogOut, LayoutDashboard, CalendarClock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
      isActive ? 'text-amber-400 bg-amber-400/10' : 'text-gray-400 hover:text-white hover:bg-gray-800'
    }`;

  return (
    <nav className="hidden sm:flex sticky top-0 z-40 bg-gray-950/90 backdrop-blur border-b border-gray-800">
      <div className="max-w-6xl mx-auto w-full px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 text-white font-bold text-lg">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <Scissors size={18} className="text-gray-950" />
          </div>
          <span>BarberShop</span>
        </NavLink>

        {/* Links */}
        <div className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>Início</NavLink>
          <NavLink to="/book" className={linkClass}>Agendar</NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              <span className="flex items-center gap-1.5">
                <LayoutDashboard size={16} />
                Admin
              </span>
            </NavLink>
          )}
        </div>

        {/* Right area */}
        <div className="flex items-center gap-2">
          {/* Meus Agendamentos — always visible */}
          <Link
            to="/history"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-300 hover:text-amber-400 border border-gray-700 hover:border-amber-500/50 px-3 py-2 rounded-lg transition-colors"
          >
            <CalendarClock size={15} />
            Meus Agendamentos
          </Link>

          {/* Auth */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2 pl-2 border-l border-gray-800">
              <span className="text-sm text-gray-500">{user?.name}</span>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-400 transition-colors px-3 py-2 rounded-lg hover:bg-red-500/10"
              >
                <LogOut size={16} />
                Sair
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-gray-800">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-800"
              >
                Entrar
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-amber-500 hover:bg-amber-400 text-gray-950 px-3 py-2 rounded-lg transition-colors"
              >
                Cadastrar
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
