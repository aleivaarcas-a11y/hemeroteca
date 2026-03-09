import React from 'react';
import { LightBulbIcon } from './icons';

interface CoverageAnalysisModalProps {
  isVisible: boolean;
  onClose: () => void;
  analysis: { strengths: string[], gaps: string[], suggestions: string[] } | null;
  isLoading: boolean;
  error: string | null;
}

const Section: React.FC<{ title: string; items: string[] | undefined, iconColorClass: string }> = ({ title, items, iconColorClass }) => (
    <div>
        <h3 className={`font-semibold text-lg mb-2 flex items-center ${iconColorClass}`}>
             <LightBulbIcon className="w-5 h-5 mr-2"/>
            {title}
        </h3>
        {items && items.length > 0 ? (
            <ul className="list-disc pl-6 space-y-2 text-sm text-[#3d352a]">
                {items.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
        ) : (
            <p className="text-sm text-gray-500 italic">No se encontraron elementos para esta sección.</p>
        )}
    </div>
);


const CoverageAnalysisModal: React.FC<CoverageAnalysisModalProps> = ({ isVisible, onClose, analysis, isLoading, error }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-2xl rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <LightBulbIcon className="w-7 h-7 text-amber-500" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Análisis de Cobertura</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto">
          {isLoading && <p className="text-center">Analizando su base de datos...</p>}
          {error && <p className="text-center text-red-600">{error}</p>}
          {analysis && (
            <div className="space-y-6">
                <p className="text-sm text-center bg-amber-50 p-3 rounded-md border border-amber-200">Este es un análisis estratégico de su colección de fuentes para ayudarle a identificar oportunidades de investigación.</p>
                <Section title="Puntos Fuertes" items={analysis.strengths} iconColorClass="text-green-600" />
                <Section title="Lagunas y Puntos Ciegos" items={analysis.gaps} iconColorClass="text-red-600" />
                <Section title="Sugerencias de Investigación" items={analysis.suggestions} iconColorClass="text-blue-600" />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CoverageAnalysisModal;