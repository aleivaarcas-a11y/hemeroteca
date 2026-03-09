import React, { useState, useMemo } from 'react';
import { Article } from '../types';
import { NewspaperIcon, CheckIcon, ClockIcon, BookOpenIcon, ArchiveIcon } from './icons';

interface ResearchKanbanBoardProps {
  articles: Article[];
  onUpdateStatus: (articleId: string, status: 'inbox' | 'reading' | 'analyzed' | 'cited') => void;
  onSelectArticle: (article: Article) => void;
}

const STATUS_COLUMNS = [
  { id: 'inbox', title: 'Bandeja de Entrada', icon: ArchiveIcon, color: 'bg-gray-100 border-gray-300' },
  { id: 'reading', title: 'Lectura Pendiente', icon: ClockIcon, color: 'bg-blue-50 border-blue-200' },
  { id: 'analyzed', title: 'Analizado', icon: BookOpenIcon, color: 'bg-yellow-50 border-yellow-200' },
  { id: 'cited', title: 'Citado en Tesis', icon: CheckIcon, color: 'bg-green-50 border-green-200' },
] as const;

const ResearchKanbanBoard: React.FC<ResearchKanbanBoardProps> = ({ articles, onUpdateStatus, onSelectArticle }) => {
  const [draggedArticleId, setDraggedArticleId] = useState<string | null>(null);

  const columns = useMemo(() => {
    const cols: Record<string, Article[]> = {
      inbox: [],
      reading: [],
      analyzed: [],
      cited: [],
    };

    articles.forEach(article => {
      const status = article.workflowStatus || 'inbox';
      if (cols[status]) {
        cols[status].push(article);
      } else {
        cols['inbox'].push(article); // Default fallback
      }
    });

    return cols;
  }, [articles]);

  const handleDragStart = (e: React.DragEvent, articleId: string) => {
    setDraggedArticleId(articleId);
    e.dataTransfer.setData('text/plain', articleId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, status: 'inbox' | 'reading' | 'analyzed' | 'cited') => {
    e.preventDefault();
    const articleId = e.dataTransfer.getData('text/plain');
    if (articleId && articleId === draggedArticleId) {
      onUpdateStatus(articleId, status);
      setDraggedArticleId(null);
    }
  };

  return (
    <div className="flex h-full overflow-x-auto p-6 space-x-4 bg-gray-50 min-w-full">
      {STATUS_COLUMNS.map(column => (
        <div 
          key={column.id}
          className={`flex-shrink-0 w-80 flex flex-col rounded-lg border ${column.color} h-full max-h-full`}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, column.id as any)}
        >
          <div className="p-3 border-b border-gray-200 bg-white/50 flex items-center justify-between rounded-t-lg">
            <div className="flex items-center space-x-2 font-semibold text-gray-700">
              <column.icon className="w-5 h-5" />
              <span>{column.title}</span>
            </div>
            <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
              {columns[column.id]?.length || 0}
            </span>
          </div>
          
          <div className="flex-grow overflow-y-auto p-2 space-y-2">
            {columns[column.id]?.map(article => (
              <div
                key={article.id}
                draggable
                onDragStart={(e) => handleDragStart(e, article.id)}
                onClick={() => onSelectArticle(article)}
                className={`p-3 bg-white rounded shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${draggedArticleId === article.id ? 'opacity-50' : ''}`}
              >
                <h4 className="font-medium text-sm text-gray-800 line-clamp-2 mb-1">{article.titulo}</h4>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="truncate max-w-[120px]">{article.autoria?.nombre || 'Anónimo'}</span>
                  <span>{article.fechaPublicacion}</span>
                </div>
                {article.tags && article.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {article.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded">
                        {tag}
                      </span>
                    ))}
                    {article.tags.length > 3 && (
                      <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded">+{article.tags.length - 3}</span>
                    )}
                  </div>
                )}
              </div>
            ))}
            {columns[column.id]?.length === 0 && (
              <div className="h-24 flex items-center justify-center text-gray-400 text-sm italic border-2 border-dashed border-gray-200 rounded">
                Arrastre artículos aquí
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResearchKanbanBoard;
