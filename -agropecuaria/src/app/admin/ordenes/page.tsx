// ARCHIVO: src/app/admin/ordenes/page.tsx
'use client';

import { useEffect, useState } from 'react';
import axios, { AxiosRequestConfig } from 'axios';
import { useAuth } from '@/context/AuthContext';
import { OrdenDeTrabajo } from '@/types';
import AdminOTTable from '@/components/AdminOTTable';
import Link from 'next/link'; // <-- ASEGÚRATE DE IMPORTAR Link
import { useRouter } from 'next/navigation';

const API_URL = 'http://localhost:8000/api';

export default function AdminOrdenesPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [ordenes, setOrdenes] = useState<OrdenDeTrabajo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrdenes = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${API_URL}/ots/all`, config);
        const ordenesConProveedor = response.data.ots.map((ot: OrdenDeTrabajo) => ({
            ...ot,
            proveedorId: ot.proveedorId || { _id: '', nombre: 'No asignado' }
        }));
        setOrdenes(ordenesConProveedor);
      } catch (err) {
        setError('No se pudieron cargar las órdenes de trabajo.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrdenes();
  }, [token]);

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
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/ordenes/editar/${id}`);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Gestión de Órdenes de Trabajo</h1>
        {/* ESTE ES EL CAMBIO IMPORTANTE: Usamos <Link> en lugar de <button> */}
        <Link href="/admin/ordenes/crear" className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
          + Crear Nueva OT
        </Link>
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
        />
      )}
    </div>
  );
}
