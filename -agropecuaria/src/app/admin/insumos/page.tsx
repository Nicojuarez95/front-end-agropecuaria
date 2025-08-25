// ARCHIVO: src/app/admin/insumos/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { Insumo } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function InsumosPage() {
  const { token } = useAuth();
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado para el formulario
  const [nombre, setNombre] = useState('');
  const [unidadDeMedida, setUnidadDeMedida] = useState('');
  const [precio, setPrecio] = useState('');

  // Estado para el filtro de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchInsumos = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${API_URL}/management/insumos`, config);
        setInsumos(response.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsumos();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.post(`${API_URL}/management/insumos`, { nombre, unidadDeMedida, precio }, config);
      setInsumos([...insumos, response.data.data]);
      setNombre('');
      setUnidadDeMedida('');
      setPrecio('');
    } catch (err) {
      alert('Error al crear el insumo.');
    }
  };

  // Filtramos los datos basándonos en el término de búsqueda
  const filteredData = insumos.filter(i =>
    i.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestión de Insumos</h1>
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Añadir Nuevo Insumo</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre</label>
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Unidad de Medida</label>
            <input type="text" value={unidadDeMedida} onChange={(e) => setUnidadDeMedida(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Precio</label>
            <input type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <button type="submit" className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Guardar Insumo</button>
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

      {/* Tabla para listar los insumos */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unidad</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={3} className="text-center py-4">Cargando...</td></tr>
            ) : (
              filteredData.map((insumo: Insumo) => (
                <tr key={insumo._id}>
                  <td className="px-6 py-4">{insumo.nombre}</td>
                  <td className="px-6 py-4">{insumo.unidadDeMedida}</td>
                  <td className="px-6 py-4">{insumo.precio}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
