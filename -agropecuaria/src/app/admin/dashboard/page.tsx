// ARCHIVO: src/app/admin/dashboard/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const router = useRouter();

  // Este useEffect es un guardián.
  // Se asegura de que solo los usuarios autenticados y con el rol correcto
  // puedan ver esta página.
  useEffect(() => {
    // Si la autenticación aún está cargando, no hacemos nada todavía.
    if (loading) return;

    // Si no está autenticado o el rol no es ADMIN, lo redirigimos al login.
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/login');
    }
  }, [isAuthenticated, user, loading, router]);

  // Mientras carga la información de autenticación, mostramos un mensaje.
  if (loading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Cargando...</p>
      </div>
    );
  }

  // Una vez confirmado que es un admin, mostramos el contenido.
  return (
    <div className="p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">
          Dashboard de Administrador
        </h1>
        <button
          onClick={logout}
          className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
        >
          Cerrar Sesión
        </button>
      </header>
      
      <div className="p-6 bg-white rounded-lg shadow-md">
        <p className="text-xl">
          ¡Hola, <span className="font-semibold">{user?.nombre}</span>!
        </p>
        <p>Bienvenido al panel de gestión.</p>
      </div>
    </div>
  );
}
