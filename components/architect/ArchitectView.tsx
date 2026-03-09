
import React, { useState, useEffect, useRef } from 'react';
import { ArchitectDocument, ArchitectAnalysis, Article, Paper, ResearchNote, ThesisChapter } from '../../types';
import { extractTextFromPdf } from '../../services/pdfService';
import { generateArgumentativeStructure, generateSourceSuggestions, generateGapAnalysis, chatWithArchitect, suggestInternalSources, generatePeerReview, analyzeNovelty, generateTimelineAnalysis, generateJournalSuggestions } from '../../services/geminiService';
import { LoadingSpinner, SparklesIcon, TrashIcon, BookOpenIcon, NewspaperIcon, LightBulbIcon, ChatIcon, PlusIcon, ScholarIcon, NotebookIcon, AcademicCapIcon, ScaleIcon, LibraryIcon, TimelineIcon } from '../icons';
import MarkdownRenderer from '../MarkdownRenderer';

interface ArchitectViewProps {
    articles?: Article[];
    papers?: Paper[];
    notes?: ResearchNote[];
    onCreateChapter?: (chapter: ThesisChapter) => void;
    onCreatePaper?: (paper: Paper) => void;
}

const ArchitectView: React.FC<ArchitectViewProps> = ({ articles = [], papers = [], notes = [], onCreateChapter, onCreatePaper }) => {
    const [topic, setTopic] = useState('');
    const [outputType, setOutputType] = useState('paper');
    const [documents, setDocuments] = useState<ArchitectDocument[]>([]);
    const [internalSelection, setInternalSelection] = useState<{ articles: string[], papers: string[], notes: string[] }>({ articles: [], papers: [], notes: [] });
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingStep, setProcessingStep] = useState<string>('');
    const [result, setResult] = useState<string | null>(null);
    const [history, setHistory] = useState<ArchitectAnalysis[]>([]);
    const [showHistory, setShowHistory] = useState(false);
    
    // Suggestion state
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [suggestions, setSuggestions] = useState<{ primarySources: string[], secondarySources: string[], searchQueries: string[] } | null>(null);
    const [internalSuggestions, setInternalSuggestions] = useState<string[]>([]);
    const [isSuggestingInternal, setIsSuggestingInternal] = useState(false);

    // Gap Analysis State
    const [gapAnalysis, setGapAnalysis] = useState<string | null>(null);
    const [isAnalyzingGap, setIsAnalyzingGap] = useState(false);

    // Peer Review State
    const [peerReview, setPeerReview] = useState<string | null>(null);
    const [isReviewing, setIsReviewing] = useState(false);

    // Novelty Analysis State
    const [noveltyAnalysis, setNoveltyAnalysis] = useState<string | null>(null);
    const [isAnalyzingNovelty, setIsAnalyzingNovelty] = useState(false);

    // Timeline Analysis State
    const [timelineAnalysis, setTimelineAnalysis] = useState<string | null>(null);
    const [isAnalyzingTimeline, setIsAnalyzingTimeline] = useState(false);

    // Journal Suggestions State
    const [journalSuggestions, setJournalSuggestions] = useState<string | null>(null);
    const [isSuggestingJournals, setIsSuggestingJournals] = useState(false);

    // Chat State
    const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', text: string }[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatting, setIsChatting] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    // Tab State
    const [activeTab, setActiveTab] = useState<'upload' | 'database'>('upload');

    useEffect(() => {
        const savedHistory = localStorage.getItem('architect_history');
        if (savedHistory) {
            setHistory(JSON.parse(savedHistory));
        }
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    const handleSuggestSources = async () => {
        if (!topic) return;
        setIsSuggesting(true);
        try {
            const data = await generateSourceSuggestions(topic);
            setSuggestions(data);
        } catch (error) {
            console.error(error);
            alert('Error al generar sugerencias.');
        } finally {
            setIsSuggesting(false);
        }
    };

    const handleSuggestInternal = async () => {
        if (!topic) return;
        setIsSuggestingInternal(true);
        try {
            const ids = await suggestInternalSources(topic, { articles, papers, notes });
            setInternalSuggestions(ids);
            // Auto-select suggested
            setInternalSelection(prev => {
                const newSel = { ...prev };
                ids.forEach(id => {
                    if (articles.find(a => a.id === id)) newSel.articles = [...new Set([...newSel.articles, id])];
                    if (papers.find(p => p.id === id)) newSel.papers = [...new Set([...newSel.papers, id])];
                    if (notes.find(n => n.id === id)) newSel.notes = [...new Set([...newSel.notes, id])];
                });
                return newSel;
            });
        } catch (error) {
            console.error(error);
        } finally {
            setIsSuggestingInternal(false);
        }
    };

    const handleFileUpload = async (files: FileList | null) => {
        if (!files) return;
        
        const newDocs: ArchitectDocument[] = Array.from(files).map(file => ({
            id: crypto.randomUUID(),
            file,
            name: file.name,
            type: 'primary', // Default
            text: '',
            status: 'pending'
        }));

        setDocuments(prev => [...prev, ...newDocs]);

        // Process extraction
        for (const doc of newDocs) {
            setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, status: 'extracting' } : d));
            try {
                const text = await extractTextFromPdf(doc.file);
                setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, text, status: 'ready' } : d));
            } catch (error) {
                setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, status: 'error' } : d));
            }
        }
    };

    const handleGenerate = async () => {
        if (!topic) return;
        
        setIsProcessing(true);
        setProcessingStep('Preparando fuentes...');

        try {
            // Combine uploaded and internal sources
            const uploadedPrimary = documents.filter(d => d.type === 'primary' && d.status === 'ready').map(d => ({ name: d.name, content: d.text }));
            const uploadedSecondary = documents.filter(d => d.type === 'secondary' && d.status === 'ready').map(d => ({ name: d.name, content: d.text }));

            const internalPrimary = [
                ...articles.filter(a => internalSelection.articles.includes(a.id)).map(a => ({ name: a.titulo, content: a.transcripcionCompleta || a.resumen })),
                ...notes.filter(n => internalSelection.notes.includes(n.id)).map(n => ({ name: n.title, content: n.content }))
            ];

            const internalSecondary = papers.filter(p => internalSelection.papers.includes(p.id)).map(p => ({ name: p.title, content: p.aiSummary || '' }));

            const allPrimary = [...uploadedPrimary, ...internalPrimary];
            const allSecondary = [...uploadedSecondary, ...internalSecondary];

            if (allPrimary.length === 0 && allSecondary.length === 0) {
                alert('Por favor selecciona al menos una fuente (archivo o base de datos).');
                setIsProcessing(false);
                return;
            }

            setProcessingStep('Generando estructura argumentativa...');
            const structure = await generateArgumentativeStructure(
                topic, 
                outputType, 
                allPrimary,
                allSecondary
            );

            setResult(structure);
            setGapAnalysis(null);
            setPeerReview(null);
            setNoveltyAnalysis(null);
            setTimelineAnalysis(null);
            setJournalSuggestions(null);
            setChatHistory([]);
            
            // Save to history
            const newAnalysis: ArchitectAnalysis = {
                id: crypto.randomUUID(),
                date: new Date().toISOString(),
                topic,
                outputType,
                documents: documents.map(d => ({ name: d.name, type: d.type })),
                result: structure
            };
            
            const updatedHistory = [newAnalysis, ...history];
            setHistory(updatedHistory);
            localStorage.setItem('architect_history', JSON.stringify(updatedHistory));

        } catch (error) {
            alert('Error al generar la estructura. Por favor intente de nuevo.');
            console.error(error);
        } finally {
            setIsProcessing(false);
            setProcessingStep('');
        }
    };

    const handleGapAnalysis = async () => {
        if (!result) return;
        setIsAnalyzingGap(true);
        try {
            // Reconstruct source list for context
            const sourceList = [
                ...documents.filter(d => d.status === 'ready').map(d => ({ name: d.name, type: d.type })),
                ...articles.filter(a => internalSelection.articles.includes(a.id)).map(a => ({ name: a.titulo, type: 'Fuente Primaria (Base de Datos)' })),
                ...papers.filter(p => internalSelection.papers.includes(p.id)).map(p => ({ name: p.title, type: 'Fuente Secundaria (Base de Datos)' })),
                ...notes.filter(n => internalSelection.notes.includes(n.id)).map(n => ({ name: n.title, type: 'Nota de Investigación' }))
            ];

            const analysis = await generateGapAnalysis(result, sourceList);
            setGapAnalysis(analysis);
        } catch (error) {
            console.error(error);
            alert('Error al generar análisis de lagunas.');
        } finally {
            setIsAnalyzingGap(false);
        }
    };

    const handlePeerReview = async () => {
        if (!result || !topic) return;
        setIsReviewing(true);
        try {
            const review = await generatePeerReview(result, topic);
            setPeerReview(review);
        } catch (error) {
            console.error(error);
            alert('Error al generar la revisión por pares.');
        } finally {
            setIsReviewing(false);
        }
    };

    const handleNoveltyAnalysis = async () => {
        if (!result || !topic) return;
        setIsAnalyzingNovelty(true);
        try {
            const analysis = await analyzeNovelty(result, topic);
            setNoveltyAnalysis(analysis);
        } catch (error) {
            console.error(error);
            alert('Error al analizar la novedad.');
        } finally {
            setIsAnalyzingNovelty(false);
        }
    };

    const handleTimelineAnalysis = async () => {
        if (!result || !topic) return;
        setIsAnalyzingTimeline(true);
        try {
            const analysis = await generateTimelineAnalysis(result, topic);
            setTimelineAnalysis(analysis);
        } catch (error) {
            console.error(error);
            alert('Error al analizar la coherencia temporal.');
        } finally {
            setIsAnalyzingTimeline(false);
        }
    };

    const handleJournalSuggestions = async () => {
        if (!result || !topic) return;
        setIsSuggestingJournals(true);
        try {
            const suggestions = await generateJournalSuggestions(result, topic);
            setJournalSuggestions(suggestions);
        } catch (error) {
            console.error(error);
            alert('Error al sugerir revistas.');
        } finally {
            setIsSuggestingJournals(false);
        }
    };

    const handleChatSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || !result) return;

        const userMsg = { role: 'user' as const, text: chatInput };
        setChatHistory(prev => [...prev, userMsg]);
        setChatInput('');
        setIsChatting(true);

        try {
            const response = await chatWithArchitect([...chatHistory, userMsg], result);
            setChatHistory(prev => [...prev, { role: 'model', text: response }]);
        } catch (error) {
            console.error(error);
        } finally {
            setIsChatting(false);
        }
    };

    const handleExport = () => {
        if (!result) return;
        
        if (outputType === 'capitulo' && onCreateChapter) {
            onCreateChapter({
                id: crypto.randomUUID(),
                title: topic,
                content: result,
                status: 'Borrador',
                order: 0,
                tags: ['Generado por IA']
            });
        } else if (outputType === 'paper' && onCreatePaper) {
            onCreatePaper({
                id: crypto.randomUUID(),
                title: topic,
                authors: ['Autor'],
                publicationYear: new Date().getFullYear().toString(),
                aiSummary: 'Borrador generado por Arquitecto Historiográfico',
                aiKeyArguments: [],
                keywords: [],
                abstract: '',
                isDeleted: false
            });
            // Note: Paper structure is complex, we might just want to copy to clipboard or create a note instead for now if the Paper type doesn't support raw content body easily. 
            // Assuming Paper type might need adjustment or we just create a basic entry.
            // Actually, let's just create a chapter for everything else or alert.
        } else {
             // Fallback to clipboard
             navigator.clipboard.writeText(result);
             alert('Estructura copiada al portapapeles.');
        }
    };

    const toggleDocType = (id: string) => {
        setDocuments(prev => prev.map(d => d.id === id ? { ...d, type: d.type === 'primary' ? 'secondary' : 'primary' } : d));
    };

    const removeDoc = (id: string) => {
        setDocuments(prev => prev.filter(d => d.id !== id));
    };

    const toggleInternalSelection = (type: 'articles' | 'papers' | 'notes', id: string) => {
        setInternalSelection(prev => {
            const list = prev[type];
            return {
                ...prev,
                [type]: list.includes(id) ? list.filter(x => x !== id) : [...list, id]
            };
        });
    };

    return (
        <div className="flex h-full bg-[#f8f9fa]">
            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <header className="bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                            <SparklesIcon className="w-6 h-6 mr-2 text-indigo-600" />
                            Arquitecto Historiográfico
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Asistente de estructuración argumentativa para papers científicos</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button 
                            onClick={() => setShowHistory(!showHistory)}
                            className="text-gray-600 hover:text-indigo-600 font-medium text-sm"
                        >
                            {showHistory ? 'Ocultar Historial' : 'Ver Historial'}
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-6xl mx-auto space-y-8">
                        {/* Input Section */}
                        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Tema de Investigación</label>
                                    <div className="flex space-x-2">
                                        <input 
                                            type="text" 
                                            value={topic}
                                            onChange={(e) => setTopic(e.target.value)}
                                            placeholder="Ej: La evolución del fútbol femenino en la prensa republicana..."
                                            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                        <button
                                            onClick={handleSuggestSources}
                                            disabled={!topic || isSuggesting}
                                            className="px-4 py-2 bg-amber-100 text-amber-800 rounded-lg hover:bg-amber-200 font-medium flex items-center transition-colors disabled:opacity-50"
                                            title="Sugerir fuentes externas"
                                        >
                                            {isSuggesting ? <LoadingSpinner className="w-5 h-5" /> : <LightBulbIcon className="w-5 h-5" />}
                                            <span className="ml-2 hidden md:inline">Sugerir Externas</span>
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Salida</label>
                                    <select 
                                        value={outputType}
                                        onChange={(e) => setOutputType(e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="paper">Paper Científico</option>
                                        <option value="ensayo">Ensayo Académico</option>
                                        <option value="capitulo">Capítulo de Tesis</option>
                                        <option value="articulo_divulgacion">Artículo de Divulgación</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        {/* Suggestions Section */}
                        {suggestions && (
                            <section className="bg-amber-50 p-6 rounded-xl border border-amber-200 animate-fade-in-up relative">
                                <button onClick={() => setSuggestions(null)} className="absolute top-4 right-4 text-amber-700 hover:text-amber-900 text-sm">Cerrar</button>
                                <h3 className="text-lg font-bold text-amber-900 flex items-center mb-4">
                                    <LightBulbIcon className="w-5 h-5 mr-2" />
                                    Fuentes Externas Sugeridas
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="font-semibold text-amber-800 mb-2 border-b border-amber-200 pb-1">Fuentes Primarias</h4>
                                        <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
                                            {suggestions.primarySources.map((s, i) => <li key={i}>{s}</li>)}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-amber-800 mb-2 border-b border-amber-200 pb-1">Fuentes Secundarias</h4>
                                        <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
                                            {suggestions.secondarySources.map((s, i) => <li key={i}>{s}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Sources Selection */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="flex border-b border-gray-200">
                                <button 
                                    onClick={() => setActiveTab('upload')}
                                    className={`px-6 py-4 text-sm font-medium ${activeTab === 'upload' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Subir Archivos (PDF)
                                </button>
                                <button 
                                    onClick={() => setActiveTab('database')}
                                    className={`px-6 py-4 text-sm font-medium ${activeTab === 'database' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Seleccionar de Base de Datos
                                </button>
                            </div>

                            <div className="p-6">
                                {activeTab === 'upload' ? (
                                    <>
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer relative mb-6">
                                            <input 
                                                type="file" 
                                                multiple 
                                                accept=".pdf"
                                                onChange={(e) => handleFileUpload(e.target.files)}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <div className="pointer-events-none">
                                                <p className="text-gray-500">Arrastra tus PDFs aquí o haz clic para seleccionar</p>
                                                <p className="text-xs text-gray-400 mt-2">Soporta múltiples archivos simultáneamente</p>
                                            </div>
                                        </div>

                                        {documents.length > 0 && (
                                            <div className="space-y-3">
                                                {documents.map(doc => (
                                                    <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                        <div className="flex items-center space-x-3 flex-1">
                                                            <div className={`p-2 rounded-lg ${doc.status === 'ready' ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}>
                                                                {doc.status === 'extracting' ? <LoadingSpinner className="w-5 h-5" /> : <span className="text-xs font-bold">PDF</span>}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                                                                <p className="text-xs text-gray-500">
                                                                    {doc.status === 'ready' ? `${doc.text.length.toLocaleString()} caracteres` : doc.status}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-4">
                                                            <button 
                                                                onClick={() => toggleDocType(doc.id)}
                                                                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                                                                    doc.type === 'primary' 
                                                                        ? 'bg-teal-100 text-teal-800 hover:bg-teal-200' 
                                                                        : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
                                                                }`}
                                                            >
                                                                {doc.type === 'primary' ? 'Fuente Primaria' : 'Fuente Secundaria'}
                                                            </button>
                                                            <button onClick={() => removeDoc(doc.id)} className="text-gray-400 hover:text-red-500">
                                                                <TrashIcon className="w-5 h-5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-lg">
                                            <div>
                                                <h4 className="font-bold text-indigo-900">Asistente de Selección</h4>
                                                <p className="text-sm text-indigo-700">Deja que la IA encuentre los documentos más relevantes para tu tema.</p>
                                            </div>
                                            <button 
                                                onClick={handleSuggestInternal}
                                                disabled={!topic || isSuggestingInternal}
                                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center"
                                            >
                                                {isSuggestingInternal ? <LoadingSpinner className="w-4 h-4 mr-2" /> : <SparklesIcon className="w-4 h-4 mr-2" />}
                                                Sugerir y Seleccionar
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-96">
                                            {/* Articles Column */}
                                            <div className="border rounded-lg flex flex-col h-full">
                                                <div className="p-3 bg-gray-50 border-b font-semibold text-gray-700 flex justify-between">
                                                    <span>Artículos ({articles.length})</span>
                                                    <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">{internalSelection.articles.length}</span>
                                                </div>
                                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                                    {articles.map(a => (
                                                        <div 
                                                            key={a.id} 
                                                            onClick={() => toggleInternalSelection('articles', a.id)}
                                                            className={`p-2 rounded border cursor-pointer text-sm ${internalSelection.articles.includes(a.id) ? 'bg-indigo-100 border-indigo-300' : 'hover:bg-gray-50 border-gray-200'}`}
                                                        >
                                                            <div className="font-medium truncate">{a.titulo}</div>
                                                            <div className="text-xs text-gray-500">{a.fechaPublicacion}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Papers Column */}
                                            <div className="border rounded-lg flex flex-col h-full">
                                                <div className="p-3 bg-gray-50 border-b font-semibold text-gray-700 flex justify-between">
                                                    <span>Papers ({papers.length})</span>
                                                    <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">{internalSelection.papers.length}</span>
                                                </div>
                                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                                    {papers.map(p => (
                                                        <div 
                                                            key={p.id} 
                                                            onClick={() => toggleInternalSelection('papers', p.id)}
                                                            className={`p-2 rounded border cursor-pointer text-sm ${internalSelection.papers.includes(p.id) ? 'bg-indigo-100 border-indigo-300' : 'hover:bg-gray-50 border-gray-200'}`}
                                                        >
                                                            <div className="font-medium truncate">{p.title}</div>
                                                            <div className="text-xs text-gray-500">{p.authors.join(', ')}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Notes Column */}
                                            <div className="border rounded-lg flex flex-col h-full">
                                                <div className="p-3 bg-gray-50 border-b font-semibold text-gray-700 flex justify-between">
                                                    <span>Notas ({notes.length})</span>
                                                    <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">{internalSelection.notes.length}</span>
                                                </div>
                                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                                    {notes.map(n => (
                                                        <div 
                                                            key={n.id} 
                                                            onClick={() => toggleInternalSelection('notes', n.id)}
                                                            className={`p-2 rounded border cursor-pointer text-sm ${internalSelection.notes.includes(n.id) ? 'bg-indigo-100 border-indigo-300' : 'hover:bg-gray-50 border-gray-200'}`}
                                                        >
                                                            <div className="font-medium truncate">{n.title}</div>
                                                            <div className="text-xs text-gray-500 truncate">{n.tags?.join(', ')}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Action Button */}
                        <div className="flex justify-end">
                            <button 
                                onClick={handleGenerate}
                                disabled={isProcessing || !topic || (documents.length === 0 && internalSelection.articles.length === 0 && internalSelection.papers.length === 0 && internalSelection.notes.length === 0)}
                                className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-all transform hover:scale-105"
                            >
                                {isProcessing ? (
                                    <>
                                        <LoadingSpinner className="w-5 h-5 mr-2" />
                                        {processingStep}
                                    </>
                                ) : (
                                    <>
                                        <SparklesIcon className="w-5 h-5 mr-2" />
                                        Generar Estructura
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Result Section */}
                        {result && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up">
                                {/* Main Result */}
                                <div className="lg:col-span-2 space-y-6">
                                    <section className="bg-white p-8 rounded-xl shadow-lg border border-indigo-100">
                                        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                                            <h2 className="text-2xl font-bold text-gray-800">Estructura Propuesta</h2>
                                            <div className="flex space-x-2">
                                                <button 
                                                    onClick={handleGapAnalysis}
                                                    disabled={isAnalyzingGap}
                                                    className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg text-sm font-medium transition-colors flex items-center"
                                                >
                                                    {isAnalyzingGap ? <LoadingSpinner className="w-4 h-4 mr-1" /> : <ScholarIcon className="w-4 h-4 mr-1" />}
                                                    Analizar Lagunas
                                                </button>
                                                <button 
                                                    onClick={handlePeerReview}
                                                    disabled={isReviewing}
                                                    className="px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-sm font-medium transition-colors flex items-center"
                                                >
                                                    {isReviewing ? <LoadingSpinner className="w-4 h-4 mr-1" /> : <ScaleIcon className="w-4 h-4 mr-1" />}
                                                    Revisión por Pares
                                                </button>
                                                <button 
                                                    onClick={handleNoveltyAnalysis}
                                                    disabled={isAnalyzingNovelty}
                                                    className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors flex items-center"
                                                >
                                                    {isAnalyzingNovelty ? <LoadingSpinner className="w-4 h-4 mr-1" /> : <AcademicCapIcon className="w-4 h-4 mr-1" />}
                                                    Novedad
                                                </button>
                                                <button 
                                                    onClick={handleTimelineAnalysis}
                                                    disabled={isAnalyzingTimeline}
                                                    className="px-3 py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-lg text-sm font-medium transition-colors flex items-center"
                                                >
                                                    {isAnalyzingTimeline ? <LoadingSpinner className="w-4 h-4 mr-1" /> : <TimelineIcon className="w-4 h-4 mr-1" />}
                                                    Cronología
                                                </button>
                                                <button 
                                                    onClick={handleJournalSuggestions}
                                                    disabled={isSuggestingJournals}
                                                    className="px-3 py-1.5 bg-teal-50 text-teal-700 hover:bg-teal-100 rounded-lg text-sm font-medium transition-colors flex items-center"
                                                >
                                                    {isSuggestingJournals ? <LoadingSpinner className="w-4 h-4 mr-1" /> : <LibraryIcon className="w-4 h-4 mr-1" />}
                                                    Revistas
                                                </button>
                                                <button 
                                                    onClick={handleExport}
                                                    className="px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg text-sm font-medium transition-colors flex items-center"
                                                >
                                                    <PlusIcon className="w-4 h-4 mr-1" />
                                                    Exportar a Borrador
                                                </button>
                                            </div>
                                        </div>
                                        <div className="prose prose-indigo max-w-none">
                                            <MarkdownRenderer content={result} />
                                        </div>
                                    </section>

                                    {/* Gap Analysis Result */}
                                    {gapAnalysis && (
                                        <section className="bg-rose-50 p-6 rounded-xl border border-rose-200 animate-fade-in-up">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-bold text-rose-900 flex items-center">
                                                    <ScholarIcon className="w-5 h-5 mr-2" />
                                                    Análisis de Lagunas de Evidencia
                                                </h3>
                                                <button onClick={() => setGapAnalysis(null)} className="text-rose-700 hover:text-rose-900 text-sm">Cerrar</button>
                                            </div>
                                            <div className="prose prose-rose max-w-none text-sm">
                                                <MarkdownRenderer content={gapAnalysis} />
                                            </div>
                                        </section>
                                    )}

                                    {/* Peer Review Result */}
                                    {peerReview && (
                                        <section className="bg-purple-50 p-6 rounded-xl border border-purple-200 animate-fade-in-up">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-bold text-purple-900 flex items-center">
                                                    <ScaleIcon className="w-5 h-5 mr-2" />
                                                    Simulación de Revisión por Pares
                                                </h3>
                                                <button onClick={() => setPeerReview(null)} className="text-purple-700 hover:text-purple-900 text-sm">Cerrar</button>
                                            </div>
                                            <div className="prose prose-purple max-w-none text-sm">
                                                <MarkdownRenderer content={peerReview} />
                                            </div>
                                        </section>
                                    )}

                                    {/* Novelty Analysis Result */}
                                    {noveltyAnalysis && (
                                        <section className="bg-blue-50 p-6 rounded-xl border border-blue-200 animate-fade-in-up">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-bold text-blue-900 flex items-center">
                                                    <AcademicCapIcon className="w-5 h-5 mr-2" />
                                                    Análisis de Novedad Historiográfica
                                                </h3>
                                                <button onClick={() => setNoveltyAnalysis(null)} className="text-blue-700 hover:text-blue-900 text-sm">Cerrar</button>
                                            </div>
                                            <div className="prose prose-blue max-w-none text-sm">
                                                <MarkdownRenderer content={noveltyAnalysis} />
                                            </div>
                                        </section>
                                    )}

                                    {/* Timeline Analysis Result */}
                                    {timelineAnalysis && (
                                        <section className="bg-orange-50 p-6 rounded-xl border border-orange-200 animate-fade-in-up">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-bold text-orange-900 flex items-center">
                                                    <TimelineIcon className="w-5 h-5 mr-2" />
                                                    Análisis de Coherencia Temporal
                                                </h3>
                                                <button onClick={() => setTimelineAnalysis(null)} className="text-orange-700 hover:text-orange-900 text-sm">Cerrar</button>
                                            </div>
                                            <div className="prose prose-orange max-w-none text-sm">
                                                <MarkdownRenderer content={timelineAnalysis} />
                                            </div>
                                        </section>
                                    )}

                                    {/* Journal Suggestions Result */}
                                    {journalSuggestions && (
                                        <section className="bg-teal-50 p-6 rounded-xl border border-teal-200 animate-fade-in-up">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-bold text-teal-900 flex items-center">
                                                    <LibraryIcon className="w-5 h-5 mr-2" />
                                                    Revistas Sugeridas (Journal Matcher)
                                                </h3>
                                                <button onClick={() => setJournalSuggestions(null)} className="text-teal-700 hover:text-teal-900 text-sm">Cerrar</button>
                                            </div>
                                            <div className="prose prose-teal max-w-none text-sm">
                                                <MarkdownRenderer content={journalSuggestions} />
                                            </div>
                                        </section>
                                    )}
                                </div>

                                {/* Chat Section */}
                                <div className="lg:col-span-1">
                                    <section className="bg-white rounded-xl shadow-lg border border-gray-200 h-[600px] flex flex-col sticky top-6">
                                        <div className="p-4 border-b bg-gray-50 rounded-t-xl">
                                            <h3 className="font-bold text-gray-800 flex items-center">
                                                <ChatIcon className="w-5 h-5 mr-2 text-indigo-600" />
                                                Chat con el Arquitecto
                                            </h3>
                                        </div>
                                        
                                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                            {chatHistory.length === 0 && (
                                                <div className="text-center text-gray-400 text-sm mt-10">
                                                    <p>Pregúntame sobre la estructura, pide cambios o discute el enfoque metodológico.</p>
                                                </div>
                                            )}
                                            {chatHistory.map((msg, i) => (
                                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[85%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                                        {msg.text}
                                                    </div>
                                                </div>
                                            ))}
                                            {isChatting && (
                                                <div className="flex justify-start">
                                                    <div className="bg-gray-100 p-3 rounded-lg">
                                                        <LoadingSpinner className="w-4 h-4 text-gray-500" />
                                                    </div>
                                                </div>
                                            )}
                                            <div ref={chatEndRef} />
                                        </div>

                                        <form onSubmit={handleChatSubmit} className="p-3 border-t">
                                            <div className="flex space-x-2">
                                                <input 
                                                    type="text" 
                                                    value={chatInput}
                                                    onChange={(e) => setChatInput(e.target.value)}
                                                    placeholder="Escribe tu mensaje..."
                                                    className="flex-1 p-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                                                />
                                                <button 
                                                    type="submit" 
                                                    disabled={!chatInput.trim() || isChatting}
                                                    className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                                >
                                                    <ChatIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* History Sidebar */}
            {showHistory && (
                <div className="w-80 bg-white border-l border-gray-200 h-full overflow-y-auto p-6 shadow-xl z-20">
                    <h3 className="text-lg font-bold text-gray-800 mb-6">Historial de Análisis</h3>
                    <div className="space-y-4">
                        {history.length === 0 ? (
                            <p className="text-sm text-gray-500 italic">No hay análisis previos.</p>
                        ) : (
                            history.map(item => (
                                <div 
                                    key={item.id} 
                                    onClick={() => { setResult(item.result); setTopic(item.topic); setOutputType(item.outputType); }}
                                    className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-300 cursor-pointer transition-all hover:shadow-md group"
                                >
                                    <h4 className="text-sm font-bold text-gray-800 line-clamp-2 group-hover:text-indigo-600">{item.topic}</h4>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-xs text-gray-500">{new Date(item.date).toLocaleDateString()}</span>
                                        <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{item.outputType}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ArchitectView;
