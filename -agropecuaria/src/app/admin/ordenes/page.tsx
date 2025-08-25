// ARCHIVO: src/app/admin/ordenes/page.tsx
'use client';

import { useEffect, useState } from 'react';
import axios, { AxiosRequestConfig } from 'axios';
import { useAuth } from '@/context/AuthContext';
import { OrdenDeTrabajo, Proveedor, RazonSocial } from '@/types';
import AdminOTTable from '@/components/AdminOTTable';
import ImageModal from '@/components/ImageModal'; // Importamos el modal
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const API_URL = 'http://localhost:8000/api';

export default function AdminOrdenesPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [ordenes, setOrdenes] = useState<OrdenDeTrabajo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado para manejar el modal de la imagen
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);

  // Estados para los filtros
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [razonesSociales, setRazonesSociales] = useState<RazonSocial[]>([]);
  const [filters, setFilters] = useState({
    proveedorId: '',
    razonSocialId: '',
    estado: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        
        const params = new URLSearchParams();
        if (filters.proveedorId) params.append('proveedorId', filters.proveedorId);
        if (filters.razonSocialId) params.append('razonSocialId', filters.razonSocialId);
        if (filters.estado) params.append('estado', filters.estado);

        const otsRes = await axios.get(`${API_URL}/ots/all?${params.toString()}`, config);
        setOrdenes(otsRes.data.ots);

        if (proveedores.length === 0) {
          const provRes = await axios.get(`${API_URL}/management/proveedores`, config);
          setProveedores(provRes.data.data);
        }
        if (razonesSociales.length === 0) {
          const rsRes = await axios.get(`${API_URL}/management/razones-sociales`, config);
          setRazonesSociales(rsRes.data.data);
        }

      } catch (err) {
        setError('No se pudieron cargar los datos.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, filters]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta OT?')) return;
    try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`${API_URL}/ots/${id}`, config);
        setOrdenes(ordenes.filter(ot => ot._id !== id));
    } catch (err) {
        alert('Error al eliminar la orden de trabajo.');
    }
  };

  const handleExport = async (id: string) => {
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

  const handleEdit = (id: string) => {
    router.push(`/admin/ordenes/editar/${id}`);
  };

  // Nuevas funciones para manejar el modal
  const handleViewImage = (imageUrl: string) => {
    setModalImageUrl(imageUrl);
  };

  const handleCloseModal = () => {
    setModalImageUrl(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Gestión de Órdenes de Trabajo</h1>
        <Link href="/admin/ordenes/crear" className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
          + Crear Nueva OT
        </Link>
      </div>

      {/* Sección de Filtros */}
      <div className="mb-8 p-4 bg-white rounded-lg shadow-md">
        {/* ... (código de los selects de filtro) ... */}
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <AdminOTTable 
            ordenes={ordenes} 
            onDelete={handleDelete} 
            onEdit={handleEdit}
            onExport={handleExport}
            onViewImage={handleViewImage} // Pasamos la nueva función a la tabla
        />
      )}

      {/* Renderizamos el modal solo si hay una imagen seleccionada */}
      {modalImageUrl && (
        <ImageModal imageUrl={modalImageUrl} onClose={handleCloseModal} />
      )}
    </div>
  );
}
