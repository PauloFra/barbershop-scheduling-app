import { Scissors } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { RegisterForm } from '../components/auth/RegisterForm';
import { useAuthStore } from '../store/authStore';

export function RegisterPage() {
  const user = useAuthStore((s) => s.user);
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-500/20">
            <Scissors size={32} className="text-gray-950" />
          </div>
          <h1 className="text-2xl font-bold text-white">BarberShop</h1>
          <p className="text-gray-400 mt-1 text-sm">Crie sua conta gratuita</p>
        </div>

        {/* Card */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-white mb-5">Criar conta</h2>
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
