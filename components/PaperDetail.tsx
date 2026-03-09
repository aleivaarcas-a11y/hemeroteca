
import React from 'react';
import { Paper, Article, RelatedContent } from '../types';
import { EditIcon, TrashIcon, SparklesIcon, NewspaperIcon, PlusIcon, XMarkIcon, BeakerIcon, LoadingSpinner, DownloadIcon, ChatIcon, SendIcon, NotebookIcon, TagIcon, ChartBarIcon } from './icons';
import MarkdownRenderer from './MarkdownRenderer';
import { paperToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';
import { generatePaperCitation } from '../utils/citationUtils';
import { ClipboardCopyIcon } from './icons';
import { askPaperAssistant } from '../services/geminiService';

interface PaperDetailProps {
  paper: Paper;
  articles: Article[];
  chapters: import('../types').ThesisChapter[];
  onEdit: () => void;
  onDelete: (id: string) => void;
  onSelectArticle: (article: Article) => void;
  onRefreshAnalysis: (id: string) => void;
  isRefreshing: boolean;
  onClose: () => void;
  onFindRelatedContent: (source: Paper) => void;
  isFindingRelated: boolean;
  onSelectPaper: (paper: Paper) => void;
}

const Pill: React.FC<{text: string, className?: string}> = ({ text, className = 'bg-[#e9e3d9] text-[#5a4e3e]' }) => (
    <span className={`text-sm font-medium px-3 py-1 rounded-full ${className}`}>
        {text}
    </span>
);

const AnalysisCard: React.FC<{ title: string; content?: string | string[]; icon?: React.ReactNode; }> = ({ title, content, icon }) => {
    if (!content || (Array.isArray(content) && content.length === 0)) return null;
    return (
        <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
            <h4 className="font-bold text-teal-700 mb-2 flex items-center">
                {icon}
                {title}
            </h4>
            {Array.isArray(content) ? (
                <ul className="space-y-2 text-[#3d352a]">
                    {content.map((item, i) => (
                        <li key={i} className="flex justify-between items-start group">
                           <span className="flex-grow pr-2">- {item}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-[#3d352a] leading-relaxed whitespace-pre-wrap">{content}</p>
            )}
        </div>
    );
};

const PaperDetail: React.FC<PaperDetailProps> = ({ paper, articles, chapters, onEdit, onDelete, onSelectArticle, onRefreshAnalysis, isRefreshing, onClose, onFindRelatedContent, isFindingRelated, onSelectPaper }) => {
  const [chatMessage, setChatMessage] = React.useState('');
  const [chatHistory, setChatHistory] = React.useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [isChatLoading, setIsChatLoading] = React.useState(false);
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || isChatLoading) return;
    
    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);
    
    try {
      const response = await askPaperAssistant(paper, userMsg);
      setChatHistory(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'model', content: "Lo siento, hubo un error al procesar tu pregunta." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const exportSingleToNotebookLM = () => {
    let content = "FUENTE: HEMEROTECA HISTÓRICA AI - PAPER INDIVIDUAL\n";
    content += `Generado para NotebookLM - ${new Date().toLocaleDateString()}\n\n`;
    content += "================================================================\n";
    content += `# TÍTULO: ${paper.title}\n`;
    content += `AUTORES: ${paper.authors.join(', ')}\n`;
    content += `AÑO: ${paper.publicationYear || '?'}\n`;
    content += `REVISTA: ${paper.journal || '?'}\n`;
    content += "================================================================\n\n";

    content += "## ABSTRACT\n";
    content += `${paper.abstract}\n\n`;

    content += "## ANÁLISIS IA\n";
    if (paper.aiSummary) content += `### Resumen:\n${paper.aiSummary}\n\n`;
    if (paper.aiKeyArguments) content += `### Argumentos Clave:\n${paper.aiKeyArguments.join('\n')}\n\n`;
    if (paper.aiMethodology) content += `### Metodología:\n${paper.aiMethodology}\n\n`;
    if (paper.aiContribution) content += `### Contribución:\n${paper.aiContribution}\n\n`;
    if (paper.aiHistoriographicalDebate) content += `### Debate Historiográfico:\n${paper.aiHistoriographicalDebate}\n\n`;
    if (paper.aiTheoreticalFramework) content += `### Marco Teórico:\n${paper.aiTheoreticalFramework}\n\n`;
    if (paper.aiSchoolOfThought) content += `### Escuela de Pensamiento:\n${paper.aiSchoolOfThought}\n\n`;
    
    if (paper.aiAuthorConcepts && paper.aiAuthorConcepts.length > 0) {
        content += "### Conceptos del Autor:\n";
        paper.aiAuthorConcepts.forEach(c => content += `- ${c.term}: ${c.definition}\n`);
        content += "\n";
    }

    if (paper.aiKeyThesisPoints && paper.aiKeyThesisPoints.length > 0) {
        content += "### Puntos Clave para la Tesis:\n";
        paper.aiKeyThesisPoints.forEach(p => content += `- ${p}\n`);
        content += "\n";
    }

    if (paper.notasAnalisis) {
         content += "## NOTAS DEL INVESTIGADOR\n";
         content += `${paper.notasAnalisis}\n\n`;
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `export_paper_${paper.id}_notebooklm.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const linkedArticles = React.useMemo(() => {
    if (!paper.linkedArticleIds) return [];
    return articles.filter(a => paper.linkedArticleIds?.includes(a.id));
  }, [paper.linkedArticleIds, articles]);
  
  const handleSelectRelated = (related: RelatedContent) => {
      if(related.sourceType === 'article') {
          onSelectArticle({id: related.sourceId} as Article);
      } else if (related.sourceType === 'paper') {
          onSelectPaper({id: related.sourceId} as Paper);
      }
  }

  const handleExportToObsidian = () => {
    const content = paperToObsidian(paper);
    downloadObsidianNote(content, paper.title);
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const handleCopyCitation = (format: 'APA' | 'Chicago') => {
    const citation = generatePaperCitation(paper, format);
    handleCopyToClipboard(citation);
    alert(`Cita en formato ${format} copiada al portapapeles.`);
  };
  
  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full bg-white/50 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-3xl font-bold text-[#3d352a]">{paper.title}</h2>
          <p className="text-xl text-[#6f614e] mt-1">{(paper.authors || []).join(', ')}</p>
          <div className="text-lg text-[#6f614e] mt-2 flex items-center space-x-2">
            <span>{paper.journal || 'Publicación desconocida'} ({paper.publicationYear})</span>
          </div>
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
          <button onClick={exportSingleToNotebookLM} className="bg-indigo-500 text-white p-2 rounded-full hover:bg-indigo-600 transition-colors duration-200 shadow" title="Exportar para NotebookLM">
            <NotebookIcon className="w-5 h-5" />
          </button>
          <button onClick={handleExportToObsidian} className="bg-teal-600 text-white p-2 rounded-full hover:bg-teal-700 transition-colors duration-200 shadow" title="Exportar a Obsidian (.md)">
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button onClick={onEdit} className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors duration-200 shadow" title="Editar paper">
            <EditIcon className="w-5 h-5" />
          </button>
          <button onClick={() => onDelete(paper.id)} className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors duration-200 shadow" title="Eliminar paper">
            <TrashIcon className="w-5 h-5" />
          </button>
           <button onClick={onClose} className="bg-gray-500 text-white p-2 rounded-full hover:bg-gray-600 transition-colors duration-200 shadow" title="Cerrar vista">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Refresh section */}
      <div className="my-4 p-4 border border-teal-500/30 bg-teal-50/50 rounded-lg flex items-center justify-between">
          <div>
              <h3 className="font-semibold text-teal-800">Análisis con IA</h3>
              <p className="text-sm text-teal-700">Vuelva a ejecutar el análisis para encontrar nuevos vínculos con artículos de prensa añadidos recientemente.</p>
          </div>
          <button
              onClick={() => onRefreshAnalysis(paper.id)}
              disabled={isRefreshing}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400"
          >
              <SparklesIcon className={`-ml-1 mr-2 h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Refrescando...' : 'Refrescar Análisis'}
          </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-8 mt-4">
            {/* Abstract and Keywords */}
            <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Abstract y Palabras Clave</h3>
                <p className="text-base text-[#3d352a] leading-relaxed italic mb-4">{paper.abstract}</p>
                {paper.keywords && paper.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {paper.keywords.map(kw => <Pill key={kw} text={kw} />)}
                    </div>
                )}
            </div>

            {/* Investigator Notes */}
            <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">Notas del Investigador</h3>
                {paper.tags && paper.tags.length > 0 && (
                     <div className="mb-4">
                        <h4 className="font-bold text-sm text-[#3d352a] mb-2">Mis Etiquetas:</h4>
                         <div className="flex flex-wrap gap-2">
                            {paper.tags.map((tag) => <Pill key={tag} text={tag} className="bg-purple-100 text-purple-800" />)}
                        </div>
                    </div>
                )}
                {paper.notasAnalisis && (
                     <div>
                        <h4 className="font-bold text-sm text-[#3d352a] mb-2">Notas de Análisis:</h4>
                        <MarkdownRenderer content={paper.notasAnalisis} className="prose prose-sm max-w-none text-[#3d352a] leading-relaxed" />
                    </div>
                )}
            </div>


            {/* Critical Analysis Section */}
            <div className="border-2 border-teal-600 p-4 rounded-lg bg-teal-50/30 shadow-lg">
              <h3 className="text-2xl font-bold text-teal-800 mb-4 flex items-center">
                <SparklesIcon className="w-6 h-6 mr-3"/>
                Análisis Crítico para la Tesis
              </h3>
              <div className="space-y-4">
                <AnalysisCard title="Análisis Crítico (Fortalezas y Debilidades)" content={paper.aiCriticalAnalysis} />
                <AnalysisCard title="Puntos Clave para la Tesis" content={paper.aiKeyThesisPoints} />
                <AnalysisCard title="Conexiones con Temas de la Tesis" content={paper.aiConnectionsToThesis} />
              </div>
            </div>

            {/* Historiographical Analysis Section */}
            <div>
              <h3 className="text-2xl font-semibold text-[#5a4e3e] mb-4">Análisis Historiográfico Avanzado (IA)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnalysisCard title="Resumen (IA)" content={paper.aiSummary} />
                <AnalysisCard title="Argumentos Clave" content={paper.aiKeyArguments} />
                <AnalysisCard title="Metodología" content={paper.aiMethodology} />
                <AnalysisCard title="Contribución Principal" content={paper.aiContribution} />
                <AnalysisCard title="Debate Historiográfico" content={paper.aiHistoriographicalDebate} />
                <AnalysisCard title="Marco Teórico" content={paper.aiTheoreticalFramework} />
                <AnalysisCard title="Escuela de Pensamiento" content={paper.aiSchoolOfThought} icon={<BeakerIcon className="w-4 h-4 mr-2" />} />
                <AnalysisCard title="Fuentes Primarias" content={paper.aiPrimarySources} />
                <AnalysisCard title="Futuras Vías de Investigación" content={paper.aiFutureResearch} />
              </div>
            </div>

            {/* Advanced Mapping: Bibliography & Concepts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paper.aiBibliography && paper.aiBibliography.length > 0 && (
                    <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                        <h3 className="text-lg font-bold text-[#5a4e3e] mb-3 flex items-center">
                            <PlusIcon className="w-4 h-4 mr-2" />
                            Asistente de "Snowballing" (Bibliografía Clave)
                        </h3>
                        <div className="space-y-3">
                            {paper.aiBibliography.map((bib, i) => (
                                <div key={i} className={`p-2 rounded border ${bib.isEssential ? 'border-amber-300 bg-amber-50' : 'border-gray-100 bg-gray-50'}`}>
                                    <p className="text-sm font-bold">{bib.title}</p>
                                    <p className="text-xs text-gray-600">{bib.author}</p>
                                    <p className="text-xs italic mt-1 text-amber-800">{bib.reason}</p>
                                    {bib.isEssential && <span className="text-[10px] font-bold text-amber-600 uppercase">Imprescindible</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {paper.aiAuthorConcepts && paper.aiAuthorConcepts.length > 0 && (
                    <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                        <h3 className="text-lg font-bold text-[#5a4e3e] mb-3 flex items-center">
                            <TagIcon className="w-4 h-4 mr-2" />
                            Glosario de Conceptos Propios
                        </h3>
                        <div className="space-y-3">
                            {paper.aiAuthorConcepts.map((concept, i) => (
                                <div key={i} className="p-2 rounded border border-indigo-100 bg-indigo-50/30">
                                    <p className="text-sm font-bold text-indigo-900">{concept.term}</p>
                                    <p className="text-xs text-indigo-800 mt-1">{concept.definition}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Extracted Data & Tables */}
            {paper.aiExtractedData && paper.aiExtractedData.length > 0 && (
                <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                    <h3 className="text-lg font-bold text-[#5a4e3e] mb-3 flex items-center">
                        <ChartBarIcon className="w-4 h-4 mr-2" />
                        Extracción de Tablas y Datos
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Etiqueta/Campo</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor Extraído</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paper.aiExtractedData.map((data, i) => (
                                    <tr key={i}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{data.label}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500">{data.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Linked Articles */}
            {linkedArticles.length > 0 && (
              <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                  <NewspaperIcon className="w-5 h-5 mr-2 text-[#8e7a60]" />
                  Artículos de Prensa Vinculados
                </h3>
                <div className="space-y-2">
                  {linkedArticles.map(article => (
                    <div key={article.id} onClick={() => onSelectArticle(article)} className="p-2 rounded-md hover:bg-[#e9e3d9] cursor-pointer transition-colors">
                      <p className="font-semibold text-blue-700">{article.titulo}</p>
                      <p className="text-xs text-[#6f614e]">{article.fechaPublicacion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Linked Chapters */}
            {chapters.filter(c => c.linkedPapers?.some(lp => lp.id === paper.id)).length > 0 && (
                 <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                        <span className="w-5 h-5 mr-2 text-purple-600">📖</span>
                        Vinculado a Capítulos de Tesis
                    </h3>
                    <div className="space-y-2">
                       {chapters.filter(c => c.linkedPapers?.some(lp => lp.id === paper.id)).map(chapter => (
                           <div key={chapter.id} className="p-2 rounded-md bg-purple-50 border border-purple-100">
                               <p className="font-semibold text-purple-800">{chapter.title}</p>
                               <p className="text-xs text-purple-600">{chapter.part}</p>
                           </div>
                       ))}
                    </div>
                </div>
            )}
        </div>
         <div className="lg:col-span-1 space-y-4 mt-4">
             <div className="border-2 border-purple-500/30 bg-purple-50/50 rounded-lg p-4 sticky top-4">
                <h3 className="font-semibold text-purple-800 flex items-center"><BeakerIcon className="w-5 h-5 mr-2" />Contenido Relacionado</h3>
                 <button onClick={() => onFindRelatedContent(paper)} disabled={isFindingRelated} className="w-full text-sm mt-2 flex items-center justify-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400">
                     {isFindingRelated ? <LoadingSpinner className="w-4 h-4 mr-2" /> : <SparklesIcon className="w-4 h-4 mr-2" />}
                     {isFindingRelated ? 'Buscando...' : 'Descubrir Conexiones'}
                 </button>
                 {paper.aiRelatedContent && (
                     <div className="mt-4 space-y-2">
                         {paper.aiRelatedContent.map(related => (
                             <div key={related.sourceId} onClick={() => handleSelectRelated(related)} className="p-2 bg-white/70 rounded-md hover:bg-white cursor-pointer border">
                                 <p className="text-xs font-bold text-blue-800">{related.title}</p>
                                 <p className="text-xs italic text-purple-700 mt-1">"{related.justification}"</p>
                             </div>
                         ))}
                     </div>
                 )}
            </div>

            {/* Paper Assistant Chat */}
            <div className="border-2 border-indigo-500/30 bg-indigo-50/50 rounded-lg p-4 sticky top-[300px] flex flex-col h-[400px]">
                <h3 className="font-semibold text-indigo-800 flex items-center mb-3">
                    <ChatIcon className="w-5 h-5 mr-2" />
                    Asistente del Paper
                </h3>
                <div className="flex-grow overflow-y-auto space-y-3 mb-3 pr-2 custom-scrollbar">
                    {chatHistory.length === 0 && (
                        <p className="text-xs text-indigo-600 italic text-center mt-10">Pregunta cualquier detalle sobre este paper...</p>
                    )}
                    {chatHistory.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-2 rounded-lg text-xs ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-indigo-200 text-indigo-900'}`}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {isChatLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white border border-indigo-200 p-2 rounded-lg">
                                <LoadingSpinner className="w-4 h-4 text-indigo-600" />
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="Escribe tu pregunta..."
                        className="flex-grow bg-white border border-indigo-300 rounded-md px-3 py-1.5 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={isChatLoading || !chatMessage.trim()}
                        className="p-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
                    >
                        <SendIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default PaperDetail;
