// ARCHIVO: src/app/admin/analisis/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { RazonSocial } from '@/types';

const API_URL = 'http://localhost:8000/api';

interface AnalysisResult {
    totalLaborCost: number;
    totalInsumoCost: number;
    totalCost: number;
    count: number;
}

export default function AnalisisPage() {
    const { token } = useAuth();
    const [razonesSociales, setRazonesSociales] = useState<RazonSocial[]>([]);
    const [selectedRS, setSelectedRS] = useState<string>('');
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [loading, setLoading] = useState(false);

    // Cargar las razones sociales para el select
    useEffect(() => {
        const fetchRazonesSociales = async () => {
            if (!token) return;
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await axios.get(`${API_URL}/management/razones-sociales`, config);
                setRazonesSociales(response.data.data);
            } catch (err) {
                console.error("Error cargando razones sociales", err);
            }
        };
        fetchRazonesSociales();
    }, [token]);

    // Manejar la selección de una razón social
    const handleSelectChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const razonSocialId = e.target.value;
        setSelectedRS(razonSocialId);
        if (!razonSocialId) {
            setAnalysis(null);
            return;
        }

        setLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.get(`${API_URL}/ots/analysis/${razonSocialId}`, config);
            setAnalysis(response.data.analysis);
        } catch (err) {
            console.error("Error al obtener el análisis", err);
            alert("No se pudo cargar el análisis de costos.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Análisis de Costos por Razón Social</h1>

            <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
                <label htmlFor="razonSocial" className="block text-sm font-medium text-gray-700 mb-2">
                    Seleccione una Razón Social para ver el análisis de costos de sus OTs finalizadas.
                </label>
                <select id="razonSocial" value={selectedRS} onChange={handleSelectChange} className="block w-full md:w-1/2 rounded-md border-gray-300 shadow-sm">
                    <option value="">-- Seleccionar --</option>
                    {razonesSociales.map(rs => (
                        <option key={rs._id} value={rs._id}>{rs.nombre}</option>
                    ))}
                </select>
            </div>

            {loading && <p>Calculando costos...</p>}

            {analysis && !loading && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-white rounded-lg shadow-md text-center">
                        <h3 className="text-lg font-medium text-gray-500">Costo Total de Labores</h3>
                        <p className="mt-2 text-3xl font-bold text-blue-600">${analysis.totalLaborCost.toFixed(2)}</p>
                    </div>
                    <div className="p-6 bg-white rounded-lg shadow-md text-center">
                        <h3 className="text-lg font-medium text-gray-500">Costo Total de Insumos</h3>
                        <p className="mt-2 text-3xl font-bold text-green-600">${analysis.totalInsumoCost.toFixed(2)}</p>
                    </div>
                    <div className="p-6 bg-indigo-600 text-white rounded-lg shadow-md text-center">
                        <h3 className="text-lg font-medium">Costo Total General</h3>
                        <p className="mt-2 text-3xl font-bold">${analysis.totalCost.toFixed(2)}</p>
                        <p className="text-sm mt-1">Basado en {analysis.count} OTs finalizadas.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
