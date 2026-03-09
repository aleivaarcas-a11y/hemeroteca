import React, { useState, useMemo, useCallback } from 'react';
import { Article } from '../types';
import { generateThematicEvolutionAnalysis } from '../services/geminiService';
import { TimelineIcon, SparklesIcon, LoadingSpinner, DownloadIcon } from './icons';
import MarkdownRenderer from './MarkdownRenderer';
import { thematicEvolutionToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ThematicEvolutionModalProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
}

const ThematicEvolutionModal: React.FC<ThematicEvolutionModalProps> = ({ isVisible, onClose, articles }) => {
  const [category, setCategory] = useState<'ejeAnalitico' | 'tonoDiscurso'>('ejeAnalitico');
  const [theme, setTheme] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ 
      analysisEssay: string; 
      citedArticles: { id: string, title: string }[];
      evolutionPoints: { year: string, intensity: number, description: string }[] 
  } | null>(null);

  const themeOptions = useMemo(() => {
    const themes = new Set<string>();
    articles.forEach(article => {
      (article[category] || []).forEach(t => themes.add(t));
    });
    return Array.from(themes).sort();
  }, [articles, category]);
  
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setCategory(e.target.value as 'ejeAnalitico' | 'tonoDiscurso');
      setTheme('');
  }

  const handleGenerate = useCallback(async () => {
    if (!theme) {
      setError("Por favor, seleccione un tema para analizar.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    
    const relevantArticles = articles.filter(a => (a[category] || []).includes(theme));

    try {
      const analysisResult = await generateThematicEvolutionAnalysis(theme, relevantArticles);
      setResult(analysisResult);
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al generar el análisis.");
    } finally {
      setIsLoading(false);
    }
  }, [theme, articles, category]);

  const handleExportToObsidian = useCallback(() => {
    if (!result || !theme) return;
    const markdown = thematicEvolutionToObsidian(theme, result);
    downloadObsidianNote(markdown, `Evolucion_Tematica_${theme.replace(/\s+/g, '_')}`);
  }, [result, theme]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-5xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <TimelineIcon className="w-7 h-7 text-teal-600" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Análisis de Evolución Temática (Diacrónico)</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto space-y-6">
            <div className="p-4 border border-teal-500/30 bg-teal-50/50 rounded-lg space-y-4">
                <p className="text-sm text-teal-800">Seleccione un tema para que la IA analice su evolución a lo largo del tiempo, basándose en los artículos de su base de datos.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select value={category} onChange={handleCategoryChange} className="block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md">
                        <option value="ejeAnalitico">Eje Analítico</option>
                        <option value="tonoDiscurso">Tono del Discurso</option>
                    </select>
                     <select value={theme} onChange={(e) => setTheme(e.target.value)} className="block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md">
                        <option value="">-- Seleccione un tema --</option>
                        {themeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                 <button onClick={handleGenerate} disabled={isLoading || !theme} className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400">
                    <SparklesIcon className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Generando Análisis...' : 'Analizar Evolución'}
                </button>
                {error && <p className="text-sm text-red-600">{error}</p>}
            </div>

            {result && (
                <div className="space-y-6">
                    {/* Visualization Section */}
                    {result.evolutionPoints && result.evolutionPoints.length > 0 && (
                        <div className="p-4 bg-white border border-[#e9e3d9] rounded-md shadow-sm">
                            <h3 className="text-lg font-semibold text-[#5a4e3e] mb-4">Visualización de Intensidad Temática</h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={result.evolutionPoints}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis dataKey="year" stroke="#6b7280" style={{ fontSize: '12px' }} />
                                        <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} domain={[0, 100]} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#fff', borderColor: '#e5e7eb', borderRadius: '0.375rem' }}
                                            itemStyle={{ color: '#0d9488' }}
                                            labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                                        />
                                        <Legend />
                                        <Line type="monotone" dataKey="intensity" name="Intensidad/Relevancia" stroke="#0d9488" strokeWidth={2} activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {result.evolutionPoints.map((point, idx) => (
                                    <div key={idx} className="text-xs p-2 bg-gray-50 rounded border border-gray-100">
                                        <span className="font-bold text-teal-700">{point.year}:</span> {point.description}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="p-4 bg-white border border-[#e9e3d9] rounded-md shadow-sm space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-semibold text-[#5a4e3e]">Ensayo Narrativo sobre "{theme}"</h3>
                            <button 
                                onClick={handleExportToObsidian}
                                className="flex items-center px-3 py-1 border border-[#8e7a60] rounded text-xs font-medium text-[#8e7a60] hover:bg-[#fdfaf6]"
                            >
                                <DownloadIcon className="w-3 h-3 mr-1" />
                                Exportar a Obsidian
                            </button>
                        </div>
                        <MarkdownRenderer content={result.analysisEssay} className="prose prose-sm max-w-none text-[#3d352a] leading-relaxed" />
                        <h4 className="font-bold text-sm mt-6 mb-2">Artículos Citados:</h4>
                        <ul className="text-xs list-disc pl-5">
                            {result.citedArticles.map(a => <li key={a.id}>{a.title}</li>)}
                        </ul>
                    </div>
                </div>
            )}
        </main>
      </div>
    </div>
  );
};

export default ThematicEvolutionModal;