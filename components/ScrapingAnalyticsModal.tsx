
import React, { useMemo } from 'react';
import { Article } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { XIcon, ChartBarIcon, BeakerIcon } from './icons';

interface ScrapingAnalyticsModalProps {
    isVisible: boolean;
    onClose: () => void;
    articles: Article[];
}

const ScrapingAnalyticsModal: React.FC<ScrapingAnalyticsModalProps> = ({ isVisible, onClose, articles }) => {
    const keywordStats = useMemo(() => {
        const stats: { [key: string]: { total: number, approved: number, rejected: number, quarantine: number } } = {};
        
        articles.forEach(a => {
            const kw = a.scrapingKeyword || 'Manual / Desconocido';
            if (!stats[kw]) {
                stats[kw] = { total: 0, approved: 0, rejected: 0, quarantine: 0 };
            }
            stats[kw].total++;
            if (a.status === 'approved') stats[kw].approved++;
            else if (a.status === 'rejected' || a.isDeleted) stats[kw].rejected++;
            else if (a.status === 'quarantine') stats[kw].quarantine++;
            else stats[kw].approved++; // Default to approved if no status
        });

        return Object.entries(stats)
            .map(([keyword, data]) => ({
                keyword,
                ...data,
                efficiency: (data.approved / data.total) * 100
            }))
            .sort((a, b) => b.total - a.total);
    }, [articles]);

    const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden border border-[#d1c7b8]">
                <div className="p-6 border-b border-[#d1c7b8] flex justify-between items-center bg-[#f5f1eb]">
                    <div className="flex items-center">
                        <BeakerIcon className="w-6 h-6 text-teal-600 mr-3" />
                        <div>
                            <h2 className="text-xl font-bold text-[#3d352a]">Analytics de Scraping</h2>
                            <p className="text-sm text-[#6f614e]">Efectividad de las keywords y calidad de la ingesta masiva</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-[#e9e3d9] rounded-full transition-colors">
                        <XIcon className="w-6 h-6 text-[#5a4e3e]" />
                    </button>
                </div>

                <div className="flex-grow p-8 overflow-y-auto bg-[#fdfaf6]">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white p-6 rounded-xl border border-[#d1c7b8] shadow-sm">
                            <h3 className="text-lg font-semibold text-[#3d352a] mb-4">Volumen por Keyword</h3>
                            <div className="h-[400px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={keywordStats.slice(0, 10)} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#d1c7b8" />
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="keyword" type="category" width={150} fontSize={12} stroke="#3d352a" />
                                        <Tooltip 
                                            cursor={{fill: '#f5f1eb'}}
                                            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #d1c7b8' }}
                                        />
                                        <Legend />
                                        <Bar dataKey="approved" name="Aprobados" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="quarantine" name="En Cuarentena" stackId="a" fill="#f59e0b" />
                                        <Bar dataKey="rejected" name="Rechazados" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl border border-[#d1c7b8] shadow-sm">
                            <h3 className="text-lg font-semibold text-[#3d352a] mb-4">Eficiencia de Búsqueda (%)</h3>
                            <div className="h-[400px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={keywordStats.slice(0, 10).sort((a,b) => b.efficiency - a.efficiency)}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d1c7b8" />
                                        <XAxis dataKey="keyword" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#3d352a" />
                                        <YAxis domain={[0, 100]} stroke="#3d352a" />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #d1c7b8' }}
                                        />
                                        <Bar dataKey="efficiency" name="% Aprobación" fill="#6366f1" radius={[4, 4, 0, 0]}>
                                            {keywordStats.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.efficiency > 70 ? '#10b981' : entry.efficiency > 40 ? '#6366f1' : '#ef4444'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 overflow-hidden rounded-xl border border-[#d1c7b8] bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-[#d1c7b8]">
                            <thead className="bg-[#f5f1eb]">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[#5a4e3e] uppercase tracking-wider">Keyword de Scraping</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-[#5a4e3e] uppercase tracking-wider">Total</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-[#5a4e3e] uppercase tracking-wider">Aprobados</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-[#5a4e3e] uppercase tracking-wider">Rechazados</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-[#5a4e3e] uppercase tracking-wider">Eficiencia</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[#5a4e3e] uppercase tracking-wider">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#d1c7b8]">
                                {keywordStats.map((stat, idx) => (
                                    <tr key={idx} className="hover:bg-[#fdfaf6] transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#3d352a]">{stat.keyword}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-[#6f614e]">{stat.total}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-emerald-600 font-bold">{stat.approved}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-red-600">{stat.rejected}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${stat.efficiency > 70 ? 'bg-emerald-100 text-emerald-700' : stat.efficiency > 40 ? 'bg-indigo-100 text-indigo-700' : 'bg-red-100 text-red-700'}`}>
                                                {stat.efficiency.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {stat.efficiency > 70 ? (
                                                <span className="text-emerald-600 flex items-center"><BeakerIcon className="w-4 h-4 mr-1"/> Alta Calidad</span>
                                            ) : stat.efficiency > 40 ? (
                                                <span className="text-indigo-600 flex items-center">Productiva</span>
                                            ) : (
                                                <span className="text-red-600 flex items-center">Mucho Ruido</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="p-6 border-t border-[#d1c7b8] bg-[#f5f1eb] flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-[#3d352a] text-white rounded-lg hover:bg-[#5a4e3e] transition-colors"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ScrapingAnalyticsModal;
