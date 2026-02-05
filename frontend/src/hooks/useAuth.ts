import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';

interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
}

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const userData = await apiClient.getCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    }
    setLoading(false);
  };

  const login = async (username: string, password: string) => {
    const data = await apiClient.login(username, password);
    setIsAuthenticated(true);
    return data;
  };

  const logout = () => {
    apiClient.clearToken();
    setIsAuthenticated(false);
    setUser(null);
  };

  return {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
    checkAuth,
  };
};
