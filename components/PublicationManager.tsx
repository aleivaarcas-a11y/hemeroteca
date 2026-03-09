import React, { useState, useEffect } from 'react';
import { Publication, Article } from '../types';
import { generatePublicationProfile } from '../services/geminiService';
import { SparklesIcon, EditIcon, TrashIcon, PlusIcon, NewspaperIcon, BeakerIcon, ChartBarIcon, CompareIcon } from './icons';

interface PublicationManagerProps {
    publications: Publication[];
    articles: Article[];
    onSave: (publication: Publication) => void;
    onDelete: (id: string) => void;
    onClose: () => void;
    onAnalyzePublication: (id: string) => void;
    publicationAnalysis: { [pubId: string]: { report: any, isLoading: boolean, error?: string } };
    onComparePublications: (pub1Id: string, pub2Id: string) => void;
}

const PublicationAnalysisView: React.FC<{ pubName: string, analysisData?: { report: any, isLoading: boolean, error?: string } }> = ({ pubName, analysisData }) => {
    const { report, isLoading, error } = analysisData || {};

    if (isLoading) {
        return <div className="text-center p-10">Generando análisis para "{pubName}"...</div>;
    }
    if (error) {
        return <div className="text-center p-10 text-red-600">Error: {error}</div>;
    }
    if (!report) {
        return null;
    }

    return (
        <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d352a]">Análisis Editorial: {pubName}</h3>
            <div className="prose prose-sm max-w-none text-[#3d352a] p-4 bg-white border border-[#e9e3d9] rounded-md space-y-4">
                <div>
                    <h4 className="font-bold">Línea Editorial</h4>
                    <p>{report.editorialLineSummary}</p>
                </div>
                <div>
                    <h4 className="font-bold">Tono Discursivo Predominante</h4>
                    <p>{report.discursiveTone}</p>
                </div>
                <div>
                    <h4 className="font-bold">Temas Preferidos</h4>
                    <ul className="list-disc pl-5">
                        {report.preferredTopics.map((topic: string, i: number) => <li key={i}>{topic}</li>)}
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold">Evolución a lo Largo del Tiempo</h4>
                    <p>{report.evolutionOverTime}</p>
                </div>
            </div>
        </div>
    );
};

const PublicationStatsView: React.FC<{ publication: Publication, articles: Article[] }> = ({ publication, articles }) => {
    const pubArticles = articles.filter(a => a.publicationId === publication.id);
    if (pubArticles.length === 0) {
        return (
            <div className="text-center p-10 text-gray-500">
                <p>No hay artículos de "{publication.nombre}" en su base de datos para mostrar estadísticas.</p>
            </div>
        )
    }

    const countOccurrences = (items: string[][]) => {
        const counts: { [key: string]: number } = {};
        items.flat().forEach(item => { counts[item] = (counts[item] || 0) + 1; });
        return Object.entries(counts).sort(([, a], [, b]) => b - a).slice(0, 5);
    };

    const topThemes = countOccurrences(pubArticles.map(a => a.ejeAnalitico));
    const topTones = countOccurrences(pubArticles.map(a => a.tonoDiscurso));
    const topSports = countOccurrences(pubArticles.map(a => a.deportes));

    return (
        <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d352a]">Estadísticas del Corpus: {publication.nombre}</h3>
            <p className="text-sm text-gray-600">Basado en {pubArticles.length} artículo(s) de su base de datos.</p>
            <div className="space-y-4">
                <StatChart title="Top Ejes Analíticos" data={topThemes} />
                <StatChart title="Top Tonos de Discurso" data={topTones} />
                <StatChart title="Top Deportes Cubiertos" data={topSports} />
            </div>
        </div>
    );
};

const StatChart: React.FC<{ title: string, data: [string, number][] }> = ({ title, data }) => (
    <div className="p-4 bg-white border border-[#e9e3d9] rounded-md">
        <h4 className="font-semibold text-sm mb-2">{title}</h4>
        {data.length > 0 ? (
            <ul className="space-y-1 text-xs">
                {data.map(([label, count]) => <li key={label}>{label}: <span className="font-bold">{count}</span></li>)}
            </ul>
        ) : <p className="text-xs italic text-gray-500">No hay datos suficientes.</p>}
    </div>
);


const PublicationManager: React.FC<PublicationManagerProps> = ({ publications, articles, onSave, onDelete, onClose, onAnalyzePublication, publicationAnalysis, onComparePublications }) => {
    const [selectedPubs, setSelectedPubs] = useState<Set<string>>(new Set());
    const [editingPub, setEditingPub] = useState<Partial<Publication> | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState('');
    const [activeAnalysis, setActiveAnalysis] = useState<{ pubId: string; pubName: string } | null>(null);

    const handleSelection = (pubId: string) => {
        const newSelection = new Set(selectedPubs);
        if (newSelection.has(pubId)) {
            newSelection.delete(pubId);
        } else {
            if (newSelection.size < 2) {
                newSelection.add(pubId);
            }
        }
        setSelectedPubs(newSelection);
        setEditingPub(null);
        setActiveAnalysis(null);
    };

    const handleStartNew = () => {
        setEditingPub({ nombre: '' });
        setActiveAnalysis(null);
        setSelectedPubs(new Set());
    };

    const handleEdit = (pub: Publication) => {
        setEditingPub(pub);
        setActiveAnalysis(null);
        setSelectedPubs(new Set([pub.id]));
    };

    const handleCancelEdit = () => {
        setEditingPub(null);
        setError('');
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!editingPub) return;
        const { name, value } = e.target;
        setEditingPub(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerateProfile = async () => {
        if (!editingPub || !editingPub.nombre) {
            setError('Por favor, introduzca un nombre para la publicación.');
            return;
        }
        setIsGenerating(true);
        setError('');
        try {
            const profile = await generatePublicationProfile(editingPub.nombre);
            setEditingPub(prev => ({ ...prev, ...profile }));
        } catch (err) {
            setError('No se pudo generar el perfil.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSave = () => {
        if (editingPub && editingPub.nombre) {
            const finalPub: Publication = {
                id: editingPub.id || `${editingPub.nombre.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
                nombre: editingPub.nombre,
                lugarPublicacion: editingPub.lugarPublicacion || '',
                ideologia: editingPub.ideologia || '',
                audiencia: editingPub.audiencia || '',
                notas: editingPub.notas || ''
            };
            onSave(finalPub);
            handleCancelEdit();
            setSelectedPubs(new Set());
        } else {
            setError('El nombre de la publicación es obligatorio.');
        }
    };

    const handleAnalyzeClick = (pub: Publication) => {
        onAnalyzePublication(pub.id);
        setEditingPub(null);
        setSelectedPubs(new Set());
        setActiveAnalysis({ pubId: pub.id, pubName: pub.nombre });
    };

    const renderRightPanel = () => {
        if (editingPub) return renderEditForm();
        if (activeAnalysis) {
            return (
                <PublicationAnalysisView 
                    pubName={activeAnalysis.pubName}
                    analysisData={publicationAnalysis[activeAnalysis.pubId]}
                />
            );
        }
        if (selectedPubs.size === 1) {
            const selectedPub = publications.find(p => p.id === Array.from(selectedPubs)[0]);
            if (selectedPub) return <PublicationStatsView publication={selectedPub} articles={articles} />;
        }
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-[#6f614e]">
                <NewspaperIcon className="w-16 h-16 text-[#8e7a60] opacity-50 mb-4" />
                <h3 className="text-xl font-semibold text-[#5a4e3e]">Gestor de Publicaciones</h3>
                <p className="mt-2 max-w-sm">
                    Seleccione una publicación para ver sus estadísticas, o dos para compararlas.
                </p>
            </div>
        );
    };

    const renderEditForm = () => (
        <div className="space-y-6">
            <div>
                <label htmlFor="nombre" className="block text-sm font-medium text-[#5a4e3e]">Nombre de la Publicación</label>
                <input type="text" name="nombre" id="nombre" value={editingPub?.nombre || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md" />
            </div>
            <div className="bg-teal-50 border-l-4 border-teal-500 p-4">
                <p className="text-sm text-teal-800">Introduzca el nombre de la publicación y use la IA para generar un perfil contextual.</p>
                <button onClick={handleGenerateProfile} disabled={isGenerating || !editingPub?.nombre} className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-teal-700 hover:bg-teal-800 disabled:bg-gray-400">
                    <SparklesIcon className={`-ml-0.5 mr-2 h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
                    {isGenerating ? 'Generando...' : 'Generar perfil con IA'}
                </button>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div>
                <label htmlFor="lugarPublicacion" className="block text-sm font-medium text-[#5a4e3e]">Lugar de Publicación</label>
                <input type="text" name="lugarPublicacion" id="lugarPublicacion" value={editingPub?.lugarPublicacion || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md" />
            </div>
            <div>
                <label htmlFor="ideologia" className="block text-sm font-medium text-[#5a4e3e]">Ideología</label>
                <input type="text" name="ideologia" id="ideologia" value={editingPub?.ideologia || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md" />
            </div>
            <div>
                <label htmlFor="audiencia" className="block text-sm font-medium text-[#5a4e3e]">Audiencia</label>
                <input type="text" name="audiencia" id="audiencia" value={editingPub?.audiencia || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md" />
            </div>
            <div>
                <label htmlFor="notas" className="block text-sm font-medium text-[#5a4e3e]">Notas</label>
                <textarea name="notas" id="notas" rows={4} value={editingPub?.notas || ''} onChange={handleChange} className="mt-1 block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md"></textarea>
            </div>
            <div className="flex justify-end space-x-4">
                <button onClick={handleCancelEdit} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Cancelar</button>
                <button onClick={handleSave} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#8e7a60] hover:bg-[#7a6a51]">Guardar Cambios</button>
            </div>
        </div>
    );
    
    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-5xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                    <h2 className="text-2xl font-bold text-[#3d352a]">Gestionar Publicaciones</h2>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>

                <main className="flex-grow grid grid-cols-1 md:grid-cols-3 min-h-0">
                    <div className="col-span-1 border-r-2 border-[#d1c7b8] overflow-y-auto flex flex-col">
                        <div className="p-4 space-y-3 border-b-2 border-[#d1c7b8]">
                           <button onClick={handleStartNew} className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700">
                               <PlusIcon className="w-5 h-5 mr-2" />
                               Nueva Publicación
                           </button>
                           {/* FIX: Cast the array from selectedPubs to a tuple to satisfy TypeScript's type checking for spread arguments. This is safe because the button is only rendered when selectedPubs.size is 2. */}
                           {selectedPubs.size === 2 && (
                               <button onClick={() => onComparePublications(...(Array.from(selectedPubs) as [string, string]))} className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700">
                                   <CompareIcon className="w-5 h-5 mr-2" />
                                   Comparar Líneas Editoriales
                               </button>
                           )}
                        </div>
                        <ul className="flex-grow">
                            {publications.map(pub => (
                                <li key={pub.id} className={`p-4 border-b border-[#e9e3d9] cursor-pointer hover:bg-[#e9e3d9] ${selectedPubs.has(pub.id) ? 'bg-[#e9e3d9] border-l-4 border-teal-500' : 'border-l-4 border-transparent'}`}>
                                    <div className="flex items-start">
                                        <input type="checkbox" checked={selectedPubs.has(pub.id)} onChange={() => handleSelection(pub.id)} className="mt-1 rounded text-teal-600 focus:ring-teal-500" />
                                        <div className="ml-3 flex-grow" onClick={() => setSelectedPubs(new Set([pub.id]))}>
                                            <div className="flex justify-between items-center">
                                                <p className="font-semibold text-[#3d352a]">{pub.nombre}</p>
                                                <div className="flex space-x-1">
                                                    <button onClick={(e) => { e.stopPropagation(); handleAnalyzeClick(pub); }} disabled={!articles.some(a => a.publicationId === pub.id)} className="text-purple-600 p-1 rounded hover:bg-purple-100 disabled:text-gray-400 disabled:hover:bg-transparent" title="Analizar línea editorial"><BeakerIcon className="w-4 h-4" /></button>
                                                    <button onClick={(e) => { e.stopPropagation(); handleEdit(pub); }} className="text-blue-600 p-1 rounded hover:bg-blue-100" title="Editar"><EditIcon className="w-4 h-4" /></button>
                                                    <button onClick={(e) => { e.stopPropagation(); onDelete(pub.id); }} className="text-red-600 p-1 rounded hover:bg-red-100" title="Borrar"><TrashIcon className="w-4 h-4" /></button>
                                                </div>
                                            </div>
                                            <p className="text-sm text-[#6f614e]">{pub.ideologia || 'Sin ideología'}</p>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="col-span-2 overflow-y-auto p-6 lg:p-8">
                        {renderRightPanel()}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default PublicationManager;
