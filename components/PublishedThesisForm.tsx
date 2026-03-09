import React, { useState, useEffect, useRef } from 'react';
import { PublishedThesis, Article, Paper } from '../types';
import { analyzePublishedThesis } from '../services/geminiService';
import { pdfToText } from '../utils/fileUtils';
import { SparklesIcon, LoadingSpinner } from './icons';
import TagInput from './TagInput';

interface PublishedThesisFormProps {
  thesis: Partial<PublishedThesis> | null;
  articles: Article[];
  papers: Paper[];
  onSave: (thesis: PublishedThesis) => void;
  onCancel: () => void;
}

const PublishedThesisForm: React.FC<PublishedThesisFormProps> = ({ thesis, articles, papers, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<PublishedThesis>>(thesis || {});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 's') {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setFormData(thesis || {});
  }, [thesis]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChangeAndAnalyze = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
        setError("Por favor, seleccione un archivo PDF.");
        return;
    }

    setIsAnalyzing(true);
    setError(null);
    setFileName(file.name);

    try {
        const text = await pdfToText(file);
        const analysisResult = await analyzePublishedThesis(text, { articles, papers });
        
        setFormData(prev => ({
            ...prev,
            fullText: text,
            ...analysisResult,
        }));
    } catch (err: any) {
        setError(err.message || "Ocurrió un error desconocido durante el análisis.");
    } finally {
        setIsAnalyzing(false);
        if (e.target) {
          e.target.value = '';
        }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.author || !formData.publicationYear) {
        alert("Por favor, complete los campos obligatorios: Título, Autor y Año.");
        return;
    }

    const finalThesis: PublishedThesis = {
        id: formData.id || crypto.randomUUID(),
        title: formData.title,
        author: formData.author,
        publicationYear: formData.publicationYear,
        fullText: formData.fullText,
        aiCentralArgument: formData.aiCentralArgument,
        aiStructuralAnalysis: formData.aiStructuralAnalysis,
        aiMethodologicalAnalysis: formData.aiMethodologicalAnalysis,
        aiHistoriographicalPositioning: formData.aiHistoriographicalPositioning,
        aiPrimarySourcesAnalysis: formData.aiPrimarySourcesAnalysis,
        aiInspirationForYourThesis: formData.aiInspirationForYourThesis,
        tags: formData.tags || [],
    };
    onSave(finalThesis);
  };

  const formTitle = thesis?.id ? 'Editar Tesis' : 'Añadir Nueva Tesis';

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full">
      <h2 className="text-3xl font-bold text-[#3d352a] mb-6">{formTitle}</h2>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
        
        <fieldset className="space-y-4 p-4 border border-[#d1c7b8] rounded-md">
            <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Análisis de Tesis con IA</legend>
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4">
                <p className="text-sm text-amber-800">
                    Cargue una tesis en formato PDF. La IA extraerá su texto, realizará un análisis estructural y metodológico, y rellenará el formulario.
                </p>
            </div>
            <div>
                <input
                  type="file"
                  onChange={handleFileChangeAndAnalyze}
                  accept="application/pdf"
                  className="hidden"
                  ref={fileInputRef}
                  disabled={isAnalyzing}
                />
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 disabled:cursor-wait"
                >
                    <SparklesIcon className={`-ml-1 mr-3 h-6 w-6 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    {isAnalyzing ? 'Analizando Tesis...' : 'Cargar PDF y Analizar'}
                </button>
                {fileName && !isAnalyzing && (
                    <p className="text-sm text-green-700 mt-2 text-center">✓ Análisis completado para: <strong>{fileName}</strong>. Revise los campos.</p>
                )}
            </div>
        </fieldset>

        <fieldset className="space-y-6 p-4 border border-[#d1c7b8] rounded-md" disabled={isAnalyzing}>
          <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Datos Bibliográficos</legend>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-[#5a4e3e]">Título*</label>
            <input type="text" name="title" id="title" value={formData.title || ''} onChange={handleChange} required className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="author" className="block text-sm font-medium text-[#5a4e3e]">Autor*</label>
                <input type="text" name="author" id="author" value={formData.author || ''} onChange={handleChange} required className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md"/>
              </div>
              <div>
                <label htmlFor="publicationYear" className="block text-sm font-medium text-[#5a4e3e]">Año de Publicación*</label>
                <input type="text" name="publicationYear" id="publicationYear" value={formData.publicationYear || ''} onChange={handleChange} required className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md"/>
              </div>
          </div>
        </fieldset>

         <fieldset className="space-y-6 p-4 border border-[#d1c7b8] rounded-md" disabled={isAnalyzing}>
            <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Notas Personales</legend>
            <div>
                <label className="block text-sm font-medium text-[#5a4e3e]">Mis Etiquetas</label>
                <TagInput
                    tags={formData.tags || []}
                    onTagsChange={newTags => setFormData(p => ({ ...p, tags: newTags }))}
                />
            </div>
        </fieldset>

        <fieldset className="space-y-6 p-4 border border-[#d1c7b8] rounded-md bg-gray-50" disabled={isAnalyzing}>
            <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Resultados del Análisis IA</legend>
            
            {/* Explicitly render fields to ensure order and labels */}
            <div>
                <label className="block text-sm font-medium text-gray-700">Argumento Central</label>
                <textarea name="aiCentralArgument" rows={4} value={formData.aiCentralArgument || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Análisis Estructural</label>
                <textarea name="aiStructuralAnalysis" rows={8} value={formData.aiStructuralAnalysis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Análisis Metodológico</label>
                <textarea name="aiMethodologicalAnalysis" rows={4} value={formData.aiMethodologicalAnalysis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Posicionamiento Historiográfico</label>
                <textarea name="aiHistoriographicalPositioning" rows={4} value={formData.aiHistoriographicalPositioning || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Análisis de Fuentes Primarias</label>
                <textarea name="aiPrimarySourcesAnalysis" rows={4} value={formData.aiPrimarySourcesAnalysis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
            </div>
             <div className="bg-teal-50 p-3 rounded-md border border-teal-200">
                <label className="block text-sm font-medium text-teal-800 flex items-center">
                    <SparklesIcon className="w-4 h-4 mr-2" />
                    Inspiración para TU Tesis (Conexiones con tu corpus)
                </label>
                <textarea name="aiInspirationForYourThesis" rows={6} value={formData.aiInspirationForYourThesis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-teal-300 rounded-md focus:ring-teal-500 focus:border-teal-500" />
            </div>
        </fieldset>

        <div className="flex justify-end space-x-4 pt-4">
          <button type="button" onClick={onCancel} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancelar
          </button>
          <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#8e7a60] hover:bg-[#7a6a51]">
            Guardar Tesis
          </button>
        </div>
      </form>
    </div>
  );
};

export default PublishedThesisForm;