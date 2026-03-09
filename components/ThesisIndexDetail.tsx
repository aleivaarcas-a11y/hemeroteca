import React, { useState } from 'react';
import { ThesisChapter, Article, Paper, PublishedThesis } from '../types';
import { BookOpenIcon, NewspaperIcon, ScienceIcon, TrashIcon, LinkIcon, SaveIcon, ChevronRightIcon, XMarkIcon, PlusIcon } from './icons';

interface ThesisIndexDetailProps {
    // If a chapter is selected
    chapter?: ThesisChapter | null;
    onUpdateChapter?: (chapter: ThesisChapter) => void;
    onDeleteChapter?: (id: string) => void;
    
    // If a source is selected
    source?: { type: 'article' | 'paper' | 'thesis', id: string } | null;
    articles: Article[];
    papers: Paper[];
    publishedTheses: PublishedThesis[];
    chapters: ThesisChapter[];
    
    // Linking
    onLinkSourceToChapter?: (sourceType: 'article' | 'paper' | 'thesis', sourceId: string, chapterId: string) => void;
    onUnlinkSourceFromChapter?: (sourceType: 'article' | 'paper' | 'thesis', sourceId: string, chapterId: string) => void;
    
    // AI Suggestions
    onFindRelatedContent?: (source: ThesisChapter) => void;
    isFindingRelated?: boolean;
    onAnalyzeChapter?: (chapterId: string) => void;
    isAnalyzingChapter?: boolean;
}

const ThesisIndexDetail: React.FC<ThesisIndexDetailProps> = ({
    chapter,
    onUpdateChapter,
    onDeleteChapter,
    source,
    articles,
    papers,
    publishedTheses,
    chapters,
    onLinkSourceToChapter,
    onUnlinkSourceFromChapter,
    onFindRelatedContent,
    isFindingRelated,
    onAnalyzeChapter,
    isAnalyzingChapter
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editPart, setEditPart] = useState('');
    const [editBlock, setEditBlock] = useState('');
    const [editNotes, setEditNotes] = useState('');
    const [isLinkingSource, setIsLinkingSource] = useState(false);
    const [sourceSearchTerm, setSourceSearchTerm] = useState('');

    // Handle Chapter View
    if (chapter) {
        const linkedArticles = articles.filter(a => chapter.linkedArticles?.some(la => la.id === a.id));
        const linkedPapers = papers.filter(p => chapter.linkedPapers?.some(lp => lp.id === p.id));
        const linkedTheses = publishedTheses.filter(t => chapter.linkedTheses?.some(lt => lt.id === t.id));

        const availableArticles = articles.filter(a => !chapter.linkedArticles?.some(la => la.id === a.id));
        const availablePapers = papers.filter(p => !chapter.linkedPapers?.some(lp => lp.id === p.id));
        const availableTheses = publishedTheses.filter(t => !chapter.linkedTheses?.some(lt => lt.id === t.id));

        const filteredAvailableArticles = availableArticles.filter(a => a.titulo.toLowerCase().includes(sourceSearchTerm.toLowerCase()));
        const filteredAvailablePapers = availablePapers.filter(p => p.title.toLowerCase().includes(sourceSearchTerm.toLowerCase()));
        const filteredAvailableTheses = availableTheses.filter(t => t.title.toLowerCase().includes(sourceSearchTerm.toLowerCase()));

        const handleEdit = () => {
            setEditTitle(chapter.title);
            setEditPart(chapter.part || '');
            setEditBlock(chapter.block || '');
            setEditNotes(chapter.researcherNotes || '');
            setIsEditing(true);
        };

        const handleSave = () => {
            if (onUpdateChapter) {
                onUpdateChapter({
                    ...chapter,
                    title: editTitle,
                    part: editPart,
                    block: editBlock,
                    researcherNotes: editNotes
                });
            }
            setIsEditing(false);
        };

        return (
            <div className="flex flex-col h-full bg-white">
                <div className="p-4 border-b border-[#e9e3d9] bg-[#fdfaf6] flex justify-between items-start">
                    {isEditing ? (
                        <div className="w-full space-y-3">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Título del Capítulo</label>
                                <input 
                                    type="text" 
                                    value={editTitle} 
                                    onChange={e => setEditTitle(e.target.value)}
                                    className="w-full p-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-purple-500 outline-none"
                                />
                            </div>
                            <div className="flex gap-3">
                                <div className="flex-1">
                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Parte</label>
                                    <input 
                                        type="text" 
                                        value={editPart} 
                                        onChange={e => setEditPart(e.target.value)}
                                        className="w-full p-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-purple-500 outline-none"
                                        placeholder="Ej: PARTE I — ESTADO DE LA CUESTIÓN"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Bloque (Opcional)</label>
                                    <input 
                                        type="text" 
                                        value={editBlock} 
                                        onChange={e => setEditBlock(e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                                        placeholder="Ej: Bloque A — Estado de la cuestión"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end space-x-2 mt-3">
                                <button onClick={() => setIsEditing(false)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded">Cancelar</button>
                                <button onClick={handleSave} className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center">
                                    <SaveIcon className="w-3.5 h-3.5 mr-1.5" /> Guardar
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div>
                                <div className="flex items-center space-x-1.5 text-[10px] font-bold text-purple-600 uppercase tracking-wider mb-1.5">
                                    <span>{chapter.part || 'Sin Parte'}</span>
                                    {chapter.block && (
                                        <>
                                            <ChevronRightIcon className="w-3 h-3 text-gray-400" />
                                            <span>{chapter.block}</span>
                                        </>
                                    )}
                                </div>
                                <h1 className="text-xl font-bold text-[#3d352a]">{chapter.title}</h1>
                            </div>
                            <div className="flex space-x-1">
                                <button 
                                    onClick={() => onAnalyzeChapter && onAnalyzeChapter(chapter.id)} 
                                    disabled={isAnalyzingChapter}
                                    className={`p-1.5 rounded-full transition-colors ${isAnalyzingChapter ? 'text-purple-300 bg-purple-50 cursor-not-allowed' : 'text-purple-600 hover:bg-purple-100'}`} 
                                    title="Analizar Capítulo con IA"
                                >
                                    <svg className={`w-4 h-4 ${isAnalyzingChapter ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                </button>
                                <button onClick={handleEdit} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-full transition-colors" title="Editar Capítulo">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                </button>
                                <button onClick={() => onDeleteChapter && onDeleteChapter(chapter.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition-colors" title="Eliminar Capítulo">
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex-grow overflow-y-auto p-4 flex gap-4">
                    {/* Left Column: Notes */}
                    <div className="flex-1 space-y-4">
                        <div className="bg-white border border-[#e9e3d9] rounded-lg shadow-sm p-3">
                            <h3 className="text-xs font-bold text-[#5a4e3e] uppercase tracking-wider mb-3 flex items-center">
                                <BookOpenIcon className="w-3.5 h-3.5 mr-1.5" />
                                Notas Libres del Capítulo
                            </h3>
                            {isEditing ? (
                                <textarea 
                                    value={editNotes}
                                    onChange={e => setEditNotes(e.target.value)}
                                    className="w-full h-48 p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-purple-500 outline-none resize-none"
                                    placeholder="Escribe aquí tus notas, ideas, o borradores para este capítulo..."
                                />
                            ) : (
                                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap text-sm">
                                    {chapter.researcherNotes || <span className="text-gray-400 italic">No hay notas para este capítulo. Haz clic en editar para añadir notas.</span>}
                                </div>
                            )}
                        </div>

                        {chapter.aiSuggestions && (
                            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-lg shadow-sm p-4 mt-4">
                                <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                    Análisis del Capítulo
                                </h3>
                                
                                <div className="space-y-4">
                                    {chapter.aiSuggestions.argumentSummary && (
                                        <div>
                                            <h4 className="text-xs font-semibold text-indigo-800 mb-1">Resumen del Argumento</h4>
                                            <p className="text-sm text-gray-700 leading-relaxed">{chapter.aiSuggestions.argumentSummary}</p>
                                        </div>
                                    )}
                                    
                                    {chapter.aiSuggestions.structuralFeedback && (
                                        <div>
                                            <h4 className="text-xs font-semibold text-indigo-800 mb-1">Feedback Estructural</h4>
                                            <p className="text-sm text-gray-700 leading-relaxed">{chapter.aiSuggestions.structuralFeedback}</p>
                                        </div>
                                    )}

                                    {chapter.aiSuggestions.themesToExpand && chapter.aiSuggestions.themesToExpand.length > 0 && (
                                        <div>
                                            <h4 className="text-xs font-semibold text-indigo-800 mb-1">Temas a Expandir</h4>
                                            <ul className="list-disc pl-4 text-sm text-gray-700 space-y-1">
                                                {chapter.aiSuggestions.themesToExpand.map((theme, i) => (
                                                    <li key={i}>{theme}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {chapter.aiSuggestions.criticalQuestions && chapter.aiSuggestions.criticalQuestions.length > 0 && (
                                        <div>
                                            <h4 className="text-xs font-semibold text-indigo-800 mb-1">Preguntas Críticas</h4>
                                            <ul className="list-disc pl-4 text-sm text-gray-700 space-y-1">
                                                {chapter.aiSuggestions.criticalQuestions.map((q, i) => (
                                                    <li key={i}>{q}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {chapter.aiSuggestions.gapsInEvidence && chapter.aiSuggestions.gapsInEvidence.length > 0 && (
                                        <div>
                                            <h4 className="text-xs font-semibold text-indigo-800 mb-1">Vacíos de Evidencia</h4>
                                            <ul className="list-disc pl-4 text-sm text-gray-700 space-y-1">
                                                {chapter.aiSuggestions.gapsInEvidence.map((gap, i) => (
                                                    <li key={i}>{gap}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Linked Sources */}
                    <div className="w-72 flex-shrink-0 space-y-4">
                        <div className="bg-white border border-[#e9e3d9] rounded-lg shadow-sm p-3">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-xs font-bold text-[#5a4e3e] uppercase tracking-wider flex items-center">
                                    <LinkIcon className="w-3.5 h-3.5 mr-1.5" />
                                    Fuentes Vinculadas
                                </h3>
                                <button
                                    onClick={() => { setIsLinkingSource(!isLinkingSource); setSourceSearchTerm(''); }}
                                    className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded font-medium transition-colors flex items-center"
                                >
                                    {isLinkingSource ? 'Cerrar' : <><PlusIcon className="w-2.5 h-2.5 mr-1" /> Añadir</>}
                                </button>
                            </div>

                            {isLinkingSource && (
                                <div className="mb-4 p-2 bg-gray-50 border border-gray-200 rounded-md">
                                    <input
                                        type="text"
                                        placeholder="Buscar fuente para vincular..."
                                        value={sourceSearchTerm}
                                        onChange={(e) => setSourceSearchTerm(e.target.value)}
                                        className="w-full p-1.5 text-[10px] border border-gray-300 rounded mb-2 focus:ring-1 focus:ring-purple-500 outline-none"
                                    />
                                    <div className="max-h-48 overflow-y-auto space-y-1">
                                        {filteredAvailableArticles.length === 0 && filteredAvailablePapers.length === 0 && filteredAvailableTheses.length === 0 && (
                                            <div className="text-[10px] text-gray-500 text-center py-2">No se encontraron fuentes.</div>
                                        )}
                                        {filteredAvailableArticles.map(article => (
                                            <div key={article.id} className="flex items-center justify-between p-1.5 hover:bg-white rounded border border-transparent hover:border-gray-200 transition-colors group">
                                                <div className="flex items-center min-w-0">
                                                    <NewspaperIcon className="w-3 h-3 text-teal-600 mr-1.5 flex-shrink-0" />
                                                    <span className="text-[10px] text-gray-700 truncate" title={article.titulo}>{article.titulo}</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        onLinkSourceToChapter && onLinkSourceToChapter('article', article.id, chapter.id);
                                                        setIsLinkingSource(false);
                                                    }}
                                                    className="ml-1 p-0.5 text-purple-600 hover:bg-purple-100 rounded opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <PlusIcon className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                        {filteredAvailablePapers.map(paper => (
                                            <div key={paper.id} className="flex items-center justify-between p-1.5 hover:bg-white rounded border border-transparent hover:border-gray-200 transition-colors group">
                                                <div className="flex items-center min-w-0">
                                                    <ScienceIcon className="w-3 h-3 text-blue-600 mr-1.5 flex-shrink-0" />
                                                    <span className="text-[10px] text-gray-700 truncate" title={paper.title}>{paper.title}</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        onLinkSourceToChapter && onLinkSourceToChapter('paper', paper.id, chapter.id);
                                                        setIsLinkingSource(false);
                                                    }}
                                                    className="ml-1 p-0.5 text-purple-600 hover:bg-purple-100 rounded opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <PlusIcon className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                        {filteredAvailableTheses.map(thesis => (
                                            <div key={thesis.id} className="flex items-center justify-between p-1.5 hover:bg-white rounded border border-transparent hover:border-gray-200 transition-colors group">
                                                <div className="flex items-center min-w-0">
                                                    <BookOpenIcon className="w-3 h-3 text-amber-600 mr-1.5 flex-shrink-0" />
                                                    <span className="text-[10px] text-gray-700 truncate" title={thesis.title}>{thesis.title}</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        onLinkSourceToChapter && onLinkSourceToChapter('thesis', thesis.id, chapter.id);
                                                        setIsLinkingSource(false);
                                                    }}
                                                    className="ml-1 p-0.5 text-purple-600 hover:bg-purple-100 rounded opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <PlusIcon className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                            <div className="space-y-3">
                                <div>
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2 flex items-center justify-between">
                                        <span>Prensa Histórica</span>
                                        <span className="bg-teal-100 text-teal-800 py-0.5 px-1.5 rounded-full text-[9px]">{linkedArticles.length}</span>
                                    </h4>
                                    {linkedArticles.length > 0 ? (
                                        <ul className="space-y-2">
                                            {linkedArticles.map(article => (
                                                <li key={article.id} className="relative bg-white border border-gray-200 rounded p-2 shadow-sm hover:shadow-md hover:border-teal-300 transition-all group">
                                                    <div className="flex items-start">
                                                        <div className="bg-teal-50 p-1 rounded mr-2 mt-0.5">
                                                            <NewspaperIcon className="w-3.5 h-3.5 text-teal-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight mb-0.5" title={article.titulo}>{article.titulo}</h5>
                                                            <div className="flex items-center text-[9px] text-gray-500 space-x-1.5">
                                                                <span className="truncate max-w-[80px]">{article.autoria?.nombre || 'Anónimo'}</span>
                                                                <span>•</span>
                                                                <span>{new Date(article.fechaPublicacion).getFullYear() || 'S/F'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => onUnlinkSourceFromChapter && onUnlinkSourceFromChapter('article', article.id, chapter.id)}
                                                        className="absolute top-1 right-1 p-0.5 bg-white rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                                                        title="Desvincular"
                                                    >
                                                        <XMarkIcon className="w-3 h-3" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="bg-gray-50 border border-dashed border-gray-300 rounded p-2 text-center">
                                            <p className="text-[10px] text-gray-500">No hay artículos vinculados.</p>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-3 border-t border-gray-100">
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2 flex items-center justify-between">
                                        <span>Papers Científicos</span>
                                        <span className="bg-blue-100 text-blue-800 py-0.5 px-1.5 rounded-full text-[9px]">{linkedPapers.length}</span>
                                    </h4>
                                    {linkedPapers.length > 0 ? (
                                        <ul className="space-y-2">
                                            {linkedPapers.map(paper => (
                                                <li key={paper.id} className="relative bg-white border border-gray-200 rounded p-2 shadow-sm hover:shadow-md hover:border-blue-300 transition-all group">
                                                    <div className="flex items-start">
                                                        <div className="bg-blue-50 p-1 rounded mr-2 mt-0.5">
                                                            <ScienceIcon className="w-3.5 h-3.5 text-blue-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight mb-0.5" title={paper.title}>{paper.title}</h5>
                                                            <div className="flex items-center text-[9px] text-gray-500 space-x-1.5">
                                                                <span className="truncate max-w-[80px]">{paper.authors[0] || 'Desconocido'} {paper.authors.length > 1 ? 'et al.' : ''}</span>
                                                                <span>•</span>
                                                                <span>{paper.publicationYear || 'S/F'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => onUnlinkSourceFromChapter && onUnlinkSourceFromChapter('paper', paper.id, chapter.id)}
                                                        className="absolute top-1 right-1 p-0.5 bg-white rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                                                        title="Desvincular"
                                                    >
                                                        <XMarkIcon className="w-3 h-3" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="bg-gray-50 border border-dashed border-gray-300 rounded p-2 text-center">
                                            <p className="text-[10px] text-gray-500">No hay papers vinculados.</p>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-3 border-t border-gray-100">
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2 flex items-center justify-between">
                                        <span>Tesis Publicadas</span>
                                        <span className="bg-amber-100 text-amber-800 py-0.5 px-1.5 rounded-full text-[9px]">{linkedTheses.length}</span>
                                    </h4>
                                    {linkedTheses.length > 0 ? (
                                        <ul className="space-y-2">
                                            {linkedTheses.map(thesis => (
                                                <li key={thesis.id} className="relative bg-white border border-gray-200 rounded p-2 shadow-sm hover:shadow-md hover:border-amber-300 transition-all group">
                                                    <div className="flex items-start">
                                                        <div className="bg-amber-50 p-1 rounded mr-2 mt-0.5">
                                                            <BookOpenIcon className="w-3.5 h-3.5 text-amber-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight mb-0.5" title={thesis.title}>{thesis.title}</h5>
                                                            <div className="flex items-center text-[9px] text-gray-500 space-x-1.5">
                                                                <span className="truncate max-w-[80px]">{thesis.author || 'Desconocido'}</span>
                                                                <span>•</span>
                                                                <span>{thesis.publicationYear || 'S/F'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => onUnlinkSourceFromChapter && onUnlinkSourceFromChapter('thesis', thesis.id, chapter.id)}
                                                        className="absolute top-1 right-1 p-0.5 bg-white rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                                                        title="Desvincular"
                                                    >
                                                        <XMarkIcon className="w-3 h-3" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="bg-gray-50 border border-dashed border-gray-300 rounded p-2 text-center">
                                            <p className="text-[10px] text-gray-500">No hay tesis vinculadas.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* AI Suggestions Section */}
                        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100 rounded-lg shadow-sm p-3">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center">
                                    <svg className="w-3.5 h-3.5 mr-1.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                    Sugerencias IA
                                </h3>
                                <button
                                    onClick={() => onFindRelatedContent && onFindRelatedContent(chapter)}
                                    disabled={isFindingRelated || !chapter.researcherNotes}
                                    className={`text-[10px] px-1.5 py-0.5 rounded font-medium transition-colors ${isFindingRelated ? 'bg-purple-200 text-purple-500 cursor-not-allowed' : !chapter.researcherNotes ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'}`}
                                    title={!chapter.researcherNotes ? "Añade notas al capítulo para obtener sugerencias" : "Buscar fuentes relacionadas"}
                                >
                                    {isFindingRelated ? 'Buscando...' : 'Buscar Fuentes'}
                                </button>
                            </div>

                            {chapter.aiRelatedContent && chapter.aiRelatedContent.length > 0 ? (
                                <div className="space-y-2">
                                    {chapter.aiRelatedContent.map((suggestion, idx) => (
                                        <div key={idx} className="bg-white p-2 rounded border border-purple-100 shadow-sm text-xs">
                                            <div className="flex items-start mb-1">
                                                {suggestion.sourceType === 'article' ? (
                                                    <NewspaperIcon className="w-3.5 h-3.5 mr-1 mt-0.5 text-teal-600 flex-shrink-0" />
                                                ) : (
                                                    <ScienceIcon className="w-3.5 h-3.5 mr-1 mt-0.5 text-blue-600 flex-shrink-0" />
                                                )}
                                                <span className="font-semibold text-gray-800 line-clamp-2 leading-tight">{suggestion.title}</span>
                                            </div>
                                            <p className="text-[10px] text-gray-600 mt-1 leading-relaxed">{suggestion.justification}</p>
                                            <div className="mt-1.5 flex justify-end">
                                                <button
                                                    onClick={() => onLinkSourceToChapter && onLinkSourceToChapter(suggestion.sourceType as 'article' | 'paper', suggestion.sourceId, chapter.id)}
                                                    className="text-[10px] font-medium text-purple-600 hover:text-purple-800 flex items-center"
                                                >
                                                    <PlusIcon className="w-2.5 h-2.5 mr-1" /> Vincular
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[10px] text-purple-700/70 italic text-center py-1.5">
                                    {!chapter.researcherNotes 
                                        ? "Escribe notas en el capítulo para que la IA pueda sugerir fuentes relevantes."
                                        : "Haz clic en 'Buscar Fuentes' para encontrar conexiones en tu hemeroteca."}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Handle Source View
    if (source) {
        const sourceData = source.type === 'article' 
            ? articles.find(a => a.id === source.id) 
            : source.type === 'paper'
                ? papers.find(p => p.id === source.id)
                : publishedTheses.find(t => t.id === source.id);

        if (!sourceData) return null;

        const title = source.type === 'article' ? (sourceData as Article).titulo : source.type === 'paper' ? (sourceData as Paper).title : (sourceData as PublishedThesis).title;
        const author = source.type === 'article' ? (sourceData as Article).autoria.nombre : source.type === 'paper' ? (sourceData as Paper).authors.join(', ') : (sourceData as PublishedThesis).author;
        const year = source.type === 'article' ? new Date((sourceData as Article).fechaPublicacion).getFullYear() : source.type === 'paper' ? (sourceData as Paper).publicationYear : (sourceData as PublishedThesis).publicationYear;
        
        // Find chapters this source is linked to
        const linkedChapters = chapters.filter(c => {
            if (source.type === 'article') {
                return c.linkedArticles?.some(la => la.id === source.id);
            } else if (source.type === 'paper') {
                return c.linkedPapers?.some(lp => lp.id === source.id);
            } else {
                return c.linkedTheses?.some(lt => lt.id === source.id);
            }
        });

        // Find chapters it's NOT linked to
        const unlinkedChapters = chapters.filter(c => !linkedChapters.some(lc => lc.id === c.id));

        return (
            <div className="flex flex-col h-full bg-white">
                <div className="p-4 border-b border-[#e9e3d9] bg-[#fdfaf6]">
                    <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                        {source.type === 'article' ? (
                            <span className="text-teal-600 flex items-center"><NewspaperIcon className="w-3.5 h-3.5 mr-1"/> Fuente Primaria (Prensa)</span>
                        ) : source.type === 'paper' ? (
                            <span className="text-blue-600 flex items-center"><ScienceIcon className="w-3.5 h-3.5 mr-1"/> Fuente Secundaria (Paper)</span>
                        ) : (
                            <span className="text-amber-600 flex items-center"><BookOpenIcon className="w-3.5 h-3.5 mr-1"/> Tesis Publicada</span>
                        )}
                    </div>
                    <h1 className="text-xl font-bold text-[#3d352a] mb-1.5">{title}</h1>
                    <div className="text-xs text-gray-600">
                        <span className="font-medium">{author}</span> • {year}
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto p-4 flex gap-4">
                    {/* Left Column: Linked Chapters */}
                    <div className="flex-1 space-y-4">
                        <div className="bg-white border border-[#e9e3d9] rounded-lg shadow-sm p-3">
                            <h3 className="text-xs font-bold text-[#5a4e3e] uppercase tracking-wider mb-3 flex items-center">
                                <LinkIcon className="w-3.5 h-3.5 mr-1.5" />
                                Vinculado a los siguientes Capítulos ({linkedChapters.length})
                            </h3>
                            
                            {linkedChapters.length > 0 ? (
                                <ul className="space-y-2">
                                    {linkedChapters.map(chapter => (
                                        <li key={chapter.id} className="flex items-center justify-between p-2 bg-purple-50 border border-purple-100 rounded group">
                                            <div>
                                                <div className="text-[10px] text-purple-600 font-bold mb-0.5">{chapter.part} {chapter.block && `> ${chapter.block}`}</div>
                                                <div className="text-xs font-medium text-gray-900">{chapter.title}</div>
                                            </div>
                                            <button 
                                                onClick={() => onUnlinkSourceFromChapter && onUnlinkSourceFromChapter(source.type, source.id, chapter.id)}
                                                className="px-2 py-1 text-[10px] text-red-600 bg-red-100 rounded hover:bg-red-200 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                Desvincular
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-center py-6 text-gray-400 italic text-sm">
                                    Esta fuente no está vinculada a ningún capítulo del índice.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Available Chapters to Link */}
                    <div className="w-72 flex-shrink-0 space-y-4">
                        <div className="bg-white border border-[#e9e3d9] rounded-lg shadow-sm p-3">
                            <h3 className="text-xs font-bold text-[#5a4e3e] uppercase tracking-wider mb-3 flex items-center">
                                <PlusIcon className="w-3.5 h-3.5 mr-1.5" />
                                Vincular a Capítulo
                            </h3>
                            
                            <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
                                {unlinkedChapters.map(chapter => (
                                    <div key={chapter.id} className="flex items-center justify-between p-1.5 hover:bg-gray-50 rounded border border-transparent hover:border-gray-200 transition-colors group">
                                        <div className="overflow-hidden">
                                            <div className="text-[9px] text-gray-500 uppercase truncate">{chapter.part}</div>
                                            <div className="text-[11px] font-medium text-gray-700 truncate" title={chapter.title}>{chapter.title}</div>
                                        </div>
                                        <button 
                                            onClick={() => onLinkSourceToChapter && onLinkSourceToChapter(source.type as 'article' | 'paper' | 'thesis', source.id, chapter.id)}
                                            className="ml-1.5 p-1 text-purple-600 hover:bg-purple-100 rounded opacity-0 group-hover:opacity-100 transition-all"
                                            title="Vincular"
                                        >
                                            <LinkIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center h-full bg-white text-gray-400">
            <div className="text-center">
                <BookOpenIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>Selecciona un capítulo o una fuente del índice para ver sus detalles.</p>
            </div>
        </div>
    );
};

export default ThesisIndexDetail;
