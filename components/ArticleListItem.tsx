
import React from 'react';
import { Article, ThesisChapter } from '../types';
import { TrashIcon, BookOpenIcon } from './icons';

interface ArticleListItemProps {
  article: Article;
  publicationName: string;
  onSelect: (article: Article) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
  isMultiSelected: boolean;
  chapters?: ThesisChapter[];
}

// Generates a consistent, somewhat readable color from a string.
// It produces a pastel-like color by mixing with white.
const stringToHslColor = (str: string, s: number, l: number) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = hash % 360;
    return `hsl(${h}, ${s}%, ${l}%)`;
};

const Tag: React.FC<{ text: string }> = ({ text }) => {
    const backgroundColor = stringToHslColor(text, 60, 85); // pastel background
    const textColor = stringToHslColor(text, 70, 30); // darker text
    return (
        <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor, color: textColor }}
        >
            {text}
        </span>
    );
};

const ArticleListItem: React.FC<ArticleListItemProps> = ({ 
    article, 
    publicationName, 
    onSelect, 
    onDelete, 
    isSelected, 
    onToggleSelection, 
    isMultiSelected,
    chapters = []
}) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(article.id);
  };

  const linkedChapters = chapters.filter(c => c.linkedArticles?.some(la => la.id === article.id));

  let liClasses = `p-3 cursor-pointer border-b border-[#e9e3d9] hover:bg-[#e9e3d9] transition-colors duration-200 flex justify-between items-center`;
  if (isSelected) {
      liClasses += ' bg-[#e9e3d9] border-l-4 border-[#8e7a60]';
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
                onToggleSelection(article.id);
            }}
            onClick={(e) => e.stopPropagation()}
            className="rounded text-[#8e7a60] focus:ring-[#7a6a51] mr-3 flex-shrink-0"
         />
        <div className="flex-grow overflow-hidden" onClick={() => onSelect(article)}>
            <h3 className="font-bold text-sm text-[#3d352a] truncate">{article.titulo}</h3>
            <p className="text-xs text-[#6f614e] truncate">{publicationName} - {article.fechaPublicacion}</p>
            <p className="text-[10px] text-[#8e7a60] truncate mb-1.5">Por: {article.autoria.nombre}</p>
            <div className="flex flex-wrap gap-1 mb-1.5">
                {article.ejeAnalitico && article.ejeAnalitico.length > 0 && <Tag text={article.ejeAnalitico[0]} />}
                {article.tonoDiscurso && article.tonoDiscurso.length > 0 && <Tag text={article.tonoDiscurso[0]} />}
            </div>
            {linkedChapters.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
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

export default ArticleListItem;
