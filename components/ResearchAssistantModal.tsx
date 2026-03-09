import React, { useState, useCallback } from 'react';
import { Article, Paper, ThesisChapter } from '../types';
import { generateHistoriographicalReview } from '../services/geminiService';
import { BeakerIcon, SparklesIcon } from './icons';

interface ResearchAssistantModalProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
  papers: Paper[];
  chapters: ThesisChapter[];
}

interface AnalysisResult {
    primarySourceSynthesis: string;
    academicDebateReview: string;
    thesisConnection: string;
    newResearchQuestions: string[];
}

const ResearchAssistantModal: React.FC<ResearchAssistantModalProps> = ({ isVisible, onClose, articles, papers, chapters }) => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!topic) {
        setError("Por favor, introduzca un tema de investigación.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysis = await generateHistoriographicalReview(topic, articles, papers, chapters);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error desconocido.');
    } finally {
      setIsLoading(false);
    }
  }, [topic, articles, papers, chapters]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <BeakerIcon className="w-7 h-7 text-purple-600" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Asistente de Investigación AI</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto space-y-6">
            <div className="p-4 border border-purple-500/30 bg-purple-50/50 rounded-lg">
                <h3 className="font-semibold text-purple-800">¿Sobre qué quiere investigar?</h3>
                <p className="text-sm text-purple-700 mt-1 mb-3">
                    Plantee un tema, pregunta o hipótesis. La IA analizará todas sus fuentes para generar un informe historiográfico.
                </p>
                <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md"
                    placeholder="Ej: La influencia de la moralidad católica en la práctica del montañismo femenino..."
                />
                <button 
                    onClick={handleGenerate} 
                    disabled={isLoading || !topic}
                    className="mt-3 w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400"
                >
                    <SparklesIcon className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Generando Informe...' : 'Generar Informe Historiográfico'}
                </button>
                {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            </div>

            {result && (
                <div className="space-y-6">
                    <ReportSection title="Síntesis de Fuentes Primarias (Prensa)">
                        <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: result.primarySourceSynthesis.replace(/\n/g, '<br/>') }} />
                    </ReportSection>
                    <ReportSection title="Revisión del Debate Académico (Papers)">
                         <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: result.academicDebateReview.replace(/\n/g, '<br/>') }} />
                    </ReportSection>
                    <ReportSection title="Conexión con su Tesis (Borradores)">
                         <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: result.thesisConnection.replace(/\n/g, '<br/>') }} />
                    </ReportSection>
                     <ReportSection title="Nuevas Preguntas de Investigación">
                        <ul className="list-disc pl-5 space-y-2">
                            {result.newResearchQuestions.map((q, i) => <li key={i}>{q}</li>)}
                        </ul>
                    </ReportSection>
                </div>
            )}
        </main>
      </div>
    </div>
  );
};

const ReportSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="p-4 bg-white border border-[#e9e3d9] rounded-md shadow-sm">
        <h3 className="text-lg font-semibold text-[#5a4e3e] mb-3">{title}</h3>
        <div className="text-[#3d352a] leading-relaxed">
            {children}
        </div>
    </div>
);


export default ResearchAssistantModal;