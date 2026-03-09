import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Draggable from 'react-draggable';
import { Article, Paper, ThesisChapter, WorkspaceItem, WorkspaceConnection } from '../types';
import { DesktopComputerIcon, PlusIcon, XMarkIcon, DownloadIcon, NewspaperIcon, ScienceIcon } from './icons';

interface WorkspaceViewProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
  papers: Paper[];
  chapters: ThesisChapter[];
  workspaceItems: WorkspaceItem[];
  setWorkspaceItems: React.Dispatch<React.SetStateAction<WorkspaceItem[]>>;
  workspaceConnections: WorkspaceConnection[];
  setWorkspaceConnections: React.Dispatch<React.SetStateAction<WorkspaceConnection[]>>;
  onSelectArticle: (article: Article) => void;
  onSelectPaper: (paper: Paper) => void;
}

const DraggableSourceItem: React.FC<{ item: any, type: 'article' | 'paper' }> = ({ item, type }) => {
    const handleDragStart = (e: React.DragEvent) => {
        let draggableData;
        if(type === 'article') {
            draggableData = {
                type: 'quote',
                content: item.citaClave,
                sourceId: item.id,
                sourceType: 'article',
                title: item.titulo
            };
        } else if (type === 'paper') {
            draggableData = {
                type: 'argument',
                content: item.argument,
                sourceId: item.id,
                sourceType: 'paper',
                title: item.title,
            };
        }
        if (draggableData && draggableData.content) {
          e.dataTransfer.setData('application/json', JSON.stringify(draggableData));
        } else {
          e.preventDefault();
        }
    };
    return (
        <div draggable onDragStart={handleDragStart} className="p-2 bg-white border border-gray-200 rounded text-xs cursor-grab hover:bg-teal-50">
            {type === 'article' && <p>"{item.citaClave}" de <em>{item.titulo}</em></p>}
            {type === 'paper' && <p>"{item.argument}" de <em>{item.title}</em></p>}
        </div>
    );
};

const WorkspaceCard: React.FC<{
    item: WorkspaceItem;
    source?: Article | Paper;
    onDelete: (id: string) => void;
    onStartConnection: (id: string, e: React.MouseEvent) => void;
    onEndConnection: (id: string) => void;
    onUpdate: (item: WorkspaceItem) => void;
    onExport: (item: WorkspaceItem) => void;
    onNavigate: (sourceId: string, sourceType: 'article' | 'paper') => void;
}> = ({ item, source, onDelete, onStartConnection, onEndConnection, onUpdate, onExport, onNavigate }) => {
    
    const cardClasses = {
        'quote': 'bg-yellow-100 border-yellow-400',
        'argument': 'bg-blue-100 border-blue-400',
        'main_argument': 'bg-purple-100 border-purple-400',
        'note': 'bg-green-100 border-green-400',
        'image': 'bg-gray-100 border-gray-300',
    };

    return (
        <div
            style={{ width: 256 }}
            className={`p-3 rounded-lg shadow-lg group border-2 ${cardClasses[item.type]}`}
        >
            <div className="handle h-6 cursor-grab"></div>
            {item.type === 'main_argument' && (
                <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => onUpdate({ ...item, title: e.target.value })}
                    placeholder="Título del Argumento..."
                    className="font-bold bg-transparent w-full outline-none border-b-2 border-purple-300 focus:border-purple-500 mb-2"
                />
            )}
            <textarea
                value={item.content}
                onChange={(e) => onUpdate({ ...item, content: e.target.value })}
                placeholder="Escriba aquí..."
                className="text-sm text-gray-800 bg-transparent w-full h-24 resize-y outline-none"
            />
            {source && (
                 <div 
                    onClick={() => onNavigate(source.id, item.sourceType as 'article' | 'paper')}
                    className="mt-2 pt-2 border-t border-gray-300/50 flex items-center space-x-2 cursor-pointer"
                >
                    {item.sourceType === 'article' ? <NewspaperIcon className="w-4 h-4 text-gray-500" /> : <ScienceIcon className="w-4 h-4 text-gray-500" />}
                    <span className="text-xs text-gray-600 truncate" title={item.title}>{item.title}</span>
                </div>
            )}
            <button onClick={() => onDelete(item.id)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <XMarkIcon className="w-4 h-4" />
            </button>
            <div
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 bg-blue-500 border-2 border-white rounded-full cursor-pointer hover:scale-125 transition-transform"
                onMouseDown={(e) => { e.stopPropagation(); onStartConnection(item.id, e); }}
                onMouseUp={(e) => { e.stopPropagation(); onEndConnection(item.id); }}
            />
            {item.type === 'main_argument' && (
                <button onClick={() => onExport(item)} className="absolute -top-2 -left-2 bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" title="Exportar Argumento">
                    <DownloadIcon className="w-4 h-4" />
                </button>
            )}
        </div>
    );
};


const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  isVisible, onClose, articles, papers, chapters, workspaceItems, setWorkspaceItems, workspaceConnections, setWorkspaceConnections, onSelectArticle, onSelectPaper
}) => {
    const canvasRef = useRef<HTMLDivElement>(null);
    const [connecting, setConnecting] = useState<{ from: string; fromPoint: {x: number, y: number}; toPoint: {x:number, y:number} } | null>(null);
    const itemRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        try {
            const jsonData = e.dataTransfer.getData('application/json');
            if (!jsonData) return;
            const data = JSON.parse(jsonData);

            if (!canvasRef.current) return;
            const canvasBounds = canvasRef.current.getBoundingClientRect();
            
            const newItem: WorkspaceItem = {
                ...data,
                id: crypto.randomUUID(),
                x: e.clientX - canvasBounds.left,
                y: e.clientY - canvasBounds.top,
            };
            setWorkspaceItems(prev => [...prev, newItem]);
        } catch (error) {
            console.error("Failed to handle drop:", error);
        }
    }, [setWorkspaceItems]);
    
    const handleAddNewItem = (type: 'main_argument' | 'note') => {
        const newItem: WorkspaceItem = {
            id: crypto.randomUUID(),
            type,
            title: type === 'main_argument' ? 'Nuevo Argumento Principal' : undefined,
            content: '',
            sourceId: 'none',
            sourceType: 'none',
            x: 100,
            y: 100,
        };
        setWorkspaceItems(prev => [...prev, newItem]);
    };

    const handleMoveItem = (id: string, x: number, y: number) => {
        setWorkspaceItems(items => items.map(item => item.id === id ? { ...item, x, y } : item));
    };
    
    const handleUpdateItem = (updatedItem: WorkspaceItem) => {
        setWorkspaceItems(items => items.map(item => item.id === updatedItem.id ? updatedItem : item));
    }
    
    const handleDeleteItem = (id: string) => {
        setWorkspaceItems(items => items.filter(item => item.id !== id));
        setWorkspaceConnections(conns => conns.filter(c => c.from !== id && c.to !== id));
    };

    const getItemCenterBottom = useCallback((itemId: string): { x: number; y: number } | null => {
        const itemElement = itemRefs.current.get(itemId);
        const itemData = workspaceItems.find(i => i.id === itemId);
        
        if (itemElement && itemData) {
            return {
                x: itemData.x + itemElement.offsetWidth / 2,
                y: itemData.y + itemElement.offsetHeight,
            };
        }
        return null;
    }, [workspaceItems]);

    const handleStartConnection = (fromId: string, e: React.MouseEvent) => {
        const fromPoint = getItemCenterBottom(fromId);
        if (!fromPoint) return;

        const canvasBounds = canvasRef.current!.getBoundingClientRect();
        setConnecting({
            from: fromId,
            fromPoint: fromPoint,
            toPoint: { x: e.clientX - canvasBounds.left, y: e.clientY - canvasBounds.top }
        });
    };

    const handleEndConnection = (toId: string) => {
        if (connecting && connecting.from !== toId) {
            setWorkspaceConnections(prev => [...prev.filter(c => !(c.from === connecting!.from && c.to === toId)), { from: connecting.from, to: toId }]);
        }
        setConnecting(null);
    };

    useEffect(() => {
        if (!connecting) return;
        const handleMouseMove = (e: MouseEvent) => {
            if (!canvasRef.current) return;
            const canvasBounds = canvasRef.current.getBoundingClientRect();
            setConnecting(c => c ? { ...c, toPoint: { x: e.clientX - canvasBounds.left, y: e.clientY - canvasBounds.top } } : null);
        };
        const handleMouseUp = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const card = target.closest('.react-draggable-item');
            if (!card) {
               setConnecting(null);
            }
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [connecting]);
    
    const handleExportArgument = (mainArgument: WorkspaceItem) => {
        let markdown = `# ${mainArgument.title || 'Argumento Principal'}\n\n`;
        markdown += `${mainArgument.content}\n\n`;
        markdown += `## Evidencia\n\n`;
        
        const connectedItems = workspaceConnections
            .filter(c => c.from === mainArgument.id)
            .map(c => workspaceItems.find(i => i.id === c.to))
            .filter(Boolean) as WorkspaceItem[];
            
        connectedItems.forEach(item => {
            markdown += `> ${item.content}\n\n`;
            
            let sourceInfo = '';
            if (item.sourceType === 'article') {
                const article = articles.find(a => a.id === item.sourceId);
                if (article) {
                    sourceInfo = `(Fuente: Artículo - "${article.titulo}", ${article.fechaPublicacion}, ${article.autoria?.nombre || 'Autor desconocido'})\n\n`;
                } else {
                    sourceInfo = `(Fuente: Artículo - "${item.title}")\n\n`;
                }
            } else if (item.sourceType === 'paper') {
                const paper = papers.find(p => p.id === item.sourceId);
                if (paper) {
                    sourceInfo = `(Fuente: Paper - "${paper.title}", ${paper.publicationYear || 'S/F'}, ${paper.authors.join(', ')})\n\n`;
                } else {
                    sourceInfo = `(Fuente: Paper - "${item.title}")\n\n`;
                }
            } else {
                 sourceInfo = `(Fuente: ${item.sourceType}, "${item.title || 'Sin título'}")\n\n`;
            }
            markdown += sourceInfo;
        });

        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('download', `${(mainArgument.title || 'argumento').replace(/\s+/g, '_')}.md`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleNavigate = (sourceId: string, sourceType: 'article' | 'paper') => {
        if (sourceType === 'article') {
            const article = articles.find(a => a.id === sourceId);
            if (article) onSelectArticle(article);
        } else {
            const paper = papers.find(p => p.id === sourceId);
            if (paper) onSelectPaper(paper);
        }
        onClose();
    };

    const paperArguments = useMemo(() => {
        return papers.flatMap(p => (p.aiKeyArguments || []).map(arg => ({ id: p.id, title: p.title, argument: arg })));
    }, [papers]);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-[#fdfaf6] z-50 flex flex-col">
            <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                <div className="flex items-center">
                    <DesktopComputerIcon className="w-7 h-7 text-[#5a4e3e]" />
                    <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Constructor de Argumentos</h2>
                </div>
                <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
            </header>
            <main className="flex-grow grid grid-cols-4 min-h-0">
                <aside className="col-span-1 border-r-2 border-[#d1c7b8] overflow-y-auto p-4 space-y-4">
                    <h3 className="font-bold">Herramientas</h3>
                    <div className="space-y-2">
                        <button onClick={() => handleAddNewItem('main_argument')} className="w-full bg-purple-200 text-purple-800 text-sm p-2 rounded hover:bg-purple-300">Añadir Argumento Principal</button>
                        <button onClick={() => handleAddNewItem('note')} className="w-full bg-green-200 text-green-800 text-sm p-2 rounded hover:bg-green-300">Añadir Nota</button>
                    </div>
                    <hr/>
                    <h3 className="font-bold">Arrastre evidencia al lienzo:</h3>
                    <div>
                        <h4 className="font-semibold text-sm mb-2">Citas Clave (Artículos)</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {articles.filter(a => a.citaClave).map(a => <DraggableSourceItem key={a.id} item={a} type="article" />)}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-sm mb-2">Argumentos (Papers)</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {paperArguments.map((pa, i) => <DraggableSourceItem key={`${pa.id}-${i}`} item={pa} type="paper" />)}
                        </div>
                    </div>
                </aside>
                <div
                    ref={canvasRef}
                    className="col-span-3 bg-gray-50 relative overflow-hidden"
                    onDragOver={e => e.preventDefault()}
                    onDrop={handleDrop}
                >
                    <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
                        {workspaceConnections.map((conn, i) => {
                            const fromPos = getItemCenterBottom(conn.from);
                            const toPos = getItemCenterBottom(conn.to);

                            if (!fromPos || !toPos) {
                                return null;
                            }

                            return <line key={i} x1={fromPos.x} y1={fromPos.y} x2={toPos.x} y2={toPos.y} stroke="#6f614e" strokeWidth="2" />;
                        })}
                        {connecting && <line x1={connecting.fromPoint.x} y1={connecting.fromPoint.y} x2={connecting.toPoint.x} y2={connecting.toPoint.y} stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" />}
                    </svg>
                    {workspaceItems.map(item => {
                         const source = item.sourceType === 'article' 
                            ? articles.find(a => a.id === item.sourceId)
                            : papers.find(p => p.id === item.sourceId);
                        return (
                            <Draggable
                                key={item.id}
                                position={{ x: item.x, y: item.y }}
                                onStop={(e, data) => handleMoveItem(item.id, data.x, data.y)}
                                handle=".handle"
                                cancel="textarea, input"
                                bounds="parent"
                            >
                                <div ref={el => {
                                    if (el) {
                                        itemRefs.current.set(item.id, el);
                                    } else {
                                        itemRefs.current.delete(item.id);
                                    }
                                }} className="absolute react-draggable-item" style={{ zIndex: 10 }}>
                                    <WorkspaceCard
                                        item={item}
                                        source={source}
                                        onDelete={handleDeleteItem}
                                        onStartConnection={handleStartConnection}
                                        onEndConnection={handleEndConnection}
                                        onUpdate={handleUpdateItem}
                                        onExport={handleExportArgument}
                                        onNavigate={handleNavigate}
                                    />
                                </div>
                            </Draggable>
                        )
                    })}
                </div>
            </main>
        </div>
    );
};

export default WorkspaceView;