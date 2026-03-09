
import React, { useMemo, useRef, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { Article, Paper, ThesisChapter } from '../types';
import { XIcon, ZoomInIcon, ZoomOutIcon, RefreshIcon } from './icons';

interface KnowledgeGraphModalProps {
    isVisible: boolean;
    onClose: () => void;
    articles: Article[];
    papers: Paper[];
    chapters: ThesisChapter[];
    onSelectArticle: (article: Article) => void;
    onSelectPaper: (paper: Paper) => void;
}

const KnowledgeGraphModal: React.FC<KnowledgeGraphModalProps> = ({ isVisible, onClose, articles, papers, chapters, onSelectArticle, onSelectPaper }) => {
    const fgRef = useRef<any>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    useEffect(() => {
        const updateDimensions = () => {
            setDimensions({
                width: window.innerWidth * 0.9,
                height: window.innerHeight * 0.8
            });
        };
        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    const graphData = useMemo(() => {
        const nodes: any[] = [];
        const links: any[] = [];

        // Add Articles
        articles.forEach(a => {
            nodes.push({
                id: a.id,
                name: a.titulo,
                type: 'article',
                val: 5,
                color: '#10b981' // Emerald
            });
        });

        // Add Papers
        papers.forEach(p => {
            nodes.push({
                id: p.id,
                name: p.title,
                type: 'paper',
                val: 8,
                color: '#6366f1' // Indigo
            });

            // Links between papers and articles
            if (p.linkedArticleIds) {
                p.linkedArticleIds.forEach(aid => {
                    if (articles.find(a => a.id === aid)) {
                        links.push({ source: p.id, target: aid });
                    }
                });
            }
        });

        // Add Chapters
        chapters.forEach(c => {
            nodes.push({
                id: c.id,
                name: c.title,
                type: 'chapter',
                val: 10,
                color: '#f59e0b' // Amber
            });

            // Links between chapters and articles/papers
            if (c.linkedArticles) {
                c.linkedArticles.forEach(la => {
                    if (articles.find(a => a.id === la.id)) {
                        links.push({ source: c.id, target: la.id });
                    }
                });
            }
            if (c.linkedPapers) {
                c.linkedPapers.forEach(lp => {
                    if (papers.find(p => p.id === lp.id)) {
                        links.push({ source: c.id, target: lp.id });
                    }
                });
            }
        });

        // Add Entities (Tags/Sports) as nodes to show connections
        const entities = new Set<string>();
        articles.forEach(a => a.deportes.forEach(d => entities.add(`sport:${d}`)));
        articles.forEach(a => (a.tags || []).forEach(t => entities.add(`tag:${t}`)));
        papers.forEach(p => (p.tags || []).forEach(t => entities.add(`tag:${t}`)));

        entities.forEach(e => {
            const [type, name] = e.split(':');
            nodes.push({
                id: e,
                name: name,
                type: type,
                val: 3,
                color: type === 'sport' ? '#ec4899' : '#94a3b8' // Pink for sports, Slate for tags
            });
        });

        // Links to entities
        articles.forEach(a => {
            a.deportes.forEach(d => links.push({ source: a.id, target: `sport:${d}` }));
            (a.tags || []).forEach(t => links.push({ source: a.id, target: `tag:${t}` }));
        });
        papers.forEach(p => {
            (p.tags || []).forEach(t => links.push({ source: p.id, target: `tag:${t}` }));
        });

        return { nodes, links };
    }, [articles, papers, chapters]);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-[95vw] h-[90vh] flex flex-col overflow-hidden border border-[#d1c7b8]">
                <div className="p-6 border-b border-[#d1c7b8] flex justify-between items-center bg-[#f5f1eb]">
                    <div className="flex items-center">
                        <div className="p-3 bg-teal-100 rounded-xl mr-4">
                            <RefreshIcon className="w-6 h-6 text-teal-700" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-[#3d352a]">Grafo de Conocimiento</h2>
                            <p className="text-sm text-[#6f614e]">Visualiza las conexiones entre prensa, academia y temas de investigación</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full border border-[#d1c7b8] text-xs font-medium">
                            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#10b981] mr-1"></span> Prensa</div>
                            <div className="flex items-center ml-3"><span className="w-3 h-3 rounded-full bg-[#6366f1] mr-1"></span> Papers</div>
                            <div className="flex items-center ml-3"><span className="w-3 h-3 rounded-full bg-[#f59e0b] mr-1"></span> Tesis</div>
                            <div className="flex items-center ml-3"><span className="w-3 h-3 rounded-full bg-[#ec4899] mr-1"></span> Deporte</div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-[#e9e3d9] rounded-full transition-colors">
                            <XIcon className="w-6 h-6 text-[#5a4e3e]" />
                        </button>
                    </div>
                </div>

                <div className="flex-grow relative bg-[#fdfaf6]">
                    <ForceGraph2D
                        ref={fgRef}
                        graphData={graphData}
                        width={dimensions.width}
                        height={dimensions.height}
                        nodeLabel="name"
                        nodeColor={node => (node as any).color}
                        nodeRelSize={6}
                        linkDirectionalParticles={2}
                        linkDirectionalParticleSpeed={0.005}
                        linkColor={() => '#d1c7b8'}
                        onNodeClick={(node: any) => {
                            if (node.type === 'article') {
                                const art = articles.find(a => a.id === node.id);
                                if (art) { onSelectArticle(art); onClose(); }
                            } else if (node.type === 'paper') {
                                const pap = papers.find(p => p.id === node.id);
                                if (pap) { onSelectPaper(pap); onClose(); }
                            }
                        }}
                        nodeCanvasObject={(node: any, ctx, globalScale) => {
                            const label = node.name;
                            const fontSize = 12 / globalScale;
                            ctx.font = `${fontSize}px Inter`;
                            const textWidth = ctx.measureText(label).width;
                            const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2);

                            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                            ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);

                            ctx.textAlign = 'center';
                            ctx.textBaseline = 'middle';
                            ctx.fillStyle = node.color;
                            ctx.fillText(label, node.x, node.y);

                            node.__bckgDimensions = bckgDimensions;
                        }}
                        nodePointerAreaPaint={(node: any, color, ctx) => {
                            ctx.fillStyle = color;
                            const bckgDimensions = node.__bckgDimensions;
                            bckgDimensions && ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);
                        }}
                    />
                    
                    <div className="absolute bottom-6 left-6 flex flex-col space-y-2">
                        <button onClick={() => fgRef.current.zoom(fgRef.current.zoom() * 1.2)} className="p-3 bg-white rounded-xl shadow-lg border border-[#d1c7b8] hover:bg-[#f5f1eb]">
                            <ZoomInIcon className="w-5 h-5 text-[#3d352a]" />
                        </button>
                        <button onClick={() => fgRef.current.zoom(fgRef.current.zoom() * 0.8)} className="p-3 bg-white rounded-xl shadow-lg border border-[#d1c7b8] hover:bg-[#f5f1eb]">
                            <ZoomOutIcon className="w-5 h-5 text-[#3d352a]" />
                        </button>
                        <button onClick={() => fgRef.current.centerAt(0, 0, 1000)} className="p-3 bg-white rounded-xl shadow-lg border border-[#d1c7b8] hover:bg-[#f5f1eb]">
                            <RefreshIcon className="w-5 h-5 text-[#3d352a]" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KnowledgeGraphModal;
