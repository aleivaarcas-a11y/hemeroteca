
import React, { useState, useEffect, useRef } from 'react';
import { BookOpenIcon, NewspaperIcon, ScienceIcon, QuillIcon, BeakerIcon, DesktopComputerIcon, HomeIcon, LightBulbIcon, BriefcaseIcon, TagIcon, TimelineIcon, ScholarIcon, TrashIcon, CogIcon, InboxIcon, ChartBarIcon, RefreshIcon, PlusIcon, NotebookIcon, SparklesIcon } from './icons';

type SourceType = 'articles' | 'papers' | 'chapters' | 'theses' | 'notes';

interface HeaderProps {
  activeSourceType: SourceType;
  onSwitchSourceType: (type: SourceType) => void;
  onAddNew: () => void;
  onOpenPublicationManager: () => void;
  onOpenResearchAssistant: () => void;
  onOpenDashboard: () => void;
  onOpenCoverageAnalysis: () => void;
  onOpenCrossAnalysisDashboard: () => void;
  onOpenDiachronicAnalysis: () => void;
  onOpenResearchQuestions: () => void;
  onOpenDebates: () => void;
  onOpenHistoriografia: () => void;
  onOpenSentimentAnalysis: () => void;
  onOpenKnowledgeGraph: () => void;
  onOpenScrapingAnalytics: () => void;
  onOpenArchitect: () => void;
  onOpenTriageInbox: () => void;
  onOpenKanban: () => void;
  quarantineCount: number;
  onOpenTrash: () => void;
  onOpenSettings: () => void;
  articlesCount: number;
  papersCount: number;
  chaptersCount: number;
  thesesCount: number;
  notesCount: number;
  onToggleNotes: () => void;
}

const DropdownMenu: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-gray-700 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white transition-colors"
            >
                {title}
                <svg className="-mr-1 ml-1.5 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>

            {isOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                    <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                        {React.Children.map(children, child => {
                            if (!React.isValidElement(child)) return child;
                            
                            const originalOnClick = (child.props as any).onClick;
                            
                            return React.cloneElement(child as React.ReactElement<any>, { 
                                onClick: (e: any) => { 
                                    if (typeof originalOnClick === 'function') {
                                        originalOnClick(e);
                                    }
                                    setIsOpen(false); 
                                } 
                            });
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

const NavButton: React.FC<{ onClick: () => void; isActive: boolean; children: React.ReactNode; count: number }> = ({ onClick, isActive, children, count }) => {
    const baseClasses = "flex items-center px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-200 relative group";
    const activeClasses = "bg-[#e9e3d9] text-[#3d352a]";
    const inactiveClasses = "text-[#6f614e] hover:bg-[#e9e3d9] hover:text-[#3d352a]";
    const emptyClasses = count === 0 ? "opacity-50 grayscale" : "";
    
    return (
        <button 
            onClick={onClick} 
            className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} ${emptyClasses}`}
            title={count === 0 ? "Vacío" : undefined}
        >
            {children}
            {count > 0 && (
                <span className={`ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${isActive ? 'bg-[#3d352a] text-[#e9e3d9]' : 'bg-[#d1c7b8] text-[#5a4e3e] group-hover:bg-[#3d352a] group-hover:text-[#e9e3d9] transition-colors'}`}>
                    {count}
                </span>
            )}
            {count === 0 && (
                 <span className="ml-2 text-[10px] italic opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full bg-black text-white px-1 rounded pointer-events-none whitespace-nowrap z-50">
                    Vacío
                </span>
            )}
        </button>
    );
};

const DropdownItem: React.FC<{ onClick: () => void; children: React.ReactNode; }> = ({ onClick, children }) => (
    <a
        href="#"
        onClick={(e) => { e.preventDefault(); onClick(); }}
        className="text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100 flex items-center"
        role="menuitem"
    >
        {children}
    </a>
);


const Header: React.FC<HeaderProps> = ({
    activeSourceType,
    onSwitchSourceType,
    onAddNew,
    onOpenPublicationManager,
    onOpenResearchAssistant,
    onOpenDashboard,
    onOpenCoverageAnalysis,
    onOpenCrossAnalysisDashboard,
    onOpenDiachronicAnalysis,
    onOpenResearchQuestions,
    onOpenDebates,
    onOpenHistoriografia,
    onOpenSentimentAnalysis,
    onOpenKnowledgeGraph,
    onOpenScrapingAnalytics,
    onOpenArchitect,
    onOpenTriageInbox,
    onOpenKanban,
    quarantineCount,
    onOpenTrash,
    onOpenSettings,
    articlesCount,
    papersCount,
    chaptersCount,
    thesesCount,
    notesCount,
    onToggleNotes,
}) => {
    return (
        <header className="bg-[#f5f1eb] border-b border-[#e9e3d9] px-4 py-2 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center space-x-3">
                <div onClick={onOpenDashboard} className="flex items-center cursor-pointer">
                    <BookOpenIcon className="w-6 h-6 text-[#5a4e3e]" />
                    <h1 className="text-lg font-bold ml-2 text-[#3d352a]">Hemeroteca AI</h1>
                </div>
                <button 
                    onClick={(e) => { e.stopPropagation(); onAddNew(); }} 
                    className="p-1 bg-[#8e7a60] text-white rounded-full hover:bg-[#7a6a51] transition-colors shadow-sm" 
                    title="Añadir Nuevo Item"
                >
                    <PlusIcon className="w-4 h-4" />
                </button>
                <div className="h-5 w-px bg-[#d1c7b8] mx-1"></div>
                <nav className="flex items-center space-x-1">
                    <NavButton onClick={() => onSwitchSourceType('articles')} isActive={activeSourceType === 'articles'} count={articlesCount}>
                        <NewspaperIcon className="w-4 h-4 mr-1.5" />
                        Prensa Histórica
                    </NavButton>
                    <NavButton onClick={() => onSwitchSourceType('papers')} isActive={activeSourceType === 'papers'} count={papersCount}>
                        <ScienceIcon className="w-4 h-4 mr-1.5" />
                        Papers Científicos
                    </NavButton>
                     <NavButton onClick={() => onSwitchSourceType('chapters')} isActive={activeSourceType === 'chapters'} count={chaptersCount}>
                        <QuillIcon className="w-4 h-4 mr-1.5" />
                        Capítulos Tesis
                    </NavButton>
                    <NavButton onClick={() => onSwitchSourceType('theses')} isActive={activeSourceType === 'theses'} count={thesesCount}>
                        <ScholarIcon className="w-4 h-4 mr-1.5" />
                        Tesis Publicadas
                    </NavButton>
                </nav>
            </div>

            <div className="flex items-center space-x-2">
                {quarantineCount > 0 && (
                    <button onClick={onOpenTriageInbox} className="relative p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors" title="Bandeja de Cuarentena">
                        <InboxIcon className="w-5 h-5" />
                        <span className="absolute top-0 right-0 -mt-0.5 -mr-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm ring-1 ring-white">
                            {quarantineCount}
                        </span>
                    </button>
                )}
                 <button onClick={onOpenResearchAssistant} className="flex items-center px-3 py-1.5 text-xs font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">
                    <BeakerIcon className="w-4 h-4 mr-1.5" />
                    Asistente AI
                </button>
                <button onClick={onToggleNotes} className="relative flex items-center px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-100 rounded-md hover:bg-teal-200 transition-colors">
                    <NotebookIcon className="w-4 h-4 mr-1.5" />
                    Notas
                    {notesCount > 0 && (
                        <span className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-600 text-white">
                            {notesCount}
                        </span>
                    )}
                </button>
                <button onClick={onOpenSettings} className="p-1.5 text-[#5a4e3e] hover:bg-[#e9e3d9] rounded-full transition-colors" title="Configuración y Copia de Seguridad">
                    <CogIcon className="w-5 h-5" />
                </button>
                <DropdownMenu title="Aceleradores">
                    <DropdownItem onClick={onOpenDashboard}>
                        <HomeIcon className="w-4 h-4 mr-2" /> Dashboard General
                    </DropdownItem>
                     <DropdownItem onClick={onOpenCoverageAnalysis}>
                        <LightBulbIcon className="w-4 h-4 mr-2" /> Análisis de Cobertura
                    </DropdownItem>
                     <DropdownItem onClick={onOpenCrossAnalysisDashboard}>
                        <BriefcaseIcon className="w-4 h-4 mr-2" /> Análisis Cruzado
                    </DropdownItem>
                    <DropdownItem onClick={onOpenDiachronicAnalysis}>
                        <TimelineIcon className="w-4 h-4 mr-2" /> Análisis Diacrónico
                    </DropdownItem>
                    <DropdownItem onClick={onOpenResearchQuestions}>
                        <LightBulbIcon className="w-4 h-4 mr-2" /> Preguntas de Investigación
                    </DropdownItem>
                    <DropdownItem onClick={onOpenDebates}>
                        <ScienceIcon className="w-4 h-4 mr-2" /> Debates Historiográficos
                    </DropdownItem>
                    <button
                        onClick={onOpenHistoriografia}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-[#6f614e] hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors w-full"
                    >
                        <span>📖</span>
                        <span>Historiografía</span>
                    </button>
                    <DropdownItem onClick={onOpenSentimentAnalysis}>
                        <ChartBarIcon className="w-4 h-4 mr-2" /> Análisis de Sentimiento
                    </DropdownItem>
                    <DropdownItem onClick={onOpenKnowledgeGraph}>
                        <RefreshIcon className="w-4 h-4 mr-2" /> Grafo de Conocimiento
                    </DropdownItem>
                    <DropdownItem onClick={onOpenScrapingAnalytics}>
                        <BeakerIcon className="w-4 h-4 mr-2" /> Analytics de Scraping
                    </DropdownItem>
                    <DropdownItem onClick={onOpenArchitect}>
                        <SparklesIcon className="w-4 h-4 mr-2" /> Arquitecto Historiográfico
                    </DropdownItem>
                    <DropdownItem onClick={onOpenKanban}>
                        <div className="flex items-center">
                            <span className="mr-2">📋</span> Tablero Kanban
                        </div>
                    </DropdownItem>
                    <div className="border-t border-gray-200 my-1"></div>
                    <DropdownItem onClick={onOpenPublicationManager}>
                        <TagIcon className="w-4 h-4 mr-2" /> Gestionar Publicaciones
                    </DropdownItem>
                    <DropdownItem onClick={onOpenTrash}>
                        <TrashIcon className="w-4 h-4 mr-2" /> Papelera
                    </DropdownItem>
                </DropdownMenu>
            </div>
        </header>
    );
};

export default Header;
