import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';
import { Sale } from '../types';
import { Upload, FileType, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onDataLoaded: (data: Sale[]) => void;
}

export function FileUpload({ onDataLoaded }: FileUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        // Map and validate data
        const mappedData: Sale[] = jsonData.map((row) => {
          // Normalize keys to lowercase and remove spaces/accents if necessary
          // But here we assume standard columns as requested
          const findKey = (possibleKeys: string[]) => {
            const key = Object.keys(row).find(k => 
              possibleKeys.some(pk => k.toLowerCase().includes(pk.toLowerCase()))
            );
            return key ? row[key] : null;
          };

          return {
            cliente: row.cliente || findKey(['cliente', 'customer']) || 'N/A',
            pais: row.pais || findKey(['pais', 'country']) || 'N/A',
            canal: row.canal || findKey(['canal', 'channel']) || 'N/A',
            formaPago: row['forma de pago'] || row.formaPago || findKey(['pago', 'payment']) || 'N/A',
            producto: row.producto || findKey(['producto', 'product']) || 'N/A',
            vendedor: row.vendedor || findKey(['vendedor', 'seller', 'salesperson']) || 'N/A',
            fecha: row.fecha instanceof Date ? row.fecha : new Date(row.fecha || Date.now()),
            ventas: parseFloat(row.ventas || findKey(['ventas', 'sales', 'total']) || 0),
            cantidad: parseInt(row.cantidad || findKey(['cantidad', 'quantity', 'qty']) || 0),
          };
        });

        if (mappedData.length === 0) {
          throw new Error('El archivo parece estar vacío o no tiene el formato correcto.');
        }

        onDataLoaded(mappedData);
      } catch (err) {
        console.error(err);
        setError('Error al procesar el archivo. Asegúrate de que tenga las columnas requeridas.');
      } finally {
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      setError('Error al leer el archivo.');
      setIsProcessing(false);
    };

    reader.readAsArrayBuffer(file);
  }, [onDataLoaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (files: File[]) => onDrop(files),
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    multiple: false,
  } as any);

  return (
    <div className="w-full max-w-xl">
      <div
        {...getRootProps()}
        className={cn(
          "relative group cursor-pointer rounded-2xl border-2 border-dashed border-brand-border p-16 transition-all duration-500 flex flex-col items-center justify-center glass-card",
          isDragActive 
            ? "bg-neon-cyan/10 border-neon-cyan shadow-[0_0_30px_rgba(0,242,255,0.15)] scale-[1.02]" 
            : "hover:bg-white/5 hover:border-neon-cyan/50"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 shadow-inner group-hover:scale-110 transition-transform duration-500 relative">
          <div className="absolute inset-0 rounded-full bg-neon-cyan/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          {isProcessing ? (
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-neon-cyan border-t-transparent" />
          ) : (
            <Upload className="text-neon-cyan w-12 h-12 relative z-10" />
          )}
        </div>

        <div className="text-center mb-10">
          <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-3">
            {isDragActive ? 'Suelte el Flujo de Datos' : 'Cargar Reporte de Ventas'}
          </h3>
          <p className="text-brand-text-dim text-xs font-bold uppercase tracking-[0.2em] max-w-xs mx-auto leading-relaxed">
            Suba reportes de telemetría Excel o CSV para comenzar el análisis ejecutivo
          </p>
        </div>

        <div className="flex items-center gap-6 text-[10px] font-black text-brand-text-dim uppercase tracking-[0.3em]">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg border border-brand-border group-hover:border-neon-cyan/30 transition-colors">
            <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan"></div>
            XLSX
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg border border-brand-border group-hover:border-neon-cyan/30 transition-colors">
            <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan"></div>
            CSV
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-8 p-5 rounded-xl bg-neon-pink/10 border border-neon-pink/30 flex items-start gap-4 animate-in fade-in slide-in-from-top-4">
          <AlertCircle className="text-neon-pink shrink-0" size={20} />
          <div>
            <p className="text-[10px] text-neon-pink font-black uppercase tracking-widest mb-1">Error del Sistema</p>
            <p className="text-xs text-brand-text font-bold leading-relaxed">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
