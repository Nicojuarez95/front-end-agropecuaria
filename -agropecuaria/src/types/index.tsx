// ARCHIVO: src/types/index.tsx

export interface Proveedor {
  _id: string;
  nombre: string;
  correo?: string;
}

export interface RazonSocial {
  _id: string;
  nombre: string;
  correo?: string;
}

export interface Campo {
    _id: string;
    nombre: string;
    hectareas: number;
    razonSocialId: string; // O podría ser un objeto RazonSocial si lo poblamos
}

export interface Labor {
    _id: string;
    descripcion: string;
    unidadDeMedida: string;
    precioLabor: number;
}

export interface Insumo {
    _id: string;
    nombre: string;
    unidadDeMedida: string;
    precio: number;
}

export interface OrdenDeTrabajo {
  _id: string;
  fecha: string;
  campaña: string;
  estado: 'PENDIENTE' | 'FINALIZADA';
  proveedorId: Proveedor;
  razonSocialId: RazonSocial;
  campoId: Campo;
  laborId: Labor;
  hectareas: number;
  observaciones?: string;
}
