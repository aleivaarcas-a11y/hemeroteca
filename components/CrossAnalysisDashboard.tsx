
import React, { useState, useCallback } from 'react';
import { Article, Paper, ThesisChapter, Publication } from '../types';
import { generateCrossAnalysis } from '../services/geminiService';
import { SparklesIcon, BriefcaseIcon, ClipboardCopyIcon, LoadingSpinner, ClipboardCheckIcon } from './icons';

interface FilterOptions {
    publications: Publication[];
    tipoArticulo: string[];
    deportes: string[];
    ejeAnalitico: string[];
    tonoDiscurso: string[];
}

interface CrossAnalysisDashboardProps {
    articles: Article[];
    papers: Paper[];
    chapters: ThesisChapter[];
    filterOptions: FilterOptions;
    onClose: () => void;
}

interface AnalysisResult {
    analysisText: string;
    citedSources: { id: string; title: string; type: string }[];
}

const Checkbox: React.FC<{ label: string, checked: boolean, onChange: () => void }> = ({ label, checked, onChange }) => (
    <label className="flex items-center space-x-2 p-1 hover:bg-gray-100 rounded cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="rounded text-purple-600 focus:ring-purple-500 border-[#d1c7b8]" />
        <span className="text-sm text-[#3d352a]">{label}</span>
    </label>
);

const CrossAnalysisDashboard: React.FC<CrossAnalysisDashboardProps> = ({ articles, papers, chapters, filterOptions, onClose }) => {
    const [title, setTitle] = useState('');
    const [perspective, setPerspective] = useState('Historiador/a Social y Cultural');
    const [categories, setCategories] = useState<{ [key: string]: string[] }>({
        ejeAnalitico: [],
        tonoDiscurso: [],
        deportes: [],
    });
    const [sourceTypes, setSourceTypes] = useState(['articles', 'papers', 'chapters']);
    const [keyword, setKeyword] = useState('');
    const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const handleGenerateAnalysis = useCallback(async () => {
        if (!title) {
            setError("Por favor, introduzca un título para el análisis.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            const params = { title, perspective, categories, sourceTypes, keyword };
            
            // Respect sourceTypes selection
            const filteredArticles = sourceTypes.includes('articles') ? articles : [];
            const filteredPapers = sourceTypes.includes('papers') ? papers : [];
            const filteredChapters = sourceTypes.includes('chapters') ? chapters : [];

            const result = await generateCrossAnalysis(params, filteredArticles, filteredPapers, filteredChapters);
            setAnalysisResult(result);
        } catch (err: any) {
            setError(err.message || "Ocurrió un error al generar el análisis.");
        } finally {
            setIsLoading(false);
        }
    }, [title, perspective, categories, sourceTypes, keyword, articles, papers, chapters]);
    
    const handleCategoryChange = useCallback((category: string, value: string) => {
        setCategories(prev => {
            const currentValues = prev[category] || [];
            const newValues = currentValues.includes(value)
                ? currentValues.filter(item => item !== value)
                : [...currentValues, value];
            return { ...prev, [category]: newValues };
        });
    }, []);
    
    const handleSourceTypeChange = useCallback((type: string) => {
        setSourceTypes(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    }, []);
    
    const copyToClipboard = useCallback(() => {
        if (!analysisResult) return;
        let textToCopy = `ANÁLISIS: ${title}\n=======================\n\n`;
        textToCopy += `${analysisResult.analysisText}\n\n`;
        textToCopy += `FUENTES CITADAS\n------------------\n`;
        analysisResult.citedSources.forEach(source => {
            textToCopy += `- [${source.type}] ${source.title} (ID: ${source.id})\n`;
        });
        navigator.clipboard.writeText(textToCopy).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    }, [analysisResult, title]);


    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-7xl h-[95vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                    <div className="flex items-center">
                       <BriefcaseIcon className="w-7 h-7 text-purple-600" />
                       <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Dashboard de Análisis Cruzado</h2>
                    </div>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>
                <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 min-h-0">
                    {/* Panel de Consulta */}
                    <div className="lg:col-span-1 border-r-2 border-[#d1c7b8] overflow-y-auto p-6 space-y-6 bg-white">
                        <h3 className="text-xl font-bold text-[#5a4e3e]">1. Construya su Consulta</h3>
                        <div>
                            <label className="block text-sm font-medium text-[#5a4e3e]">Título del Análisis</label>
                            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej: La representación del cuerpo femenino en..." className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#5a4e3e] flex items-center"><BriefcaseIcon className="w-4 h-4 mr-2" />Perspectiva Histórica</label>
                            <select value={perspective} onChange={e => setPerspective(e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md">
                                <option>Historiador/a Social y Cultural</option>
                                <option>Historiador/a del Deporte</option>
                                <option>Historiador/a de las Mujeres</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-[#5a4e3e]">Categorías de Análisis (Opcional)</label>
                            <div className="mt-2 border border-[#d1c7b8] rounded-md bg-white">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                                    className="w-full flex justify-between items-center p-3 text-left"
                                    aria-expanded={isCategoriesOpen}
                                >
                                    <span className="text-sm text-[#3d352a]">
                                        {(categories.ejeAnalitico.length + categories.tonoDiscurso.length) > 0
                                            ? `${categories.ejeAnalitico.length + categories.tonoDiscurso.length} seleccionada(s)`
                                            : 'Seleccionar categorías...'}
                                    </span>
                                    <svg
                                        className={`w-5 h-5 text-gray-400 transition-transform ${isCategoriesOpen ? 'transform rotate-180' : ''}`}
                                        xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {isCategoriesOpen && (
                                    <div className="p-3 border-t border-[#d1c7b8] max-h-48 overflow-y-auto space-y-2">
                                        <h5 className="font-semibold text-xs uppercase text-gray-500">Eje Analítico</h5>
                                        {filterOptions.ejeAnalitico.length > 0 ? filterOptions.ejeAnalitico.map(o => <Checkbox key={`eje-${o}`} label={o} checked={categories.ejeAnalitico.includes(o)} onChange={() => handleCategoryChange('ejeAnalitico', o)} />) : <p className="text-xs text-gray-500 italic">No hay opciones.</p>}
                                        
                                        <h5 className="font-semibold text-xs uppercase text-gray-500 mt-2">Tono Discurso</h5>
                                        {filterOptions.tonoDiscurso.length > 0 ? filterOptions.tonoDiscurso.map(o => <Checkbox key={`tono-${o}`} label={o} checked={categories.tonoDiscurso.includes(o)} onChange={() => handleCategoryChange('tonoDiscurso', o)} />) : <p className="text-xs text-gray-500 italic">No hay opciones.</p>}
                                    </div>
                                )}
                            </div>
                        </div>

                         <div>
                            <label className="block text-sm font-medium text-[#5a4e3e]">Tipos de Fuente</label>
                            <div className="mt-2 space-y-2">
                                <Checkbox label="Artículos de Prensa" checked={sourceTypes.includes('articles')} onChange={() => handleSourceTypeChange('articles')} />
                                <Checkbox label="Papers Científicos" checked={sourceTypes.includes('papers')} onChange={() => handleSourceTypeChange('papers')} />
                                <Checkbox label="Capítulos de Tesis" checked={sourceTypes.includes('chapters')} onChange={() => handleSourceTypeChange('chapters')} />
                            </div>
                        </div>

                        <div>
                             <label className="block text-sm font-medium text-[#5a4e3e]">Palabra Clave Específica</label>
                            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Ej: natación" className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md" />
                        </div>

                        <button 
                            onClick={handleGenerateAnalysis} 
                            disabled={isLoading}
                            className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400"
                        >
                            <SparklesIcon className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            {isLoading ? 'Generando Análisis...' : 'Ejecutar Análisis Cruzado'}
                        </button>
                        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                    </div>

                    {/* Resultados */}
                    <div className="lg:col-span-2 overflow-y-auto p-6 lg:p-8 bg-[#fdfaf6]">
                        {analysisResult ? (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-2xl font-bold text-[#3d352a]">{title}</h3>
                                     <button onClick={copyToClipboard} className="flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                                        {isCopied ? <ClipboardCheckIcon className="w-5 h-5 mr-2 text-green-600" /> : <ClipboardCopyIcon className="w-5 h-5 mr-2" />}
                                        {isCopied ? 'Copiado' : 'Copiar'}
                                    </button>
                                </div>
                                <div className="prose max-w-none text-[#3d352a] leading-relaxed whitespace-pre-wrap">
                                    {analysisResult.analysisText}
                                </div>
                                
                                <div className="mt-8 border-t border-[#d1c7b8] pt-6">
                                    <h4 className="font-bold text-lg mb-4 text-[#5a4e3e]">Fuentes Citadas en este Análisis</h4>
                                    <ul className="space-y-2">
                                        {analysisResult.citedSources.map((source, idx) => (
                                            <li key={`${source.id}-${idx}`} className="p-3 bg-white border border-[#e9e3d9] rounded-md shadow-sm">
                                                <div className="flex items-center">
                                                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold mr-2 ${source.type === 'article' ? 'bg-teal-100 text-teal-800' : 'bg-blue-100 text-blue-800'}`}>
                                                        {source.type === 'article' ? 'Prensa' : source.type === 'paper' ? 'Paper' : 'Capítulo'}
                                                    </span>
                                                    <span className="font-medium text-[#3d352a]">{source.title}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-[#6f614e] opacity-60">
                                {isLoading ? (
                                    <>
                                        <LoadingSpinner className="w-16 h-16 text-purple-600 mb-4" />
                                        <p className="text-xl font-medium">La IA está cruzando sus fuentes...</p>
                                    </>
                                ) : (
                                    <>
                                        <BriefcaseIcon className="w-24 h-24 mb-4" />
                                        <p className="text-xl font-medium">Configure los parámetros a la izquierda para generar un análisis.</p>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default CrossAnalysisDashboard;
