
import React, { useState, useMemo } from 'react';
import { ResearchNote, Article, Paper, ThesisChapter } from '../types';
import ResearchNoteListItem from './ResearchNoteListItem';
import { NotebookIcon, PlusIcon, SearchIcon, XIcon, ShareIcon } from './icons';

interface ResearchNoteListProps {
  notes: ResearchNote[];
  onDelete: (id: string) => void;
  onView: (note: ResearchNote) => void;
  selectedNote: ResearchNote | null;
  onAddNew: () => void;
  onSynthesize: (notes: ResearchNote[]) => void;
  setView: (view: 'LIST' | 'FORM' | 'DETAIL' | 'GRAPH') => void;
}

const ResearchNoteList: React.FC<ResearchNoteListProps> = ({ 
  notes, 
  onDelete, 
  onView, 
  selectedNote,
  onAddNew,
  onSynthesize,
  setView
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title-asc' | 'title-desc'>('date-desc');
  const [filterSourceType, setFilterSourceType] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedNoteIds, setSelectedNoteIds] = useState<Set<string>>(new Set());

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach(note => note.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, [notes]);

  const toggleNoteSelection = (id: string) => {
    setSelectedNoteIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredNotes = useMemo(() => {
    let result = [...notes];

    // 1. Filter by source type
    if (filterSourceType !== 'all') {
      result = result.filter(note => note.sourceType === filterSourceType);
    }

    // 2. Filter by tag
    if (selectedTag !== 'all') {
      result = result.filter(note => note.tags.includes(selectedTag));
    }

    // 3. Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(note => 
        note.title.toLowerCase().includes(term) || 
        note.content.toLowerCase().includes(term) ||
        note.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // 4. Sort
    return result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortBy === 'date-asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'title-desc') {
        return b.title.localeCompare(a.title);
      }
      return 0;
    });
  }, [notes, searchTerm, filterSourceType, sortBy, selectedTag]);

  return (
    <div className="bg-[#f5f1eb] border-r-2 border-[#d1c7b8] flex flex-col h-full">
      <div className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center">
        <h2 className="text-xl font-bold text-[#3d352a]">Notas de Investigación</h2>
        <div className="flex space-x-2">
          {selectedNoteIds.size > 1 && (
            <button
              onClick={() => onSynthesize(notes.filter(n => selectedNoteIds.has(n.id)))}
              className="bg-indigo-700 text-white p-2 rounded-full hover:bg-indigo-800 transition-colors duration-200 shadow-sm"
              title="Sintetizar notas seleccionadas"
            >
              <NotebookIcon className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={() => setView('GRAPH')}
            className="bg-gray-700 text-white p-2 rounded-full hover:bg-gray-800 transition-colors duration-200 shadow-sm"
            title="Ver Grafo"
          >
            <ShareIcon className="w-5 h-5" />
          </button>
          <button
            onClick={onAddNew}
            className="bg-teal-700 text-white p-2 rounded-full hover:bg-teal-800 transition-colors duration-200 shadow-sm"
            title="Añadir nueva nota"
          >
            <PlusIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-3 border-b border-[#d1c7b8] bg-white space-y-2">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar notas..."
            className="w-full pl-9 pr-8 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <SearchIcon className="w-4 h-4" />
          </div>
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
            >
              <XIcon className="w-3 h-3" />
            </button>
          )}
        </div>
        <div className="flex space-x-2">
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-1/3 px-2 py-1 bg-[#fdfaf6] border border-[#d1c7b8] rounded text-xs text-gray-700 outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="date-desc">Más recientes</option>
            <option value="date-asc">Más antiguas</option>
            <option value="title-asc">Título (A-Z)</option>
            <option value="title-desc">Título (Z-A)</option>
          </select>
          <select 
            value={filterSourceType} 
            onChange={(e) => setFilterSourceType(e.target.value)}
            className="w-1/3 px-2 py-1 bg-[#fdfaf6] border border-[#d1c7b8] rounded text-xs text-gray-700 outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">Fuentes</option>
            <option value="article">Prensa</option>
            <option value="paper">Papers</option>
            <option value="custom">Citas Manuales</option>
            <option value="none">Sin fuente</option>
          </select>
          <select 
            value={selectedTag} 
            onChange={(e) => setSelectedTag(e.target.value)}
            className="w-1/3 px-2 py-1 bg-[#fdfaf6] border border-[#d1c7b8] rounded text-xs text-gray-700 outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">Etiquetas</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-y-auto flex-grow">
        {filteredNotes.length > 0 ? (
          <ul>
            {filteredNotes.map((note) => (
              <ResearchNoteListItem
                key={note.id}
                note={note}
                onSelect={onView}
                onDelete={onDelete}
                isSelected={selectedNote?.id === note.id}
                isChecked={selectedNoteIds.has(note.id)}
                onToggleCheck={toggleNoteSelection}
              />
            ))}
          </ul>
        ) : (
          <div className="p-10 text-center text-[#6f614e] italic">
            <NotebookIcon className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-sm">
              {notes.length > 0 ? 'No se encontraron notas que coincidan.' : 'No hay notas registradas.'}
            </p>
            {notes.length === 0 && (
              <p className="text-xs mt-2">Haga clic en el botón '+' para empezar.</p>
            )}
          </div>
        )}
      </div>

      <footer className="p-3 border-t-2 border-[#d1c7b8] bg-[#e9e3d9] text-xs text-center text-[#5a4e3e] flex-shrink-0">
        <strong>{notes.length}</strong> {notes.length === 1 ? 'nota' : 'notas'} en total
      </footer>
    </div>
  );
};

export default ResearchNoteList;
