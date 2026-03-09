
import React from 'react';
import { XMarkIcon } from './icons';
import MarkdownRenderer from './MarkdownRenderer';

interface ConsensusModalProps {
    isVisible: boolean;
    onClose: () => void;
    results: { topic: string; consensus: string; dissent: string }[] | null;
    isLoading: boolean;
}

export const ConsensusModal: React.FC<ConsensusModalProps> = ({ isVisible, onClose, results, isLoading }) => {
    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-teal-600 text-white rounded-t-xl">
                    <h2 className="text-xl font-bold">Detector de Consenso y Disenso</h2>
                    <button onClick={onClose} className="p-1 hover:bg-teal-700 rounded-full transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto flex-grow">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mb-4"></div>
                            <p className="text-teal-800 font-medium">Analizando debates historiográficos...</p>
                        </div>
                    ) : results ? (
                        <div className="space-y-8">
                            {results.map((r, i) => (
                                <div key={i} className="border border-teal-100 rounded-lg overflow-hidden shadow-sm">
                                    <div className="bg-teal-50 p-3 border-b border-teal-100">
                                        <h3 className="font-bold text-teal-900 text-lg">{r.topic}</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-teal-100">
                                        <div className="p-4 bg-green-50/30">
                                            <h4 className="text-sm font-bold text-green-800 uppercase mb-2">Consenso</h4>
                                            <p className="text-sm text-gray-800 leading-relaxed">{r.consensus}</p>
                                        </div>
                                        <div className="p-4 bg-amber-50/30">
                                            <h4 className="text-sm font-bold text-amber-800 uppercase mb-2">Disenso / Alternativas</h4>
                                            <p className="text-sm text-gray-800 leading-relaxed">{r.dissent}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500">No hay resultados disponibles.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

interface MatrixModalProps {
    isVisible: boolean;
    onClose: () => void;
    results: { paperTitle: string; debates: { debate: string; position: string }[] }[] | null;
    isLoading: boolean;
}

export const MatrixModal: React.FC<MatrixModalProps> = ({ isVisible, onClose, results, isLoading }) => {
    if (!isVisible) return null;

    const allDebates = results ? Array.from(new Set(results.flatMap(r => r.debates.map(d => d.debate)))) : [];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-indigo-600 text-white rounded-t-xl">
                    <h2 className="text-xl font-bold">Matriz de Debates Historiográficos</h2>
                    <button onClick={onClose} className="p-1 hover:bg-indigo-700 rounded-full transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto flex-grow">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                            <p className="text-indigo-800 font-medium">Generando matriz comparativa...</p>
                        </div>
                    ) : results ? (
                        <div className="overflow-x-auto border rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10">Paper / Debate</th>
                                        {allDebates.map((debate, i) => (
                                            <th key={i} className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[200px]">{debate}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {results.map((row, i) => (
                                        <tr key={i} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-bold text-gray-900 sticky left-0 bg-white z-10 border-r">{row.paperTitle}</td>
                                            {allDebates.map((debate, j) => {
                                                const pos = row.debates.find(d => d.debate === debate)?.position || '-';
                                                return (
                                                    <td key={j} className="px-6 py-4 text-sm text-gray-600 leading-relaxed italic">{pos}</td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-center text-gray-500">No hay resultados disponibles.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

interface SynthesisModalProps {
    isVisible: boolean;
    onClose: () => void;
    result: string | null;
    isLoading: boolean;
}

export const SynthesisModal: React.FC<SynthesisModalProps> = ({ isVisible, onClose, result, isLoading }) => {
    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-purple-600 text-white rounded-t-xl">
                    <h2 className="text-xl font-bold">Síntesis Multi-Fuente</h2>
                    <button onClick={onClose} className="p-1 hover:bg-purple-700 rounded-full transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-8 overflow-y-auto flex-grow">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                            <p className="text-purple-800 font-medium">Sintetizando información...</p>
                        </div>
                    ) : result ? (
                        <div className="prose prose-indigo max-w-none">
                            <MarkdownRenderer content={result} />
                        </div>
                    ) : (
                        <p className="text-center text-gray-500">No hay resultados disponibles.</p>
                    )}
                </div>
                <div className="p-4 border-t bg-gray-50 flex justify-end rounded-b-xl">
                    <button onClick={onClose} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

interface SynthesisNotesModalProps {
    isVisible: boolean;
    onClose: () => void;
    result: { synthesis: string; keyThemes: string[]; connections: string[]; suggestedNextSteps: string[] } | null;
    isLoading: boolean;
}

export const SynthesisNotesModal: React.FC<SynthesisNotesModalProps> = ({ isVisible, onClose, result, isLoading }) => {
    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-indigo-600 text-white rounded-t-xl">
                    <h2 className="text-xl font-bold">Síntesis de Notas de Investigación</h2>
                    <button onClick={onClose} className="p-1 hover:bg-indigo-700 rounded-full transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto flex-grow">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                            <p className="text-indigo-800 font-medium">Sintetizando notas...</p>
                        </div>
                    ) : result ? (
                        <div className="space-y-6">
                            <section>
                                <h3 className="text-lg font-bold text-indigo-900 mb-2">Síntesis</h3>
                                <p className="text-gray-800 leading-relaxed">{result.synthesis}</p>
                            </section>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <section>
                                    <h3 className="text-lg font-bold text-indigo-900 mb-2">Temas Clave</h3>
                                    <ul className="list-disc list-inside text-gray-700">
                                        {result.keyThemes.map((t, i) => <li key={i}>{t}</li>)}
                                    </ul>
                                </section>
                                <section>
                                    <h3 className="text-lg font-bold text-indigo-900 mb-2">Conexiones</h3>
                                    <ul className="list-disc list-inside text-gray-700">
                                        {result.connections.map((c, i) => <li key={i}>{c}</li>)}
                                    </ul>
                                </section>
                            </div>
                            <section>
                                <h3 className="text-lg font-bold text-indigo-900 mb-2">Siguientes Pasos</h3>
                                <ul className="list-decimal list-inside text-gray-700">
                                    {result.suggestedNextSteps.map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                            </section>
                        </div>
                    ) : (
                        <p className="text-center text-gray-500">No hay resultados disponibles.</p>
                    )}
                </div>
            </div>
        </div>
    );
};
