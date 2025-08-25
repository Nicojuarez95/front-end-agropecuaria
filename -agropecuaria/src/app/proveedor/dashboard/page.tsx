// ARCHIVO: src/app/proveedor/dashboard/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProveedorDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const router = useRouter();

  // Guardián para proteger la ruta
  useEffect(() => {
    if (loading) return;

    // Si no está autenticado o el rol no es PROVEEDOR, lo redirigimos al login.
    if (!isAuthenticated || user?.role !== 'PROVEEDOR') {
      router.push('/login');
    }
  }, [isAuthenticated, user, loading, router]);

  // Mensaje de carga
  if (loading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Cargando...</p>
      </div>
    );
  }

  // Contenido del Dashboard
  return (
    <div className="p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">
          Dashboard de Proveedor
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
        <p>Aquí verás las órdenes de trabajo que te han sido asignadas.</p>
      </div>
    </div>
  );
}
