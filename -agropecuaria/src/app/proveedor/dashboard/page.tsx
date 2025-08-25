// ARCHIVO: src/app/proveedor/dashboard/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import axios, { AxiosRequestConfig } from 'axios';
import { OrdenDeTrabajo } from '@/types';
import OTList from '@/components/OTList';
import ImageModal from '@/components/ImageModal'; // Importamos el modal

const API_URL = 'http://localhost:8000/api';

export default function ProveedorDashboard() {
  const { user, isAuthenticated, loading: authLoading, token, logout } = useAuth();
  const router = useRouter();

  const [ordenes, setOrdenes] = useState<OrdenDeTrabajo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estado para manejar el modal de la imagen
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || user?.role !== 'PROVEEDOR') {
      router.push('/login');
      return;
    }

    const fetchOrdenes = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${API_URL}/ots/mis-ots`, config);
        setOrdenes(response.data.ots);
      } catch (err) {
        setError('No se pudieron cargar las órdenes de trabajo.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrdenes();
  }, [isAuthenticated, user, authLoading, router, token]);

  const handleFinalizar = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres marcar esta OT como finalizada?')) return;
    try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.patch(`${API_URL}/ots/${id}/finalizar`, {}, config);
        setOrdenes(ordenes.map(ot => ot._id === id ? { ...ot, estado: 'FINALIZADA' } : ot));
    } catch (err) {
        alert('Error al actualizar la orden de trabajo.');
        console.error(err);
    }
  };

  // --- NUEVAS FUNCIONES PARA VER IMAGEN Y EXPORTAR PDF ---
  const handleViewImage = (imageUrl: string) => {
    setModalImageUrl(imageUrl);
  };

  const handleCloseModal = () => {
    setModalImageUrl(null);
  };

  const handleExportPDF = async (id: string) => {
    try {
        const config: AxiosRequestConfig = { 
            headers: { Authorization: `Bearer ${token}` },
            responseType: 'blob',
        };
        const response = await axios.get(`${API_URL}/ots/${id}/export`, config);
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `OT-${id}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (err) {
        alert('Error al exportar el PDF.');
        console.error(err);
    }
  };

  if (authLoading || !isAuthenticated) {
    return <div className="flex items-center justify-center h-screen"><p>Cargando...</p></div>;
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Dashboard de Proveedor</h1>
        <button onClick={logout} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">
          Cerrar Sesión
        </button>
      </header>
      
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">
          Órdenes de Trabajo Asignadas a <span className="text-indigo-600">{user?.nombre}</span>
        </h2>
        {loading ? (
          <p>Cargando órdenes...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <OTList 
            ordenes={ordenes} 
            onFinalizar={handleFinalizar}
            onViewImage={handleViewImage} // Pasamos la función para ver la imagen
            onExportPDF={handleExportPDF} // Pasamos la función para exportar
          />
        )}
      </div>

      {/* Renderizamos el modal si hay una imagen seleccionada */}
      {modalImageUrl && (
        <ImageModal imageUrl={modalImageUrl} onClose={handleCloseModal} />
      )}
    </div>
  );
}
