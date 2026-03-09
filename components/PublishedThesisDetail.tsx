import React from 'react';
import { PublishedThesis, ThesisChapter } from '../types';
import { EditIcon, TrashIcon, XMarkIcon, SparklesIcon, DownloadIcon, ClipboardCopyIcon, BookOpenIcon } from './icons';
import MarkdownRenderer from './MarkdownRenderer';
import { thesisToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';
import { generateThesisCitation } from '../utils/citationUtils';

interface PublishedThesisDetailProps {
  thesis: PublishedThesis;
  onEdit: () => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  chapters: ThesisChapter[];
}

const AnalysisSection: React.FC<{ title: string; content?: string }> = ({ title, content }) => {
    if (!content) return null;
    return (
        <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
            <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3">{title}</h3>
            <MarkdownRenderer content={content} className="prose prose-sm max-w-none text-[#3d352a] leading-relaxed" />
        </div>
    );
};

const PublishedThesisDetail: React.FC<PublishedThesisDetailProps> = ({ thesis, onEdit, onDelete, onClose, chapters }) => {
  const handleExportToObsidian = () => {
    const content = thesisToObsidian(thesis);
    downloadObsidianNote(content, thesis.title);
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const handleCopyCitation = (format: 'APA' | 'Chicago') => {
    const citation = generateThesisCitation(thesis, format);
    handleCopyToClipboard(citation);
    alert(`Cita en formato ${format} copiada al portapapeles.`);
  };

  const linkedChapters = chapters.filter(c => c.linkedTheses?.some(lt => lt.id === thesis.id));

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full bg-white/50 flex flex-col">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#3d352a]">{thesis.title}</h2>
          <p className="text-xl text-[#6f614e] mt-1">{thesis.author} ({thesis.publicationYear})</p>
        </div>
        <div className="flex space-x-2 flex-shrink-0">
          <div className="relative group">
            <button className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 shadow" title="Copiar Cita">
              <ClipboardCopyIcon className="w-5 h-5" />
            </button>
            <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg hidden group-hover:block z-10 border border-gray-200">
              <button onClick={() => handleCopyCitation('APA')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Cita APA</button>
              <button onClick={() => handleCopyCitation('Chicago')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Cita Chicago</button>
            </div>
          </div>
          <button onClick={handleExportToObsidian} className="bg-teal-600 text-white p-2 rounded-full hover:bg-teal-700 shadow" title="Exportar a Obsidian (.md)">
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button onClick={onEdit} className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 shadow" title="Editar Tesis">
            <EditIcon className="w-5 h-5" />
          </button>
          <button onClick={() => onDelete(thesis.id)} className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow" title="Eliminar Tesis">
            <TrashIcon className="w-5 h-5" />
          </button>
          <button onClick={onClose} className="bg-gray-500 text-white p-2 rounded-full hover:bg-gray-600 shadow" title="Cerrar vista">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {linkedChapters.length > 0 && (
             <div className="border border-[#d1c7b8] p-4 rounded-lg bg-white shadow-sm">
                <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
                    <span className="w-5 h-5 mr-2 text-purple-600">📖</span>
                    Vinculado a Capítulos de Tesis
                </h3>
                <div className="space-y-2">
                   {linkedChapters.map(chapter => (
                       <div key={chapter.id} className="p-2 rounded-md bg-purple-50 border border-purple-100">
                           <p className="font-semibold text-purple-800">{chapter.title}</p>
                           <p className="text-xs text-purple-600">{chapter.part}</p>
                       </div>
                   ))}
                </div>
            </div>
        )}

        <div className="border-2 border-amber-500/50 p-6 rounded-lg bg-amber-50/50 shadow-lg">
          <h3 className="text-2xl font-bold text-amber-800 mb-4 flex items-center">
            <SparklesIcon className="w-6 h-6 mr-3 text-amber-600"/>
            Inspiración para su Tesis (Análisis IA)
          </h3>
          <MarkdownRenderer content={thesis.aiInspirationForYourThesis} className="prose max-w-none text-amber-900" />
        </div>

        <AnalysisSection title="Argumento Central" content={thesis.aiCentralArgument} />
        <AnalysisSection title="Análisis Estructural (Índice Comentado)" content={thesis.aiStructuralAnalysis} />
        <AnalysisSection title="Análisis Metodológico" content={thesis.aiMethodologicalAnalysis} />
        <AnalysisSection title="Posicionamiento Historiográfico" content={thesis.aiHistoriographicalPositioning} />
        <AnalysisSection title="Análisis de Fuentes Primarias" content={thesis.aiPrimarySourcesAnalysis} />
      </div>
    </div>
  );
};

export default PublishedThesisDetail;