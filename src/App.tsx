/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { Filters } from './components/Filters';
import { Sale } from './types';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  Settings, 
  Users, 
  Package, 
  Globe, 
  CreditCard, 
  Bell, 
  Search, 
  Menu,
  ChevronDown,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [salesData, setSalesData] = useState<Sale[]>([]);
  const [filters, setFilters] = useState({
    pais: 'Todos',
    canal: 'Todos',
    vendedor: 'Todos',
    producto: 'Todos',
    formaPago: 'Todos',
    startDate: '',
    endDate: '',
  });

  const filteredData = useMemo(() => {
    return salesData.filter((sale) => {
      const matchPais = filters.pais === 'Todos' || sale.pais === filters.pais;
      const matchCanal = filters.canal === 'Todos' || sale.canal === filters.canal;
      const matchVendedor = filters.vendedor === 'Todos' || sale.vendedor === filters.vendedor;
      const matchProducto = filters.producto === 'Todos' || sale.producto === filters.producto;
      const matchPago = filters.formaPago === 'Todos' || sale.formaPago === filters.formaPago;
      
      const saleDate = new Date(sale.fecha);
      const matchStart = !filters.startDate || saleDate >= new Date(filters.startDate);
      const matchEnd = !filters.endDate || saleDate <= new Date(filters.endDate);

      return matchPais && matchCanal && matchVendedor && matchProducto && matchPago && matchStart && matchEnd;
    });
  }, [salesData, filters]);

  const handleDataLoaded = (data: Sale[]) => {
    setSalesData(data);
  };

  const resetData = () => {
    setSalesData([]);
    setFilters({
      pais: 'Todos',
      canal: 'Todos',
      vendedor: 'Todos',
      producto: 'Todos',
      formaPago: 'Todos',
      startDate: '',
      endDate: '',
    });
  };

  const SidebarItem = ({ icon: Icon, label, active = false }: { icon: any, label: string, active?: boolean }) => (
    <div className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all ${active ? 'bg-brand-card text-neon-cyan border-r-2 border-neon-cyan' : 'text-brand-text-dim hover:text-brand-text hover:bg-white/5'}`}>
      <Icon size={20} />
      <span className="text-sm font-medium uppercase tracking-wider">{label}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 md:p-8 font-sans overflow-hidden">
      {/* Main Dashboard Container - Floating Look */}
      <div className="flex w-full max-w-[1600px] h-[90vh] bg-brand-sidebar border border-brand-border rounded-3xl overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.5)] relative z-10">
        {/* Sidebar */}
        <aside className="w-64 bg-brand-sidebar border-r border-brand-border flex flex-col shrink-0 relative z-10">
        <div className="p-6 flex items-center gap-3 border-b border-brand-border">
          <div className="w-10 h-10 bg-neon-cyan/20 border border-neon-cyan/50 rounded flex items-center justify-center">
            <LayoutDashboard className="text-neon-cyan" size={24} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter uppercase leading-none">Ventas<span className="text-neon-cyan">OS</span></h1>
            <p className="text-[10px] text-brand-text-dim uppercase tracking-widest font-bold">Panel de Control</p>
          </div>
        </div>

        <nav className="flex-1 py-4">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active />
          <SidebarItem icon={Package} label="Productos" />
          <SidebarItem icon={Users} label="Vendedores" />
          <SidebarItem icon={Globe} label="Regiones" />
          <SidebarItem icon={CreditCard} label="Pagos" />
          <SidebarItem icon={Settings} label="Configuración" />
        </nav>

        <div className="p-4 border-t border-brand-border">
          <div className="glass-card p-4 bg-neon-cyan/5 border-neon-cyan/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neon-cyan">Estado del Sistema</span>
              <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse"></div>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-neon-cyan w-3/4"></div>
            </div>
            <p className="text-[9px] text-brand-text-dim mt-2 uppercase font-mono">Actividad: 99.9%</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Top Bar */}
        <header className="h-16 bg-brand-bg border-b border-brand-border flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <Menu className="text-brand-text-dim cursor-pointer lg:hidden" />
            <div className="relative max-w-md w-full hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-dim" size={18} />
              <input 
                type="text" 
                placeholder="Buscar análisis..." 
                className="w-full bg-white/5 border border-brand-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-neon-cyan transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Bell className="text-brand-text-dim cursor-pointer hover:text-brand-text" size={20} />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-neon-pink rounded-full"></span>
              </div>
              <div className="h-8 w-px bg-brand-border"></div>
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold uppercase tracking-tight">PAUL CARLOS RIMACHI HUARIPAUCAR</p>
                  <p className="text-[10px] text-brand-text-dim uppercase font-bold">Administrador</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-orange p-0.5">
                  <div className="w-full h-full rounded-full bg-brand-bg flex items-center justify-center overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=Paul`} alt="Avatar" />
                  </div>
                </div>
                <ChevronDown size={16} className="text-brand-text-dim group-hover:text-brand-text" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 flex flex-col">
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {salesData.length === 0 ? (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center min-h-[60vh]"
                >
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-neon-cyan/10 border border-neon-cyan/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(0,242,255,0.1)]">
                      <FileSpreadsheet className="text-neon-cyan" size={40} />
                    </div>
                    <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Inicialización del <span className="text-neon-cyan">Sistema</span></h2>
                    <p className="text-brand-text-dim max-w-md mx-auto uppercase text-xs font-bold tracking-widest">Esperando inyección de datos para análisis ejecutivo</p>
                  </div>
                  <FileUpload onDataLoaded={handleDataLoaded} />
                </motion.div>
              ) : (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Resumen <span className="text-neon-cyan">Ejecutivo</span></h2>
                      <div className="flex items-center gap-2 text-[10px] text-brand-text-dim font-bold uppercase tracking-widest mt-1">
                        <span className="text-neon-green">En Vivo</span>
                        <span className="w-1 h-1 rounded-full bg-brand-border"></span>
                        <span>Registros: {filteredData.length}</span>
                        <span className="w-1 h-1 rounded-full bg-brand-border"></span>
                        <span>Sincronización: {new Date().toLocaleTimeString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={resetData}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-brand-border text-brand-text text-[10px] font-bold rounded-lg hover:bg-white/10 transition-all uppercase tracking-widest"
                      >
                        <LogOut size={14} className="text-neon-pink" />
                        <span>Purgar Datos</span>
                      </button>
                      <button 
                        className="flex items-center gap-2 px-4 py-2 bg-neon-cyan text-brand-bg text-[10px] font-black rounded-lg hover:bg-neon-cyan/90 transition-all uppercase tracking-widest shadow-[0_0_15px_rgba(0,242,255,0.3)]"
                      >
                        <FileSpreadsheet size={14} />
                        <span>Exportar Reporte</span>
                      </button>
                    </div>
                  </div>

                  <Filters 
                    data={salesData} 
                    filters={filters} 
                    setFilters={setFilters} 
                  />
                  <Dashboard data={filteredData} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <footer className="mt-12 pt-6 border-t border-brand-border text-center">
            <p className="text-[10px] font-black text-brand-text-dim uppercase tracking-[0.3em]">
              Creado por: <span className="text-neon-cyan">PAUL CARLOS RIMACHI HUARIPAUCAR</span> - Curso de Excel con IA
            </p>
          </footer>
        </main>
        </div>
      </div>
    </div>
  );
}
