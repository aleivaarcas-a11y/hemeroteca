import React, { useState, useEffect, useRef } from 'react';
import * as pdfjs from 'pdfjs-dist';

interface PdfPreviewerProps {
  file: File;
}

const PdfPreviewer: React.FC<PdfPreviewerProps> = ({ file }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<any | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        setIsLoading(true);
        const fileBuffer = await file.arrayBuffer();
        const pdfDoc = await pdfjs.getDocument(fileBuffer).promise;
        setPdf(pdfDoc);
        setTotalPages(pdfDoc.numPages);
        setCurrentPage(1);
      } catch (error) {
        console.error("Error loading PDF:", error);
      }
    };
    loadPdf();
  }, [file]);

  useEffect(() => {
    if (pdf && canvasRef.current) {
      const renderPage = async () => {
        try {
          setIsLoading(true);
          const page = await pdf.getPage(currentPage);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = canvasRef.current;
          if (!canvas) return;
          const context = canvas.getContext('2d');
          if (!context) return;
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({
            canvas,
            canvasContext: context,
            viewport: viewport,
          }).promise;
          setIsLoading(false);
        } catch (error) {
          console.error("Error rendering page:", error);
        }
      };
      renderPage();
    }
  }, [pdf, currentPage]);
  
  const goToPreviousPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="mt-4 border border-gray-300 rounded-lg p-4">
      <div className="flex justify-between items-center mb-2">
        <button type="button" onClick={goToPreviousPage} disabled={currentPage <= 1 || isLoading} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Anterior</button>
        <span className="text-sm">Página {currentPage} de {totalPages}</span>
        <button type="button" onClick={goToNextPage} disabled={currentPage >= totalPages || isLoading} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Siguiente</button>
      </div>
      <div className="relative overflow-auto max-h-96 bg-gray-100 flex justify-center items-center">
        {isLoading && <div className="absolute inset-0 flex items-center justify-center bg-white/70">Cargando PDF...</div>}
        <canvas ref={canvasRef} style={{ display: isLoading ? 'none' : 'block' }}></canvas>
      </div>
    </div>
  );
};

export default PdfPreviewer;