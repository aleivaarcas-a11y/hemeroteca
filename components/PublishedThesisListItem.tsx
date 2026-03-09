import React from 'react';
import { PublishedThesis, ThesisChapter } from '../types';
import { TrashIcon, ClipboardCopyIcon, BookOpenIcon } from './icons';
import { generateThesisCitation } from '../utils/citationUtils';

interface PublishedThesisListItemProps {
  thesis: PublishedThesis;
  onSelect: (thesis: PublishedThesis) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  chapters?: ThesisChapter[];
}

const PublishedThesisListItem: React.FC<PublishedThesisListItemProps> = ({ thesis, onSelect, onDelete, isSelected, chapters = [] }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(thesis.id);
  };

  const handleCopyCitation = (e: React.MouseEvent, format: 'APA' | 'Chicago') => {
    e.stopPropagation();
    const citation = generateThesisCitation(thesis, format);
    navigator.clipboard.writeText(citation).then(() => {
        alert(`Cita en formato ${format} copiada al portapapeles.`);
    });
  };
  
  const linkedChapters = chapters.filter(c => c.linkedTheses?.some(lt => lt.id === thesis.id));

  let liClasses = `p-4 cursor-pointer border-b border-[#d1c7b8] hover:bg-[#e9e3d9] transition-colors duration-200 flex justify-between items-center`;
  if (isSelected) {
      liClasses += ' bg-[#e9e3d9] border-l-4 border-amber-600';
  } else {
      liClasses += ' border-l-4 border-transparent';
  }

  return (
    <li className={liClasses} onClick={() => onSelect(thesis)}>
      <div className="flex-grow overflow-hidden pr-4">
        <h3 className="font-bold text-md text-[#3d352a] truncate">{thesis.title}</h3>
        <p className="text-sm text-[#6f614e] truncate">{thesis.author}</p>
        <p className="text-xs text-[#8e7a60] truncate">{thesis.publicationYear}</p>
        {linkedChapters.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
                {linkedChapters.map(c => (
                    <span key={c.id} className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-purple-100 text-purple-800 border border-purple-200" title={`Vinculado a: ${c.title}`}>
                        <BookOpenIcon className="w-2.5 h-2.5 mr-1" />
                        {c.part ? `${c.part.substring(0, 6)}...` : 'Capítulo'}
                    </span>
                ))}
            </div>
        )}
      </div>
      <div className="flex-shrink-0 flex space-x-1">
        <div className="relative group">
            <button
                onClick={(e) => e.stopPropagation()}
                className="p-2 text-indigo-500 rounded-full hover:bg-indigo-100 transition-colors duration-200"
                title="Copiar Cita"
            >
                <ClipboardCopyIcon className="w-5 h-5" />
            </button>
            <div className="absolute right-0 bottom-full mb-2 w-32 bg-white rounded-md shadow-lg hidden group-hover:block z-10 border border-gray-200">
                <button onClick={(e) => handleCopyCitation(e, 'APA')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Cita APA</button>
                <button onClick={(e) => handleCopyCitation(e, 'Chicago')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Cita Chicago</button>
            </div>
        </div>
        <button
            onClick={handleDelete}
            className="p-2 text-red-500 rounded-full hover:bg-red-100 transition-colors duration-200"
            title="Enviar a la papelera"
        >
            <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    </li>
  );
};

export default PublishedThesisListItem;