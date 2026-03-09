
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Article, Autoria, GeneroAutoria, PresenciaImagen, Protagonista, RolProtagonista, TipoArticulo, EncuadreFotografico, Publication, BusquedaSugerida } from '../types';
import { analyzeArticleWithAI, generateExpertAnalyses, refineArticleFieldWithAI } from '../services/geminiService';
import { SparklesIcon, StarIcon, PlusIcon, TrashIcon, LoadingSpinner } from './icons';
import PdfPreviewer from './PdfPreviewer';
import TagInput from './TagInput';
import { fileToImageBase64, fileToBase64, pdfToImageBase64, pdfToText, parseFilename } from '../utils/fileUtils';

interface ArticleFormProps {
  article: Partial<Article> | null;
  publications: Publication[];
  onSave: (article: Article) => void;
  onCancel: () => void;
  onCreatePublication: (name: string, ideology: string) => Publication;
}

// Helper Components for the form
const CheckboxGroup: React.FC<{ options: string[], selected: string[], onChange: (selected: string[]) => void }> = ({ options, selected, onChange }) => {
    const handleCheck = (option: string, isChecked: boolean) => {
        const newSelected = isChecked ? [...selected, option] : selected.filter(item => item !== option);
        onChange(newSelected);
    };
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {options.map(option => (
                <label key={option} className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" checked={selected.includes(option)} onChange={e => handleCheck(option, e.target.checked)} className="rounded text-[#8e7a60] focus:ring-[#7a6a51]" />
                    <span>{option.charAt(0).toUpperCase() + option.slice(1)}</span>
                </label>
            ))}
        </div>
    );
};

const StarRatingInput: React.FC<{ rating: number, onChange: (rating: number) => void }> = ({ rating, onChange }) => (
    <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
             <button type="button" key={star} onClick={() => onChange(star)} className="focus:outline-none">
                <StarIcon 
                    className="w-6 h-6 text-amber-500" 
                    filled={star <= rating}
                />
             </button>
        ))}
    </div>
);

const RefineButton: React.FC<{ fieldName: keyof Article; onRefine: (fieldName: keyof Article) => void; isRefining: boolean; disabled?: boolean }> = ({ fieldName, onRefine, isRefining, disabled }) => (
    <button
        type="button"
        onClick={() => onRefine(fieldName)}
        disabled={isRefining || disabled}
        className="ml-2 inline-flex items-center px-2 py-0.5 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded hover:bg-teal-100 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200"
        title={`Refinar '${String(fieldName)}' con IA`}
    >
        {isRefining ? <LoadingSpinner className="w-3 h-3 mr-1" /> : <SparklesIcon className="w-3 h-3 mr-1" />}
        {isRefining ? 'Refinando...' : 'Refinar con IA'}
    </button>
);


const ArticleForm: React.FC<ArticleFormProps> = ({ article, publications, onSave, onCancel, onCreatePublication }) => {
    const [formData, setFormData] = useState<Partial<Article>>(article || { id: crypto.randomUUID() });
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isGeneratingExperts, setIsGeneratingExperts] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [refiningField, setRefiningField] = useState<string | null>(null);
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
        setFormData(article || { id: crypto.randomUUID() });
    }, [article]);

    const handleFileChangeAndAnalyze = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsAnalyzing(true);
        setFileName(file.name);
        setPdfFile(null);
        try {
            const { date: dateFromFile, publicationName: pubNameFromFile } = parseFilename(file.name);

            let image: {base64: string, mimeType: string};
            let extractedText: string | undefined;

            if(file.type.startsWith('image/')) {
                image = await fileToImageBase64(file);
            } else if (file.type === 'application/pdf') {
                setPdfFile(file);
                image = await pdfToImageBase64(file);
                extractedText = await pdfToText(file);
            } else {
                throw new Error("Formato de archivo no soportado. Por favor, suba una imagen o un PDF.");
            }

            const analysisResult = await analyzeArticleWithAI(image.base64, image.mimeType, extractedText);
            
             // Fallback logic
            if (!analysisResult.fechaPublicacion && dateFromFile) {
                analysisResult.fechaPublicacion = dateFromFile;
            }
            if ((!analysisResult.publicationInfo || !analysisResult.publicationInfo.name) && pubNameFromFile) {
                if (!analysisResult.publicationInfo) analysisResult.publicationInfo = { name: '', ideology: '' };
                analysisResult.publicationInfo.name = pubNameFromFile;
            }

            // Find or create publication
            let pubId = publications.find(p => p.nombre.toLowerCase() === analysisResult.publicationInfo?.name.toLowerCase())?.id;
            if (!pubId && analysisResult.publicationInfo?.name) {
                const newPub = onCreatePublication(analysisResult.publicationInfo.name, analysisResult.publicationInfo.ideology || '');
                pubId = newPub.id;
            }

            setFormData(prev => ({
                ...prev,
                ...analysisResult,
                imagen: `data:${image.mimeType};base64,${image.base64}`,
                publicationId: pubId || '',
            }));

        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsAnalyzing(false);
        }
    };
    
     const handleGenerateExpertAnalyses = useCallback(async () => {
        if (!formData.transcripcionCompleta || !formData.fechaPublicacion) {
            alert("Se necesita la transcripción completa y la fecha de publicación para generar los análisis de expertos.");
            return;
        }
        setIsGeneratingExperts(true);
        try {
            const analyses = await generateExpertAnalyses(formData.transcripcionCompleta, formData.fechaPublicacion);
            setFormData(prev => ({ ...prev, ...analyses }));
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsGeneratingExperts(false);
        }
    }, [formData.transcripcionCompleta, formData.fechaPublicacion]);
    
    const handleRefineField = useCallback(async (fieldName: keyof Article) => {
        if (!formData.transcripcionCompleta) {
            alert("La transcripción completa es necesaria para refinar un campo.");
            return;
        }
        setRefiningField(fieldName);
        try {
            const result = await refineArticleFieldWithAI(formData.transcripcionCompleta, fieldName);
            if (result && result.refinedValue !== undefined) {
                setFormData(prev => ({ ...prev, [fieldName]: result.refinedValue }));
            }
        } catch (error: any) {
            alert(`Error al refinar el campo: ${error.message}`);
        } finally {
            setRefiningField(null);
        }
    }, [formData.transcripcionCompleta]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleAutoriaChange = (field: keyof Autoria, value: string) => {
        setFormData(prev => ({ ...prev, autoria: { ...prev.autoria, [field]: value } as Autoria }));
    };

    const handleProtagonistaChange = (index: number, field: keyof Protagonista, value: string) => {
        const newProtagonistas = [...(formData.protagonistas || [])];
        newProtagonistas[index] = { ...newProtagonistas[index], [field]: value };
        setFormData(prev => ({ ...prev, protagonistas: newProtagonistas }));
    };
    
    const addProtagonista = () => {
        // FIX: Explicitly type the new protagonist object to prevent TypeScript from widening the 'rol' property to 'string'.
        const newProtagonista: Protagonista = { nombre: '', rol: '', nacionalidad: '' };
        const newProtagonistas = [...(formData.protagonistas || []), newProtagonista];
        setFormData(prev => ({ ...prev, protagonistas: newProtagonistas }));
    };

    const removeProtagonista = (index: number) => {
        const newProtagonistas = [...(formData.protagonistas || [])];
        newProtagonistas.splice(index, 1);
        setFormData(prev => ({ ...prev, protagonistas: newProtagonistas }));
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.titulo || !formData.publicationId || !formData.fechaPublicacion) {
            alert('Por favor, complete los campos obligatorios: Título, Publicación y Fecha.');
            return;
        }

        const finalArticleData = { ...formData };
        if (pdfFile) {
            finalArticleData.pdfFile = await fileToBase64(pdfFile);
        }

        const finalArticle: Article = {
            id: finalArticleData.id || crypto.randomUUID(),
            titulo: finalArticleData.titulo,
            publicationId: finalArticleData.publicationId,
            fechaPublicacion: finalArticleData.fechaPublicacion,
            autoria: finalArticleData.autoria || { nombre: 'No firmado', genero: 'no_identificable' },
            resumen: finalArticleData.resumen || '',
            deportes: finalArticleData.deportes || [],
            protagonistas: finalArticleData.protagonistas || [],
            tipoPractica: finalArticleData.tipoPractica || [],
            lugarPractica: finalArticleData.lugarPractica || [],
            tonoDiscurso: finalArticleData.tonoDiscurso || [],
            ejeAnalitico: finalArticleData.ejeAnalitico || [],
            representacionCorporal: finalArticleData.representacionCorporal || [],
            lenguajeClave: finalArticleData.lenguajeClave || [],
            claseSocial: finalArticleData.claseSocial || [],
            ...finalArticleData,
        };
        onSave(finalArticle);
    };

    return (
        <div className="p-6 lg:p-8 overflow-y-auto h-full">
            <h2 className="text-3xl font-bold text-[#3d352a] mb-6">{formData.id ? 'Editar Artículo' : 'Nuevo Artículo'}</h2>
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">

                 <fieldset className="p-4 border border-[#d1c7b8] rounded-md space-y-4">
                     <legend className="text-xl font-semibold text-[#5a4e3e] px-2">Análisis Automático con IA</legend>
                      <div className="bg-teal-50 border-l-4 border-teal-500 p-4">
                        <p className="text-sm text-teal-800">
                            Cargue un recorte de prensa (imagen o PDF). La IA extraerá la información clave y rellenará el formulario.
                            Si nombra su archivo como `YYYY-MM-DD_Nombre-Publicacion_...`, se usarán esos datos si la IA no los encuentra.
                        </p>
                    </div>
                    <input type="file" onChange={handleFileChangeAndAnalyze} accept="image/*,application/pdf" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"/>
                    {isAnalyzing ? (
                        <div className="flex items-center justify-center p-6 border-2 border-dashed border-blue-200 bg-blue-50 rounded-lg mt-4">
                            <LoadingSpinner className="w-8 h-8 text-blue-600 mr-4" />
                            <div>
                                <p className="text-md font-semibold text-blue-700">Analizando el documento...</p>
                                <p className="text-sm text-blue-600">{fileName}</p>
                            </div>
                        </div>
                    ) : (
                        pdfFile && <PdfPreviewer file={pdfFile} />
                    )}
                </fieldset>

                <fieldset disabled={isAnalyzing} className="space-y-6">
                    {/* Identification Fields */}
                    <div>
                        <label htmlFor="titulo" className="block text-sm font-medium">Título</label>
                        <input type="text" name="titulo" value={formData.titulo || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                             <label htmlFor="publicationId" className="block text-sm font-medium">Publicación</label>
                             <select name="publicationId" value={formData.publicationId || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md">
                                 <option value="">Seleccione una publicación</option>
                                 {publications.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                             </select>
                        </div>
                         <div>
                            <label htmlFor="fechaPublicacion" className="block text-sm font-medium">Fecha de Publicación</label>
                            <input type="date" name="fechaPublicacion" value={formData.fechaPublicacion || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="fechaDescubrimiento" className="block text-sm font-medium">Fecha de Descubrimiento</label>
                            <input type="date" name="fechaDescubrimiento" value={formData.fechaDescubrimiento || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="fechaIndexacion" className="block text-sm font-medium">Fecha de Indexación</label>
                            <input type="date" name="fechaIndexacion" value={formData.fechaIndexacion || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium">Autor/a</label>
                            <input 
                                type="text" 
                                value={formData.autoria?.nombre || ''} 
                                onChange={e => handleAutoriaChange('nombre', e.target.value)} 
                                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                                placeholder="Nombre Apellido"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Género</label>
                            <select 
                                value={formData.autoria?.genero || 'no_identificable'} 
                                onChange={e => handleAutoriaChange('genero', e.target.value as any)} 
                                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                            >
                                <option value="masculino">Masculino</option>
                                <option value="femenino">Femenino</option>
                                <option value="seudónimo_femenino">Seudónimo Femenino</option>
                                <option value="no_identificable">No Identificable</option>
                                <option value="colectivo">Colectivo</option>
                                <option value="pseudonimo">Pseudónimo (General)</option>
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium">Nota Autoría</label>
                            <input 
                                type="text" 
                                value={formData.autoria?.notaAutoria || ''} 
                                onChange={e => handleAutoriaChange('notaAutoria', e.target.value)} 
                                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                                placeholder="Indicio de seudónimo..."
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="resumen" className="block text-sm font-medium flex items-center justify-between">
                            <span>Resumen</span>
                            <RefineButton fieldName="resumen" onRefine={handleRefineField} isRefining={refiningField === 'resumen'} disabled={!formData.transcripcionCompleta} />
                        </label>
                        <textarea name="resumen" rows={4} value={formData.resumen || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="tipoArticulo" className="block text-sm font-medium flex items-center">
                                Tipo de Artículo
                                <RefineButton fieldName="tipoArticulo" onRefine={handleRefineField} isRefining={refiningField === 'tipoArticulo'} disabled={!formData.transcripcionCompleta} />
                            </label>
                            <select name="tipoArticulo" value={formData.tipoArticulo || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md">
                                <option value="">Seleccione tipo</option>
                                <option value="noticia">Noticia</option>
                                <option value="cronica">Crónica</option>
                                <option value="reportaje">Reportaje</option>
                                <option value="entrevista">Entrevista</option>
                                <option value="opinion">Opinión</option>
                                <option value="articulo_fondo">Artículo de Fondo</option>
                                <option value="breve">Breve</option>
                                <option value="anuncio">Anuncio</option>
                                <option value="carta_director">Carta al Director</option>
                                <option value="satira">Sátira</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="seccionPeriodico" className="block text-sm font-medium">Sección del Periódico</label>
                            <input type="text" name="seccionPeriodico" value={formData.seccionPeriodico || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" placeholder="Ej: Deportes, Vida Social"/>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="transcripcionCompleta" className="block text-sm font-medium">Transcripción Completa</label>
                        <textarea name="transcripcionCompleta" rows={10} value={formData.transcripcionCompleta || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                    </div>
                    
                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2 flex items-center justify-between">
                            <span>Protagonistas</span>
                            <RefineButton fieldName="protagonistas" onRefine={handleRefineField} isRefining={refiningField === 'protagonistas'} disabled={!formData.transcripcionCompleta} />
                        </h3>
                        <div className="space-y-3">
                            {(formData.protagonistas || []).map((p, index) => (
                                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-md border">
                                    <input type="text" placeholder="Nombre" value={p.nombre} onChange={e => handleProtagonistaChange(index, 'nombre', e.target.value)} className="flex-grow shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                    <select value={p.rol} onChange={e => handleProtagonistaChange(index, 'rol', e.target.value as RolProtagonista)} className="shadow-sm sm:text-sm border-gray-300 rounded-md">
                                        <option value="">Rol</option>
                                        <option value="deportista">Deportista</option>
                                        <option value="experto">Experto</option>
                                        <option value="periodista">Periodista</option>
                                        <option value="organizador">Organizador</option>
                                        <option value="publico">Público</option>
                                    </select>
                                    <input type="text" placeholder="Nacionalidad" value={p.nacionalidad} onChange={e => handleProtagonistaChange(index, 'nacionalidad', e.target.value)} className="shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                    <button type="button" onClick={() => removeProtagonista(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full">
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={addProtagonista} className="mt-3 inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                            <PlusIcon className="w-4 h-4 mr-2" />
                            Añadir Protagonista
                        </button>
                    </div>

                    <div>
                        <label className="block text-sm font-medium flex items-center">
                            Clase Social
                             <RefineButton fieldName="claseSocial" onRefine={handleRefineField} isRefining={refiningField === 'claseSocial'} disabled={!formData.transcripcionCompleta} />
                        </label>
                        <CheckboxGroup
                            options={['elite', 'burguesia', 'popular', 'clase_trabajadora', 'otro']}
                            selected={formData.claseSocial || []}
                            onChange={selected => setFormData(p => ({ ...p, claseSocial: selected }))}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium flex items-center">
                                Tono del Discurso
                                <RefineButton fieldName="tonoDiscurso" onRefine={handleRefineField} isRefining={refiningField === 'tonoDiscurso'} disabled={!formData.transcripcionCompleta} />
                            </label>
                            <CheckboxGroup
                                options={['higienista', 'pedagogico', 'moralista', 'satirico', 'elogioso', 'neutro', 'sensacionalista', 'clasista', 'nacionalista', 'paternalista', 'reivindicativo', 'misogino', 'modernizador']}
                                selected={formData.tonoDiscurso || []}
                                onChange={selected => setFormData(p => ({ ...p, tonoDiscurso: selected }))}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium flex items-center">
                                Eje Analítico
                                <RefineButton fieldName="ejeAnalitico" onRefine={handleRefineField} isRefining={refiningField === 'ejeAnalitico'} disabled={!formData.transcripcionCompleta} />
                            </label>
                            <CheckboxGroup
                                options={['debate_medico', 'debate_moral', 'modernidad', 'estetica', 'educacion_fisica', 'profesionalizacion', 'politica', 'espacio_publico', 'moda', 'emancipacion_femenina', 'eugenesia', 'regeneracionismo']}
                                selected={formData.ejeAnalitico || []}
                                onChange={selected => setFormData(p => ({ ...p, ejeAnalitico: selected }))}
                            />
                        </div>
                    </div>

                     {/* AI Analysis Section */}
                    <div className="p-4 border border-[#d1c7b8] rounded-md space-y-4 bg-teal-50/30">
                        <h3 className="text-xl font-semibold text-[#5a4e3e] px-2">Análisis IA</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="descripcionImagen" className="block text-sm font-medium">Descripción de la Imagen (IA)</label>
                                <textarea name="descripcionImagen" rows={3} value={formData.descripcionImagen || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white"/>
                            </div>
                            <div>
                                <label htmlFor="contextoHistoricoBreve" className="block text-sm font-medium flex items-center justify-between">
                                    <span>Contexto Histórico Breve (IA)</span>
                                    <RefineButton fieldName="contextoHistoricoBreve" onRefine={handleRefineField} isRefining={refiningField === 'contextoHistoricoBreve'} disabled={!formData.transcripcionCompleta} />
                                </label>
                                <textarea name="contextoHistoricoBreve" rows={3} value={formData.contextoHistoricoBreve || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white"/>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-[#d1c7b8]">
                            <h4 className="text-lg font-medium text-[#5a4e3e] mb-2">Análisis de Expertos</h4>
                            <button type="button" onClick={handleGenerateExpertAnalyses} disabled={isGeneratingExperts || !formData.transcripcionCompleta || !formData.fechaPublicacion} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 mb-4">
                                <SparklesIcon className={`w-5 h-5 mr-2 ${isGeneratingExperts ? 'animate-spin' : ''}`} />
                                {isGeneratingExperts ? 'Generando...' : 'Generar Análisis de Expertos'}
                            </button>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Análisis Historiador del Deporte</label>
                                    <textarea name="analisisHistoriadorDeporte" value={formData.analisisHistoriadorDeporte || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white" rows={4}/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Análisis Historiadora de la Mujer</label>
                                    <textarea name="analisisHistoriadoraMujer" value={formData.analisisHistoriadoraMujer || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white" rows={4}/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Análisis Contexto Histórico</label>
                                    <textarea name="analisisContextoHistorico" value={formData.analisisContextoHistorico || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white" rows={4}/>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Análisis Específico Deporte Femenino */}
                    <div className="p-4 border border-[#d1c7b8] rounded-md space-y-4 bg-[#fdfaf6]">
                        <h3 className="text-xl font-semibold text-[#5a4e3e] px-2 flex items-center">
                            <span className="mr-2">♀️</span> Análisis: Deporte Femenino (s. XIX - XX)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Tipo de Vestimenta</label>
                                <input 
                                    type="text" 
                                    value={formData.analisisDeporteFemenino?.tipoVestimenta || ''} 
                                    onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, tipoVestimenta: e.target.value } }))}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                    placeholder="Ej: Falda pantalón, Bombachos"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Espacio de Práctica</label>
                                <input 
                                    type="text" 
                                    value={formData.analisisDeporteFemenino?.espacioPractica || ''} 
                                    onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, espacioPractica: e.target.value } }))}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                    placeholder="Ej: Público, Club Privado"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nivel de Competitividad</label>
                                <input 
                                    type="text" 
                                    value={formData.analisisDeporteFemenino?.nivelCompetitividad || ''} 
                                    onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, nivelCompetitividad: e.target.value } }))}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                    placeholder="Ej: Recreativo, Campeonato"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Rol del Espectador</label>
                                <input 
                                    type="text" 
                                    value={formData.analisisDeporteFemenino?.rolEspectador || ''} 
                                    onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, rolEspectador: e.target.value } }))}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                    placeholder="Ej: Mirada masculina, Familiar"
                                />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Influencia Extranjera</label>
                                <input 
                                    type="text" 
                                    value={formData.analisisDeporteFemenino?.influenciaExtranjera || ''} 
                                    onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, influenciaExtranjera: e.target.value } }))}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                    placeholder="Ej: Modelo inglés"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Argumentos A Favor / En Contra</label>
                            <textarea 
                                value={formData.analisisDeporteFemenino?.argumentosFavorContra || ''} 
                                onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, argumentosFavorContra: e.target.value } }))}
                                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                rows={2}
                                placeholder="Ej: Maternidad, Masculinización, Salud"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Terminología Específica (Época)</label>
                            <textarea 
                                value={formData.analisisDeporteFemenino?.terminologiaEspecifica || ''} 
                                onChange={e => setFormData(prev => ({ ...prev, analisisDeporteFemenino: { ...prev.analisisDeporteFemenino, terminologiaEspecifica: e.target.value } }))}
                                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" 
                                rows={2}
                                placeholder="Ej: Marimacho, Sportswoman, Eva moderna"
                            />
                        </div>
                    </div>

                    {/* Investigator fields */}
                     <div className="p-4 border border-[#d1c7b8] rounded-md space-y-4">
                        <h3 className="text-xl font-semibold text-[#5a4e3e] px-2">Notas del Investigador</h3>
                        <div>
                            <label className="block text-sm font-medium">Mis Etiquetas</label>
                            <TagInput 
                                tags={formData.tags || []}
                                onTagsChange={newTags => setFormData(p => ({ ...p, tags: newTags }))}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Relevancia para la Tesis</label>
                            <StarRatingInput rating={formData.relevanciaTesis || 0} onChange={rating => setFormData(p => ({...p, relevanciaTesis: rating}))} />
                        </div>
                         <div>
                            <label htmlFor="citaClave" className="block text-sm font-medium flex items-center">
                                Cita Clave
                                <RefineButton fieldName="citaClave" onRefine={handleRefineField} isRefining={refiningField === 'citaClave'} disabled={!formData.transcripcionCompleta} />
                            </label>
                            <textarea name="citaClave" rows={3} value={formData.citaClave || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                        </div>
                         <div>
                            <label htmlFor="notasAnalisis" className="block text-sm font-medium">Notas de Análisis</label>
                            <textarea name="notasAnalisis" rows={5} value={formData.notasAnalisis || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"/>
                        </div>
                    </div>
                </fieldset>


                <div className="flex justify-end space-x-4">
                    <button type="button" onClick={onCancel} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Cancelar</button>
                    <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#8e7a60] hover:bg-[#7a6a51]">Guardar Artículo</button>
                </div>
            </form>
        </div>
    );
};

export default ArticleForm;
