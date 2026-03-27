import React, { useMemo } from 'react';
import { Sale, DashboardStats } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { TrendingUp, Users, Package, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency, formatNumber } from '../lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'motion/react';

interface DashboardProps {
  data: Sale[];
}

const NEON_COLORS = ['#d4af37', '#c5a059', '#ff9f0a', '#ffb800', '#8b7355', '#5d4037'];

export function Dashboard({ data }: DashboardProps) {
  const stats = useMemo((): DashboardStats => {
    const totalVentas = data.reduce((acc, curr) => acc + curr.ventas, 0);
    const totalCantidad = data.reduce((acc, curr) => acc + curr.cantidad, 0);
    const totalClientes = new Set(data.map(s => s.cliente)).size;
    const ticketPromedio = data.length > 0 ? totalVentas / data.length : 0;

    const aggregate = (key: keyof Sale) => {
      const map = data.reduce((acc: any, curr) => {
        const val = String(curr[key]);
        acc[val] = (acc[val] || 0) + curr.ventas;
        return acc;
      }, {});
      return Object.entries(map)
        .map(([name, value]) => ({ name, value: value as number }))
        .sort((a, b) => b.value - a.value);
    };

    const ventasFechaMap = data.reduce((acc: any, curr) => {
      const dateStr = format(curr.fecha, 'yyyy-MM-dd');
      acc[dateStr] = (acc[dateStr] || 0) + curr.ventas;
      return acc;
    }, {});
    const ventasPorFecha = Object.entries(ventasFechaMap)
      .map(([fecha, total]) => ({ fecha, total: total as number }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    return {
      totalVentas,
      totalCantidad,
      ticketPromedio,
      totalClientes,
      ventasPorFecha,
      ventasPorPais: aggregate('pais').slice(0, 5),
      ventasPorCanal: aggregate('canal'),
      topProductos: aggregate('producto').slice(0, 5),
      topVendedores: aggregate('vendedor').slice(0, 5),
    };
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 glass-card border-dashed border-brand-border/50">
        <Package className="text-brand-text-dim/30 mb-4" size={48} />
        <p className="text-brand-text-dim font-bold uppercase tracking-widest text-xs">No se encontraron datos de telemetría para los parámetros actuales</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Ingresos Totales" 
          value={formatCurrency(stats.totalVentas)} 
          icon={<DollarSign size={20} />}
          color="cyan"
          trend="+12.5%"
        />
        <KPICard 
          title="Unidades Procesadas" 
          value={formatNumber(stats.totalCantidad)} 
          icon={<Package size={20} />}
          color="pink"
          trend="+5.2%"
        />
        <KPICard 
          title="Ticket Promedio" 
          value={formatCurrency(stats.ticketPromedio)} 
          icon={<TrendingUp size={20} />}
          color="purple"
          trend="-2.1%"
        />
        <KPICard 
          title="Entidades Activas" 
          value={formatNumber(stats.totalClientes)} 
          icon={<Users size={20} />}
          color="orange"
          trend="+8.4%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Trend Chart */}
        <div className="lg:col-span-8 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-1 h-4 bg-neon-cyan rounded-full"></div>
              <h3 className="text-xs font-black text-white uppercase tracking-widest">Telemetría de Ingresos</h3>
            </div>
            <div className="flex items-center gap-4 text-[9px] font-bold text-brand-text-dim uppercase tracking-tighter">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_5px_rgba(0,242,255,0.5)]"></div>
                Actual
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-white/10"></div>
                Referencia
              </div>
            </div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.ventasPorFecha}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#30363d" strokeOpacity={0.5} />
                <XAxis 
                  dataKey="fecha" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fill: '#8b949e', fontWeight: 'bold' }}
                  tickFormatter={(val) => format(new Date(val), 'dd MMM', { locale: es }).toUpperCase()}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fill: '#8b949e', fontWeight: 'bold' }}
                  tickFormatter={(val) => `$${val > 1000 ? (val/1000).toFixed(0) + 'K' : val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', borderRadius: '8px', border: '1px solid #2a2a2a', fontSize: '11px', color: '#ffffff', fontWeight: 'bold' }}
                  itemStyle={{ color: '#d4af37' }}
                  formatter={(val: number) => [formatCurrency(val), 'VENTAS']}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#d4af37" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Distribution */}
        <div className="lg:col-span-4 glass-card p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1 h-4 bg-neon-purple rounded-full"></div>
            <h3 className="text-xs font-black text-white uppercase tracking-widest">Distribución por Canal</h3>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="h-[200px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.ventasPorCanal}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats.ventasPorCanal.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={NEON_COLORS[index % NEON_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', borderRadius: '8px', border: '1px solid #2a2a2a', fontSize: '11px' }}
                    formatter={(val: number) => formatCurrency(val)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                <p className="text-[10px] text-brand-text-dim font-bold uppercase tracking-widest">Total</p>
                <p className="text-lg font-black text-white leading-none">{formatNumber(stats.totalVentas / 1000)}K</p>
              </div>
            </div>
            <div className="w-full mt-6 space-y-3">
              {stats.ventasPorCanal.map((item, index) => {
                const percentage = ((item.value / stats.totalVentas) * 100).toFixed(1);
                return (
                  <div key={item.name} className="flex items-center justify-between group cursor-default">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ color: NEON_COLORS[index % NEON_COLORS.length], backgroundColor: 'currentColor' }}></div>
                      <span className="text-[10px] text-brand-text-dim font-bold uppercase tracking-tight group-hover:text-brand-text transition-colors">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-white">{percentage}%</span>
                      <span className="text-[10px] text-brand-text-dim font-mono w-16 text-right">{formatCurrency(item.value)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RankingList title="Top Productos" data={stats.topProductos} color="cyan" />
        <RankingList title="Top Vendedores" data={stats.topVendedores} color="pink" />
        <RankingList title="Nodos Regionales" data={stats.ventasPorPais} color="purple" />
      </div>

      {/* Summary Table */}
      <div className="glass-card">
        <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-neon-green rounded-full"></div>
            <h3 className="text-xs font-black text-white uppercase tracking-widest">Registro de Transacciones</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse"></span>
            <span className="text-[9px] font-bold text-brand-text-dim uppercase tracking-widest">Flujo en Tiempo Real</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-white/5">
                <th className="px-6 py-4 text-[10px] font-black text-brand-text-dim uppercase tracking-widest">Marca de Tiempo</th>
                <th className="px-6 py-4 text-[10px] font-black text-brand-text-dim uppercase tracking-widest">Entidad</th>
                <th className="px-6 py-4 text-[10px] font-black text-brand-text-dim uppercase tracking-widest">Activo</th>
                <th className="px-6 py-4 text-[10px] font-black text-brand-text-dim uppercase tracking-widest">Nodo</th>
                <th className="px-6 py-4 text-[10px] font-black text-brand-text-dim uppercase tracking-widest text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {data.slice(0, 10).map((sale, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-3.5 text-[11px] font-mono text-brand-text-dim group-hover:text-brand-text">{format(sale.fecha, 'HH:mm:ss dd/MM')}</td>
                  <td className="px-6 py-3.5 text-[11px] font-bold text-white uppercase tracking-tight">{sale.cliente}</td>
                  <td className="px-6 py-3.5 text-[11px] text-brand-text-dim group-hover:text-brand-text">{sale.producto}</td>
                  <td className="px-6 py-3.5">
                    <span className="px-2 py-0.5 rounded border border-brand-border bg-white/5 text-brand-text-dim text-[9px] font-black uppercase tracking-tighter">
                      {sale.canal}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-[11px] font-black text-neon-cyan text-right">{formatCurrency(sale.ventas)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, icon, color, trend }: any) {
  const neonColors: any = {
    cyan: "text-neon-cyan border-neon-cyan/30 bg-neon-cyan/5",
    pink: "text-neon-pink border-neon-pink/30 bg-neon-pink/5",
    purple: "text-neon-purple border-neon-purple/30 bg-neon-purple/5",
    orange: "text-neon-orange border-neon-orange/30 bg-neon-orange/5",
  };

  const isPositive = trend.startsWith('+');

  return (
    <div className={`glass-card p-5 border-l-4 ${neonColors[color]} group hover:scale-[1.02] transition-all duration-300`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-lg bg-white/5 border border-white/10 ${neonColors[color].split(' ')[0]} shadow-inner`}>
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded ${isPositive ? 'bg-neon-green/10 text-neon-green' : 'bg-neon-pink/10 text-neon-pink'}`}>
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {trend}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black text-brand-text-dim uppercase tracking-[0.2em] mb-1">{title}</p>
        <h4 className="text-2xl font-black text-white tracking-tighter">{value}</h4>
      </div>
    </div>
  );
}

function RankingList({ title, data, color }: any) {
  const barColors: any = {
    cyan: "bg-neon-cyan shadow-[0_0_10px_rgba(212,175,55,0.5)]",
    pink: "bg-neon-pink shadow-[0_0_10px_rgba(255,77,77,0.5)]",
    purple: "bg-neon-purple shadow-[0_0_10px_rgba(197,160,89,0.5)]",
  };

  const maxVal = Math.max(...data.map((d: any) => d.value));

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2 mb-6">
        <div className={`w-1 h-4 rounded-full ${barColors[color].split(' ')[0]}`}></div>
        <h3 className="text-xs font-black text-white uppercase tracking-widest">{title}</h3>
      </div>
      <div className="space-y-5">
        {data.map((item: any, i: number) => (
          <div key={item.name} className="space-y-2">
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-brand-text-dim font-mono">0{i + 1}</span>
                <span className="text-[11px] font-bold text-brand-text uppercase tracking-tight truncate max-w-[120px]">{item.name}</span>
              </div>
              <span className="text-[11px] font-black text-white font-mono">{formatCurrency(item.value)}</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(item.value / maxVal) * 100}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={`h-full rounded-full ${barColors[color]}`}
              ></motion.div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
