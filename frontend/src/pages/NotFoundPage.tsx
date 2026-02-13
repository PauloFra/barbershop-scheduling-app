import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl mb-4">✂️</p>
      <h1 className="text-3xl font-bold text-white mb-2">404</h1>
      <p className="text-gray-400 mb-6">Página não encontrada.</p>
      <Link
        to="/"
        className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-gray-950 font-semibold px-5 py-3 rounded-xl transition-colors"
      >
        <Home size={18} />
        Ir para Início
      </Link>
    </div>
  );
}
