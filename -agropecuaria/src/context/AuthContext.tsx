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
  proveedorId?: string; // Hacemos que el proveedorId sea parte del usuario
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // Inicia en true para comprobar la sesión
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // --- NUEVO useEffect para comprobar si ya hay una sesión guardada ---
  useEffect(() => {
    const loadUserFromStorage = async () => {
      const storedToken = localStorage.getItem('authToken');
      if (storedToken) {
        try {
          // Si hay un token, intentamos obtener los datos del usuario
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          // (Idealmente tendríamos una ruta /api/users/me para obtener el usuario)
          // Por ahora, decodificamos el token para obtener los datos básicos
          const decodedToken = JSON.parse(atob(storedToken.split('.')[1]));
          setUser({
              _id: decodedToken.id,
              role: decodedToken.role,
              proveedorId: decodedToken.proveedorId,
              nombre: '', // Estos datos no están en el token, necesitaríamos una llamada a la API
              email: '' // para obtenerlos, pero para la lógica de rutas es suficiente.
          });
          setToken(storedToken);
        } catch (e) {
          // Si el token es inválido, lo limpiamos
          localStorage.removeItem('authToken');
        }
      }
      setLoading(false);
    };
    loadUserFromStorage();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/users/login`, { email, password });
      
      if (response.data.success) {
        const { token: authToken } = response.data;
        const decodedToken = JSON.parse(atob(authToken.split('.')[1]));
        
        const userData: User = {
            _id: decodedToken.id,
            nombre: response.data.nombre,
            email: response.data.email,
            role: decodedToken.role,
            proveedorId: decodedToken.proveedorId
        };

        setUser(userData);
        setToken(authToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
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
    delete axios.defaults.headers.common['Authorization'];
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
