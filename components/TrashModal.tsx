import React from 'react';
import { Article, Paper, ThesisChapter, PublishedThesis, Publication, DeletableItemType, ResearchNote } from '../types';
import { TrashIcon } from './icons';

interface TrashModalProps {
  isVisible: boolean;
  onClose: () => void;
  items: {
    articles: Article[];
    papers: Paper[];
    chapters: ThesisChapter[];
    publishedTheses: PublishedThesis[];
    publications: Publication[];
    researchNotes: ResearchNote[];
  };
  onRestore: (item: any, type: DeletableItemType) => void;
  onDelete: (item: any, type: DeletableItemType) => void;
}

const TrashModal: React.FC<TrashModalProps> = ({ isVisible, onClose, items, onRestore, onDelete }) => {
  if (!isVisible) return null;

  const deletedItems = [
    ...items.articles.filter(i => i.isDeleted).map(i => ({ ...i, type: 'article' as const, title: i.titulo })),
    ...items.papers.filter(i => i.isDeleted).map(i => ({ ...i, type: 'paper' as const, title: i.title })),
    ...items.chapters.filter(i => i.isDeleted).map(i => ({ ...i, type: 'chapter' as const, title: i.title })),
    ...items.publishedTheses.filter(i => i.isDeleted).map(i => ({ ...i, type: 'thesis' as const, title: i.title })),
    ...items.publications.filter(i => i.isDeleted).map(i => ({ ...i, type: 'publication' as const, title: i.nombre })),
    ...items.researchNotes.filter(i => i.isDeleted).map(i => ({ ...i, type: 'note' as const, title: i.title })),
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-3xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <TrashIcon className="w-7 h-7 text-[#5a4e3e]" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Papelera</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto">
          {deletedItems.length > 0 ? (
            <ul className="space-y-3">
              {deletedItems.map(item => (
                <li key={item.id} className="p-3 bg-white border border-[#e9e3d9] rounded-md flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-[#3d352a]">{item.title}</p>
                    <p className="text-xs text-gray-500 capitalize">{item.type}</p>
                  </div>
                  <div className="space-x-2">
                    <button onClick={() => onRestore(item, item.type)} className="text-sm text-blue-600 hover:underline">Restaurar</button>
                    <button onClick={() => onDelete(item, item.type)} className="text-sm text-red-600 hover:underline">Borrar Permanentemente</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-[#6f614e]">La papelera está vacía.</p>
          )}
        </main>
      </div>
    </div>
  );
};

export default TrashModal;