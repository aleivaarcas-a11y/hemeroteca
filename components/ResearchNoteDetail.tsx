
import React, { useState } from 'react';
import { ResearchNote, Article, Paper, ThesisChapter } from '../types';
import { XMarkIcon, NotebookIcon, TagIcon, BookOpenIcon, ScholarIcon, SparklesIcon, LoadingSpinner, TrashIcon, EditIcon } from './icons';
import MarkdownRenderer from './MarkdownRenderer';
import { suggestNoteIntegration } from '../services/geminiService';

interface ResearchNoteDetailProps {
  note: ResearchNote;
  articles: Article[];
  papers: Paper[];
  chapters: ThesisChapter[];
  onClose: () => void;
  onEdit: (note: ResearchNote) => void;
  onDelete: (id: string) => void;
  onUpdate: (note: ResearchNote) => void;
  onSplitScreen: (note: ResearchNote) => void;
}

const ResearchNoteDetail: React.FC<ResearchNoteDetailProps> = ({ note, articles, papers, chapters, onClose, onEdit, onDelete, onUpdate, onSplitScreen }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const getSource = () => {
    if (note.sourceType === 'none' || !note.sourceId) return null;
    if (note.sourceType === 'article') {
      return articles.find(a => a.id === note.sourceId);
    } else if (note.sourceType === 'paper') {
      return papers.find(p => p.id === note.sourceId);
    }
    return null;
  };

  const getChapter = () => {
    if (!note.chapterId) return null;
    return chapters.find(c => c.id === note.chapterId);
  };

  const source = getSource();
  const chapter = getChapter();

  const handleSuggestIntegration = async () => {
    setIsGenerating(true);
    try {
      const { suggestions, summary, relatedConnections } = await suggestNoteIntegration(note, { articles, papers, chapters });
      onUpdate({ ...note, aiIntegrationSuggestions: suggestions, aiSummary: summary, aiRelatedConnections: relatedConnections });
    } catch (error) {
      alert("Error al generar sugerencias de la IA.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-[#fdfcfb]">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-amber-50 rounded-xl">
              <NotebookIcon className="w-8 h-8 text-amber-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#3d352a]">{note.title}</h2>
              <p className="text-sm text-gray-400 font-medium uppercase tracking-widest">{note.date}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => onSplitScreen(note)}
              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Vista Pantalla Dividida"
            >
              <BookOpenIcon className="w-6 h-6" />
            </button>
            <button 
              onClick={() => onEdit(note)}
              className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
              title="Editar"
            >
              <EditIcon className="w-6 h-6" />
            </button>
            <button 
              onClick={() => onDelete(note.id)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Eliminar"
            >
              <TrashIcon className="w-6 h-6" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Reflexión / Contenido</h3>
              <div className="prose prose-lg max-w-none font-serif text-[#3d352a] leading-relaxed bg-amber-50/30 p-6 rounded-xl border border-amber-100/50 italic" dangerouslySetInnerHTML={{ __html: note.content }} />
            </section>

            <section className="bg-purple-50 rounded-2xl border border-purple-100 overflow-hidden">
              <div className="p-6 border-b border-purple-100 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <SparklesIcon className="w-5 h-5 text-purple-600" />
                  <h3 className="text-sm font-bold text-purple-900 uppercase tracking-widest">Análisis IA de la Nota</h3>
                </div>
                <button 
                  onClick={handleSuggestIntegration}
                  disabled={isGenerating}
                  className="px-4 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-full hover:bg-purple-700 disabled:opacity-50 flex items-center shadow-sm"
                >
                  {isGenerating ? <LoadingSpinner className="w-3 h-3 mr-2" /> : <SparklesIcon className="w-3 h-3 mr-2" />}
                  {note.aiIntegrationSuggestions ? 'Actualizar Análisis' : 'Generar Análisis'}
                </button>
              </div>
              <div className="p-6 space-y-6">
                {note.aiSummary && (
                    <div>
                        <h4 className="text-xs font-bold text-purple-800 uppercase tracking-widest mb-2">Resumen IA</h4>
                        <div className="prose prose-sm max-w-none text-purple-900 bg-white p-4 rounded-lg border border-purple-100">
                            <MarkdownRenderer content={note.aiSummary} />
                        </div>
                    </div>
                )}
                {note.aiIntegrationSuggestions && (
                    <div>
                        <h4 className="text-xs font-bold text-purple-800 uppercase tracking-widest mb-2">Sugerencias de Integración</h4>
                        <div className="prose prose-sm max-w-none text-purple-900 bg-white p-4 rounded-lg border border-purple-100">
                            <MarkdownRenderer content={note.aiIntegrationSuggestions} />
                        </div>
                    </div>
                )}
                {note.aiRelatedConnections && (
                    <div>
                        <h4 className="text-xs font-bold text-purple-800 uppercase tracking-widest mb-2">Conexiones Relacionadas</h4>
                        <div className="prose prose-sm max-w-none text-purple-900 bg-white p-4 rounded-lg border border-purple-100">
                            <MarkdownRenderer content={note.aiRelatedConnections} />
                        </div>
                    </div>
                )}
                {!note.aiIntegrationSuggestions && !note.aiSummary && !note.aiRelatedConnections && (
                  <div className="text-center py-8">
                    <p className="text-sm text-purple-400 italic">
                      ¿Cómo encaja esta nota en su investigación? Deje que la IA analice sus fuentes y capítulos para sugerirle conexiones, resúmenes y nuevas vías de investigación.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Metadatos y Vínculos</h3>
              <div className="space-y-4">
                {note.sourceType === 'custom' && note.customCitation && (
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center space-x-2 mb-2">
                      <BookOpenIcon className="w-4 h-4 text-gray-600" />
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Cita Bibliográfica</span>
                    </div>
                    <p className="text-sm font-bold text-gray-800 line-clamp-2">{note.customCitation.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{note.customCitation.author} ({note.customCitation.year})</p>
                    {note.customCitation.publication && <p className="text-xs text-gray-400 italic">{note.customCitation.publication}</p>}
                  </div>
                )}

                {source && (
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center space-x-2 mb-2">
                      {note.sourceType === 'article' ? <BookOpenIcon className="w-4 h-4 text-teal-600" /> : <ScholarIcon className="w-4 h-4 text-indigo-600" />}
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{note.sourceType === 'article' ? 'Fuente Primaria' : 'Fuente Secundaria'}</span>
                    </div>
                    <p className="text-sm font-bold text-gray-800 line-clamp-2">{'titulo' in source ? (source as Article).titulo : (source as Paper).title}</p>
                  </div>
                )}

                {chapter && (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <div className="flex items-center space-x-2 mb-2">
                      <NotebookIcon className="w-4 h-4 text-amber-600" />
                      <span className="text-[10px] font-bold text-amber-400 uppercase">Capítulo Destino</span>
                    </div>
                    <p className="text-sm font-bold text-amber-900 line-clamp-2">{chapter.title}</p>
                  </div>
                )}

                {!source && !chapter && (
                  <p className="text-xs text-gray-400 italic">Esta nota no tiene vínculos específicos.</p>
                )}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Etiquetas</h3>
              <div className="flex flex-wrap gap-2">
                {note.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white border border-gray-200 text-gray-600 shadow-sm">
                    <TagIcon className="w-3 h-3 mr-1.5 text-gray-400" />
                    {tag}
                  </span>
                ))}
                {note.tags.length === 0 && <p className="text-xs text-gray-400 italic">Sin etiquetas.</p>}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResearchNoteDetail;
