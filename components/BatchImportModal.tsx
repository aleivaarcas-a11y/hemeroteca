import React, { useState, useCallback } from 'react';
import { Article, Publication } from '../types';
import { analyzeArticleWithAI } from '../services/geminiService';
import { SparklesIcon, LoadingSpinner } from './icons';
import { pdfToImageBase64, fileToImageBase64, parseFilename } from '../utils/fileUtils';

interface FileStatus {
    file: File;
    status: 'pending' | 'analyzing' | 'success' | 'error';
    message?: string;
}

interface BatchImportModalProps {
    isVisible: boolean;
    onClose: () => void;
    publications: Publication[];
    existingArticles: Article[];
    onArticleCreated: (article: Article) => void;
    onArticleUpdated: (article: Article) => void;
    onCreatePublication: (name: string, ideology: string) => Publication;
}

const BatchImportModal: React.FC<BatchImportModalProps> = ({ 
    isVisible, 
    onClose, 
    publications, 
    existingArticles,
    onArticleCreated, 
    onArticleUpdated,
    onCreatePublication 
}) => {
    const [fileStatuses, setFileStatuses] = useState<FileStatus[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (selectedFiles: FileList | null) => {
        if (!selectedFiles) return;
        const newFileStatuses = Array.from(selectedFiles).map(file => ({
            file,
            status: 'pending' as const
        }));
        setFileStatuses(prev => [...prev, ...newFileStatuses]);
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileChange(e.dataTransfer.files);
        }
    };

    const findDuplicate = (data: Partial<Article>): Article | undefined => {
        return existingArticles.find(a => 
            (data.id && a.id === data.id) ||
            ((data as any)._csv_row_id && (a as any)._csv_row_id && (a as any)._csv_row_id === (data as any)._csv_row_id) ||
            (a.titulo === data.titulo && a.fechaPublicacion === data.fechaPublicacion && a.publicationId === data.publicationId)
        );
    };

    const mergeArticles = (existing: Article, incoming: Partial<Article>): Article => {
        return {
            ...existing,
            titulo: incoming.titulo || existing.titulo,
            resumen: incoming.resumen || existing.resumen,
            deportes: incoming.deportes || existing.deportes,
            protagonistas: incoming.protagonistas || existing.protagonistas,
            tipoPractica: incoming.tipoPractica || existing.tipoPractica,
            lugarPractica: incoming.lugarPractica || existing.lugarPractica,
            tonoDiscurso: incoming.tonoDiscurso || existing.tonoDiscurso,
            ejeAnalitico: incoming.ejeAnalitico || existing.ejeAnalitico,
            representacionCorporal: incoming.representacionCorporal || existing.representacionCorporal,
            lenguajeClave: incoming.lenguajeClave || existing.lenguajeClave,
            claseSocial: incoming.claseSocial || existing.claseSocial,
            status: (incoming as any).status || (existing as any).status,
            sentiment: (incoming as any).sentiment || (existing as any).sentiment,
            sentimentScore: (incoming as any).sentimentScore !== undefined ? (incoming as any).sentimentScore : (existing as any).sentimentScore,
            scrapingKeyword: (incoming as any).scrapingKeyword || (existing as any).scrapingKeyword,
            _csv_row_id: (incoming as any)._csv_row_id || (existing as any)._csv_row_id,
            notasAnalisis: existing.notasAnalisis || incoming.notasAnalisis,
            relevanciaTesis: existing.relevanciaTesis || incoming.relevanciaTesis,
            citaClave: existing.citaClave || incoming.citaClave,
            tags: Array.from(new Set([...(existing.tags || []), ...((incoming as any).tags || [])])),
            id: existing.id
        } as Article;
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    };

    const processFiles = async () => {
        setIsProcessing(true);
        
        // 1. Separar JSONs de archivos de recursos (PDFs/Imágenes)
        const jsonFiles = fileStatuses.filter(f => f.file.name.endsWith('.json') && f.status === 'pending');
        
        // Mapa de recursos para acceso rápido por nombre: "archivo.pdf" -> File
        const resourceMap = new Map<string, File>();
        fileStatuses.forEach(fs => {
            if (!fs.file.name.endsWith('.json')) {
                resourceMap.set(fs.file.name, fs.file);
            }
        });

        // 2. Procesar JSONs (Modo Batch)
        if (jsonFiles.length > 0) {
            for (let i = 0; i < fileStatuses.length; i++) {
                const currentFile = fileStatuses[i];
                if (!currentFile.file.name.endsWith('.json') || currentFile.status !== 'pending') continue;

                setFileStatuses(prev => prev.map((fs, index) => index === i ? { ...fs, status: 'analyzing' } : fs));

                try {
                    const text = await currentFile.file.text();
                    const data = JSON.parse(text);
                    const articlesToImport: any[] = Array.isArray(data) ? data : [data];

                    let updatedCount = 0;
                    let createdCount = 0;

                    for (const articleData of articlesToImport) {
                        // Intentar vincular archivo PDF/Imagen externo si se especifica pdfFileName o fileName
                        const linkedFileName = articleData.pdfFileName || articleData.fileName;
                        let pdfFileBase64 = articleData.pdfFile; // Base64 incrustado (fallback)
                        let imageBase64 = articleData.imagen;

                        if (linkedFileName && resourceMap.has(linkedFileName)) {
                            const linkedFile = resourceMap.get(linkedFileName)!;
                            
                            // Si es PDF, obtenemos el base64 completo para almacenamiento
                            if (linkedFile.type === 'application/pdf') {
                                pdfFileBase64 = await fileToBase64(linkedFile);
                                // Opcional: Generar miniatura si no viene en el JSON
                                if (!imageBase64) {
                                    const pdfImage = await pdfToImageBase64(linkedFile);
                                    imageBase64 = `data:${pdfImage.mimeType};base64,${pdfImage.base64}`;
                                }
                            } 
                            // Si es Imagen
                            else if (linkedFile.type.startsWith('image/')) {
                                const imgData = await fileToImageBase64(linkedFile);
                                imageBase64 = `data:${imgData.mimeType};base64,${imgData.base64}`;
                            }
                            
                            // Marcar el archivo de recurso como procesado visualmente (opcional)
                            // En este enfoque, los archivos de recursos se quedan en 'pending' o podríamos marcarlos como 'success'
                            // para indicar que fueron consumidos.
                        }

                        let pubId = publications.find(p => p.nombre.toLowerCase() === articleData.publicationName?.toLowerCase())?.id;
                        if (!pubId && articleData.publicationName) {
                            const newPub = onCreatePublication(articleData.publicationName, articleData.publicationIdeology || '');
                            pubId = newPub.id;
                        }

                        const incomingData: Partial<Article> = {
                            ...articleData,
                            publicationId: pubId || articleData.publicationId || '',
                            pdfFile: pdfFileBase64, // Asignar el PDF vinculado o incrustado
                            imagen: imageBase64,
                        };

                        const existing = findDuplicate(incomingData);
                        if (existing) {
                            onArticleUpdated(mergeArticles(existing, incomingData));
                            updatedCount++;
                        } else {
                            onArticleCreated({
                                id: articleData.id || crypto.randomUUID(),
                                titulo: articleData.titulo || 'Sin título',
                                publicationId: pubId || articleData.publicationId || '',
                                fechaPublicacion: articleData.fechaPublicacion || new Date().toISOString().split('T')[0],
                                resumen: articleData.resumen || '',
                                autoria: articleData.autoria || { nombre: 'No firmado', genero: 'no_identificable' },
                                deportes: articleData.deportes || [],
                                protagonistas: articleData.protagonistas || [],
                                tipoPractica: articleData.tipoPractica || [],
                                lugarPractica: articleData.lugarPractica || [],
                                tonoDiscurso: articleData.tonoDiscurso || [],
                                ejeAnalitico: articleData.ejeAnalitico || [],
                                representacionCorporal: articleData.representacionCorporal || [],
                                lenguajeClave: articleData.lenguajeClave || [],
                                claseSocial: articleData.claseSocial || [],
                                tags: articleData.tags || [],
                                ...incomingData,
                            } as Article);
                            createdCount++;
                        }
                    }
                    setFileStatuses(prev => prev.map((fs, index) => index === i ? { 
                        ...fs, 
                        status: 'success', 
                        message: `${createdCount} creado(s), ${updatedCount} actualizado(s)` 
                    } : fs));

                } catch (error: any) {
                    setFileStatuses(prev => prev.map((fs, index) => index === i ? { 
                        ...fs, status: 'error', message: error.message 
                    } : fs));
                }
            }
        } 
        // 3. Procesar Archivos Individuales (Modo Manual/Legacy sin JSON)
        else {
            for (let i = 0; i < fileStatuses.length; i++) {
                const currentFile = fileStatuses[i];
                if (currentFile.status !== 'pending') continue;
                // ... (resto del código original para procesamiento individual)
                setFileStatuses(prev => prev.map((fs, index) => index === i ? { ...fs, status: 'analyzing' } : fs));

                try {
                    const { file } = currentFile;
                    // Flujo imagen / PDF individual (sin JSON maestro)
                    const { date: dateFromFile, publicationName: pubNameFromFile } = parseFilename(file.name);

                    let image: { base64: string, mimeType: string };
                    let fullPdfBase64: string | undefined;

                    if (file.type.startsWith('image/')) {
                        image = await fileToImageBase64(file);
                    } else if (file.type === 'application/pdf') {
                        image = await pdfToImageBase64(file);
                        fullPdfBase64 = await fileToBase64(file);
                    } else {
                        throw new Error("Formato no soportado.");
                    }

                    const analysisResult = await analyzeArticleWithAI(image.base64, image.mimeType);

                    if (!analysisResult.fechaPublicacion && dateFromFile) {
                        analysisResult.fechaPublicacion = dateFromFile;
                    }
                    if ((!analysisResult.publicationInfo || !analysisResult.publicationInfo.name) && pubNameFromFile) {
                        if (!analysisResult.publicationInfo) analysisResult.publicationInfo = { name: '', ideology: '' };
                        analysisResult.publicationInfo.name = pubNameFromFile;
                    }

                    let pubId = publications.find(p => p.nombre.toLowerCase() === analysisResult.publicationInfo?.name.toLowerCase())?.id;
                    if (!pubId && analysisResult.publicationInfo?.name) {
                        const newPub = onCreatePublication(analysisResult.publicationInfo.name, analysisResult.publicationInfo.ideology || '');
                        pubId = newPub.id;
                    }

                    const incomingData: Partial<Article> = {
                        titulo: analysisResult.titulo || 'Sin título',
                        publicationId: pubId || '',
                        fechaPublicacion: analysisResult.fechaPublicacion || new Date().toISOString().split('T')[0],
                        resumen: analysisResult.resumen || '',
                        autoria: analysisResult.autoria || { nombre: 'No firmado', genero: 'no_identificable' },
                        deportes: analysisResult.deportes || [],
                        protagonistas: analysisResult.protagonistas || [],
                        tipoPractica: analysisResult.tipoPractica || [],
                        lugarPractica: analysisResult.lugarPractica || [],
                        tonoDiscurso: analysisResult.tonoDiscurso || [],
                        ejeAnalitico: analysisResult.ejeAnalitico || [],
                        representacionCorporal: analysisResult.representacionCorporal || [],
                        lenguajeClave: analysisResult.lenguajeClave || [],
                        claseSocial: analysisResult.claseSocial || [],
                        imagen: `data:${image.mimeType};base64,${image.base64}`,
                        pdfFile: fullPdfBase64,
                        ...analysisResult,
                    };

                    const existing = findDuplicate(incomingData);
                    if (existing) {
                        onArticleUpdated(mergeArticles(existing, incomingData));
                        setFileStatuses(prev => prev.map((fs, index) => index === i ? { 
                            ...fs, status: 'success', message: 'Artículo actualizado' 
                        } : fs));
                    } else {
                        onArticleCreated({
                            id: crypto.randomUUID(),
                            ...incomingData,
                        } as Article);
                        setFileStatuses(prev => prev.map((fs, index) => index === i ? { 
                            ...fs, status: 'success', message: 'Artículo creado' 
                        } : fs));
                    }

                } catch (error: any) {
                    setFileStatuses(prev => prev.map((fs, index) => index === i ? { 
                        ...fs, status: 'error', message: error.message 
                    } : fs));
                }
            }
        }
        setIsProcessing(false);
    };

    const reset = () => {
        setFileStatuses([]);
        setIsProcessing(false);
    };

    if (!isVisible) return null;

    const pendingFiles = fileStatuses.filter(f => f.status === 'pending').length;
    const successCount = fileStatuses.filter(f => f.status === 'success').length;
    const errorCount = fileStatuses.filter(f => f.status === 'error').length;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-3xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                    <h2 className="text-2xl font-bold text-[#3d352a]">Importación por Lotes</h2>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>
                <main className="flex-grow p-6 lg:p-8 overflow-y-auto">
                    <div
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragEnter}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-lg p-10 text-center transition-colors ${isDragging ? 'border-teal-500 bg-teal-50' : 'border-[#d1c7b8] bg-white'}`}
                    >
                        <p className="text-[#6f614e]">Arrastre y suelte sus archivos (imágenes, PDF o JSON) aquí</p>
                        <p className="text-xs text-gray-500 my-2">o</p>
                        <label className="cursor-pointer text-teal-600 font-semibold hover:underline">
                            Seleccione los archivos de su equipo
                            <input type="file" multiple accept="image/*,.pdf,.json" onChange={(e) => handleFileChange(e.target.files)} className="hidden" />
                        </label>
                    </div>
                    {fileStatuses.length > 0 && (
                        <div className="mt-6">
                            <h3 className="font-semibold text-lg mb-2">Archivos para procesar ({fileStatuses.length})</h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto bg-white p-2 border border-[#d1c7b8] rounded">
                                {fileStatuses.map(({ file, status, message }, i) => (
                                    <div key={`${file.name}-${i}`} className="flex items-center justify-between p-2 rounded">
                                        <span className="truncate text-sm text-[#3d352a]">{file.name}</span>
                                        <span className="text-xs font-semibold">
                                            {status === 'pending' && <span className="text-gray-500">Pendiente</span>}
                                            {status === 'analyzing' && <span className="text-blue-600 flex items-center"><LoadingSpinner className="w-4 h-4 mr-1" />Analizando...</span>}
                                            {status === 'success' && <span className="text-green-600">{message || 'Éxito'}</span>}
                                            {status === 'error' && <span className="text-red-600" title={message}>Error: {message}</span>}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
                <footer className="p-4 border-t-2 border-[#d1c7b8] flex-shrink-0">
                    <div className="flex justify-between items-center">
                        <div className="text-sm">
                            {isProcessing ? `Procesando...` : `Listo para procesar ${pendingFiles} archivo(s).`}
                            {successCount > 0 && <span className="ml-2 text-green-600">{successCount} procesado(s)</span>}
                            {errorCount > 0 && <span className="ml-2 text-red-600">{errorCount} error(es)</span>}
                        </div>
                        <div className="space-x-4">
                            <button onClick={reset} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Limpiar</button>
                            <button onClick={processFiles} disabled={isProcessing || pendingFiles === 0} className="inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400">
                                <SparklesIcon className="w-5 h-5 mr-2" />
                                Iniciar Análisis
                            </button>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default BatchImportModal;
