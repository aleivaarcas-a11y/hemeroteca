
import React from 'react';
import { ResearchNote } from '../types';
import { NotebookIcon, TrashIcon, TagIcon } from './icons';

interface ResearchNoteListItemProps {
  note: ResearchNote;
  onSelect: (note: ResearchNote) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  isChecked: boolean;
  onToggleCheck: (id: string) => void;
}

const ResearchNoteListItem: React.FC<ResearchNoteListItemProps> = ({ note, onSelect, onDelete, isSelected, isChecked, onToggleCheck }) => {
  return (
    <li 
      className={`border-b border-[#d1c7b8] transition-all duration-200 hover:bg-[#e9e3d9] group ${isSelected ? 'bg-[#e9e3d9] border-l-4 border-l-teal-600' : 'bg-white'}`}
    >
      <div className="p-4 flex items-start">
        <input 
          type="checkbox" 
          checked={isChecked} 
          onChange={() => onToggleCheck(note.id)}
          className="mt-1 mr-3 cursor-pointer"
        />
        <div 
          className="flex-grow cursor-pointer"
          onClick={() => onSelect(note)}
        >
          <div className="flex items-center space-x-2 mb-1">
            <NotebookIcon className={`w-3 h-3 ${isSelected ? 'text-teal-600' : 'text-gray-400'}`} />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{note.date}</span>
          </div>
          <h3 className={`text-sm font-bold leading-tight mb-1 ${isSelected ? 'text-teal-900' : 'text-[#3d352a]'}`}>
            {note.title}
          </h3>
          <p className="text-xs text-gray-500 line-clamp-2 italic">
            "{note.content}"
          </p>
          {note.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {note.tags.slice(0, 2).map(tag => (
                <span key={tag} className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-gray-100 text-gray-500 uppercase">
                  <TagIcon className="w-2 h-2 mr-1" />
                  {tag}
                </span>
              ))}
              {note.tags.length > 2 && <span className="text-[8px] text-gray-400">+{note.tags.length - 2}</span>}
            </div>
          )}
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
          title="Eliminar nota"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>
    </li>
  );
};

export default ResearchNoteListItem;
