import { useAuthStore } from '../store/authStore';
import { logout as apiLogout } from '../api/auth.api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const { user, isLoading, setUser, setLoading, logout: storeLogout } = useAuthStore();
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await apiLogout();
    } catch {
      // Ignore errors on logout
    } finally {
      storeLogout();
      navigate('/login');
      toast.success('Até logo!');
    }
  };

  return {
    user,
    isLoading,
    setUser,
    setLoading,
    logout,
    isAdmin: user?.role === 'ADMIN',
    isAuthenticated: !!user,
  };
}
