import React, { useState } from 'react';
import { Article, Paper } from '../types';
import { generateCoverageAnalysis } from '../services/geminiService';
import { BeakerIcon } from './icons';

interface CoverageAnalysisProps {
    articles: Article[];
    papers: Paper[];
}

export const CoverageAnalysis: React.FC<CoverageAnalysisProps> = ({ articles, papers }) => {
    const [analysis, setAnalysis] = useState<{ strengths: string[], gaps: string[], suggestions: string[] } | null>(null);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            const result = await generateCoverageAnalysis(articles, papers);
            setAnalysis(result);
        } catch (error) {
            console.error("Error generating coverage analysis:", error);
            alert("Error al generar el análisis de cobertura.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e9e3d9]">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-serif font-bold text-[#3d352a] flex items-center">
                    <BeakerIcon className="w-5 h-5 mr-2 text-indigo-600" />
                    Análisis de Cobertura (IA)
                </h3>
                <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    {loading ? 'Analizando...' : 'Generar Análisis'}
                </button>
            </div>

            {analysis && (
                <div className="space-y-6">
                    <div>
                        <h4 className="text-sm font-bold text-indigo-900 mb-2">Fortalezas</h4>
                        <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                            {analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-red-900 mb-2">Vacíos (Gaps)</h4>
                        <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                            {analysis.gaps.map((g, i) => <li key={i}>{g}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-emerald-900 mb-2">Sugerencias</h4>
                        <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                            {analysis.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};
