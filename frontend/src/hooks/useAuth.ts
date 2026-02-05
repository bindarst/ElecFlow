import { useState } from 'react';
import { useAuthStore } from '../store/auth';
import { apiClient } from '../services/api';

export const useAuth = () => {
  const { user, setUser, setToken, logout } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.login(username, password);
      setUser(response.user);
      setToken(response.access_token);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Échec de la connexion');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    username: string;
    password: string;
    full_name?: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.register(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Échec de l\'inscription');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logoutUser = () => {
    apiClient.clearToken();
    logout();
  };

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout: logoutUser,
  };
};
