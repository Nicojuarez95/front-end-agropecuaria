// ARCHIVO: src/app/admin/ordenes/editar/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';
import { Proveedor, RazonSocial, Campo, Labor, Insumo } from '@/types';

const API_URL = 'http://localhost:8000/api';

export default function EditarOrdenPage() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [formData, setFormData] = useState({
    campana: '',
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
  const [newImage, setNewImage] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);

  // Estados para cargar los datos de los selects
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [razonesSociales, setRazonesSociales] = useState<RazonSocial[]>([]);
  const [campos, setCampos] = useState<Campo[]>([]);
  const [labores, setLabores] = useState<Labor[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!token || !id) return;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      try {
        const [provRes, rsRes, campoRes, laborRes, insumoRes, otRes] = await Promise.all([
          axios.get(`${API_URL}/management/proveedores`, config),
          axios.get(`${API_URL}/management/razones-sociales`, config),
          axios.get(`${API_URL}/management/campos`, config),
          axios.get(`${API_URL}/management/labores`, config),
          axios.get(`${API_URL}/management/insumos`, config),
          axios.get(`${API_URL}/ots/${id}`, config),
        ]);
        
        setProveedores(provRes.data.data);
        setRazonesSociales(rsRes.data.data);
        setCampos(campoRes.data.data);
        setLabores(laborRes.data.data);
        setInsumos(insumoRes.data.data);

        const otData = otRes.data.ot;
        setFormData({
            campana: otData.campana,
            proveedorId: otData.proveedorId._id,
            razonSocialId: otData.razonSocialId._id,
            campoId: otData.campoId._id,
            laborId: otData.laborId._id,
            insumoId: otData.insumoId._id,
            hectareas: otData.hectareas.toString(),
            observaciones: otData.observaciones || '',
            dosis: otData.dosis?.toString() || '',
            cantidadInsumos: otData.cantidadInsumos?.toString() || '',
            ordenDeCarga: otData.ordenDeCarga || '',
        });
        setCurrentImageUrl(otData.imagen);

      } catch (err) {
        setError('Error al cargar los datos de la orden.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !id) return;
    setLoading(true);
    setError(null);

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
    });
    if (newImage) {
        data.append('imagen', newImage);
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      };
      await axios.put(`${API_URL}/ots/${id}`, data, config);
      router.push('/admin/ordenes');
    } catch (err) {
      setError('Error al actualizar la orden de trabajo.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Cargando datos de la orden...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Editar Orden de Trabajo</h1>
      <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow-md space-y-6">
        {/* FORMULARIO COMPLETO */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
                <label htmlFor="campana" className="block text-sm font-medium text-gray-700">Campaña</label>
                <input type="text" name="campana" id="campana" value={formData.campana} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
            <div>
                <label htmlFor="proveedorId" className="block text-sm font-medium text-gray-700">Proveedor</label>
                <select name="proveedorId" id="proveedorId" value={formData.proveedorId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    {proveedores.map(p => <option key={p._id} value={p._id}>{p.nombre}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="razonSocialId" className="block text-sm font-medium text-gray-700">Razón Social</label>
                <select name="razonSocialId" id="razonSocialId" value={formData.razonSocialId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    {razonesSociales.map(rs => <option key={rs._id} value={rs._id}>{rs.nombre}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="campoId" className="block text-sm font-medium text-gray-700">Campo</label>
                <select name="campoId" id="campoId" value={formData.campoId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    {campos.map(c => <option key={c._id} value={c._id}>{c.nombre}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="laborId" className="block text-sm font-medium text-gray-700">Labor</label>
                <select name="laborId" id="laborId" value={formData.laborId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    {labores.map(l => <option key={l._id} value={l._id}>{l.descripcion}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="insumoId" className="block text-sm font-medium text-gray-700">Insumo</label>
                <select name="insumoId" id="insumoId" value={formData.insumoId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    {insumos.map(i => <option key={i._id} value={i._id}>{i.nombre}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="hectareas" className="block text-sm font-medium text-gray-700">Hectáreas</label>
                <input type="number" name="hectareas" id="hectareas" value={formData.hectareas} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
            </div>
        </div>
        <div>
            <label htmlFor="observaciones" className="block text-sm font-medium text-gray-700">Observaciones</label>
            <textarea name="observaciones" id="observaciones" value={formData.observaciones} onChange={handleChange} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"></textarea>
        </div>
        
        {/* SECCIÓN DE IMAGEN */}
        <div>
            <h3 className="text-lg font-medium mb-2">Imagen</h3>
            {currentImageUrl && (
                <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700">Imagen Actual:</p>
                    <img src={currentImageUrl} alt="Imagen de la OT" className="mt-2 max-w-xs rounded-lg border" />
                </div>
            )}
            <label htmlFor="newImage" className="block text-sm font-medium text-gray-700">Subir nueva imagen (reemplazará la actual)</label>
            <input type="file" name="newImage" id="newImage" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100"/>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-end pt-4">
            <button type="button" onClick={() => router.back()} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-300">Cancelar</button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                {loading ? 'Actualizando...' : 'Actualizar Orden'}
            </button>
        </div>
      </form>
    </div>
  );
}
