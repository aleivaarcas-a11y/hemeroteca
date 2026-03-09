import React, { useState, useCallback, useEffect } from 'react';
import { Article, Paper, ResearchQuestion } from '../types';
import { generateResearchQuestions } from '../services/geminiService';
import { researchQuestionsToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';
import { SparklesIcon, LightBulbIcon, LoadingSpinner, DownloadIcon } from './icons';

interface ResearchQuestionsModalProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
  papers: Paper[];
}

const ResearchQuestionsModal: React.FC<ResearchQuestionsModalProps> = ({ isVisible, onClose, articles, papers }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ResearchQuestion[]>([]);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generatedQuestions = await generateResearchQuestions(
        articles.filter(a => !a.isDeleted),
        papers.filter(p => !p.isDeleted)
      );
      setQuestions(generatedQuestions);
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al generar las preguntas.");
    } finally {
      setIsLoading(false);
    }
  }, [articles, papers]);

  // Auto-generate on first open if empty
  useEffect(() => {
    if (isVisible && questions.length === 0 && !isLoading && !error) {
      handleGenerate();
    }
  }, [isVisible, questions.length, isLoading, error, handleGenerate]);

  const handleExportObsidian = () => {
    if (questions.length === 0) return;
    const obsidianContent = researchQuestionsToObsidian(questions);
    downloadObsidianNote(obsidianContent, `Preguntas_Investigacion_${new Date().toISOString().split('T')[0]}`);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <LightBulbIcon className="w-7 h-7 text-amber-600" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Generador de Preguntas de Investigación</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto space-y-6">
          <div className="p-4 border border-amber-500/30 bg-amber-50/50 rounded-lg flex justify-between items-center">
            <p className="text-sm text-amber-800 flex-1 mr-4">
              La IA analizará su base de datos de artículos y papers para sugerir nuevas preguntas de investigación y los factores clave que debería explorar para responderlas.
            </p>
            <div className="flex space-x-2">
                <button 
                    onClick={handleExportObsidian}
                    disabled={isLoading || questions.length === 0}
                    className="flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                    title="Exportar a Obsidian"
                >
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Exportar
                </button>
                <button 
                    onClick={handleGenerate} 
                    disabled={isLoading} 
                    className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400"
                >
                    {isLoading ? <LoadingSpinner className="w-5 h-5 mr-2" /> : <SparklesIcon className="w-5 h-5 mr-2" />}
                    {isLoading ? 'Generando...' : 'Regenerar Preguntas'}
                </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          {isLoading && questions.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
                <LoadingSpinner className="w-10 h-10 text-amber-600 mb-4" />
                <p className="text-[#6f614e]">Analizando la base de datos y formulando preguntas...</p>
            </div>
          )}

          {!isLoading && questions.length > 0 && (
            <div className="space-y-6">
              {questions.map((q, index) => (
                <div key={index} className="bg-white p-5 rounded-lg shadow-sm border border-[#e9e3d9]">
                  <h3 className="text-lg font-bold text-[#3d352a] mb-3 flex items-start">
                    <span className="text-amber-600 mr-2">{index + 1}.</span>
                    {q.question}
                  </h3>
                  <div className="ml-6">
                    <h4 className="text-sm font-semibold text-[#6f614e] mb-2">Factores a investigar:</h4>
                    <ul className="list-disc pl-5 space-y-1">
                      {q.factors.map((factor, fIndex) => (
                        <li key={fIndex} className="text-[#3d352a] text-sm">{factor}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ResearchQuestionsModal;
