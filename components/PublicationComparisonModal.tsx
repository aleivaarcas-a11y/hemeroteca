import React, { useState, useEffect, useCallback } from 'react';
import { Publication, Article } from '../types';
import { generatePublicationComparison } from '../services/geminiService';
import { CompareIcon, LoadingSpinner } from './icons';
import MarkdownRenderer from './MarkdownRenderer';

interface PublicationComparisonModalProps {
  isVisible: boolean;
  onClose: () => void;
  publications: [Publication, Publication];
  articles: Article[];
}

const PublicationComparisonModal: React.FC<PublicationComparisonModalProps> = ({ isVisible, onClose, publications, articles }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ comparisonReport: string } | null>(null);

  const generateComparison = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [pub1, pub2] = publications;
      const pub1Articles = articles.filter(a => a.publicationId === pub1.id);
      const pub2Articles = articles.filter(a => a.publicationId === pub2.id);

      const comparison = await generatePublicationComparison(
        { name: pub1.nombre, articles: pub1Articles },
        { name: pub2.nombre, articles: pub2Articles }
      );
      setResult(comparison);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error desconocido.');
    } finally {
      setIsLoading(false);
    }
  }, [publications, articles]);

  useEffect(() => {
    if (isVisible) {
      generateComparison();
    }
  }, [isVisible, generateComparison]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <CompareIcon className="w-7 h-7 text-purple-600" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Análisis Comparativo de Publicaciones</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold">{publications[0].nombre} <span className="text-gray-400 font-light mx-2">vs</span> {publications[1].nombre}</h3>
            <p className="text-sm text-gray-500">Análisis basado en los artículos de su base de datos.</p>
          </div>
          
          {isLoading && (
            <div className="flex justify-center items-center py-10">
              <LoadingSpinner className="w-8 h-8 text-purple-600" />
              <p className="ml-4">La IA está comparando las líneas editoriales...</p>
            </div>
          )}
          
          {error && <p className="text-center text-red-600 py-10">{error}</p>}
          
          {result && (
            <div className="p-4 bg-white border border-[#e9e3d9] rounded-md shadow-sm">
                <MarkdownRenderer content={result.comparisonReport} className="prose prose-sm max-w-none text-[#3d352a] leading-relaxed" />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default PublicationComparisonModal;