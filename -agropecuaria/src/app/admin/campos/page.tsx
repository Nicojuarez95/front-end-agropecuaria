// ARCHIVO: src/app/admin/campos/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { Campo, RazonSocial } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function CamposPage() {
  const { token } = useAuth();
  const [campos, setCampos] = useState<Campo[]>([]);
  const [razonesSociales, setRazonesSociales] = useState<RazonSocial[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado para el formulario
  const [nombre, setNombre] = useState('');
  const [hectareas, setHectareas] = useState('');
  const [razonSocialId, setRazonSocialId] = useState('');

  // Estado para el filtro de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [camposRes, rsRes] = await Promise.all([
          axios.get(`${API_URL}/management/campos`, config),
          axios.get(`${API_URL}/management/razones-sociales`, config),
        ]);
        setCampos(camposRes.data.data);
        setRazonesSociales(rsRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.post(`${API_URL}/management/campos`, { nombre, hectareas, razonSocialId }, config);
      setCampos([...campos, response.data.data]);
      setNombre('');
      setHectareas('');
      setRazonSocialId('');
    } catch (err) {
      alert('Error al crear el campo.');
    }
  };

  // Filtramos los datos basándonos en el término de búsqueda
  const filteredData = campos.filter(c =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestión de Campos</h1>
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Añadir Nuevo Campo</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre del Campo</label>
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <div>
            <label htmlFor="hectareas" className="block text-sm font-medium text-gray-700">Hectáreas</label>
            <input type="number" value={hectareas} onChange={(e) => setHectareas(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <div>
            <label htmlFor="razonSocialId" className="block text-sm font-medium text-gray-700">Asociar a Razón Social</label>
            <select value={razonSocialId} onChange={(e) => setRazonSocialId(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
              <option value="">Seleccione...</option>
              {razonesSociales.map(rs => <option key={rs._id} value={rs._id}>{rs.nombre}</option>)}
            </select>
          </div>
          <button type="submit" className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Guardar Campo</button>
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

      {/* Tabla para listar los campos */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hectáreas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={2} className="text-center py-4">Cargando...</td></tr>
            ) : (
              filteredData.map(c => (
                <tr key={c._id}>
                  <td className="px-6 py-4">{c.nombre}</td>
                  <td className="px-6 py-4">{c.hectareas}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
