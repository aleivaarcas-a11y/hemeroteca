import React, { useState } from 'react';
import { Article } from '../types';
import { CheckCircleIcon, XCircleIcon, InboxIcon, LoadingSpinner } from './icons';

interface TriageInboxModalProps {
    isVisible: boolean;
    onClose: () => void;
    quarantineArticles: Article[];
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}

const TriageInboxModal: React.FC<TriageInboxModalProps> = ({ isVisible, onClose, quarantineArticles, onApprove, onReject }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!isVisible) return null;

    const currentArticle = quarantineArticles[currentIndex];

    const handleApprove = () => {
        if (currentArticle) {
            onApprove(currentArticle.id);
            // No incrementamos el index porque el array se reducirá automáticamente al cambiar el status
        }
    };

    const handleReject = () => {
        if (currentArticle) {
            onReject(currentArticle.id);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-5xl h-[90vh] rounded-lg shadow-2xl flex flex-col overflow-hidden">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center bg-white">
                    <div className="flex items-center">
                        <InboxIcon className="w-7 h-7 text-indigo-600" />
                        <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Bandeja de Cuarentena</h2>
                        <span className="ml-4 bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full">
                            {quarantineArticles.length} pendientes
                        </span>
                    </div>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>

                <main className="flex-grow flex overflow-hidden bg-gray-100">
                    {quarantineArticles.length === 0 ? (
                        <div className="flex flex-col items-center justify-center w-full h-full text-gray-500">
                            <CheckCircleIcon className="w-16 h-16 mb-4 text-green-500 opacity-50" />
                            <p className="text-xl">¡Bandeja vacía!</p>
                            <p className="text-sm mt-2">Todos los documentos han sido revisados.</p>
                        </div>
                    ) : (
                        <div className="flex w-full h-full">
                            {/* Visor de Documento */}
                            <div className="w-1/2 h-full border-r border-gray-300 bg-white p-4 overflow-y-auto">
                                {currentArticle.imagen ? (
                                    <img src={currentArticle.imagen} alt="Recorte" className="w-full h-auto object-contain border border-gray-200 shadow-sm" />
                                ) : currentArticle.pdfFile ? (
                                    <iframe src={`${currentArticle.pdfFile}#toolbar=0`} className="w-full h-full border-0" title="PDF Viewer" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400 italic">Sin imagen disponible</div>
                                )}
                            </div>

                            {/* Metadatos y Acciones */}
                            <div className="w-1/2 h-full p-6 flex flex-col bg-[#fdfaf6] overflow-y-auto">
                                <div className="flex-grow">
                                    <div className="mb-2">
                                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-100 px-2 py-1 rounded">
                                            Keyword: {currentArticle.scrapingKeyword || 'Desconocida'}
                                        </span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-[#3d352a] mb-2">{currentArticle.titulo}</h3>
                                    <p className="text-sm text-gray-500 mb-6">{currentArticle.fechaPublicacion}</p>
                                    
                                    <div className="bg-white p-4 rounded border border-gray-200 shadow-sm mb-6">
                                        <h4 className="font-bold text-gray-700 mb-2 text-sm uppercase">Resumen IA</h4>
                                        <p className="text-gray-800 leading-relaxed">{currentArticle.resumen}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div>
                                            <h4 className="font-bold text-gray-700 text-xs uppercase mb-1">Tono del Discurso</h4>
                                            <div className="flex flex-wrap gap-1">
                                                {currentArticle.tonoDiscurso?.map(t => <span key={t} className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded">{t}</span>)}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-700 text-xs uppercase mb-1">Eje Analítico</h4>
                                            <div className="flex flex-wrap gap-1">
                                                {currentArticle.ejeAnalitico?.map(e => <span key={e} className="bg-purple-50 text-purple-700 text-xs px-2 py-1 rounded">{e}</span>)}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Botones de Acción (Tinder style) */}
                                <div className="flex justify-center space-x-6 pt-6 border-t border-gray-200 mt-auto">
                                    <button 
                                        onClick={handleReject}
                                        className="flex flex-col items-center justify-center w-32 h-32 rounded-2xl bg-white border-2 border-red-200 text-red-500 hover:bg-red-50 hover:border-red-500 hover:scale-105 transition-all shadow-sm"
                                    >
                                        <XCircleIcon className="w-12 h-12 mb-2" />
                                        <span className="font-bold">Descartar</span>
                                    </button>
                                    <button 
                                        onClick={handleApprove}
                                        className="flex flex-col items-center justify-center w-32 h-32 rounded-2xl bg-white border-2 border-green-200 text-green-500 hover:bg-green-50 hover:border-green-500 hover:scale-105 transition-all shadow-sm"
                                    >
                                        <CheckCircleIcon className="w-12 h-12 mb-2" />
                                        <span className="font-bold">Aprobar</span>
                                    </button>
                                </div>
                                <p className="text-center text-xs text-gray-400 mt-4">
                                    Artículo {currentIndex + 1} de {quarantineArticles.length}
                                </p>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default TriageInboxModal;
