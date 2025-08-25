// ARCHIVO: src/app/page.tsx
import Link from 'next/link'; // Importamos el componente Link para la navegación

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <h1 className="text-4xl font-bold text-gray-800 mb-6">
        Bienvenido a la App Agropecuaria
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Gestione sus órdenes de trabajo de forma eficiente.
      </p>
      
      {/* Este es el botón que te llevará a la página de login */}
      <Link 
        href="/login"
        className="px-6 py-3 text-lg font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Ir a Iniciar Sesión
      </Link>
    </div>
  );
}
