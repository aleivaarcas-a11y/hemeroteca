
import React from 'react';
import { Paper, ThesisChapter } from '../types';
import { TrashIcon, BookOpenIcon } from './icons';

interface PaperListItemProps {
  paper: Paper;
  onSelect: (paper: Paper) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
  isMultiSelected: boolean;
  chapters?: ThesisChapter[];
}

const PaperListItem: React.FC<PaperListItemProps> = ({ 
  paper, 
  onSelect, 
  onDelete, 
  isSelected,
  onToggleSelection,
  isMultiSelected,
  chapters = []
}) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(paper.id);
  };
  
  const linkedChapters = chapters.filter(c => c.linkedPapers?.some(lp => lp.id === paper.id));

  let liClasses = `p-3 cursor-pointer border-b border-[#e9e3d9] hover:bg-[#e9e3d9] transition-colors duration-200 flex justify-between items-center`;
  if (isSelected) {
      liClasses += ' bg-[#e9e3d9] border-l-4 border-teal-600';
  } else if (isMultiSelected) {
      liClasses += ' bg-teal-50 border-l-4 border-teal-500';
  } else {
      liClasses += ' border-l-4 border-transparent';
  }

  return (
    <li className={liClasses}>
      <div className="flex-grow overflow-hidden pr-3 flex items-center">
        <input
            type="checkbox"
            checked={isMultiSelected}
            onChange={(e) => {
                e.stopPropagation();
                onToggleSelection(paper.id);
            }}
            onClick={(e) => e.stopPropagation()}
            className="rounded text-[#8e7a60] focus:ring-[#7a6a51] mr-3 flex-shrink-0"
         />
        <div className="flex-grow overflow-hidden" onClick={() => onSelect(paper)}>
            <h3 className="font-bold text-sm text-[#3d352a] truncate">{paper.title}</h3>
            <p className="text-xs text-[#6f614e] truncate">{(paper.authors || []).join(', ')}</p>
            <p className="text-[10px] text-[#8e7a60] truncate">{paper.publicationYear}</p>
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
      </div>
       <button
        onClick={handleDelete}
        className="flex-shrink-0 p-1.5 text-red-500 rounded-full hover:bg-red-100 transition-colors duration-200"
        title="Enviar a la papelera"
      >
        <TrashIcon className="w-4 h-4" />
      </button>
    </li>
  );
};

export default PaperListItem;
