// ARCHIVO: src/components/AdminOTTable.tsx
'use client';

import { OrdenDeTrabajo } from '@/types';

interface AdminOTTableProps {
  ordenes: OrdenDeTrabajo[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string) => void;
  onViewImage: (imageUrl: string) => void; // Prop para manejar el clic en "Ver Imagen"
}

export default function AdminOTTable({ ordenes, onEdit, onDelete, onExport, onViewImage }: AdminOTTableProps) {
  if (ordenes.length === 0) {
    return <p>No se encontraron órdenes de trabajo.</p>;
  }

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      <table className="min-w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Proveedor</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Razón Social</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {ordenes.map((ot) => (
            <tr key={ot._id}>
              <td className="px-6 py-4 whitespace-nowrap">{new Date(ot.fecha).toLocaleDateString()}</td>
              <td className="px-6 py-4 whitespace-nowrap">{ot.proveedorId?.nombre || 'N/A'}</td>
              <td className="px-6 py-4 whitespace-nowrap">{ot.razonSocialId.nombre}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    ot.estado === 'PENDIENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                }`}>
                  {ot.estado}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                {/* Botón condicional para ver la imagen */}
                {ot.imagen && (
                  <button onClick={() => onViewImage(ot.imagen!)} className="text-gray-600 hover:text-gray-900 mr-4">Ver Imagen</button>
                )}
                <button onClick={() => onEdit(ot._id)} className="text-indigo-600 hover:text-indigo-900 mr-4">Editar</button>
                <button onClick={() => onDelete(ot._id)} className="text-red-600 hover:text-red-900 mr-4">Eliminar</button>
                <button onClick={() => onExport(ot._id)} className="text-blue-600 hover:text-blue-900">PDF</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
