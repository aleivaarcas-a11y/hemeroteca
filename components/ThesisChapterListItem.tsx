
import React from 'react';
import { ThesisChapter, ChapterStatus } from '../types';
import { TrashIcon } from './icons';

interface ThesisChapterListItemProps {
  chapter: ThesisChapter;
  onSelect: (chapter: ThesisChapter) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  onToggleSelection?: (id: string) => void;
  isMultiSelected?: boolean;
}

const statusColors: { [key in ChapterStatus]: string } = {
  'Borrador': 'bg-yellow-200 text-yellow-800',
  'En revisión': 'bg-blue-200 text-blue-800',
  'Completo': 'bg-green-200 text-green-800',
};

const ThesisChapterListItem: React.FC<ThesisChapterListItemProps> = ({ chapter, onSelect, onDelete, isSelected, onToggleSelection, isMultiSelected }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(chapter.id);
  };

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleSelection) {
      onToggleSelection(chapter.id);
    }
  };
  
  return (
    <li
      onClick={() => onSelect(chapter)}
      className={`p-4 cursor-pointer border-b border-[#d1c7b8] hover:bg-[#e9e3d9] transition-colors duration-200 flex justify-between items-center ${isSelected ? 'bg-[#e9e3d9] border-l-4 border-purple-600' : 'border-l-4 border-transparent'}`}
    >
      <div className="flex items-center space-x-3 mr-3">
        <input
          type="checkbox"
          className="rounded text-purple-600 focus:ring-purple-500 h-4 w-4"
          checked={isMultiSelected}
          onChange={() => {}}
          onClick={handleCheckboxClick}
        />
      </div>
      <div className="flex-grow overflow-hidden pr-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-md text-[#3d352a] truncate">{chapter.title}</h3>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[chapter.status]}`}>
            {chapter.status}
          </span>
        </div>
      </div>
       <button
        onClick={handleDelete}
        className="flex-shrink-0 p-2 text-red-500 rounded-full hover:bg-red-100 transition-colors duration-200"
        title="Enviar a la papelera"
      >
        <TrashIcon className="w-5 h-5" />
      </button>
    </li>
  );
};

export default ThesisChapterListItem;
