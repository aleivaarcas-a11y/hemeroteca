import React, { useState, useCallback, useEffect } from 'react';
import { Article } from '../types';
import { generateComparativeAnalysis } from '../services/geminiService';
import { SparklesIcon, CompareIcon, ClipboardCopyIcon, ClipboardCheckIcon, DownloadIcon } from './icons';
import { comparativeAnalysisToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';

interface ComparativeAnalysisModalProps {
  articles: [Article, Article];
  onClose: () => void;
}

interface AnalysisResult {
    comparisonSummary: string;
    toneComparison: string;
    bodyRepresentationComparison: string;
    keyDifferences: string[];
    keySimilarities: string[];
}

const AnalysisSection: React.FC<{ title: string; content: string | string[] }> = ({ title, content }) => (
    <div>
        <h4 className="font-semibold text-lg text-teal-800 mb-2">{title}</h4>
        {Array.isArray(content) ? (
            <ul className="list-disc pl-5 space-y-1 text-[#3d352a]">
                {content.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
        ) : (
            <p className="text-[#3d352a] leading-relaxed whitespace-pre-wrap">{content}</p>
        )}
    </div>
);

const ComparativeAnalysisModal: React.FC<ComparativeAnalysisModalProps> = ({ articles, onClose }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const generateAnalysis = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const analysis = await generateComparativeAnalysis(articles[0], articles[1]);
            setResult(analysis);
        } catch (err: any) {
            setError(err.message || 'Ocurrió un error desconocido.');
        } finally {
            setIsLoading(false);
        }
    }, [articles]);

    useEffect(() => {
        generateAnalysis();
    }, [generateAnalysis]);

    const copyToClipboard = useCallback(() => {
        if (!result) return;
        let textToCopy = `ANÁLISIS COMPARATIVO\n=======================\n\n`;
        textToCopy += `Artículos comparados:\n- ${articles[0].titulo}\n- ${articles[1].titulo}\n\n`;
        textToCopy += `RESUMEN\n--------\n${result.comparisonSummary}\n\n`;
        textToCopy += `TONO DEL DISCURSO\n------------------\n${result.toneComparison}\n\n`;
        textToCopy += `REPRESENTACIÓN CORPORAL\n------------------------\n${result.bodyRepresentationComparison}\n\n`;
        textToCopy += `DIFERENCIAS CLAVE\n-----------------\n- ${result.keyDifferences.join('\n- ')}\n\n`;
        textToCopy += `SIMILITUDES CLAVE\n------------------\n- ${result.keySimilarities.join('\n- ')}\n\n`;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    }, [result, articles]);

    const handleExportToObsidian = useCallback(() => {
        if (!result) return;
        const markdown = comparativeAnalysisToObsidian(articles, result);
        downloadObsidianNote(markdown, `Comparativa_${articles[0].id}_${articles[1].id}`);
    }, [result, articles]);

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                    <div className="flex items-center">
                       <CompareIcon className="w-7 h-7 text-teal-600" />
                       <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Análisis Comparativo</h2>
                    </div>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>
                <main className="flex-grow p-6 lg:p-8 overflow-y-auto space-y-6">
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div className="p-3 bg-white border border-[#e9e3d9] rounded">
                            <p className="font-bold truncate">{articles[0].titulo}</p>
                            <p className="text-xs text-gray-500">{articles[0].fechaPublicacion}</p>
                        </div>
                         <div className="p-3 bg-white border border-[#e9e3d9] rounded">
                            <p className="font-bold truncate">{articles[1].titulo}</p>
                            <p className="text-xs text-gray-500">{articles[1].fechaPublicacion}</p>
                        </div>
                    </div>

                    {isLoading && <div className="text-center py-10">La IA está comparando los artículos...</div>}
                    {error && <div className="text-center text-red-600 py-10">{error}</div>}
                    
                    {result && (
                        <div className="space-y-6">
                            <AnalysisSection title="Resumen Comparativo" content={result.comparisonSummary} />
                            <AnalysisSection title="Análisis del Tono" content={result.toneComparison} />
                            <AnalysisSection title="Análisis de la Representación Corporal" content={result.bodyRepresentationComparison} />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <AnalysisSection title="Diferencias Clave" content={result.keyDifferences} />
                                <AnalysisSection title="Similitudes Clave" content={result.keySimilarities} />
                            </div>
                        </div>
                    )}
                </main>
                {result && (
                     <footer className="p-4 border-t-2 border-[#d1c7b8] flex-shrink-0 flex gap-3">
                        <button onClick={copyToClipboard} className="flex-1 flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                            {isCopied ? <ClipboardCheckIcon className="w-5 h-5 mr-2 text-green-600" /> : <ClipboardCopyIcon className="w-5 h-5 mr-2" />}
                            {isCopied ? 'Copiado' : 'Copiar Análisis'}
                        </button>
                        <button 
                            onClick={handleExportToObsidian}
                            className="flex-1 flex items-center justify-center px-3 py-2 border border-[#8e7a60] rounded-md shadow-sm text-sm font-medium text-[#8e7a60] bg-white hover:bg-[#fdfaf6]"
                        >
                            <DownloadIcon className="w-4 h-4 mr-2" />
                            Exportar a Obsidian
                        </button>
                    </footer>
                )}
            </div>
        </div>
    );
};

export default ComparativeAnalysisModal;
