// ARCHIVO: src/app/admin/ordenes/crear/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { Proveedor, RazonSocial, Campo, Labor, Insumo } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function CrearOrdenPage() {
  const { token } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    campana: '', // CAMBIADO: de campaña a campana
    proveedorId: '',
    razonSocialId: '',
    campoId: '',
    laborId: '',
    insumoId: '',
    hectareas: '',
    observaciones: '',
    dosis: '',
    cantidadInsumos: '',
    ordenDeCarga: '',
  });
  const [imagen, setImagen] = useState<File | null>(null);

  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [razonesSociales, setRazonesSociales] = useState<RazonSocial[]>([]);
  const [campos, setCampos] = useState<Campo[]>([]);
  const [labores, setLabores] = useState<Labor[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      try {
        const [provRes, rsRes, campoRes, laborRes, insumoRes] = await Promise.all([
          axios.get(`${API_URL}/management/proveedores`, config),
          axios.get(`${API_URL}/management/razones-sociales`, config),
          axios.get(`${API_URL}/management/campos`, config),
          axios.get(`${API_URL}/management/labores`, config),
          axios.get(`${API_URL}/management/insumos`, config),
        ]);
        setProveedores(provRes.data.data);
        setRazonesSociales(rsRes.data.data);
        setCampos(campoRes.data.data);
        setLabores(laborRes.data.data);
        setInsumos(insumoRes.data.data);
      } catch (err) {
        setError('Error al cargar los datos para el formulario.');
      }
    };
    fetchData();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImagen(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError(null);

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value) {
        data.append(key, value);
      }
    });
    if (imagen) {
      data.append('imagen', imagen);
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      };
      await axios.post(`${API_URL}/ots`, data, config);
      router.push('/admin/ordenes');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const apiError = err.response.data.message || 'Error al crear la orden de trabajo.';
        setError(apiError);
        console.error('Error de la API:', err.response.data);
      } else {
        setError('Ocurrió un error inesperado.');
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Crear Nueva Orden de Trabajo</h1>
      <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow-md space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Fila 1 */}
            <div>
                <label htmlFor="campana" className="block text-sm font-medium text-gray-700">Campaña</label>
                <input type="text" name="campana" id="campana" value={formData.campana} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
            <div>
                <label htmlFor="proveedorId" className="block text-sm font-medium text-gray-700">Proveedor</label>
                <select name="proveedorId" id="proveedorId" value={formData.proveedorId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    <option value="">Seleccione...</option>
                    {proveedores.map(p => <option key={p._id} value={p._id}>{p.nombre}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="razonSocialId" className="block text-sm font-medium text-gray-700">Razón Social</label>
                <select name="razonSocialId" id="razonSocialId" value={formData.razonSocialId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    <option value="">Seleccione...</option>
                    {razonesSociales.map(rs => <option key={rs._id} value={rs._id}>{rs.nombre}</option>)}
                </select>
            </div>
            {/* Fila 2 */}
            <div>
                <label htmlFor="campoId" className="block text-sm font-medium text-gray-700">Campo</label>
                <select name="campoId" id="campoId" value={formData.campoId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    <option value="">Seleccione...</option>
                    {campos.map(c => <option key={c._id} value={c._id}>{c.nombre}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="laborId" className="block text-sm font-medium text-gray-700">Labor</label>
                <select name="laborId" id="laborId" value={formData.laborId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    <option value="">Seleccione...</option>
                    {labores.map(l => <option key={l._id} value={l._id}>{l.descripcion}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="insumoId" className="block text-sm font-medium text-gray-700">Insumo</label>
                <select name="insumoId" id="insumoId" value={formData.insumoId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    <option value="">Seleccione...</option>
                    {insumos.map(i => <option key={i._id} value={i._id}>{i.nombre}</option>)}
                </select>
            </div>
            {/* Fila 3 */}
            <div>
                <label htmlFor="hectareas" className="block text-sm font-medium text-gray-700">Hectáreas</label>
                <input type="number" name="hectareas" id="hectareas" value={formData.hectareas} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
            <div>
                <label htmlFor="dosis" className="block text-sm font-medium text-gray-700">Dosis (Opcional)</label>
                <input type="number" name="dosis" id="dosis" value={formData.dosis} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
            <div>
                <label htmlFor="cantidadInsumos" className="block text-sm font-medium text-gray-700">Cant. Insumos (Opcional)</label>
                <input type="number" name="cantidadInsumos" id="cantidadInsumos" value={formData.cantidadInsumos} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
             {/* Fila 4 */}
             <div className="md:col-span-2">
                <label htmlFor="ordenDeCarga" className="block text-sm font-medium text-gray-700">Orden de Carga (Opcional)</label>
                <input type="text" name="ordenDeCarga" id="ordenDeCarga" value={formData.ordenDeCarga} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
        </div>
        {/* Observaciones e Imagen */}
        <div>
            <label htmlFor="observaciones" className="block text-sm font-medium text-gray-700">Observaciones</label>
            <textarea name="observaciones" id="observaciones" value={formData.observaciones} onChange={handleChange} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"></textarea>
        </div>
        <div>
          <label htmlFor="imagen" className="block text-sm font-medium text-gray-700">Imagen (Opcional)</label>
          <input type="file" name="imagen" id="imagen" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100"/>
        </div>

        {error && <p className="text-red-600 text-sm text-center font-semibold">{error}</p>}

        <div className="flex justify-end pt-4">
            <button type="button" onClick={() => router.back()} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-300">Cancelar</button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                {loading ? 'Guardando...' : 'Guardar Orden'}
            </button>
        </div>
      </form>
    </div>
  );
}
