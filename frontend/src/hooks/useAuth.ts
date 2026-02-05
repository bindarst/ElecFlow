import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';
import { useAuthStore } from '../store/auth';
import type { User } from '../types';

export const useAuth = () => {
  const { user, setUser, setToken, logout: storeLogout, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      storeLogout();
      return;
    }
    try {
      const userData = await apiClient.getCurrentUser();
      setUser(userData as User);
    } catch {
      apiClient.clearToken();
      storeLogout();
    }
  }, [setUser, storeLogout]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient.login(username, password);
      if (data.access_token) {
        setToken(data.access_token);
      }
      if (data.user) {
        setUser(data.user as User);
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'Identifiants incorrects';
      setError(typeof message === 'string' ? message : 'Erreur de connexion');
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
      await login(data.username, data.password);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'Erreur lors de l\'inscription';
      setError(typeof message === 'string' ? message : 'Erreur');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiClient.clearToken();
    storeLogout();
  };

  return {
    isAuthenticated,
    user,
    isLoading,
    error,
    login,
    register,
    logout,
    checkAuth,
  };
};
