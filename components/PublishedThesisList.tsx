import React from 'react';
import { PublishedThesis } from '../types';
import PublishedThesisListItem from './PublishedThesisListItem';
import { PlusIcon } from './icons';

interface PublishedThesisListProps {
  theses: PublishedThesis[];
  onSelectThesis: (thesis: PublishedThesis) => void;
  onDeleteThesis: (id: string) => void;
  selectedThesis: PublishedThesis | null;
  onAddNew: () => void;
  chapters: import('../types').ThesisChapter[];
}

const PublishedThesisList: React.FC<PublishedThesisListProps> = ({ theses, onSelectThesis, onDeleteThesis, selectedThesis, onAddNew, chapters }) => {
  return (
    <div className="bg-[#f5f1eb] border-r-2 border-[#d1c7b8] flex flex-col h-full">
      <div className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center">
        <h2 className="text-xl font-bold text-[#3d352a]">Tesis Publicadas</h2>
        <button
          onClick={onAddNew}
          className="bg-[#8e7a60] text-white p-2 rounded-full hover:bg-[#7a6a51] transition-colors duration-200 shadow-sm"
          title="Añadir nueva tesis"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="overflow-y-auto flex-grow">
        {theses.length > 0 ? (
          <ul>
            {theses.map((thesis) => (
              <PublishedThesisListItem
                key={thesis.id}
                thesis={thesis}
                onSelect={onSelectThesis}
                onDelete={onDeleteThesis}
                isSelected={selectedThesis?.id === thesis.id}
                chapters={chapters}
              />
            ))}
          </ul>
        ) : (
          <div className="p-6 text-center text-[#6f614e] italic">
            <p>No hay tesis analizadas.</p>
            <p>Haga clic en el botón '+' para añadir una nueva.</p>
          </div>
        )}
      </div>
       <footer className="p-3 border-t-2 border-[#d1c7b8] bg-[#e9e3d9] text-xs text-center text-[#5a4e3e] flex-shrink-0">
        <strong>{theses.length}</strong> {theses.length === 1 ? 'tesis' : 'tesis'} en total
      </footer>
    </div>
  );
};

export default PublishedThesisList;