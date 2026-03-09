import React, { useState, useEffect, useRef } from 'react';
import { Article } from '../types';
import { XIcon, CheckIcon, ZoomInIcon, ZoomOutIcon } from './icons';

interface OCRCorrectionViewProps {
  article: Article;
  onSave: (updatedArticle: Article) => void;
  onClose: () => void;
}

const OCRCorrectionView: React.FC<OCRCorrectionViewProps> = ({ article, onSave, onClose }) => {
  const [transcription, setTranscription] = useState(article.transcripcionCompleta || '');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (article.imagen) {
      setImageSrc(article.imagen);
    } else if (article.pdfFile) {
      // If pdfFile is base64, we can try to display it as an image if it's converted, 
      // but usually pdfFile is the PDF itself. 
      // For this view, we ideally need an image representation.
      // If the article has no image but has a PDF, we might need a way to render the PDF page.
      // For now, we'll assume 'imagen' is populated or we show a placeholder.
      setImageSrc(null); 
    }
  }, [article]);

  const handleSave = () => {
    onSave({ ...article, transcripcionCompleta: transcription });
    onClose();
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoomLevel(prev => Math.max(0.5, Math.min(3, prev + delta)));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Corrección de OCR: {article.titulo}</h2>
          <p className="text-xs text-gray-500">Edite la transcripción comparándola con la imagen original.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 flex items-center"
          >
            <CheckIcon className="w-4 h-4 mr-2" />
            Guardar Cambios
          </button>
        </div>
      </div>

      {/* Main Content - Split View */}
      <div className="flex-grow flex overflow-hidden">
        {/* Left Pane: Image Viewer */}
        <div className="w-1/2 bg-gray-100 border-r border-gray-200 flex flex-col relative overflow-hidden">
          <div className="absolute top-4 right-4 z-10 flex space-x-2 bg-white/80 p-1 rounded shadow">
            <button onClick={() => setZoomLevel(z => Math.min(3, z + 0.1))} className="p-1 hover:bg-gray-200 rounded"><ZoomInIcon className="w-5 h-5" /></button>
            <button onClick={() => setZoomLevel(z => Math.max(0.5, z - 0.1))} className="p-1 hover:bg-gray-200 rounded"><ZoomOutIcon className="w-5 h-5" /></button>
            <span className="text-xs font-mono p-1">{Math.round(zoomLevel * 100)}%</span>
          </div>
          
          <div 
            ref={imageContainerRef}
            className="flex-grow overflow-auto flex items-center justify-center p-4"
            onWheel={handleWheel}
          >
            {imageSrc ? (
              <img 
                src={imageSrc} 
                alt="Original Source" 
                style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left', transition: 'transform 0.1s' }}
                className="max-w-none shadow-lg"
              />
            ) : (
              <div className="text-center text-gray-500">
                <p>No hay imagen disponible para este artículo.</p>
                <p className="text-xs mt-2">Suba una imagen o PDF en la edición del artículo.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Text Editor */}
        <div className="w-1/2 flex flex-col bg-white">
          <div className="p-2 bg-gray-50 border-b border-gray-200 text-xs text-gray-500 flex justify-between">
            <span>Transcripción (Editable)</span>
            <span>{transcription.length} caracteres</span>
          </div>
          <textarea
            value={transcription}
            onChange={(e) => setTranscription(e.target.value)}
            className="flex-grow w-full p-6 font-mono text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-500"
            placeholder="El texto transcrito aparecerá aquí..."
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
};

export default OCRCorrectionView;
