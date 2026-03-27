export interface Sale {
  cliente: string;
  pais: string;
  canal: string;
  formaPago: string;
  producto: string;
  vendedor: string;
  fecha: Date;
  ventas: number;
  cantidad: number;
}

export interface DashboardStats {
  totalVentas: number;
  totalCantidad: number;
  ticketPromedio: number;
  totalClientes: number;
  ventasPorFecha: { fecha: string; total: number }[];
  ventasPorPais: { name: string; value: number }[];
  ventasPorCanal: { name: string; value: number }[];
  topProductos: { name: string; value: number }[];
  topVendedores: { name: string; value: number }[];
}
