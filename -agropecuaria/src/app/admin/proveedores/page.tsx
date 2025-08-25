// ARCHIVO: src/app/admin/proveedores/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { Proveedor } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function ProveedoresPage() {
  const { token } = useAuth();
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado para el formulario
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');

  // Estado para el filtro de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchProveedores = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${API_URL}/management/proveedores`, config);
        setProveedores(response.data.data);
      } catch (err) {
        setError('No se pudieron cargar los proveedores.');
      } finally {
        setLoading(false);
      }
    };
    fetchProveedores();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.post(`${API_URL}/management/proveedores`, { nombre, correo }, config);
      setProveedores([...proveedores, response.data.data]);
      setNombre('');
      setCorreo('');
    } catch (err) {
      alert('Error al crear el proveedor.');
    }
  };

  // Filtramos los proveedores basándonos en el término de búsqueda
  const filteredProveedores = proveedores.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestión de Proveedores</h1>
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Añadir Nuevo Proveedor</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre</label>
            <input type="text" name="nombre" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <div>
            <label htmlFor="correo" className="block text-sm font-medium text-gray-700">Correo</label>
            <input type="email" name="correo" id="correo" value={correo} onChange={(e) => setCorreo(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <button type="submit" className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
            Guardar Proveedor
          </button>
        </form>
      </div>

      {/* Filtro de Búsqueda */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por nombre..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full md:w-1/3 rounded-md border-gray-300 shadow-sm"
        />
      </div>

      {/* Tabla con la lista de proveedores */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Correo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={2} className="text-center py-4">Cargando...</td></tr>
            ) : (
              filteredProveedores.map(p => (
                <tr key={p._id}>
                  <td className="px-6 py-4">{p.nombre}</td>
                  <td className="px-6 py-4">{p.correo}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
