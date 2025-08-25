// ARCHIVO: src/context/AuthContext.tsx
'use client';

import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const API_URL = 'http://localhost:8000/api';

interface User {
  _id: string;
  nombre: string;
  email: string;
  role: 'ADMIN' | 'PROVEEDOR';
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  // AÑADIMOS LOS TIPOS A LOS PARÁMETROS
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // AÑADIMOS LOS TIPOS A LOS PARÁMETROS AQUÍ TAMBIÉN
  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/users/login`, { email, password });
      // CORREGIMOS LA DESESTRUCTURACIÓN PARA QUE COINCIDA CON LA RESPUESTA DEL BACKEND
      const { _id, nombre, role, token: authToken } = response.data;
      
      if (response.data.success) {
        const userData = { _id, nombre, email, role };
        setUser(userData);
        setToken(authToken);
        localStorage.setItem('authToken', authToken);
        
        if (userData.role === 'ADMIN') {
            router.push('/admin/dashboard');
        } else {
            router.push('/proveedor/dashboard');
        }
      }
    } catch (err) {
      setError('Error al iniciar sesión. Revisa tus credenciales.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  const value = {
    isAuthenticated: !!token,
    user,
    token,
    login,
    logout,
    loading,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
