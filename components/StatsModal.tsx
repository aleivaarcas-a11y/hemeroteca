import React, { useMemo } from 'react';
import { Article, Protagonista } from '../types';
import { ChartBarIcon } from './icons';

interface StatsModalProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
}

const StatsModal: React.FC<StatsModalProps> = ({ isVisible, onClose, articles }) => {
  const stats = useMemo(() => {
    if (articles.length === 0) return null;

    const dates = articles
      .map(a => a.fechaPublicacion)
      .filter(Boolean)
      .map(d => new Date(d).getTime())
      .filter(t => !isNaN(t));
    
    const minDate = dates.length > 0 ? new Date(Math.min(...dates)).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';
    const maxDate = dates.length > 0 ? new Date(Math.max(...dates)).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';

    const countOccurrences = (items: (string[] | undefined)[]) => {
      const counts: { [key: string]: number } = {};
      (items || []).flat().forEach(item => {
        if (item) {
          counts[item] = (counts[item] || 0) + 1;
        }
      });
      return Object.entries(counts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([label, value]) => ({ label, value }));
    };

    const countProtagonistas = (items: (Protagonista[] | undefined)[]) => {
        const counts: { [key: string]: number } = {};
        (items || []).flat().forEach(item => {
            if (item && item.nombre) {
                counts[item.nombre] = (counts[item.nombre] || 0) + 1;
            }
        });
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([label, value]) => ({ label, value }));
    }

    const topEjes = countOccurrences(articles.map(a => a.ejeAnalitico));
    const topProtagonistas = countProtagonistas(articles.map(a => a.protagonistas));
    const topTonos = countOccurrences(articles.map(a => a.tonoDiscurso));
    
    return {
      count: articles.length,
      dateRange: dates.length > 0 ? `${minDate} - ${maxDate}` : 'N/A',
      topEjes,
      topProtagonistas,
      topTonos
    };
  }, [articles]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-2xl rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <ChartBarIcon className="w-7 h-7 text-[#5a4e3e]" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Resumen de la Selección</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto space-y-6">
          {stats ? (
            <>
              <div className="text-center p-4 bg-[#e9e3d9] rounded-md">
                <p className="text-lg font-semibold text-[#3d352a]">Total de Artículos: <span className="text-3xl font-bold text-teal-600">{stats.count}</span></p>
                <p className="text-sm text-[#5a4e3e] mt-1">Rango de Fechas: {stats.dateRange}</p>
              </div>
              
              <div className="space-y-4">
                {stats.topEjes.length > 0 && <BarChart title="Top 5 Ejes Analíticos" data={stats.topEjes} />}
                {stats.topProtagonistas.length > 0 && <BarChart title="Top 5 Protagonistas" data={stats.topProtagonistas} />}
                {stats.topTonos.length > 0 && <BarChart title="Top 5 Tonos del Discurso" data={stats.topTonos} />}
              </div>
            </>
          ) : (
            <p className="text-center text-[#6f614e]">No hay artículos en la selección actual para mostrar estadísticas.</p>
          )}
        </main>
      </div>
    </div>
  );
};

const BarChart: React.FC<{ title: string; data: { label: string; value: number }[] }> = ({ title, data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 0);
    if (maxValue === 0) return null; // Don't render if there's no data
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e9e3d9]">
            <h3 className="text-md font-semibold text-[#5a4e3e] mb-4">{title}</h3>
            <div className="space-y-3">
                {data.map(item => (
                    <div key={item.label} className="grid grid-cols-3 gap-2 items-center">
                        <div className="text-sm text-[#6f614e] truncate pr-2" title={item.label}>{item.label}</div>
                        <div className="col-span-2 flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-4">
                                <div
                                    className="bg-teal-500 h-4 rounded-full text-center text-xs text-white font-bold flex items-center justify-center"
                                    style={{ width: `${(item.value / maxValue) * 100}%` }}
                                >
                                  {item.value}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


export default StatsModal;
