import React from 'react';
import { Sale } from '../types';
import { Filter, Calendar, MapPin, User, Package, CreditCard, ShoppingBag, ChevronDown } from 'lucide-react';

interface FiltersProps {
  data: Sale[];
  filters: {
    pais: string;
    canal: string;
    vendedor: string;
    producto: string;
    formaPago: string;
    startDate: string;
    endDate: string;
  };
  setFilters: React.Dispatch<React.SetStateAction<any>>;
}

export function Filters({ data, filters, setFilters }: FiltersProps) {
  const uniqueValues = (key: keyof Sale) => {
    const values = Array.from(new Set(data.map(item => String(item[key]))));
    return ['Todos', ...values.sort()];
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="glass-card p-4 mb-6 relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1 h-full bg-neon-cyan"></div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex items-center gap-3 pr-6 border-r border-brand-border">
          <div className="w-8 h-8 rounded bg-neon-cyan/10 flex items-center justify-center border border-neon-cyan/20">
            <Filter size={16} className="text-neon-cyan" />
          </div>
          <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Filtros de Análisis</span>
        </div>

        <div className="flex flex-wrap items-center gap-8 flex-1">
          {/* Date Range */}
          <div className="flex flex-col min-w-[200px]">
            <label className="text-[9px] font-black text-brand-text-dim uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Calendar size={10} className="text-neon-cyan" /> Rango Temporal
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
                className="text-[11px] font-bold border border-brand-border rounded px-2 py-1 focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan/30 text-white bg-white/5 cursor-pointer transition-all"
              />
              <span className="text-brand-text-dim font-mono">-</span>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleChange}
                className="text-[11px] font-bold border border-brand-border rounded px-2 py-1 focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan/30 text-white bg-white/5 cursor-pointer transition-all"
              />
            </div>
          </div>

          {/* Dynamic Selects */}
          {[
            { name: 'pais', label: 'Región', icon: <MapPin size={10} /> },
            { name: 'vendedor', label: 'Vendedor', icon: <User size={10} /> },
            { name: 'producto', label: 'Producto', icon: <Package size={10} /> },
            { name: 'canal', label: 'Canal', icon: <ShoppingBag size={10} /> },
            { name: 'formaPago', label: 'Forma de Pago', icon: <CreditCard size={10} /> },
          ].map((f) => (
            <div key={f.name} className="flex flex-col min-w-[120px]">
              <label className="text-[9px] font-black text-brand-text-dim uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <span className="text-neon-cyan">{f.icon}</span> {f.label}
              </label>
              <div className="relative">
                <select
                  name={f.name}
                  value={(filters as any)[f.name]}
                  onChange={handleChange}
                  className="w-full text-[11px] font-bold border border-brand-border rounded px-2 py-1.5 focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan/30 text-white bg-white/5 cursor-pointer appearance-none transition-all"
                >
                  {uniqueValues(f.name as keyof Sale).map(v => (
                    <option key={v} value={v} className="bg-brand-card text-white">{v === 'Todos' ? `TODOS` : v.toUpperCase()}</option>
                  ))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-brand-text-dim">
                  <ChevronDown size={10} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => setFilters({
            pais: 'Todos',
            canal: 'Todos',
            vendedor: 'Todos',
            producto: 'Todos',
            formaPago: 'Todos',
            startDate: '',
            endDate: ''
          })}
          className="px-4 py-2 text-[9px] font-black text-neon-pink hover:bg-neon-pink/10 border border-neon-pink/20 rounded transition-all uppercase tracking-widest"
        >
          Limpiar Filtros
        </button>
      </div>
    </div>
  );
}
