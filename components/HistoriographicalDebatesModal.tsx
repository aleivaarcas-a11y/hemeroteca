import React, { useState } from 'react';
import { Paper } from '../types';
import { generateHistoriographicalDebates } from '../services/geminiService';
import MarkdownRenderer from './MarkdownRenderer';
import { SparklesIcon, LoadingSpinner, XMarkIcon } from './icons';

interface HistoriographicalDebatesModalProps {
    isVisible: boolean;
    onClose: () => void;
    papers: Paper[];
}

const HistoriographicalDebatesModal: React.FC<HistoriographicalDebatesModalProps> = ({ isVisible, onClose, papers }) => {
    const [debates, setDebates] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (papers.length < 2) {
            setError("Se necesitan al menos 2 papers en la base de datos para buscar debates.");
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const result = await generateHistoriographicalDebates(papers);
            setDebates(result);
        } catch (err: any) {
            setError(err.message || "Error al generar los debates.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-4xl h-[85vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center bg-white">
                    <div className="flex items-center">
                        <SparklesIcon className="w-7 h-7 text-purple-600" />
                        <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Detector de Debates Historiográficos</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </header>

                <main className="flex-grow p-6 overflow-y-auto">
                    {!debates && !isLoading && !error && (
                        <div className="text-center py-12">
                            <SparklesIcon className="w-16 h-16 text-purple-200 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">Cruzar Fuentes Académicas</h3>
                            <p className="text-gray-500 max-w-md mx-auto mb-6">
                                La IA leerá todos tus Papers guardados ({papers.length} en total) y buscará explícitamente dónde los autores se contradicen, qué escuelas de pensamiento existen y cuáles son los debates abiertos.
                            </p>
                            <button 
                                onClick={handleGenerate}
                                className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors shadow-md flex items-center mx-auto"
                            >
                                <SparklesIcon className="w-5 h-5 mr-2" />
                                Detectar Debates
                            </button>
                        </div>
                    )}

                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full space-y-4">
                            <LoadingSpinner className="w-12 h-12 text-purple-600" />
                            <p className="text-gray-600 font-medium animate-pulse">Analizando {papers.length} papers y buscando contradicciones...</p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
                            <p className="font-bold">Error:</p>
                            <p>{error}</p>
                            <button onClick={() => setError(null)} className="mt-2 text-sm underline">Volver</button>
                        </div>
                    )}

                    {debates && !isLoading && (
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <div className="prose prose-purple max-w-none">
                                <MarkdownRenderer content={debates} />
                            </div>
                            <div className="mt-8 pt-4 border-t border-gray-200 flex justify-end">
                                <button 
                                    onClick={handleGenerate}
                                    className="text-purple-600 hover:text-purple-800 font-medium text-sm flex items-center"
                                >
                                    <SparklesIcon className="w-4 h-4 mr-1" />
                                    Regenerar Análisis
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default HistoriographicalDebatesModal;
