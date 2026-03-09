import React, { useState, useMemo } from 'react';
import { ThesisChapter, Article, Paper, PublishedThesis } from '../types';
import { BookOpenIcon, NewspaperIcon, ScienceIcon, PlusIcon, TrashIcon, ChevronDownIcon, ChevronRightIcon } from './icons';

interface ThesisIndexSidebarProps {
    chapters: ThesisChapter[];
    articles: Article[];
    papers: Paper[];
    publishedTheses: PublishedThesis[];
    selectedChapter: ThesisChapter | null;
    onSelectChapter: (chapter: ThesisChapter) => void;
    onAddChapter: () => void;
    onDeleteChapter: (id: string) => void;
    onUpdateChapter: (chapter: ThesisChapter) => void;
    
    // For Fuentes view
    selectedSource: { type: 'article' | 'paper' | 'thesis', id: string } | null;
    onSelectSource: (source: { type: 'article' | 'paper' | 'thesis', id: string }) => void;
}

const ThesisIndexSidebar: React.FC<ThesisIndexSidebarProps> = ({
    chapters,
    articles,
    papers,
    publishedTheses,
    selectedChapter,
    onSelectChapter,
    onAddChapter,
    onDeleteChapter,
    onUpdateChapter,
    selectedSource,
    onSelectSource
}) => {
    const [view, setView] = useState<'indice' | 'fuentes'>('indice');
    const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>({});
    const [expandedBlocks, setExpandedBlocks] = useState<Record<string, boolean>>({});

    const togglePart = (part: string) => setExpandedParts(prev => ({ ...prev, [part]: !prev[part] }));
    const toggleBlock = (block: string) => setExpandedBlocks(prev => ({ ...prev, [block]: !prev[block] }));

    // Group chapters by part and block
    const tree = useMemo(() => {
        const parts = new Map<string, { blocks: Map<string, ThesisChapter[]>, chapters: ThesisChapter[] }>();
        
        // Sort chapters by order
        const sortedChapters = [...chapters].sort((a, b) => (a.order || 0) - (b.order || 0));

        sortedChapters.forEach(chapter => {
            const partName = chapter.part || 'Sin Parte';
            const blockName = chapter.block || '';

            if (!parts.has(partName)) {
                parts.set(partName, { blocks: new Map(), chapters: [] });
            }

            const part = parts.get(partName)!;

            if (blockName) {
                if (!part.blocks.has(blockName)) {
                    part.blocks.set(blockName, []);
                }
                part.blocks.get(blockName)!.push(chapter);
            } else {
                part.chapters.push(chapter);
            }
        });

        return parts;
    }, [chapters]);

    return (
        <div className="flex flex-col h-full bg-[#fdfaf6]">
            <div className="p-3 border-b border-[#e9e3d9] bg-white flex flex-col gap-2">
                <h2 className="text-lg font-bold text-[#3d352a] flex items-center">
                    <BookOpenIcon className="w-4 h-4 mr-1.5 text-[#8e7a60]" />
                    Índice de Tesis
                </h2>
                <div className="flex bg-[#f5f1eb] p-1 rounded-md">
                    <button 
                        onClick={() => setView('indice')}
                        className={`flex-1 py-1 text-[11px] font-bold rounded transition-colors ${view === 'indice' ? 'bg-white shadow-sm text-[#3d352a]' : 'text-[#6f614e] hover:bg-[#e9e3d9]'}`}
                    >
                        Vista Índice
                    </button>
                    <button 
                        onClick={() => setView('fuentes')}
                        className={`flex-1 py-1 text-[11px] font-bold rounded transition-colors ${view === 'fuentes' ? 'bg-white shadow-sm text-[#3d352a]' : 'text-[#6f614e] hover:bg-[#e9e3d9]'}`}
                    >
                        Vista Fuentes
                    </button>
                </div>
            </div>

            <div className="flex-grow overflow-y-auto">
                {view === 'indice' ? (
                    <div className="p-2">
                        {Array.from(tree.entries()).map(([partName, partData]) => (
                            <div key={partName} className="mb-1">
                                <div 
                                    className="flex items-center justify-between p-1.5 hover:bg-[#e9e3d9] rounded cursor-pointer group"
                                    onClick={() => togglePart(partName)}
                                >
                                    <div className="flex items-center">
                                        {expandedParts[partName] === false ? <ChevronRightIcon className="w-3.5 h-3.5 mr-1 text-gray-400" /> : <ChevronDownIcon className="w-3.5 h-3.5 mr-1 text-gray-400" />}
                                        <span className="font-bold text-xs text-[#3d352a] uppercase tracking-wider">{partName}</span>
                                    </div>
                                </div>
                                
                                {expandedParts[partName] !== false && (
                                    <div className="ml-3 pl-1.5 border-l border-[#e9e3d9] mt-0.5 space-y-0.5">
                                        {/* Blocks */}
                                        {Array.from(partData.blocks.entries()).map(([blockName, blockChapters]) => (
                                            <div key={blockName} className="mb-0.5">
                                                <div 
                                                    className="flex items-center justify-between p-1 hover:bg-[#e9e3d9] rounded cursor-pointer group"
                                                    onClick={() => toggleBlock(blockName)}
                                                >
                                                    <div className="flex items-center">
                                                        {expandedBlocks[blockName] === false ? <ChevronRightIcon className="w-3 h-3 mr-1 text-gray-400" /> : <ChevronDownIcon className="w-3 h-3 mr-1 text-gray-400" />}
                                                        <span className="font-semibold text-[11px] text-[#5a4e3e]">{blockName}</span>
                                                    </div>
                                                </div>
                                                {expandedBlocks[blockName] !== false && (
                                                    <div className="ml-3 pl-1.5 border-l border-[#e9e3d9] mt-0.5 space-y-0.5">
                                                        {blockChapters.map(chapter => (
                                                            <div 
                                                                key={chapter.id}
                                                                onClick={() => onSelectChapter(chapter)}
                                                                className={`p-1.5 rounded cursor-pointer text-[11px] flex items-center justify-between group ${selectedChapter?.id === chapter.id ? 'bg-purple-100 text-purple-900 font-medium' : 'hover:bg-gray-100 text-gray-700'}`}
                                                            >
                                                                <span className="truncate pr-2">{chapter.title}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        
                                        {/* Chapters without blocks */}
                                        {partData.chapters.map(chapter => (
                                            <div 
                                                key={chapter.id}
                                                onClick={() => onSelectChapter(chapter)}
                                                className={`p-1.5 rounded cursor-pointer text-[11px] flex items-center justify-between group ${selectedChapter?.id === chapter.id ? 'bg-purple-100 text-purple-900 font-medium' : 'hover:bg-gray-100 text-gray-700'}`}
                                            >
                                                <span className="truncate pr-2">{chapter.title}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-2 space-y-0.5">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1">Prensa Histórica ({articles.length})</div>
                        {articles.map(article => (
                            <div 
                                key={article.id}
                                onClick={() => onSelectSource({ type: 'article', id: article.id })}
                                className={`p-1.5 rounded cursor-pointer text-[11px] flex items-center ${selectedSource?.id === article.id ? 'bg-teal-100 text-teal-900 font-medium' : 'hover:bg-gray-100 text-gray-700'}`}
                            >
                                <NewspaperIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 text-teal-600" />
                                <span className="truncate">{article.titulo}</span>
                            </div>
                        ))}
                        
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1 mt-2">Papers Científicos ({papers.length})</div>
                        {papers.map(paper => (
                            <div 
                                key={paper.id}
                                onClick={() => onSelectSource({ type: 'paper', id: paper.id })}
                                className={`p-1.5 rounded cursor-pointer text-[11px] flex items-center ${selectedSource?.id === paper.id ? 'bg-blue-100 text-blue-900 font-medium' : 'hover:bg-gray-100 text-gray-700'}`}
                            >
                                <ScienceIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 text-blue-600" />
                                <span className="truncate">{paper.title}</span>
                            </div>
                        ))}

                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1 mt-2">Tesis Publicadas ({publishedTheses.length})</div>
                        {publishedTheses.map(thesis => (
                            <div 
                                key={thesis.id}
                                onClick={() => onSelectSource({ type: 'thesis', id: thesis.id })}
                                className={`p-1.5 rounded cursor-pointer text-[11px] flex items-center ${selectedSource?.id === thesis.id ? 'bg-amber-100 text-amber-900 font-medium' : 'hover:bg-gray-100 text-gray-700'}`}
                            >
                                <BookOpenIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 text-amber-600" />
                                <span className="truncate">{thesis.title}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {view === 'indice' && (
                <div className="p-3 border-t border-[#e9e3d9] bg-white">
                    <button 
                        onClick={onAddChapter}
                        className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-xs font-medium"
                    >
                        <PlusIcon className="w-3.5 h-3.5" />
                        <span>Añadir Capítulo</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default ThesisIndexSidebar;
