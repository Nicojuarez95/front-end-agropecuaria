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
    razonSocialId: string;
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
  campana: string;
  estado: 'PENDIENTE' | 'FINALIZADA';
  proveedorId: Proveedor;
  razonSocialId: RazonSocial;
  campoId: Campo;
  laborId: Labor;
  hectareas: number;
  imagen?: string;
  observaciones?: string;
}

// --- TIPO USER AÑADIDO ---
export interface User {
  _id: string;
  nombre: string;
  email: string;
  role: 'ADMIN' | 'PROVEEDOR';
  proveedorId?: Proveedor; // El proveedor es opcional
}
