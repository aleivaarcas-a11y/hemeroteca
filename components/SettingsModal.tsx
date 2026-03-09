
import React, { useRef, useState } from 'react';
import { Article, Paper, ThesisChapter, PublishedThesis, Publication, ResearchNote } from '../types';
import { CogIcon, CloudDownloadIcon, CloudUploadIcon, LoadingSpinner } from './icons';

interface SettingsModalProps {
  isVisible: boolean;
  onClose: () => void;
  data: {
    articles: Article[];
    papers: Paper[];
    chapters: ThesisChapter[];
    publishedTheses: PublishedThesis[];
    publications: Publication[];
    researchNotes: ResearchNote[];
  };
  onImport: (data: any) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isVisible, onClose, data, onImport }) => {
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const backupData = {
      version: 1,
      timestamp: new Date().toISOString(),
      data: data
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hemeroteca-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm("IMPORTANTE: Esta acción reemplazará toda su base de datos actual con los datos del archivo de respaldo. ¿Está seguro de que desea continuar?")) {
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
    }

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.data && json.data.articles && json.data.papers) {
            onImport(json.data);
            alert("Base de datos restaurada con éxito.");
            onClose();
        } else {
            throw new Error("Formato de archivo inválido.");
        }
      } catch (error) {
        alert("Error al importar el archivo: " + (error as Error).message);
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-lg rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <CogIcon className="w-7 h-7 text-[#5a4e3e]" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Configuración y Datos</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        
        <main className="flex-grow p-6 space-y-8">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                <h3 className="font-bold text-blue-800 mb-2">Migración de Datos</h3>
                <p className="text-sm text-blue-700 mb-4">
                    Utilice estas opciones para mover su trabajo entre diferentes ordenadores o cuentas (ej. de Universidad a Personal).
                </p>
                
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md">
                        <div>
                            <h4 className="font-semibold text-[#3d352a]">Exportar Copia de Seguridad</h4>
                            <p className="text-xs text-gray-500">Descarga un archivo JSON con toda su base de datos.</p>
                        </div>
                        <button onClick={handleExport} className="flex items-center px-3 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors">
                            <CloudDownloadIcon className="w-5 h-5 mr-2" />
                            Exportar
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md">
                        <div>
                            <h4 className="font-semibold text-[#3d352a]">Importar / Restaurar</h4>
                            <p className="text-xs text-gray-500">Carga un archivo JSON para restaurar sus datos.</p>
                        </div>
                        <div className="relative">
                            <input 
                                type="file" 
                                accept=".json" 
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden" 
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()} 
                                disabled={isImporting}
                                className="flex items-center px-3 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 transition-colors disabled:opacity-50"
                            >
                                {isImporting ? <LoadingSpinner className="w-5 h-5 mr-2" /> : <CloudUploadIcon className="w-5 h-5 mr-2" />}
                                {isImporting ? 'Importando...' : 'Importar'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="text-xs text-center text-gray-400">
                <p>Hemeroteca Histórica AI v1.0</p>
                <p>Almacenamiento Local (IndexedDB)</p>
            </div>
        </main>
      </div>
    </div>
  );
};

export default SettingsModal;
