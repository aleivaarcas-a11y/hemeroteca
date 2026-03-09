import React, { useState, KeyboardEvent } from 'react';
import { XCircleIcon } from './icons';

interface TagInputProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  placeholder?: string;
}

const TagInput: React.FC<TagInputProps> = ({ tags, onTagsChange, placeholder = "Añada etiquetas..." }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (newTag && !tags.includes(newTag)) {
        onTagsChange([...tags, newTag]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 p-2 border border-[#d1c7b8] rounded-md bg-white">
        {tags.map(tag => (
          <div key={tag} className="flex items-center bg-teal-100 text-teal-800 text-sm font-medium px-2 py-1 rounded">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-2 text-teal-600 hover:text-teal-800"
            >
              <XCircleIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-grow bg-transparent outline-none p-1 text-sm"
        />
      </div>
       <p className="mt-1 text-xs text-gray-500">Pulse Enter o una coma para añadir una etiqueta.</p>
    </div>
  );
};

export default TagInput;