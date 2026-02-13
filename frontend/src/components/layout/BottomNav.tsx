import { NavLink, Link } from 'react-router-dom';
import { Home, CalendarPlus, CalendarClock, LogOut, LayoutDashboard, LogIn } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function BottomNav() {
  const { logout, isAdmin, isAuthenticated } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-1 text-xs font-medium transition-colors px-2 py-1 rounded-lg ${
      isActive ? 'text-amber-400' : 'text-gray-500 hover:text-gray-300'
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 sm:hidden">
      <div className="bg-gray-900/95 backdrop-blur border-t border-gray-800 px-2 pb-safe">
        <div className="flex items-center justify-around py-2">
          <NavLink to="/" end className={linkClass}>
            <Home size={22} />
            <span>Início</span>
          </NavLink>

          <NavLink to="/book" className={linkClass}>
            <CalendarPlus size={22} />
            <span>Agendar</span>
          </NavLink>

          <NavLink to="/history" className={linkClass}>
            <CalendarClock size={22} />
            <span>Agendamentos</span>
          </NavLink>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  <LayoutDashboard size={22} />
                  <span>Admin</span>
                </NavLink>
              )}
              <button
                onClick={logout}
                className="flex flex-col items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-400 transition-colors px-2 py-1 rounded-lg"
              >
                <LogOut size={22} />
                <span>Sair</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex flex-col items-center gap-1 text-xs font-medium text-gray-500 hover:text-amber-400 transition-colors px-2 py-1 rounded-lg"
            >
              <LogIn size={22} />
              <span>Entrar</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
