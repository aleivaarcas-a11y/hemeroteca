
import React, { useState, useEffect, useRef } from 'react';
import { Paper, Article } from '../types';
import { generateAdvancedPaperAnalysis } from '../services/geminiService';
import { SparklesIcon } from './icons';
import { pdfToText } from '../utils/fileUtils';
import TagInput from './TagInput';

interface PaperFormProps {
  paper: Partial<Paper> | null;
  articles: Article[];
  onSave: (paper: Paper, linkedArticleIds?: string[]) => void;
  onCancel: () => void;
}

const PaperForm: React.FC<PaperFormProps> = ({ paper, articles, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Paper>>(paper || {});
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
    setFormData(paper || {});
  }, [paper]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (field: 'authors' | 'keywords' | 'aiKeyThesisPoints', value: string) => {
      setFormData(prev => ({ ...prev, [field]: value.split('\n').map(s => s.trim()).filter(Boolean) }));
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
        const analysisResult = await generateAdvancedPaperAnalysis(text, articles);
        
        setFormData(prev => ({
            ...prev,
            fullText: text,
            ...analysisResult,
        }));
    } catch (err: any) {
        setError(err.message || "Ocurrió un error desconocido durante el análisis.");
    } finally {
        setIsAnalyzing(false);
        // Clear file input value to allow re-uploading the same file
        if (e.target) {
          e.target.value = '';
        }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && (formData.authors || []).length > 0) {
        const finalPaper: Paper = {
            id: formData.id || new Date().toISOString(),
            title: formData.title,
            authors: formData.authors || [],
            journal: formData.journal || '',
            publicationYear: formData.publicationYear || '',
            abstract: formData.abstract || '',
            keywords: formData.keywords || [],
            fullText: formData.fullText || '',
            aiSummary: formData.aiSummary || '',
            aiKeyArguments: formData.aiKeyArguments || [],
            aiMethodology: formData.aiMethodology || '',
            aiContribution: formData.aiContribution || '',
            aiHistoriographicalDebate: formData.aiHistoriographicalDebate || '',
            aiTheoreticalFramework: formData.aiTheoreticalFramework || '',
            aiPrimarySources: formData.aiPrimarySources || '',
            aiFutureResearch: formData.aiFutureResearch || '',
            aiCriticalAnalysis: formData.aiCriticalAnalysis || '',
            aiKeyThesisPoints: formData.aiKeyThesisPoints || [],
            aiConnectionsToThesis: formData.aiConnectionsToThesis || '',
            linkedArticleIds: formData.linkedArticleIds || [],
            tags: formData.tags || [],
            notasAnalisis: formData.notasAnalisis || '',
        };
        onSave(finalPaper, formData.linkedArticleIds);
    } else {
        alert("Por favor, complete los campos obligatorios: Título y Autores.");
    }
  };
  
  const formTitle = paper?.id ? 'Editar Paper' : 'Nuevo Paper';
  
  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full">
      <h2 className="text-3xl font-bold text-[#3d352a] mb-6">{formTitle}</h2>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
        
        <fieldset className="space-y-4 p-4 border border-[#d1c7b8] rounded-md">
            <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Análisis Automático con IA</legend>
            <div className="bg-teal-50 border-l-4 border-teal-500 p-4">
                <p className="text-sm text-teal-800">
                    Cargue un paper en formato PDF. La IA extraerá su texto, realizará un análisis crítico completo enfocado en su tesis y rellenará el formulario automáticamente.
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
                  className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-wait"
                >
                    <SparklesIcon className={`-ml-1 mr-3 h-6 w-6 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    {isAnalyzing ? 'Analizando Paper...' : 'Cargar PDF y Realizar Análisis Crítico'}
                </button>
                {fileName && !isAnalyzing && (
                    <p className="text-sm text-green-700 mt-2 text-center">✓ Análisis completado para: <strong>{fileName}</strong>. Revise los campos a continuación.</p>
                )}
            </div>
        </fieldset>

        <fieldset className="space-y-6 p-4 border border-[#d1c7b8] rounded-md" disabled={isAnalyzing}>
          <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Datos Bibliográficos</legend>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-[#5a4e3e]">Título*</label>
            <input type="text" name="title" id="title" value={formData.title || ''} onChange={handleChange} required className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"/>
          </div>
           <div>
            <label htmlFor="authors" className="block text-sm font-medium text-[#5a4e3e]">Autores* (separados por comas)</label>
            <input type="text" name="authors" id="authors" value={(formData.authors || []).join(', ')} onChange={(e) => setFormData(p => ({...p, authors: e.target.value.split(',').map(s => s.trim())}))} required className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="journal" className="block text-sm font-medium text-[#5a4e3e]">Revista / Publicación</label>
                <input type="text" name="journal" id="journal" value={formData.journal || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"/>
              </div>
              <div>
                <label htmlFor="publicationYear" className="block text-sm font-medium text-[#5a4e3e]">Año de Publicación</label>
                <input type="text" name="publicationYear" id="publicationYear" value={formData.publicationYear || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"/>
              </div>
          </div>
        </fieldset>
        
        <fieldset className="space-y-6 p-4 border border-[#d1c7b8] rounded-md" disabled={isAnalyzing}>
            <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Contenido y Análisis Crítico</legend>
             <div>
                <label htmlFor="abstract" className="block text-sm font-medium text-[#5a4e3e]">Abstract</label>
                <textarea id="abstract" name="abstract" rows={6} value={formData.abstract || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"></textarea>
            </div>
            <div>
                <label htmlFor="keywords" className="block text-sm font-medium text-[#5a4e3e]">Palabras Clave (una por línea)</label>
                <textarea id="keywords" name="keywords" rows={3} value={(formData.keywords || []).join('\n')} onChange={(e) => handleArrayChange('keywords', e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"></textarea>
            </div>
            <div>
                <label htmlFor="aiKeyThesisPoints" className="block text-sm font-medium text-[#5a4e3e]">Puntos Clave para la Tesis (uno por línea)</label>
                <textarea id="aiKeyThesisPoints" name="aiKeyThesisPoints" rows={5} value={(formData.aiKeyThesisPoints || []).join('\n')} onChange={(e) => handleArrayChange('aiKeyThesisPoints', e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"></textarea>
            </div>
            <div>
                <label htmlFor="aiCriticalAnalysis" className="block text-sm font-medium text-[#5a4e3e]">Análisis Crítico</label>
                <textarea id="aiCriticalAnalysis" name="aiCriticalAnalysis" rows={5} value={formData.aiCriticalAnalysis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"></textarea>
            </div>
        </fieldset>
        
        <fieldset className="space-y-6 p-4 border border-[#d1c7b8] rounded-md" disabled={isAnalyzing}>
            <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Notas del Investigador</legend>
             <div>
                <label className="block text-sm font-medium text-[#5a4e3e]">Mis Etiquetas</label>
                <TagInput
                    tags={formData.tags || []}
                    onTagsChange={newTags => setFormData(p => ({ ...p, tags: newTags }))}
                />
            </div>
            <div>
                <label htmlFor="notasAnalisis" className="block text-sm font-medium text-[#5a4e3e]">Notas de Análisis</label>
                <textarea id="notasAnalisis" name="notasAnalisis" rows={5} value={formData.notasAnalisis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md bg-white disabled:bg-gray-100"></textarea>
            </div>
        </fieldset>

        <div className="flex justify-end space-x-4 pt-4">
          <button type="button" onClick={onCancel} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancelar
          </button>
          <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#8e7a60] hover:bg-[#7a6a51]">
            Guardar Paper
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaperForm;
