// ARCHIVO: src/components/AdminSidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { name: 'Dashboard', href: '/admin/dashboard' },
  { name: 'Órdenes de Trabajo', href: '/admin/ordenes' },
  { name: 'Análisis de Costos', href: '/admin/analisis' },
  { name: 'Proveedores', href: '/admin/proveedores' },
  { name: 'Razones Sociales', href: '/admin/razones-sociales' },
  { name: 'Campos', href: '/admin/campos' },
  { name: 'Labores', href: '/admin/labores' },
  { name: 'Insumos', href: '/admin/insumos' },
  { name: 'Usuarios', href: '/admin/usuarios' }, // <-- NUEVO ENLACE
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-white border-r">
      <h2 className="text-3xl font-semibold text-gray-800">AgroApp</h2>
      <div className="flex flex-col items-center mt-6 -mx-2">
        <p className="mx-2 mt-2 text-sm font-medium text-gray-600">{user?.nombre}</p>
        <p className="text-xs text-gray-500">{user?.email}</p>
      </div>

      <div className="flex flex-col justify-between flex-1 mt-6">
        <nav>
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center px-4 py-2 mt-5 text-gray-600 transition-colors duration-300 transform rounded-md hover:bg-gray-200 ${
                pathname === link.href ? 'bg-gray-200' : ''
              }`}
            >
              <span className="mx-4 font-medium">{link.name}</span>
            </Link>
          ))}
        </nav>

        <button
          onClick={logout}
          className="w-full px-4 py-2 mt-5 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
        >
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}
