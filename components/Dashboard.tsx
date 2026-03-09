
import React, { useMemo } from 'react';
import { Article, Paper, ThesisChapter, PublishedThesis, ResearchNote } from '../types';
import { NewspaperIcon, ScienceIcon, QuillIcon, ScholarIcon, BookOpenIcon, NotebookIcon, PlusIcon, ChartBarIcon } from './icons';
import { CoverageAnalysis } from './CoverageAnalysis';

interface DashboardProps {
  articles: Article[];
  papers: Paper[];
  chapters: ThesisChapter[];
  publishedTheses: PublishedThesis[];
  researchNotes: ResearchNote[];
  onAddNewArticle: () => void;
  onAddNewPaper: () => void;
  onAddNewChapter: () => void;
  onAddNewThesis: () => void;
  onAddNewNote: () => void;
}

const BentoModule: React.FC<{ 
    title: string; 
    description: string; 
    count: number; 
    icon: React.ReactNode; 
    colorClass: string; 
    bgClass: string;
    onAdd: () => void; 
    className?: string;
}> = ({ title, description, count, icon, colorClass, bgClass, onAdd, className = '' }) => (
    <div className={`relative overflow-hidden rounded-2xl border border-[#e9e3d9] bg-white shadow-sm hover:shadow-md transition-all group flex flex-col ${className}`}>
        <div className="p-5 flex-grow flex flex-col z-10">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-xl ${bgClass} ${colorClass} transition-transform group-hover:scale-105`}>
                    {icon}
                </div>
                <span className="text-3xl font-light text-[#3d352a] tracking-tight">{count}</span>
            </div>
            <h3 className="text-lg font-serif font-bold text-[#3d352a] mb-2 group-hover:text-[#8e7a60] transition-colors">{title}</h3>
            <p className="text-xs text-[#6f614e] leading-relaxed mb-6 max-w-[95%]">{description}</p>
            
            <div className="mt-auto pt-4 border-t border-gray-100 flex items-center">
                <button 
                    onClick={onAdd}
                    className={`flex items-center text-xs font-bold px-4 py-2 rounded-lg transition-all ${bgClass} ${colorClass} hover:opacity-80 hover:shadow-sm`}
                >
                    <PlusIcon className="w-3.5 h-3.5 mr-1.5" /> Añadir Nuevo
                </button>
            </div>
        </div>
        {/* Decorative background element */}
        <div className={`absolute -bottom-8 -right-8 w-32 h-32 rounded-full opacity-20 ${bgClass} blur-2xl pointer-events-none transition-opacity group-hover:opacity-40`}></div>
    </div>
);

const MiniBarChart: React.FC<{ title: string; data: { label: string; value: number }[] }> = ({ title, data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 0);
    return (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#e9e3d9]">
            <h3 className="text-xs font-bold text-[#6f614e] uppercase tracking-wider mb-5 flex items-center">
                <ChartBarIcon className="w-3.5 h-3.5 mr-2 opacity-70" />
                {title}
            </h3>
            <div className="space-y-3">
                {data.map(item => (
                    <div key={item.label} className="flex flex-col">
                        <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-[#3d352a] font-medium truncate pr-2" title={item.label}>{item.label}</span>
                            <span className="text-[#8e7a60] font-bold">{item.value}</span>
                        </div>
                        <div className="w-full bg-[#f5f1eb] rounded-full h-1.5">
                            <div
                                className="bg-[#8e7a60] h-1.5 rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
                {data.length === 0 && (
                    <div className="text-xs text-[#a39887] italic text-center py-3">Sin datos suficientes</div>
                )}
            </div>
        </div>
    );
};

const countOccurrences = (items: string[][]): { label: string; value: number }[] => {
    const counts: { [key: string]: number } = {};
    items.flat().forEach(item => {
        if (item) counts[item] = (counts[item] || 0) + 1;
    });
    return Object.entries(counts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([label, value]) => ({ label, value }));
};

const countProtagonistas = (items: { nombre: string }[][]): { label: string; value: number }[] => {
    const counts: { [key: string]: number } = {};
     items.flat().forEach(item => {
        if (item && item.nombre) counts[item.nombre] = (counts[item.nombre] || 0) + 1;
    });
     return Object.entries(counts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([label, value]) => ({ label, value }));
}

const Dashboard: React.FC<DashboardProps> = ({ articles, papers, chapters, publishedTheses, researchNotes, onAddNewArticle, onAddNewPaper, onAddNewChapter, onAddNewThesis, onAddNewNote }) => {
    
    const activeArticles = useMemo(() => articles.filter(a => !a.isDeleted), [articles]);
    const activePapers = useMemo(() => papers.filter(p => !p.isDeleted), [papers]);
    const activeChapters = useMemo(() => chapters.filter(c => !c.isDeleted), [chapters]);
    const activeTheses = useMemo(() => publishedTheses.filter(t => !t.isDeleted), [publishedTheses]);
    const activeNotes = useMemo(() => researchNotes.filter(n => !n.isDeleted), [researchNotes]);

    const hasData = activeArticles.length > 0 || activePapers.length > 0 || activeChapters.length > 0 || activeTheses.length > 0 || activeNotes.length > 0;

    const articlesByYear = useMemo(() => {
        return activeArticles.reduce((acc, article) => {
            if (article.fechaPublicacion) {
                const year = new Date(article.fechaPublicacion).getFullYear().toString();
                if (year && !isNaN(Number(year))) {
                    acc[year] = (acc[year] || 0) + 1;
                }
            }
            return acc;
        }, {} as { [key: string]: number });
    }, [activeArticles]);

    const yearData = useMemo(() => Object.entries(articlesByYear)
        .sort(([a], [b]) => parseInt(a) - parseInt(b))
        .slice(-5)
        .map(([label, value]) => ({ label, value })), [articlesByYear]);

    const ejeAnaliticoData = useMemo(() => countOccurrences(activeArticles.map(a => a.ejeAnalitico || [])), [activeArticles]);
    const tonoDiscursoData = useMemo(() => countOccurrences(activeArticles.map(a => a.tonoDiscurso || [])), [activeArticles]);
    const protagonistasData = useMemo(() => countProtagonistas(activeArticles.map(a => a.protagonistas || [])), [activeArticles]);

    return (
        <div className="p-6 lg:p-8 overflow-y-auto h-full bg-[#fdfaf6]">
            <header className="mb-8 max-w-5xl">
                <div className="inline-flex items-center justify-center p-2.5 bg-white rounded-xl shadow-sm border border-[#e9e3d9] mb-4">
                    <BookOpenIcon className="w-6 h-6 text-[#8e7a60]" />
                </div>
                <h1 className="text-3xl font-serif text-[#3d352a] mb-2 tracking-tight">Centro de Investigación</h1>
                <p className="text-[#6f614e] text-sm leading-relaxed max-w-3xl">
                    {hasData 
                        ? "Resumen general de su corpus hemerográfico, literatura secundaria y progreso de redacción."
                        : "Bienvenido a su hemeroteca histórica. Comience a construir su base de datos añadiendo fuentes o estructurando su índice."}
                </p>
            </header>
            
            <section className="mb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <BentoModule 
                        title="Prensa Histórica" 
                        description="Fuentes primarias hemerográficas. La base documental y empírica de su investigación."
                        count={activeArticles.length}
                        icon={<NewspaperIcon className="w-5 h-5" />}
                        colorClass="text-teal-700"
                        bgClass="bg-teal-50"
                        onAdd={onAddNewArticle}
                        className="md:col-span-2 lg:col-span-2"
                    />
                    <BentoModule 
                        title="Literatura Secundaria" 
                        description="Papers y artículos académicos para construir el estado de la cuestión."
                        count={activePapers.length}
                        icon={<ScienceIcon className="w-5 h-5" />}
                        colorClass="text-blue-700"
                        bgClass="bg-blue-50"
                        onAdd={onAddNewPaper}
                    />
                    <BentoModule 
                        title="Índice de Tesis" 
                        description="Estructura capitular, redacción y vinculación de fuentes."
                        count={activeChapters.length}
                        icon={<QuillIcon className="w-5 h-5" />}
                        colorClass="text-purple-700"
                        bgClass="bg-purple-50"
                        onAdd={onAddNewChapter}
                    />
                    <BentoModule 
                        title="Notas de Investigación" 
                        description="Captura de ideas, reflexiones y conexiones rápidas."
                        count={activeNotes.length}
                        icon={<NotebookIcon className="w-5 h-5" />}
                        colorClass="text-amber-700"
                        bgClass="bg-amber-50"
                        onAdd={onAddNewNote}
                    />
                    <BentoModule 
                        title="Tesis de Referencia" 
                        description="Tesis publicadas para consulta metodológica y estructural."
                        count={activeTheses.length}
                        icon={<ScholarIcon className="w-5 h-5" />}
                        colorClass="text-indigo-700"
                        bgClass="bg-indigo-50"
                        onAdd={onAddNewThesis}
                    />
                </div>
            </section>

            {hasData && (
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-serif font-bold text-[#3d352a]">Análisis del Corpus Hemerográfico</h2>
                        <div className="h-px bg-[#e9e3d9] flex-grow ml-4"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <MiniBarChart title="Artículos por Año (Top 5)" data={yearData} />
                        <MiniBarChart title="Ejes Analíticos Frecuentes" data={ejeAnaliticoData} />
                        <MiniBarChart title="Protagonistas Destacados" data={protagonistasData} />
                        <MiniBarChart title="Tonos del Discurso" data={tonoDiscursoData} />
                    </div>
                    <div className="mt-8">
                        <CoverageAnalysis articles={activeArticles} papers={activePapers} />
                    </div>
                </section>
            )}
        </div>
    );
};

export default Dashboard;
