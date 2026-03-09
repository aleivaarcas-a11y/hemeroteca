import React from 'react';
import { Article } from '../types';
import { TimelineIcon } from './icons';

interface TimelineViewProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
  onSelectArticle: (article: Article) => void;
}

const TimelineView: React.FC<TimelineViewProps> = ({ isVisible, onClose, articles, onSelectArticle }) => {
  if (!isVisible) return null;

  const sortedArticles = [...articles].sort((a, b) => new Date(a.fechaPublicacion).getTime() - new Date(b.fechaPublicacion).getTime());

  const handleSelect = (article: Article) => {
    onSelectArticle(article);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <TimelineIcon className="w-7 h-7 text-[#5a4e3e]" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Línea de Tiempo de Artículos</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto">
          {sortedArticles.length > 0 ? (
            <div className="relative border-l-2 border-teal-600/50 ml-4">
              {sortedArticles.map((article, index) => (
                <div key={article.id} className="mb-8 ml-8">
                  <span className="absolute -left-4 flex items-center justify-center w-8 h-8 bg-teal-200 rounded-full ring-8 ring-white">
                    <TimelineIcon className="w-5 h-5 text-teal-700" />
                  </span>
                  <div className="p-4 bg-white border border-[#e9e3d9] rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <time className="block mb-1 text-sm font-normal leading-none text-gray-400">{new Date(article.fechaPublicacion).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                    <h3 className="text-lg font-semibold text-[#3d352a]">{article.titulo}</h3>
                    <p className="my-2 text-sm text-[#6f614e] line-clamp-2">{article.resumen}</p>
                    <button
                      onClick={() => handleSelect(article)}
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-teal-700 bg-teal-100 rounded-md hover:bg-teal-200"
                    >
                      Ver Artículo &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#6f614e]">No hay artículos para mostrar en la línea de tiempo.</p>
          )}
        </main>
      </div>
    </div>
  );
};

export default TimelineView;