// ARCHIVO: src/components/OTList.tsx
'use client';

import { OrdenDeTrabajo } from '@/types';

interface OTListProps {
  ordenes: OrdenDeTrabajo[];
  onFinalizar: (id: string) => void;
  // Hacemos estas nuevas props opcionales para poder reutilizar el componente
  onViewImage?: (imageUrl: string) => void;
  onExportPDF?: (id: string) => void;
}

export default function OTList({ ordenes, onFinalizar, onViewImage, onExportPDF }: OTListProps) {
  if (ordenes.length === 0) {
    return <p>No tienes órdenes de trabajo asignadas.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border border-gray-200">
        <thead>
          <tr className="bg-gray-50">
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Razón Social</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campo</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Labor</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {ordenes.map((ot) => (
            <tr key={ot._id}>
              <td className="px-6 py-4 whitespace-nowrap">{new Date(ot.fecha).toLocaleDateString()}</td>
              <td className="px-6 py-4 whitespace-nowrap">{ot.razonSocialId.nombre}</td>
              <td className="px-6 py-4 whitespace-nowrap">{ot.campoId.nombre}</td>
              <td className="px-6 py-4 whitespace-nowrap">{ot.laborId.descripcion}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    ot.estado === 'PENDIENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                }`}>
                  {ot.estado}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                {/* Botón para ver la imagen, si existe y si la función fue pasada */}
                {ot.imagen && onViewImage && (
                  <button onClick={() => onViewImage(ot.imagen!)} className="text-gray-600 hover:text-gray-900 mr-4">Ver Imagen</button>
                )}
                {/* Botón para exportar a PDF, si la función fue pasada */}
                {onExportPDF && (
                    <button onClick={() => onExportPDF(ot._id)} className="text-blue-600 hover:text-blue-900 mr-4">PDF</button>
                )}
                {ot.estado === 'PENDIENTE' && (
                  <button
                    onClick={() => onFinalizar(ot._id)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Marcar como Finalizada
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
