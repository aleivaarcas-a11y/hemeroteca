
import React, { useState, useEffect } from 'react';
import { ResearchNote, Article, Paper, ThesisChapter } from '../types';
import TagInput from './TagInput';
import { XMarkIcon, NewspaperIcon, ScholarIcon, BookOpenIcon, BeakerIcon, LoadingSpinner } from './icons';
import { enhanceResearchNoteWithAI } from '../services/geminiService';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

interface ResearchNoteFormProps {
  note: Partial<ResearchNote> | null;
  articles: Article[];
  papers: Paper[];
  chapters: ThesisChapter[];
  onSave: (note: ResearchNote) => void;
  onCancel: () => void;
}

const ResearchNoteForm: React.FC<ResearchNoteFormProps> = ({ note, articles, papers, chapters, onSave, onCancel }) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{ suggestedTags: string[], expandedContent: string, connections: string } | null>(null);

  const [formData, setFormData] = useState<Partial<ResearchNote>>(note || {
    title: '',
    content: '',
    sourceId: '',
    sourceType: 'none',
    chapterId: '',
    tags: [],
    date: new Date().toISOString().split('T')[0]
  });

  const editor = useEditor({
    extensions: [StarterKit],
    content: formData.content,
    onUpdate: ({ editor }) => {
      setFormData(prev => ({ ...prev, content: editor.getHTML() }));
    },
  });

  useEffect(() => {
    if (note) {
      setFormData(note);
      if (editor && note.content) {
        editor.commands.setContent(note.content);
      }
    }
  }, [note, editor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      alert('Por favor, complete el título y el contenido de la nota.');
      return;
    }
    
    const finalNote: ResearchNote = {
      id: formData.id || crypto.randomUUID(),
      title: formData.title!,
      content: formData.content!,
      date: formData.date || new Date().toISOString().split('T')[0],
      sourceId: formData.sourceType === 'custom' ? undefined : formData.sourceId,
      sourceType: formData.sourceType as 'article' | 'paper' | 'thesis' | 'chapter' | 'custom' | 'none',
      chapterId: formData.chapterId,
      customCitation: formData.sourceType === 'custom' ? formData.customCitation : undefined,
      tags: formData.tags || [],
      aiIntegrationSuggestions: formData.aiIntegrationSuggestions,
      isDeleted: false
    };
    
    onSave(finalNote);
  };

  const handleEnhanceWithAI = async () => {
    if (!formData.title || !formData.content) {
      alert('Por favor, escriba al menos un título y contenido breve para que la IA pueda ayudarle.');
      return;
    }

    setIsEnhancing(true);
    try {
      const result = await enhanceResearchNoteWithAI(formData, { articles, papers });
      setAiSuggestions(result);
    } catch (error) {
      alert('Error al conectar con la IA. Inténtelo de nuevo.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const applyAISuggestion = (type: 'tags' | 'content') => {
    if (!aiSuggestions) return;
    
    if (type === 'tags') {
      const currentTags = formData.tags || [];
      const newTags = [...new Set([...currentTags, ...aiSuggestions.suggestedTags])];
      setFormData(prev => ({ ...prev, tags: newTags }));
    } else if (type === 'content') {
      const newContent = formData.content + '\n\n---\n**Reflexión Expandida por IA:**\n' + aiSuggestions.expandedContent;
      setFormData(prev => ({ ...prev, content: newContent }));
      if (editor) {
        editor.commands.setContent(newContent);
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#3d352a]">{note?.id ? 'Editar Nota' : 'Nueva Nota de Investigación'}</h2>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Título de la Nota</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title || ''}
            onChange={handleChange}
            placeholder="Ej: Reflexión sobre el higienismo en El Sol"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            required
          />
        </div>

        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1 flex justify-between">
            <span>Contenido / Reflexión</span>
            <button 
              type="button"
              onClick={handleEnhanceWithAI}
              disabled={isEnhancing}
              className="text-[10px] font-bold uppercase tracking-wider text-purple-600 hover:text-purple-800 flex items-center disabled:opacity-50"
            >
              {isEnhancing ? <LoadingSpinner className="w-3 h-3 mr-1" /> : <BeakerIcon className="w-3 h-3 mr-1" />}
              {isEnhancing ? 'Analizando...' : 'Mejorar con IA'}
            </button>
          </label>
          <div className="w-full px-4 py-2 border border-gray-300 rounded-md focus-within:ring-teal-500 focus-within:border-teal-500 font-serif min-h-[150px]">
            <EditorContent editor={editor} />
          </div>
        </div>


        {aiSuggestions && (
          <div className="bg-purple-50 border border-purple-100 rounded-lg p-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex justify-between items-start">
              <h4 className="text-xs font-bold text-purple-800 uppercase tracking-widest flex items-center">
                <BeakerIcon className="w-3 h-3 mr-1" />
                Sugerencias de la IA
              </h4>
              <button onClick={() => setAiSuggestions(null)} className="text-purple-400 hover:text-purple-600">
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {aiSuggestions.suggestedTags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-white border border-purple-200 text-purple-700 text-[9px] font-bold rounded uppercase">
                    {tag}
                  </span>
                ))}
                <button 
                  type="button"
                  onClick={() => applyAISuggestion('tags')}
                  className="px-2 py-0.5 bg-purple-600 text-white text-[9px] font-bold rounded uppercase hover:bg-purple-700"
                >
                  Añadir etiquetas
                </button>
              </div>
              
              <div className="text-[11px] text-purple-900 italic line-clamp-3">
                {aiSuggestions.expandedContent}
              </div>
              
              <div className="flex space-x-2">
                <button 
                  type="button"
                  onClick={() => applyAISuggestion('content')}
                  className="text-[10px] font-bold text-purple-700 hover:underline"
                >
                  Combinar con mi texto
                </button>
              </div>

              {aiSuggestions.connections && (
                <div className="pt-2 border-t border-purple-100">
                  <span className="text-[9px] font-bold text-purple-400 uppercase block mb-1">Conexiones Detectadas</span>
                  <div className="text-[10px] text-purple-800">
                    {aiSuggestions.connections}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sourceType" className="block text-sm font-medium text-gray-700 mb-1">Tipo de Fuente</label>
            <select
              id="sourceType"
              name="sourceType"
              value={formData.sourceType || 'none'}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="none">Sin fuente vinculada</option>
              <option value="article">Fuente Primaria (Prensa)</option>
              <option value="paper">Fuente Secundaria (Paper)</option>
              <option value="custom">Cita Bibliográfica Manual</option>
            </select>
          </div>

          {formData.sourceType !== 'none' && formData.sourceType !== 'custom' && (
            <div>
              <label htmlFor="sourceId" className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Fuente</label>
              <select
                id="sourceId"
                name="sourceId"
                value={formData.sourceId || ''}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                required
              >
                <option value="">-- Seleccione una fuente --</option>
                {formData.sourceType === 'article' && articles.map(a => <option key={a.id} value={a.id}>{a.titulo} ({a.fechaPublicacion})</option>)}
                {formData.sourceType === 'paper' && papers.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          )}
        </div>

        {formData.sourceType === 'custom' && (
          <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-3">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Detalles de la Cita Manual</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Autor/a</label>
                <input
                  type="text"
                  value={formData.customCitation?.author || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, customCitation: { ...prev.customCitation!, author: e.target.value } }))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  placeholder="Ej: Butler, Judith"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Año</label>
                <input
                  type="text"
                  value={formData.customCitation?.year || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, customCitation: { ...prev.customCitation!, year: e.target.value } }))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  placeholder="Ej: 1990"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Título</label>
                <input
                  type="text"
                  value={formData.customCitation?.title || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, customCitation: { ...prev.customCitation!, title: e.target.value } }))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  placeholder="Ej: El género en disputa"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Publicación / Editorial (Opcional)</label>
                <input
                  type="text"
                  value={formData.customCitation?.publication || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, customCitation: { ...prev.customCitation!, publication: e.target.value } }))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  placeholder="Ej: Paidós"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="chapterId" className="block text-sm font-medium text-gray-700 mb-1">Capítulo Destino</label>
            <select
              id="chapterId"
              name="chapterId"
              value={formData.chapterId || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">-- Sin capítulo específico --</option>
              {chapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Fecha de la Nota</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Etiquetas</label>
          <TagInput 
            tags={formData.tags || []} 
            onTagsChange={(tags) => setFormData(prev => ({ ...prev, tags }))} 
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-8 py-2 bg-[#8e7a60] text-white rounded-md hover:bg-[#7a6a51] font-medium shadow-sm transition-colors"
          >
            Guardar Nota
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResearchNoteForm;
