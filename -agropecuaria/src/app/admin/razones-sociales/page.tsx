// ARCHIVO: src/app/admin/razones-sociales/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { RazonSocial } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function RazonesSocialesPage() {
  const { token } = useAuth();
  const [razonesSociales, setRazonesSociales] = useState<RazonSocial[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para el formulario
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  
  // Estado para el filtro de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  // Cargar los datos
  useEffect(() => {
    const fetchRazonesSociales = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get(`${API_URL}/management/razones-sociales`, config);
        setRazonesSociales(response.data.data);
      } catch (err) {
        console.error('No se pudieron cargar las razones sociales.', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRazonesSociales();
  }, [token]);

  // Crear un nuevo registro
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.post(`${API_URL}/management/razones-sociales`, { nombre, correo }, config);
      setRazonesSociales([...razonesSociales, response.data.data]);
      setNombre('');
      setCorreo('');
    } catch (err) {
      alert('Error al crear la razón social.');
    }
  };

  // Filtramos los datos basándonos en el término de búsqueda
  const filteredData = razonesSociales.filter(rs =>
    rs.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestión de Razones Sociales</h1>

      {/* Formulario */}
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Añadir Nueva Razón Social</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre</label>
            <input type="text" name="nombre" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <div>
            <label htmlFor="correo" className="block text-sm font-medium text-gray-700">Correo (Opcional)</label>
            <input type="email" name="correo" id="correo" value={correo} onChange={(e) => setCorreo(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
          </div>
          <button type="submit" className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
            Guardar Razón Social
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

      {/* Tabla */}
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
              filteredData.map(rs => (
                <tr key={rs._id}>
                  <td className="px-6 py-4">{rs.nombre}</td>
                  <td className="px-6 py-4">{rs.correo || 'N/A'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
