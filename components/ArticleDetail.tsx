
import React, { useState } from 'react';
import { Article, Publication, Paper, RelatedContent } from '../types';
import { EditIcon, TrashIcon, StarIcon, SparklesIcon, ClipboardCopyIcon, ScienceIcon, PlusIcon, XMarkIcon, ScholarIcon, BeakerIcon, LoadingSpinner, TagIcon, DownloadIcon } from './icons';
import MarkdownRenderer from './MarkdownRenderer';
import { articleToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';
import { generateArticleCitation } from '../utils/citationUtils';

interface ArticleDetailProps {
  article: Article;
  publication: Publication | undefined;
  papers: Paper[]; // All papers to find links
  chapters: import('../types').ThesisChapter[];
  onEdit: () => void;
  onDelete: (id: string) => void;
  onSelectPaper: (paper: Paper) => void;
  onClose: () => void;
  onFindRelatedContent: (source: Article) => void;
  isFindingRelated: boolean;
  onSelectArticle: (article: Article) => void;
  onOpenOCRCorrection: () => void;
}

const Pill: React.FC<{text: string, className?: string}> = ({ text, className = 'bg-[#e9e3d9] text-[#5a4e3e]' }) => (
    <span className={`text-sm font-medium px-3 py-1 rounded-full ${className}`}>
        {text}
    </span>
);

const StarRatingDisplay: React.FC<{rating: number}> = ({ rating }) => (
    <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
            <span key={star}>
              <StarIcon className="w-5 h-5 text-amber-500" filled={star <= rating} />
            </span>
        ))}
    </div>
);

const ExpertAnalysisSection: React.FC<{title: string, content?: string}> = ({ title, content }) => {
    if (!content) return null;
    return (
        <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
            <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                <SparklesIcon className="w-5 h-5 mr-2 text-teal-600" />
                {title}
            </h3>
            <p className="text-base text-[#3d352a] leading-relaxed whitespace-pre-wrap">{content}</p>
        </div>
    );
};

const ArticleDetail: React.FC<ArticleDetailProps> = ({ article, publication, papers, chapters, onEdit, onDelete, onSelectPaper, onClose, onFindRelatedContent, isFindingRelated, onSelectArticle, onOpenOCRCorrection }) => {
  const [activeTab, setActiveTab] = useState<'articulo' | 'transcripcion' | 'analisis' | 'analisisExpertos' | 'notas'>('articulo');

  const linkedPapers = React.useMemo(() => {
    if (!article.linkedPaperIds) return [];
    return papers.filter(p => article.linkedPaperIds?.includes(p.id));
  }, [article.linkedPaperIds, papers]);

  const renderArrayAsPills = (data: string[] | undefined, title: string) => {
    if (!data || data.length === 0) return null;
    return (
        <div>
            <h4 className="font-bold text-[#3d352a] mb-2">{title}</h4>
             <div className="flex flex-wrap gap-2">
                {data.map((item, index) => <Pill key={index} text={item} />)}
            </div>
        </div>
    )
  }

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Maybe show a small notification toast in the future
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };
  
  const handleSelectRelated = (related: RelatedContent) => {
      if(related.sourceType === 'article') {
          // The related article object might not be in the current context, so we just create a minimal one to select it.
          // App.tsx will find the full object from its state.
          onSelectArticle({id: related.sourceId} as Article);
      } else if (related.sourceType === 'paper') {
          onSelectPaper({id: related.sourceId} as Paper);
      }
  }

  const handleExportToObsidian = () => {
    const content = articleToObsidian(article, publication?.nombre || 'Publicación desconocida');
    downloadObsidianNote(content, article.titulo);
  };

  const handleCopyCitation = (format: 'APA' | 'Chicago') => {
    const citation = generateArticleCitation(article, publication?.nombre || 'Publicación desconocida', format);
    handleCopyToClipboard(citation);
    alert(`Cita en formato ${format} copiada al portapapeles.`);
  };


  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full bg-white/50 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-grow pr-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded select-all" title="ID Único del Artículo">ID: {article.id}</span>
            <button onClick={() => handleCopyToClipboard(article.id)} className="text-gray-400 hover:text-gray-600" title="Copiar ID">
                <ClipboardCopyIcon className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-3xl font-bold text-[#3d352a]">{article.titulo}</h2>
          {article.subtitulo && <p className="text-xl text-[#6f614e] mt-1">{article.subtitulo}</p>}
          <div className="text-lg text-[#6f614e] mt-2 flex items-center space-x-2 flex-wrap gap-y-2">
            <span>{publication?.nombre || 'Publicación desconocida'} | {article.fechaPublicacion}</span>
            {publication?.ideologia && <Pill text={publication.ideologia} className="bg-teal-100 text-teal-800" />}
          </div>
          <p className="text-md text-[#6f614e] mt-1">
            Por <span className="font-semibold">{article.autoria.nombre}</span> ({article.autoria.genero}) | {article.seccionPeriodico && `Sección: ${article.seccionPeriodico}`} | {article.pagina && `Página ${article.pagina}`}
          </p>
        </div>
        <div className="flex space-x-2 flex-shrink-0">
          <div className="relative group">
            <button className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 transition-colors duration-200 shadow" title="Copiar Cita">
              <ClipboardCopyIcon className="w-5 h-5" />
            </button>
            <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg hidden group-hover:block z-10 border border-gray-200">
              <button onClick={() => handleCopyCitation('APA')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Cita APA</button>
              <button onClick={() => handleCopyCitation('Chicago')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Cita Chicago</button>
            </div>
          </div>
          <button onClick={handleExportToObsidian} className="bg-teal-600 text-white p-2 rounded-full hover:bg-teal-700 transition-colors duration-200 shadow" title="Exportar a Obsidian (.md)">
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button onClick={onEdit} className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors duration-200 shadow" title="Editar artículo">
            <EditIcon className="w-5 h-5" />
          </button>
          <button onClick={() => onDelete(article.id)} className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors duration-200 shadow" title="Eliminar artículo">
            <TrashIcon className="w-5 h-5" />
          </button>
          <button onClick={onClose} className="bg-gray-500 text-white p-2 rounded-full hover:bg-gray-600 transition-colors duration-200 shadow" title="Cerrar vista">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button onClick={() => setActiveTab('articulo')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'articulo' ? 'border-[#8e7a60] text-[#5a4e3e]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            Artículo
          </button>
           <button onClick={() => setActiveTab('transcripcion')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'transcripcion' ? 'border-[#8e7a60] text-[#5a4e3e]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            Transcripción
          </button>
          <button onClick={() => setActiveTab('analisis')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'analisis' ? 'border-[#8e7a60] text-[#5a4e3e]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            Análisis
          </button>
           <button onClick={() => setActiveTab('analisisExpertos')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'analisisExpertos' ? 'border-[#8e7a60] text-[#5a4e3e]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            Análisis de Expertos
          </button>
          <button onClick={() => setActiveTab('notas')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'notas' ? 'border-[#8e7a60] text-[#5a4e3e]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            Notas del Investigador
          </button>
        </nav>
      </div>

      <div className="mt-6 flex-grow">
        {activeTab === 'articulo' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-2 space-y-6">
                    {article.imagen && (
                        <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm max-w-2xl mx-auto">
                            <img src={article.imagen} alt="Recorte del artículo" className="w-full h-auto object-contain rounded" />
                        </div>
                    )}
                     <div>
                        <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Resumen</h3>
                        <p className="text-base text-[#3d352a] leading-relaxed whitespace-pre-wrap">{article.resumen}</p>
                    </div>
                     {linkedPapers.length > 0 && (
                         <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                            <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                                <ScienceIcon className="w-5 h-5 mr-2 text-teal-600" />
                                Vinculado a Papers Científicos
                            </h3>
                            <div className="space-y-2">
                               {linkedPapers.map(paper => (
                                   <div key={paper.id} onClick={() => onSelectPaper(paper)} className="p-2 rounded-md hover:bg-[#e9e3d9] cursor-pointer transition-colors">
                                       <p className="font-semibold text-blue-700">{paper.title}</p>
                                       <p className="text-xs text-[#6f614e]">{(paper.authors || []).join(', ')} ({paper.publicationYear})</p>
                                   </div>
                               ))}
                            </div>
                        </div>
                    )}
                    {chapters.filter(c => c.linkedArticles?.some(la => la.id === article.id)).length > 0 && (
                         <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                            <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                                <span className="w-5 h-5 mr-2 text-purple-600">📖</span>
                                Vinculado a Capítulos de Tesis
                            </h3>
                            <div className="space-y-2">
                               {chapters.filter(c => c.linkedArticles?.some(la => la.id === article.id)).map(chapter => (
                                   <div key={chapter.id} className="p-2 rounded-md bg-purple-50 border border-purple-100">
                                       <p className="font-semibold text-purple-800">{chapter.title}</p>
                                       <p className="text-xs text-purple-600">{chapter.part}</p>
                                   </div>
                               ))}
                            </div>
                        </div>
                    )}
                 </div>
                 <div className="lg:col-span-1 space-y-4">
                     <div className="border-2 border-purple-500/30 bg-purple-50/50 rounded-lg p-4">
                        <h3 className="font-semibold text-purple-800 flex items-center"><BeakerIcon className="w-5 h-5 mr-2" />Contenido Relacionado</h3>
                         <button onClick={() => onFindRelatedContent(article)} disabled={isFindingRelated} className="w-full text-sm mt-2 flex items-center justify-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400">
                             {isFindingRelated ? <LoadingSpinner className="w-4 h-4 mr-2" /> : <SparklesIcon className="w-4 h-4 mr-2" />}
                             {isFindingRelated ? 'Buscando...' : 'Descubrir Conexiones'}
                         </button>
                         {article.aiRelatedContent && (
                             <div className="mt-4 space-y-2">
                                 {article.aiRelatedContent.map(related => (
                                     <div key={related.sourceId} onClick={() => handleSelectRelated(related)} className="p-2 bg-white/70 rounded-md hover:bg-white cursor-pointer border">
                                         <p className="text-xs font-bold text-blue-800">{related.title}</p>
                                         <p className="text-xs italic text-purple-700 mt-1">"{related.justification}"</p>
                                     </div>
                                 ))}
                             </div>
                         )}
                    </div>
                 </div>
            </div>
        )}

        {activeTab === 'transcripcion' && (
             <div>
                <div className="flex justify-between items-center border-b border-[#d1c7b8] pb-2 mb-3">
                    <h3 className="text-xl font-semibold text-[#5a4e3e]">Transcripción Completa</h3>
                    <button 
                        onClick={onOpenOCRCorrection}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded hover:bg-teal-100 transition-colors"
                    >
                        <EditIcon className="w-4 h-4 mr-2" />
                        Corregir OCR (Split View)
                    </button>
                </div>
                <div className="prose max-w-none text-base bg-[#fdfaf6] p-4 rounded-md border border-[#e9e3d9] text-[#3d352a] leading-relaxed whitespace-pre-wrap">
                    {article.transcripcionCompleta || 'No hay una transcripción disponible.'}
                </div>
            </div>
        )}

        {activeTab === 'analisis' && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                        <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Análisis de Contenido</h3>
                        <div className="space-y-4">
                            <div><h4 className="font-bold text-[#3d352a]">Tipo de artículo:</h4><p className="text-[#6f614e]">{article.tipoArticulo || 'No especificado'}</p></div>
                            {renderArrayAsPills(article.deportes, "Deportes")}
                            {renderArrayAsPills(article.tipoPractica, "Tipo de Práctica")}
                            {renderArrayAsPills(article.lugarPractica, "Lugar de Práctica")}
                            {article.protagonistas && article.protagonistas.length > 0 && (
                                <div>
                                    <h4 className="font-bold text-[#3d352a] mb-2">Protagonistas</h4>
                                    <ul className="list-disc pl-5 space-y-1 text-[#6f614e]">
                                        {article.protagonistas.map((p, i) => <li key={i}>{p.nombre} <span className="text-xs">({p.rol}, {p.nacionalidad})</span></li>)}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Nuevo Bloque: Análisis Deporte Femenino */}
                    {article.analisisDeporteFemenino && (
                        <div className="border border-[#d1c7b8] p-4 rounded-lg bg-[#fdfaf6] shadow-sm">
                            <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                                <span className="mr-2">♀️</span> Deporte Femenino (s. XIX - XX)
                            </h3>
                            <div className="space-y-3 text-sm">
                                {article.analisisDeporteFemenino.tipoVestimenta && (
                                    <div><span className="font-bold text-[#3d352a]">Vestimenta:</span> <span className="text-[#6f614e]">{article.analisisDeporteFemenino.tipoVestimenta}</span></div>
                                )}
                                {article.analisisDeporteFemenino.espacioPractica && (
                                    <div><span className="font-bold text-[#3d352a]">Espacio:</span> <span className="text-[#6f614e]">{article.analisisDeporteFemenino.espacioPractica}</span></div>
                                )}
                                {article.analisisDeporteFemenino.nivelCompetitividad && (
                                    <div><span className="font-bold text-[#3d352a]">Nivel:</span> <span className="text-[#6f614e]">{article.analisisDeporteFemenino.nivelCompetitividad}</span></div>
                                )}
                                {article.analisisDeporteFemenino.rolEspectador && (
                                    <div><span className="font-bold text-[#3d352a]">Rol Espectador:</span> <span className="text-[#6f614e]">{article.analisisDeporteFemenino.rolEspectador}</span></div>
                                )}
                                {article.analisisDeporteFemenino.influenciaExtranjera && (
                                    <div><span className="font-bold text-[#3d352a]">Influencia:</span> <span className="text-[#6f614e]">{article.analisisDeporteFemenino.influenciaExtranjera}</span></div>
                                )}
                                {article.analisisDeporteFemenino.terminologiaEspecifica && (
                                    <div><span className="font-bold text-[#3d352a]">Terminología:</span> <p className="text-[#6f614e] italic mt-1">{article.analisisDeporteFemenino.terminologiaEspecifica}</p></div>
                                )}
                                {article.analisisDeporteFemenino.argumentosFavorContra && (
                                    <div><span className="font-bold text-[#3d352a]">Argumentos:</span> <p className="text-[#6f614e] mt-1">{article.analisisDeporteFemenino.argumentosFavorContra}</p></div>
                                )}
                            </div>
                        </div>
                    )}

                     <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                        <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Análisis Visual y Material</h3>
                        <div className="space-y-4">
                             <div><h4 className="font-bold text-[#3d352a]">Presencia de Imagen:</h4><p className="text-[#6f614e]">{article.presenciaImagen || 'No especificado'}</p></div>
                             {article.presenciaImagen !== 'sin_imagen' && <div><h4 className="font-bold text-[#3d352a]">Encuadre Fotográfico:</h4><p className="text-[#6f614e]">{article.encuadreFotografico || 'No especificado'}</p></div>}
                             {article.publicidadAdyacente && <div><h4 className="font-bold text-[#3d352a]">Publicidad Adyacente:</h4><p className="text-[#6f614e] whitespace-pre-wrap">{article.publicidadAdyacente}</p></div>}
                        </div>
                    </div>
                     {article.busquedasSugeridas && article.busquedasSugeridas.length > 0 && (
                        <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm col-span-1 md:col-span-2">
                            <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Sugerencias para Hemerotecas Digitales</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left text-gray-500">
                                    <thead className="text-xs text-[#5a4e3e] uppercase bg-[#e9e3d9]">
                                        <tr>
                                            <th scope="col" className="px-6 py-3">Término Normalizado</th>
                                            <th scope="col" className="px-6 py-3">Término de Época / OCR</th>
                                            <th scope="col" className="px-6 py-3 text-center">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {article.busquedasSugeridas.map((s, i) => (
                                            <tr key={i} className="bg-white border-b border-[#e9e3d9]">
                                                <td className="px-6 py-4 font-medium text-gray-900">{s.terminoNormalizado}</td>
                                                <td className="px-6 py-4 font-mono text-sm">{s.terminoEpocaOCR}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex items-center justify-center space-x-4">
                                                        <button onClick={() => handleCopyToClipboard(s.terminoEpocaOCR)} title="Copiar término de búsqueda" className="text-[#8e7a60] hover:text-[#5a4e3e]">
                                                            <ClipboardCopyIcon className="w-5 h-5"/>
                                                        </button>
                                                        <a 
                                                            href={`https://scholar.google.com/scholar?q=${encodeURIComponent(s.terminoNormalizado)}`} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            title={`Buscar "${s.terminoNormalizado}" en Google Scholar`}
                                                            className="text-[#8e7a60] hover:text-[#5a4e3e]"
                                                        >
                                                            <ScholarIcon className="w-5 h-5"/>
                                                        </a>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
                 <div className="space-y-6">
                    <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                        <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Análisis del Discurso</h3>
                        <div className="space-y-4">
                            {renderArrayAsPills(article.tonoDiscurso, "Tono del Discurso")}
                            {renderArrayAsPills(article.ejeAnalitico, "Eje Analítico")}
                            {renderArrayAsPills(article.representacionCorporal, "Representación Corporal")}
                            {renderArrayAsPills(article.claseSocial, "Clase Social Asociada")}
                            {renderArrayAsPills(article.lenguajeClave, "Lenguaje Clave")}
                        </div>
                    </div>
                    {(article.analisisComposicionVisual || article.analisisSimbolicoImagen || article.impactoEmocionalImagen) && (
                        <div className="border-2 border-teal-600/50 p-4 rounded-lg bg-teal-50/50 shadow-sm space-y-4">
                            <h3 className="text-xl font-semibold text-teal-800 flex items-center">
                                <SparklesIcon className="w-5 h-5 mr-2" />
                                Análisis Visual Avanzado (IA)
                            </h3>
                            {article.descripcionImagen && <div><h4 className="font-bold text-teal-700">Descripción General:</h4><p className="text-sm whitespace-pre-wrap">{article.descripcionImagen}</p></div>}
                            {article.analisisComposicionVisual && <div><h4 className="font-bold text-teal-700">Composición Visual:</h4><p className="text-sm whitespace-pre-wrap">{article.analisisComposicionVisual}</p></div>}
                            {article.analisisSimbolicoImagen && <div><h4 className="font-bold text-teal-700">Análisis Simbólico:</h4><p className="text-sm whitespace-pre-wrap">{article.analisisSimbolicoImagen}</p></div>}
                            {article.impactoEmocionalImagen && <div><h4 className="font-bold text-teal-700">Impacto Emocional:</h4><p className="text-sm whitespace-pre-wrap">{article.impactoEmocionalImagen}</p></div>}
                        </div>
                    )}
                </div>
             </div>
        )}

        {activeTab === 'analisisExpertos' && (
            <div className="space-y-6">
                <ExpertAnalysisSection 
                    title="Perspectiva: Historiador del Deporte"
                    content={article.analisisHistoriadorDeporte}
                />
                 <ExpertAnalysisSection 
                    title="Perspectiva: Historiadora de la Mujer en España"
                    content={article.analisisHistoriadoraMujer}
                />
                 <ExpertAnalysisSection 
                    title="Análisis de Contexto Histórico General"
                    content={article.analisisContextoHistorico}
                />
            </div>
        )}

        {activeTab === 'notas' && (
            <div className="space-y-6">
                <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                     <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Etiquetado Personal</h3>
                     {renderArrayAsPills(article.tags, "Mis Etiquetas")}
                </div>
                <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Valoración y Citas</h3>
                    <div className="flex items-center space-x-2 mb-4">
                        <h4 className="font-bold text-[#3d352a]">Relevancia para la Tesis:</h4>
                        <StarRatingDisplay rating={article.relevanciaTesis || 0} />
                    </div>
                     {article.citaClave && (
                        <div>
                            <h4 className="font-bold text-[#3d352a]">Cita Clave:</h4>
                            <blockquote className="border-l-4 border-[#8e7a60] pl-4 italic text-[#3d352a] my-2">{article.citaClave}</blockquote>
                        </div>
                    )}
                </div>
                 {article.notasAnalisis && (
                     <div>
                        <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Notas de Análisis</h3>
                        <MarkdownRenderer content={article.notasAnalisis} className="prose max-w-none text-base bg-[#fdfaf6] p-4 rounded-md border border-[#e9e3d9] text-[#3d352a] leading-relaxed" />
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default ArticleDetail;
