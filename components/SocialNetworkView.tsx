import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { Article } from '../types';
import { UsersIcon, SparklesIcon, DownloadIcon, XMarkIcon } from './icons';
import { generateSocialNetworkAnalysis } from '../services/geminiService';
import { networkAnalysisToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';
import * as d3 from 'd3';

interface SocialNetworkViewProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
}

interface Node extends d3.SimulationNodeDatum {
    id: string;
    group: number;
    val: number; // mentions count
    articles: string[]; // article IDs
}

interface Link extends d3.SimulationLinkDatum<Node> {
    source: string | Node;
    target: string | Node;
    value: number; // co-occurrence count
    articles: string[]; // article IDs where both appear
}

interface AnalysisResult {
    analysisReport: string;
    centralFigures: string[];
    keyRelationships: string[];
    potentialClusters: string[];
}

const SocialNetworkView: React.FC<SocialNetworkViewProps> = ({ isVisible, onClose, articles }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const simulationRef = useRef<d3.Simulation<Node, Link> | null>(null);
    const transformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity);

    // Data Processing
    const graphData = useMemo(() => {
        const nodesMap: { [key: string]: Node } = {};
        const linksMap: { [key: string]: Link } = {};

        articles.forEach(article => {
            const protagonists = (article.protagonistas || []).map(p => p.nombre);
            
            // Nodes
            protagonists.forEach(pName => {
                if (!nodesMap[pName]) {
                    nodesMap[pName] = { id: pName, group: 1, val: 0, articles: [] };
                }
                nodesMap[pName].val += 1;
                if (!nodesMap[pName].articles.includes(article.id)) {
                    nodesMap[pName].articles.push(article.id);
                }
            });

            // Links
            for (let i = 0; i < protagonists.length; i++) {
                for (let j = i + 1; j < protagonists.length; j++) {
                    const p1 = protagonists[i];
                    const p2 = protagonists[j];
                    const linkId = [p1, p2].sort().join('-');
                    
                    if (!linksMap[linkId]) {
                        linksMap[linkId] = { source: p1, target: p2, value: 0, articles: [] };
                    }
                    linksMap[linkId].value += 1;
                    if (!linksMap[linkId].articles.includes(article.id)) {
                        linksMap[linkId].articles.push(article.id);
                    }
                }
            }
        });

        // Filter nodes to top 100 by mentions for performance and clarity
        const sortedNodes = Object.values(nodesMap).sort((a, b) => b.val - a.val).slice(0, 100);
        const nodeIds = new Set(sortedNodes.map(n => n.id));

        // Filter links to only include those between visible nodes
        const filteredLinks = Object.values(linksMap).filter(l => 
            nodeIds.has(l.source as string) && nodeIds.has(l.target as string)
        );

        return { nodes: sortedNodes, links: filteredLinks };
    }, [articles]);

    // D3 Simulation & Rendering
    useEffect(() => {
        if (!isVisible || !canvasRef.current || graphData.nodes.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        // Initialize simulation
        const simulation = d3.forceSimulation<Node, Link>(graphData.nodes)
            .force('link', d3.forceLink<Node, Link>(graphData.links).id(d => d.id).distance(100))
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collide', d3.forceCollide().radius(d => Math.sqrt((d as Node).val) * 3 + 5));

        simulationRef.current = simulation;

        // Render function
        const render = () => {
            if (!ctx) return;
            ctx.save();
            ctx.clearRect(0, 0, width, height);
            ctx.translate(transformRef.current.x, transformRef.current.y);
            ctx.scale(transformRef.current.k, transformRef.current.k);

            // Draw links
            ctx.strokeStyle = '#ccc';
            ctx.lineWidth = 1;
            graphData.links.forEach(link => {
                const source = link.source as Node;
                const target = link.target as Node;
                if (source.x !== undefined && source.y !== undefined && target.x !== undefined && target.y !== undefined) {
                    ctx.beginPath();
                    ctx.moveTo(source.x, source.y);
                    ctx.lineTo(target.x, target.y);
                    ctx.stroke();
                }
            });

            // Draw nodes
            graphData.nodes.forEach(node => {
                if (node.x !== undefined && node.y !== undefined) {
                    const radius = Math.sqrt(node.val) * 3 + 2;
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
                    ctx.fillStyle = selectedNode === node ? '#ff5722' : '#4caf50'; // Highlight selected
                    ctx.fill();
                    ctx.strokeStyle = '#fff';
                    ctx.stroke();

                    // Labels (only for larger nodes or selected)
                    if (node.val > 2 || selectedNode === node || transformRef.current.k > 1.5) {
                        ctx.fillStyle = '#333';
                        ctx.font = '10px sans-serif';
                        ctx.fillText(node.id, node.x + radius + 2, node.y + 3);
                    }
                }
            });

            ctx.restore();
        };

        simulation.on('tick', render);

        // Zoom behavior
        const zoom = d3.zoom<HTMLCanvasElement, unknown>()
            .scaleExtent([0.1, 8])
            .on('zoom', (event) => {
                transformRef.current = event.transform;
                render();
            });

        d3.select(canvas).call(zoom).on("dblclick.zoom", null);

        // Drag behavior
        const drag = d3.drag<HTMLCanvasElement, unknown>()
            .subject((event) => {
                const transform = transformRef.current;
                const x = transform.invertX(event.x);
                const y = transform.invertY(event.y);
                
                let subject: Node | undefined;
                let minDistance = Infinity;

                for (const node of graphData.nodes) {
                    if (node.x !== undefined && node.y !== undefined) {
                        const dist = Math.hypot(x - node.x, y - node.y);
                        if (dist < minDistance && dist < 20) { // 20 is hit radius
                            minDistance = dist;
                            subject = node;
                        }
                    }
                }
                return subject;
            })
            .on('start', (event) => {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                event.subject.fx = event.subject.x;
                event.subject.fy = event.subject.y;
            })
            .on('drag', (event) => {
                event.subject.fx = event.x;
                event.subject.fy = event.y;
            })
            .on('end', (event) => {
                if (!event.active) simulation.alphaTarget(0);
                event.subject.fx = null;
                event.subject.fy = null;
            });

        d3.select(canvas).call(drag);

        // Click handler for selection
        d3.select(canvas).on('click', (event) => {
            const transform = transformRef.current;
            const x = transform.invertX(event.layerX);
            const y = transform.invertY(event.layerY);

            let clickedNode: Node | null = null;

            // Check nodes
            for (const node of graphData.nodes) {
                 if (node.x !== undefined && node.y !== undefined) {
                    const dist = Math.hypot(x - node.x, y - node.y);
                    const radius = Math.sqrt(node.val) * 3 + 5;
                    if (dist < radius + 5) { // Hit testing with tolerance
                        clickedNode = node;
                        break;
                    }
                 }
            }

            // Update state outside of D3 event loop to avoid conflicts? 
            // Actually it's fine to call setState here, but let's be safe.
            setSelectedNode(clickedNode);
            if (clickedNode) render(); // Re-render to show selection immediately
        });

        return () => {
            simulation.stop();
            d3.select(canvas).on('.zoom', null);
            d3.select(canvas).on('.drag', null);
            d3.select(canvas).on('click', null);
        };
    }, [isVisible, graphData]); // Removed selectedNode from dependency to avoid re-running simulation on selection

    // Effect to re-render when selection changes (without restarting simulation)
    useEffect(() => {
        if (!isVisible || !canvasRef.current || !simulationRef.current) return;
        // Trigger a tick to re-render with new selection style
        simulationRef.current.alpha(0.01).restart(); 
    }, [selectedNode, isVisible]);


    const handleGenerateAnalysis = useCallback(async () => {
        if (graphData.nodes.length === 0) {
            setError("No hay suficientes datos de protagonistas para generar un análisis.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        const dataForAI = graphData.nodes.slice(0, 50).map(n => ({
            protagonist: n.id,
            mentions: n.val,
            // We'd need to calculate connections here, but for now passing basic node data
        }));

        try {
            const result = await generateSocialNetworkAnalysis(dataForAI);
            setAnalysisResult(result);
        } catch(err: any) {
            setError(err.message || "Ocurrió un error al generar el análisis.");
        } finally {
            setIsLoading(false);
        }
    }, [graphData]);

    const handleExportToObsidian = useCallback(() => {
        if (!analysisResult) return;
        const markdown = networkAnalysisToObsidian(analysisResult);
        downloadObsidianNote(markdown, `Analisis_Red_Social_${new Date().toISOString().split('T')[0]}`);
    }, [analysisResult]);

    // Helper to get article details
    const getArticleDetails = (articleIds: string[]) => {
        return articles.filter(a => articleIds.includes(a.id)).map(a => ({
            id: a.id,
            title: a.titulo,
            date: a.fechaPublicacion
        }));
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-6xl h-[90vh] rounded-lg shadow-2xl flex flex-col overflow-hidden">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0 bg-white">
                    <div className="flex items-center">
                        <UsersIcon className="w-7 h-7 text-[#5a4e3e]" />
                        <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Red Social de Protagonistas</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <XMarkIcon className="w-8 h-8" />
                    </button>
                </header>
                
                <main className="flex-grow flex min-h-0 relative">
                    {/* Canvas Area */}
                    <div className="flex-grow relative bg-gray-50">
                        <canvas 
                            ref={canvasRef} 
                            width={800} 
                            height={600} 
                            className="w-full h-full cursor-move"
                            style={{ display: 'block' }}
                        />
                        <div className="absolute bottom-4 right-4 flex space-x-2">
                             <div className="bg-white/80 p-2 rounded shadow text-xs text-gray-600">
                                {graphData.nodes.length} Nodos | {graphData.links.length} Conexiones
                            </div>
                        </div>
                    </div>

                    {/* Sidebar - Evidence Card & Analysis */}
                    <div className="w-96 border-l border-gray-200 bg-white flex flex-col overflow-hidden shadow-xl z-10">
                        <div className="flex-grow overflow-y-auto p-4 space-y-6">
                            
                            {/* Selected Node Details (Evidence Card) */}
                            {selectedNode ? (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 shadow-sm">
                                    <h3 className="text-lg font-bold text-amber-900 mb-1">{selectedNode.id}</h3>
                                    <p className="text-sm text-amber-700 mb-3">Mencionado {selectedNode.val} veces</p>
                                    
                                    <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wider mb-2">Aparece en:</h4>
                                    <ul className="space-y-2 max-h-60 overflow-y-auto">
                                        {getArticleDetails(selectedNode.articles).map(article => (
                                            <li key={article.id} className="text-sm bg-white p-2 rounded border border-amber-100 hover:border-amber-300 transition-colors">
                                                <div className="font-medium text-gray-800">{article.title}</div>
                                                <div className="text-xs text-gray-500">{article.date}</div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div className="text-center p-6 text-gray-500 italic bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                    Selecciona un nodo en el gráfico para ver su tarjeta de evidencia y artículos relacionados.
                                </div>
                            )}

                            {/* AI Analysis Section */}
                            <div className="border-t border-gray-200 pt-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-gray-800">Análisis Inteligente</h3>
                                    <SparklesIcon className="w-5 h-5 text-purple-600" />
                                </div>
                                
                                {!analysisResult ? (
                                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                                        <p className="text-sm text-purple-800 mb-3">
                                            Descubre patrones ocultos, figuras centrales y grupos de influencia en tu red.
                                        </p>
                                        <button 
                                            onClick={handleGenerateAnalysis} 
                                            disabled={isLoading}
                                            className="w-full py-2 px-4 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors shadow-sm"
                                        >
                                            {isLoading ? 'Analizando...' : 'Generar Informe IA'}
                                        </button>
                                        {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="prose prose-sm max-w-none text-gray-700 bg-gray-50 p-3 rounded border border-gray-200">
                                            <div dangerouslySetInnerHTML={{ __html: analysisResult.analysisReport.replace(/\n/g, '<br/>') }} />
                                        </div>
                                        
                                        <div>
                                            <h4 className="text-xs font-bold text-gray-500 uppercase">Figuras Centrales</h4>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {analysisResult.centralFigures.map((fig, i) => (
                                                    <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">{fig}</span>
                                                ))}
                                            </div>
                                        </div>

                                        <button 
                                            onClick={handleExportToObsidian}
                                            className="w-full flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                        >
                                            <DownloadIcon className="w-4 h-4 mr-2" />
                                            Exportar a Obsidian
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default SocialNetworkView;