
import React from 'react';
import { ResearchNote, Article, Paper, ThesisChapter } from '../types';
import ResearchNoteList from './ResearchNoteList';
import ResearchNoteForm from './ResearchNoteForm';
import ResearchNoteDetail from './ResearchNoteDetail';
import ResearchNoteGraph from './ResearchNoteGraph';
import { PlusIcon, XMarkIcon, NotebookIcon, ShareIcon } from './icons';

interface NotesSidebarProps {
  notes: ResearchNote[];
  articles: Article[];
  papers: Paper[];
  chapters: ThesisChapter[];
  onSaveNote: (note: ResearchNote) => void;
  onDeleteNote: (id: string) => void;
  onSynthesize: (notes: ResearchNote[]) => void;
  view: 'LIST' | 'FORM' | 'DETAIL' | 'GRAPH';
  setView: (view: 'LIST' | 'FORM' | 'DETAIL' | 'GRAPH') => void;
  selectedNote: ResearchNote | null;
  setSelectedNote: (note: ResearchNote | null) => void;
  editingNote: Partial<ResearchNote> | null;
  setEditingNote: (note: Partial<ResearchNote> | null) => void;
}

const NotesSidebar: React.FC<NotesSidebarProps> = ({ 
  notes, 
  articles, 
  papers, 
  chapters, 
  onSaveNote, 
  onDeleteNote,
  onSynthesize,
  view,
  setView,
  selectedNote,
  setSelectedNote,
  editingNote,
  setEditingNote
}) => {
  const handleAddNew = () => {
    setEditingNote({
      date: new Date().toISOString().split('T')[0],
      tags: [],
      sourceType: 'none'
    });
    setView('FORM');
  };

  const handleSelectNote = (note: ResearchNote) => {
    setSelectedNote(note);
    setView('DETAIL');
  };

  const handleEditNote = (note: ResearchNote) => {
    setEditingNote(note);
    setView('FORM');
  };

  const handleSave = (note: ResearchNote) => {
    onSaveNote(note);
    setSelectedNote(note);
    setView('DETAIL');
  };

  const handleCancel = () => {
    if (view === 'FORM' && editingNote?.id) {
      setView('DETAIL');
    } else {
      setView('LIST');
    }
    setEditingNote(null);
  };

  return (
    <div className="flex flex-col h-full bg-[#f5f1eb]">
      {view === 'LIST' && (
        <ResearchNoteList 
          notes={notes}
          onDelete={onDeleteNote}
          onView={handleSelectNote}
          selectedNote={null}
          onAddNew={handleAddNew}
          onSynthesize={onSynthesize}
          setView={setView}
        />
      )}

      {view === 'GRAPH' && (
        <div className="flex-grow p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-[#3d352a]">Grafo de Conocimiento</h3>
            <button onClick={() => setView('LIST')} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          <ResearchNoteGraph notes={notes} onNodeClick={handleSelectNote} />
        </div>
      )}

      {view === 'FORM' && (
        <div className="flex-grow overflow-y-auto p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-[#3d352a] flex items-center">
              <NotebookIcon className="w-4 h-4 mr-2" />
              {editingNote?.id ? 'Editar Nota' : 'Nueva Nota'}
            </h3>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          <ResearchNoteForm 
            note={editingNote}
            articles={articles}
            papers={papers}
            chapters={chapters}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        </div>
      )}

      {view === 'DETAIL' && selectedNote && (
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-[#d1c7b8] flex justify-between items-center bg-white">
            <button 
              onClick={() => setView('LIST')}
              className="text-xs font-bold text-teal-700 hover:underline flex items-center"
            >
              ← Volver al listado
            </button>
            <div className="flex space-x-2">
              <button 
                onClick={() => { /* Implement split screen logic */ }}
                className="text-xs text-gray-500 hover:text-indigo-600"
              >
                Pantalla Dividida
              </button>
              <button onClick={() => handleEditNote(selectedNote)} className="text-xs text-gray-500 hover:text-teal-600">Editar</button>
              <button onClick={() => { onDeleteNote(selectedNote.id); setView('LIST'); }} className="text-xs text-gray-500 hover:text-red-600">Borrar</button>
            </div>
          </div>
          <div className="flex-grow overflow-y-auto">
             {/* We use a simplified version of detail for the sidebar or just the component if it fits */}
             <div className="p-6 bg-white min-h-full">
                <h2 className="text-xl font-bold text-[#3d352a] mb-2">{selectedNote.title}</h2>
                <p className="text-xs text-gray-400 mb-4 uppercase tracking-widest">{selectedNote.date}</p>
                
                <div className="prose prose-sm max-w-none font-serif text-[#3d352a] italic mb-6">
                  {selectedNote.content}
                </div>

                {selectedNote.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-6">
                    {selectedNote.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded uppercase">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {(selectedNote.sourceId || selectedNote.chapterId || selectedNote.sourceType === 'custom') && (
                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    {selectedNote.sourceType === 'custom' && selectedNote.customCitation && (
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Cita Bibliográfica</span>
                        <p className="text-xs font-medium text-gray-800">
                          {selectedNote.customCitation.title}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          {selectedNote.customCitation.author} ({selectedNote.customCitation.year})
                        </p>
                      </div>
                    )}
                    {selectedNote.sourceId && (
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Fuente Vinculada</span>
                        <p className="text-xs font-medium text-teal-800">
                          {selectedNote.sourceType === 'article' 
                            ? (articles.find(a => a.id === selectedNote.sourceId)?.titulo || 'Fuente no encontrada')
                            : (papers.find(p => p.id === selectedNote.sourceId)?.title || 'Fuente no encontrada')
                          }
                        </p>
                      </div>
                    )}
                    {selectedNote.chapterId && (
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Capítulo Destino</span>
                        <p className="text-xs font-medium text-amber-800">
                          {chapters.find(c => c.id === selectedNote.chapterId)?.title || 'Capítulo no encontrado'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesSidebar;
