// ARCHIVO: src/app/admin/usuarios/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { User, Proveedor } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function UsuariosPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado para el formulario de nuevo usuario
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    proveedorId: '', // ID del proveedor a asociar
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        // Traemos la lista de usuarios y la de proveedores
        const [usersRes, provRes] = await Promise.all([
          axios.get(`${API_URL}/users`, config),
          axios.get(`${API_URL}/management/proveedores`, config),
        ]);
        setUsers(usersRes.data.users);
        setProveedores(provRes.data.data);
      } catch (err) {
        console.error("Error al cargar los datos", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const dataToSubmit = {
        ...formData,
        role: 'PROVEEDOR', // Siempre creamos usuarios de tipo Proveedor desde aquí
      };
      const response = await axios.post(`${API_URL}/users/register`, dataToSubmit, config);
      // Recargamos la lista de usuarios para mostrar el nuevo
      const usersRes = await axios.get(`${API_URL}/users`, config);
      setUsers(usersRes.data.users);
      // Limpiamos el formulario
      setFormData({ nombre: '', email: '', password: '', proveedorId: '' });
    } catch (err) {
      alert('Error al crear el usuario. El email ya podría estar en uso.');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestión de Usuarios</h1>
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Crear Cuenta para Proveedor</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
                <label className="block text-sm font-medium text-gray-700">Nombre</label>
                <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Asociar a Proveedor</label>
                <select name="proveedorId" value={formData.proveedorId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300">
                    <option value="">Seleccione...</option>
                    {proveedores.map(p => <option key={p._id} value={p._id}>{p.nombre}</option>)}
                </select>
            </div>
            <div className="md:col-span-2">
                <button type="submit" className="w-full md:w-auto px-4 py-2 font-medium text-white bg-indigo-600 rounded-md">Crear Usuario</button>
            </div>
        </form>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proveedor Asociado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={4} className="text-center py-4">Cargando...</td></tr>
            ) : (
              users.map(user => (
                <tr key={user._id}>
                  <td className="px-6 py-4">{user.nombre}</td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">{user.role}</td>
                  <td className="px-6 py-4">{user.proveedorId?.nombre || 'N/A'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
