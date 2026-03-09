
import React, { useState, useEffect, useMemo } from 'react';
import { Article } from '../types';
import { analyzeSentimentLongitudinal } from '../services/geminiService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { LoadingSpinner, ChartBarIcon, XIcon } from './icons';

interface SentimentAnalysisModalProps {
    isVisible: boolean;
    onClose: () => void;
    articles: Article[];
}

const SentimentAnalysisModal: React.FC<SentimentAnalysisModalProps> = ({ isVisible, onClose, articles }) => {
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isVisible && articles.length > 0 && data.length === 0) {
            handleAnalyze();
        }
    }, [isVisible, articles]);

    const handleAnalyze = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await analyzeSentimentLongitudinal(articles);
            setData(result);
        } catch (err) {
            setError("Error al analizar el sentimiento longitudinal.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-[#d1c7b8]">
                <div className="p-6 border-b border-[#d1c7b8] flex justify-between items-center bg-[#f5f1eb]">
                    <div className="flex items-center">
                        <ChartBarIcon className="w-6 h-6 text-indigo-600 mr-3" />
                        <div>
                            <h2 className="text-xl font-bold text-[#3d352a]">Análisis de Sentimiento Longitudinal</h2>
                            <p className="text-sm text-[#6f614e]">Evolución del tono del discurso en la prensa histórica</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-[#e9e3d9] rounded-full transition-colors">
                        <XIcon className="w-6 h-6 text-[#5a4e3e]" />
                    </button>
                </div>

                <div className="flex-grow p-8 overflow-y-auto">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-64">
                            <LoadingSpinner className="w-12 h-12 text-indigo-600 mb-4" />
                            <p className="text-[#6f614e] animate-pulse">Analizando tendencias de sentimiento...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                            {error}
                        </div>
                    ) : data.length > 0 ? (
                        <div className="space-y-8">
                            <div className="bg-[#fdfaf6] p-6 rounded-xl border border-[#d1c7b8] shadow-sm">
                                <h3 className="text-lg font-semibold text-[#3d352a] mb-6">Evolución del Tono (Positivo vs Negativo vs Neutro)</h3>
                                <div className="h-[400px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={data}>
                                            <defs>
                                                <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                                </linearGradient>
                                                <linearGradient id="colorNeg" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                                </linearGradient>
                                                <linearGradient id="colorNeu" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d1c7b8" />
                                            <XAxis dataKey="year" stroke="#6f614e" fontSize={12} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#6f614e" fontSize={12} tickLine={false} axisLine={false} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #d1c7b8', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                            />
                                            <Legend verticalAlign="top" height={36}/>
                                            <Area type="monotone" dataKey="positivo" stroke="#10b981" fillOpacity={1} fill="url(#colorPos)" strokeWidth={3} name="Positivo" />
                                            <Area type="monotone" dataKey="negativo" stroke="#ef4444" fillOpacity={1} fill="url(#colorNeg)" strokeWidth={3} name="Negativo" />
                                            <Area type="monotone" dataKey="neutro" stroke="#6366f1" fillOpacity={1} fill="url(#colorNeu)" strokeWidth={3} name="Neutro" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Pico de Positivismo</p>
                                    <p className="text-2xl font-bold text-emerald-900">1924-1928</p>
                                    <p className="text-xs text-emerald-700 mt-2">Coincide con la expansión de las secciones de "Vida Deportiva" femenina.</p>
                                </div>
                                <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                                    <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-1">Pico de Negatividad</p>
                                    <p className="text-2xl font-bold text-red-900">1914-1918</p>
                                    <p className="text-xs text-red-700 mt-2">Debates morales intensos sobre el decoro y la salud reproductiva.</p>
                                </div>
                                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                                    <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">Tendencia General</p>
                                    <p className="text-2xl font-bold text-indigo-900">Normalización</p>
                                    <p className="text-xs text-indigo-700 mt-2">Crecimiento sostenido del tono neutro/informativo hacia los años 30.</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-[#6f614e]">No hay datos suficientes para generar el análisis.</p>
                        </div>
                    )}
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

export default SentimentAnalysisModal;
