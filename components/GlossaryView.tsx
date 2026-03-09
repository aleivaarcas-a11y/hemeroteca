import React, { useMemo, useState } from 'react';
import { Article } from '../types';
import { TagIcon, ClipboardCopyIcon, ClipboardCheckIcon } from './icons';

interface GlossaryViewProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
}

interface GlossaryTerm {
  normalized: string;
  variants: { term: string; count: number }[];
  totalCount: number;
}

const GlossaryView: React.FC<GlossaryViewProps> = ({ isVisible, onClose, articles }) => {
    const [copiedTerm, setCopiedTerm] = useState<string | null>(null);

    const glossaryData = useMemo<GlossaryTerm[]>(() => {
        const termMap = new Map<string, { variants: Map<string, number>; totalCount: number }>();

        articles.forEach(article => {
            (article.busquedasSugeridas || []).forEach(suggestion => {
                const { terminoNormalizado, terminoEpocaOCR } = suggestion;
                if (!terminoNormalizado || !terminoEpocaOCR) return;

                if (!termMap.has(terminoNormalizado)) {
                    termMap.set(terminoNormalizado, { variants: new Map(), totalCount: 0 });
                }

                const entry = termMap.get(terminoNormalizado)!;
                entry.totalCount += 1;
                entry.variants.set(terminoEpocaOCR, (entry.variants.get(terminoEpocaOCR) || 0) + 1);
            });
        });

        const sortedGlossary = Array.from(termMap.entries()).map(([normalized, data]) => ({
            normalized,
            variants: Array.from(data.variants.entries()).map(([term, count]) => ({ term, count })),
            totalCount: data.totalCount
        }));

        return sortedGlossary.sort((a, b) => b.totalCount - a.totalCount);
    }, [articles]);

    const handleCopy = (term: string) => {
        navigator.clipboard.writeText(term).then(() => {
            setCopiedTerm(term);
            setTimeout(() => setCopiedTerm(null), 2000);
        });
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                    <div className="flex items-center">
                        <TagIcon className="w-7 h-7 text-[#5a4e3e]" />
                        <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Glosario de Términos de Búsqueda</h2>
                    </div>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>
                <main className="flex-grow p-6 lg:p-8 overflow-y-auto">
                    {glossaryData.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500">
                                <thead className="text-xs text-[#5a4e3e] uppercase bg-[#e9e3d9]">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Término Normalizado</th>
                                        <th scope="col" className="px-6 py-3">Variantes de Época / OCR</th>
                                        <th scope="col" className="px-6 py-3 text-center">Recuento Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {glossaryData.map((item) => (
                                        <tr key={item.normalized} className="bg-white border-b border-[#e9e3d9] hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">{item.normalized}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col space-y-1">
                                                    {item.variants.map((variant, i) => (
                                                        <div key={i} className="flex items-center justify-between">
                                                            <span className="font-mono text-xs bg-gray-100 p-1 rounded">{variant.term}</span>
                                                            <button onClick={() => handleCopy(variant.term)} title={`Copiar "${variant.term}"`} className="ml-2 p-1 text-gray-400 hover:text-gray-700">
                                                                {copiedTerm === variant.term ? <ClipboardCheckIcon className="w-4 h-4 text-green-600" /> : <ClipboardCopyIcon className="w-4 h-4" />}
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center text-lg font-bold text-teal-600">{item.totalCount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-center text-[#6f614e]">No hay términos de búsqueda sugeridos en los artículos actuales.</p>
                    )}
                </main>
            </div>
        </div>
    );
};

export default GlossaryView;
