
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import useIndexedDB from './hooks/useIndexedDB';
// FIX: Import shared types from types.ts instead of defining them locally.
import { Article, SynthesisReport, Publication, Paper, ThesisChapter, ChapterVersion, RelatedContent, PublishedThesis, DeletableItem, DeletableItemType, WorkspaceItem, WorkspaceConnection, ResearchNote } from './types';
import Header from './components/Header';
import ArticleList from './components/ArticleList';
import ArticleDetail from './components/ArticleDetail';
import ArticleForm from './components/ArticleForm';
import PaperList from './components/PaperList';
import PaperDetail from './components/PaperDetail';
import PaperForm from './components/PaperForm';
import ThesisIndexSidebar from './components/ThesisIndexSidebar';
import ThesisIndexDetail from './components/ThesisIndexDetail';
import { INITIAL_THESIS_INDEX } from './initialIndex';
import PublishedThesisList from './components/PublishedThesisList';
import PublishedThesisDetail from './components/PublishedThesisDetail';
import PublishedThesisForm from './components/PublishedThesisForm';
import FilterConsole from './components/FilterConsole';
import SynthesisReportView from './components/SynthesisReportView';
import PublicationManager from './components/PublicationManager';
import TimelineView from './components/TimelineView';
import SocialNetworkView from './components/SocialNetworkView';
import StatsModal from './components/StatsModal';
import ResearchAssistantModal from './components/ResearchAssistantModal';
import ChatAssistant from './components/ChatAssistant';
import ComparativeAnalysisModal from './components/ComparativeAnalysisModal';
import GeographicalMapView from './components/GeographicalMapView';
import GlossaryView from './components/GlossaryView';
import CoverageAnalysisModal from './components/CoverageAnalysisModal';
import CrossAnalysisDashboard from './components/CrossAnalysisDashboard';
import BatchImportModal from './components/BatchImportModal';
import ThematicEvolutionModal from './components/ThematicEvolutionModal';
import PublicationComparisonModal from './components/PublicationComparisonModal';
import ConfirmationModal from './components/ConfirmationModal';
import TrashModal from './components/TrashModal';
import SettingsModal from './components/SettingsModal';
import WorkspaceView from './components/WorkspaceView';
import ResearchQuestionsModal from './components/ResearchQuestionsModal';
import TriageInboxModal from './components/TriageInboxModal';
import { ConsensusModal, MatrixModal, SynthesisModal, SynthesisNotesModal } from './components/AnalysisModals';
import HistoriographicalDebatesModal from './components/HistoriographicalDebatesModal';
import HistoriografiaModal from './components/HistoriografiaModal';
import SentimentAnalysisModal from './components/SentimentAnalysisModal';
import KnowledgeGraphModal from './components/KnowledgeGraphModal';
import ScrapingAnalyticsModal from './components/ScrapingAnalyticsModal';
import { generateSynthesisReport, generateAdvancedPaperAnalysis, analyzeThesisChapter, askResearchAssistant, analyzePublicationCorpus, generateCoverageAnalysis, findRelatedContent, performSemanticSearch, analyzeConsensusDissent, generateHistoriographicalMatrix, synthesizeMultiSource, synthesizeNotesWithAI } from './services/geminiService';
import { BookOpenIcon, NewspaperIcon, ScienceIcon, QuillIcon, ChatIcon, ScholarIcon, LoadingSpinner, DesktopComputerIcon, NotebookIcon, SparklesIcon } from './components/icons';
import ResearchNoteList from './components/ResearchNoteList';
import ResearchNoteDetail from './components/ResearchNoteDetail';
import ResearchNoteForm from './components/ResearchNoteForm';
import NotesSidebar from './components/NotesSidebar';
import Dashboard from './components/Dashboard';
import ArchitectView from './components/architect/ArchitectView';
import OCRCorrectionView from './components/OCRCorrectionView';
import ResearchKanbanBoard from './components/ResearchKanbanBoard';

type View = 'LIST' | 'DETAIL' | 'FORM' | 'ARCHITECT' | 'KANBAN';
type SourceType = 'articles' | 'papers' | 'chapters' | 'theses' | 'notes';

interface ChatMessage {
    role: 'user' | 'model';
    content: string;
    sources?: { id: string, title: string, type: string }[];
}


// FIX: Made function generic to correctly handle arrays of specific types (e.g., Article[]) as well as mixed arrays.
const getUniqueValuesFromArray = <T,>(items: T[], key: keyof T): string[] => {
  const valueSet = new Set<string>();
  items.forEach(item => {
    const value = item[key] as unknown as string[];
    if (value && Array.isArray(value)) {
      value.forEach(val => {
        const trimmed = val.trim();
        if (trimmed) valueSet.add(trimmed);
      });
    }
  });
  return Array.from(valueSet).sort((a, b) => a.localeCompare(b));
};

const getUniqueValues = (articles: Article[], key: keyof Article): string[] => {
    const valueSet = new Set<string>();
    articles.forEach(article => {
      const value = article[key] as string | undefined;
      if (value && typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed) valueSet.add(trimmed);
      }
    });
    return Array.from(valueSet).sort((a, b) => a.localeCompare(b));
};


const App: React.FC = () => {
    // === STATE MANAGEMENT ===
    const [articles, setArticles, loadingArticles] = useIndexedDB<Article[]>('hemeroteca-articles', []);
    const [papers, setPapers, loadingPapers] = useIndexedDB<Paper[]>('hemeroteca-papers', []);
    const [chapters, setChapters, loadingChapters] = useIndexedDB<ThesisChapter[]>('hemeroteca-chapters', []);
    const [publishedTheses, setPublishedTheses, loadingTheses] = useIndexedDB<PublishedThesis[]>('hemeroteca-theses', []);
    const [researchNotes, setResearchNotes, loadingNotes] = useIndexedDB<ResearchNote[]>('hemeroteca-notes', []);
    const [publications, setPublications, loadingPublications] = useIndexedDB<Publication[]>('hemeroteca-publications', []);
    const [workspaceItems, setWorkspaceItems] = useIndexedDB<WorkspaceItem[]>('hemeroteca-workspace-items', []);
    const [workspaceConnections, setWorkspaceConnections] = useIndexedDB<WorkspaceConnection[]>('hemeroteca-workspace-connections', []);

    // UI State
    const [activeSourceType, setActiveSourceType] = useState<SourceType>('articles');
    const [currentView, setCurrentView] = useState<View>('LIST');
    const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
    const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
    const [selectedChapter, setSelectedChapter] = useState<ThesisChapter | null>(null);
    const [selectedThesis, setSelectedThesis] = useState<PublishedThesis | null>(null);
    const [selectedNote, setSelectedNote] = useState<ResearchNote | null>(null);
    const [selectedIndexSource, setSelectedIndexSource] = useState<{ type: 'article' | 'paper' | 'thesis', id: string } | null>(null);
    const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
    const [editingPaper, setEditingPaper] = useState<Partial<Paper> | null>(null);
    const [editingChapter, setEditingChapter] = useState<Partial<ThesisChapter> | null>(null);
    const [editingThesis, setEditingThesis] = useState<Partial<PublishedThesis> | null>(null);
    const [editingNote, setEditingNote] = useState<Partial<ResearchNote> | null>(null);
    
    const [sidebarView, setSidebarView] = useState<'LIST' | 'FORM' | 'DETAIL' | 'GRAPH'>('LIST');
    const [sidebarSelectedNote, setSidebarSelectedNote] = useState<ResearchNote | null>(null);
    const [sidebarEditingNote, setSidebarEditingNote] = useState<Partial<ResearchNote> | null>(null);
    const [isNotesSidebarOpen, setIsNotesSidebarOpen] = useState(false);
    
    // Modal/Overlay State
    const [isFilterConsoleVisible, setIsFilterConsoleVisible] = useState(false);
    const [isReportVisible, setIsReportVisible] = useState(false);
    const [isPublicationManagerVisible, setIsPublicationManagerVisible] = useState(false);
    const [isTimelineVisible, setIsTimelineVisible] = useState(false);
    const [isSocialNetworkVisible, setIsSocialNetworkVisible] = useState(false);
    const [isStatsModalVisible, setIsStatsModalVisible] = useState(false);
    const [isResearchAssistantVisible, setIsResearchAssistantVisible] = useState(false);
    const [isGeoMapVisible, setIsGeoMapVisible] = useState(false);
    const [isGlossaryVisible, setIsGlossaryVisible] = useState(false);
    const [synthesisReport, setSynthesisReport] = useState<SynthesisReport | null>(null);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const [isRefreshingPaper, setIsRefreshingPaper] = useState(false);
    const [isAnalyzingChapter, setIsAnalyzingChapter] = useState(false);
    const [isComparisonVisible, setIsComparisonVisible] = useState(false);
    const [articlesToCompare, setArticlesToCompare] = useState<[Article, Article] | null>(null);
    const [publicationAnalysis, setPublicationAnalysis] = useState<{ [pubId: string]: { report: any, isLoading: boolean, error?: string } }>({});
    const [isCoverageAnalysisVisible, setIsCoverageAnalysisVisible] = useState(false);
    const [coverageAnalysisResult, setCoverageAnalysisResult] = useState<{ strengths: string[], gaps: string[], suggestions: string[] } | null>(null);
    const [isAnalyzingCoverage, setIsAnalyzingCoverage] = useState(false);
    const [coverageAnalysisError, setCoverageAnalysisError] = useState<string|null>(null);
    const [isCrossAnalysisDashboardVisible, setIsCrossAnalysisDashboardVisible] = useState(false);
    const [isBatchImportVisible, setIsBatchImportVisible] = useState(false);
    const [isDiachronicAnalysisVisible, setIsDiachronicAnalysisVisible] = useState(false);
    const [isResearchQuestionsVisible, setIsResearchQuestionsVisible] = useState(false);
    const [isTriageInboxVisible, setIsTriageInboxVisible] = useState(false);
    const [isDebatesVisible, setIsDebatesVisible] = useState(false);
    const [isHistoriografiaVisible, setIsHistoriografiaVisible] = useState(false);
    const [isSentimentAnalysisVisible, setIsSentimentAnalysisVisible] = useState(false);
    const [isKnowledgeGraphVisible, setIsKnowledgeGraphVisible] = useState(false);
    const [isScrapingAnalyticsVisible, setIsScrapingAnalyticsVisible] = useState(false);
    const [isPubComparisonVisible, setIsPubComparisonVisible] = useState(false);
    const [pubsToCompare, setPubsToCompare] = useState<[Publication, Publication] | null>(null);
    const [isFindingRelated, setIsFindingRelated] = useState<string | null>(null);
    const [isTrashVisible, setIsTrashVisible] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ item: DeletableItem | Set<string>; type: DeletableItemType } | null>(null);
    const [isSettingsVisible, setIsSettingsVisible] = useState(false);
    const [isWorkspaceVisible, setIsWorkspaceVisible] = useState(false);
    const [semanticSearchResults, setSemanticSearchResults] = useState<string[] | null>(null);
    const [isSemanticSearching, setIsSemanticSearching] = useState(false);
    const [isOCRCorrectionVisible, setIsOCRCorrectionVisible] = useState(false);

    // === KANBAN HANDLERS ===
    const handleUpdateArticleStatus = useCallback((articleId: string, status: 'inbox' | 'reading' | 'analyzed' | 'cited') => {
        setArticles(prev => prev.map(a => a.id === articleId ? { ...a, workflowStatus: status } : a));
    }, [setArticles]);

    const handleOpenKanban = useCallback(() => {
        setActiveSourceType('articles');
        setCurrentView('KANBAN');
    }, []);


    // Multi-selection State
    const [selectedArticleIds, setSelectedArticleIds] = useState(new Set<string>());
    const [selectedPaperIds, setSelectedPaperIds] = useState(new Set<string>());
    const [selectedChapterIds, setSelectedChapterIds] = useState(new Set<string>());

    // Multi-paper Analysis State
    const [consensusDissentResult, setConsensusDissentResult] = useState<{ topic: string; consensus: string; dissent: string }[] | null>(null);
    const [historiographicalMatrixResult, setHistoriographicalMatrixResult] = useState<{ paperTitle: string; debates: { debate: string; position: string }[] }[] | null>(null);
    const [multiSourceSynthesisResult, setMultiSourceSynthesisResult] = useState<string | null>(null);
    const [isAnalyzingConsensus, setIsAnalyzingConsensus] = useState(false);
    const [isGeneratingMatrix, setIsGeneratingMatrix] = useState(false);
    const [isSynthesizingMulti, setIsSynthesizingMulti] = useState(false);
    const [isSynthesizingNotes, setIsSynthesizingNotes] = useState(false);
    const [synthesisNotesResult, setSynthesisNotesResult] = useState<any | null>(null);
    const [isSynthesisNotesModalVisible, setIsSynthesisNotesModalVisible] = useState(false);
    const [isMatrixModalVisible, setIsMatrixModalVisible] = useState(false);
    const [isSynthesisModalVisible, setIsSynthesisModalVisible] = useState(false);
    const [isConsensusModalVisible, setIsConsensusModalVisible] = useState(false);

    // Triage Logic
    const quarantineArticles = useMemo(() => articles.filter(a => !a.isDeleted && a.status === 'quarantine'), [articles]);

    const handleApproveQuarantine = (id: string) => {
        setArticles(prev => prev.map(a => a.id === id ? { ...a, status: 'approved' } : a));
    };

    const handleRejectQuarantine = (id: string) => {
        setArticles(prev => prev.map(a => a.id === id ? { ...a, status: 'rejected', isDeleted: true } : a));
    };

     // Chat State
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
        { role: 'model', content: 'Hola. Soy su asistente de investigación. ¿Cómo puedo ayudarle a analizar sus fuentes hoy?' }
    ]);
    const [isChatLoading, setIsChatLoading] = useState(false);
    
    // Initialize Thesis Index if empty
    useEffect(() => {
        if (!loadingChapters && chapters.length === 0) {
            const initialChapters: ThesisChapter[] = INITIAL_THESIS_INDEX.map(item => ({
                id: crypto.randomUUID(),
                title: item.title,
                part: item.part,
                block: item.block,
                order: item.order,
                content: '',
                status: 'Borrador',
                linkedArticles: [],
                linkedPapers: [],
                tags: [],
                versionHistory: [],
                researcherNotes: ''
            }));
            setChapters(initialChapters);
        }
    }, [loadingChapters, chapters.length, setChapters]);

    // === FILTERS ===
    const [filters, setFilters] = useState({
        searchTerm: '',
        publicationId: [],
        tipoArticulo: [],
        deportes: [],
        ejeAnalitico: [],
        tonoDiscurso: [],
        tags: [],
        claseSocial: [],
        startDate: '',
        endDate: '',
    });

    const filterOptions = useMemo(() => ({
        publications: publications.filter(p => !p.isDeleted),
        tipoArticulo: getUniqueValues(articles.filter(a => !a.isDeleted), 'tipoArticulo'),
        deportes: getUniqueValuesFromArray(articles.filter(a => !a.isDeleted), 'deportes'),
        ejeAnalitico: getUniqueValuesFromArray(articles.filter(a => !a.isDeleted), 'ejeAnalitico'),
        tonoDiscurso: getUniqueValuesFromArray(articles.filter(a => !a.isDeleted), 'tonoDiscurso'),
        claseSocial: getUniqueValuesFromArray(articles.filter(a => !a.isDeleted), 'claseSocial'),
        tags: getUniqueValuesFromArray([...articles, ...papers, ...chapters, ...publishedTheses].filter(i => !i.isDeleted), 'tags'),
    }), [articles, papers, chapters, publishedTheses, publications]);

    const filteredArticles = useMemo(() => {
        return articles
            .filter(article => !article.isDeleted && article.status !== 'quarantine' && article.status !== 'rejected')
            .filter(article => {
                if (semanticSearchResults) {
                    return semanticSearchResults.includes(article.id);
                }
                
                const searchLower = filters.searchTerm.toLowerCase();
                const matchesSearch = !filters.searchTerm ||
                    article.titulo.toLowerCase().includes(searchLower) ||
                    article.resumen.toLowerCase().includes(searchLower) ||
                    article.transcripcionCompleta?.toLowerCase().includes(searchLower);
                
                const matchesPublication = filters.publicationId.length === 0 || filters.publicationId.includes(article.publicationId);
                const matchesTipo = filters.tipoArticulo.length === 0 || (article.tipoArticulo && filters.tipoArticulo.includes(article.tipoArticulo));
                const matchesDeportes = filters.deportes.length === 0 || filters.deportes.some(d => article.deportes.includes(d));
                const matchesEje = filters.ejeAnalitico.length === 0 || filters.ejeAnalitico.some(e => article.ejeAnalitico.includes(e));
                const matchesTono = filters.tonoDiscurso.length === 0 || filters.tonoDiscurso.some(t => article.tonoDiscurso.includes(t));
                const matchesClaseSocial = filters.claseSocial.length === 0 || filters.claseSocial.some(c => (article.claseSocial || []).includes(c));
                const matchesTags = filters.tags.length === 0 || filters.tags.some(t => (article.tags || []).includes(t));

                const articleDate = new Date(article.fechaPublicacion).getTime();
                const matchesStartDate = !filters.startDate || articleDate >= new Date(filters.startDate).getTime();
                const matchesEndDate = !filters.endDate || articleDate <= new Date(filters.endDate).getTime();

                return matchesSearch && matchesPublication && matchesTipo && matchesDeportes && matchesEje && matchesTono && matchesClaseSocial && matchesTags && matchesStartDate && matchesEndDate;
            })
            .sort((a, b) => new Date(b.fechaPublicacion).getTime() - new Date(a.fechaPublicacion).getTime());
    }, [articles, filters]);

    const activeFilterCount = useMemo(() => {
        return Object.values(filters).filter(value => {
            if (typeof value === 'string') return value.length > 0;
            if (Array.isArray(value)) return value.length > 0;
            return false;
        }).length;
    }, [filters]);

    // === DATA HANDLERS ===
    const handleSaveArticle = useCallback((article: Article) => {
        setArticles(prev => {
            const index = prev.findIndex(a => a.id === article.id);
            if (index > -1) {
                const newArticles = [...prev];
                newArticles[index] = article;
                return newArticles;
            }
            return [...prev, article];
        });
        setCurrentView('DETAIL');
        setSelectedArticle(article);
        setEditingArticle(null);
    }, [setArticles]);

    const handleArticleCreatedFromBatch = useCallback((article: Article) => {
        setArticles(prev => [...prev, article]);
    }, [setArticles]);

    const handleArticleUpdatedFromBatch = useCallback((article: Article) => {
        setArticles(prev => {
            const index = prev.findIndex(a => a.id === article.id);
            if (index > -1) {
                const newArticles = [...prev];
                newArticles[index] = article;
                return newArticles;
            }
            return [...prev, article];
        });
    }, [setArticles]);

    
    const updateArticlePaperLinks = useCallback((paperId: string, articleIds: string[]) => {
        setArticles(prevArticles => {
            const newArticles = [...prevArticles];
            newArticles.forEach(a => {
                a.linkedPaperIds = (a.linkedPaperIds || []).filter(pid => pid !== paperId);
            });
            articleIds.forEach(articleId => {
                const articleIndex = newArticles.findIndex(a => a.id === articleId);
                if (articleIndex > -1) {
                    const linkedIds = new Set(newArticles[articleIndex].linkedPaperIds || []);
                    linkedIds.add(paperId);
                    newArticles[articleIndex].linkedPaperIds = Array.from(linkedIds);
                }
            });
            return newArticles;
        });
    }, [setArticles]);
    
    const handleSavePaper = useCallback((paper: Paper, linkedArticleIds?: string[]) => {
        setPapers(prev => {
            const index = prev.findIndex(p => p.id === paper.id);
            if (index > -1) {
                const newPapers = [...prev];
                newPapers[index] = paper;
                return newPapers;
            }
            return [...prev, paper];
        });
        if (linkedArticleIds && linkedArticleIds.length > 0) {
            updateArticlePaperLinks(paper.id, linkedArticleIds);
        }
        setCurrentView('DETAIL');
        setSelectedPaper(paper);
        setEditingPaper(null);
    }, [setPapers, updateArticlePaperLinks]);

    const handleSaveChapter = useCallback((chapter: ThesisChapter) => {
        setChapters(prev => {
            const index = prev.findIndex(c => c.id === chapter.id);
            if (index > -1) {
                const newChapters = [...prev];
                const oldChapter = newChapters[index];
                // Only create a new version if content has actually changed.
                if (oldChapter.content !== chapter.content) {
                    const newVersion: ChapterVersion = {
                        date: new Date().toISOString(),
                        content: oldChapter.content
                    };
                    const updatedChapter = {
                        ...chapter,
                        versionHistory: [...(oldChapter.versionHistory || []), newVersion]
                    };
                    newChapters[index] = updatedChapter;
                } else {
                    newChapters[index] = chapter; // Save other changes without new version
                }
                return newChapters;
            }
            // For new chapters, history will be empty
            return [...prev, { ...chapter, versionHistory: [] }];
        });
        setCurrentView('DETAIL');
        setSelectedChapter(chapter);
        setEditingChapter(null);
    }, [setChapters]);

    const handleSaveThesis = useCallback((thesis: PublishedThesis) => {
        setPublishedTheses(prev => {
            const index = prev.findIndex(t => t.id === thesis.id);
            if (index > -1) {
                const newTheses = [...prev];
                newTheses[index] = thesis;
                return newTheses;
            }
            return [...prev, thesis];
        });
        setCurrentView('DETAIL');
        setSelectedThesis(thesis);
        setEditingThesis(null);
    }, [setPublishedTheses]);

    const handleSaveNote = useCallback((note: ResearchNote) => {
        setResearchNotes(prev => {
            const index = prev.findIndex(n => n.id === note.id);
            if (index > -1) {
                const newNotes = [...prev];
                newNotes[index] = note;
                return newNotes;
            }
            return [...prev, note];
        });
        setCurrentView('DETAIL');
        setSelectedNote(note);
        setEditingNote(null);
    }, [setResearchNotes]);

    const handleLinkSourceToChapter = useCallback((sourceType: 'article' | 'paper' | 'thesis', sourceId: string, chapterId: string) => {
        setChapters(prev => prev.map(chapter => {
            if (chapter.id === chapterId) {
                if (sourceType === 'article') {
                    const exists = chapter.linkedArticles?.some(la => la.id === sourceId);
                    if (!exists) {
                        return { ...chapter, linkedArticles: [...(chapter.linkedArticles || []), { id: sourceId, justification: 'medium' }] };
                    }
                } else if (sourceType === 'paper') {
                    const exists = chapter.linkedPapers?.some(lp => lp.id === sourceId);
                    if (!exists) {
                        return { ...chapter, linkedPapers: [...(chapter.linkedPapers || []), { id: sourceId, justification: 'medium' }] };
                    }
                } else if (sourceType === 'thesis') {
                    const exists = chapter.linkedTheses?.some(lt => lt.id === sourceId);
                    if (!exists) {
                        return { ...chapter, linkedTheses: [...(chapter.linkedTheses || []), { id: sourceId, justification: 'medium' }] };
                    }
                }
            }
            return chapter;
        }));
    }, [setChapters]);

    const handleUnlinkSourceFromChapter = useCallback((sourceType: 'article' | 'paper' | 'thesis', sourceId: string, chapterId: string) => {
        setChapters(prev => prev.map(chapter => {
            if (chapter.id === chapterId) {
                if (sourceType === 'article') {
                    return { ...chapter, linkedArticles: chapter.linkedArticles?.filter(la => la.id !== sourceId) || [] };
                } else if (sourceType === 'paper') {
                    return { ...chapter, linkedPapers: chapter.linkedPapers?.filter(lp => lp.id !== sourceId) || [] };
                } else if (sourceType === 'thesis') {
                    return { ...chapter, linkedTheses: chapter.linkedTheses?.filter(lt => lt.id !== sourceId) || [] };
                }
            }
            return chapter;
        }));
    }, [setChapters]);

    const handleSemanticSearch = async (query: string) => {
        if (!query.trim()) {
            setSemanticSearchResults(null);
            return;
        }
        setIsSemanticSearching(true);
        try {
            const results = await performSemanticSearch(query, articles.filter(a => !a.isDeleted));
            setSemanticSearchResults(results);
        } catch (error) {
            console.error("Semantic search failed:", error);
        } finally {
            setIsSemanticSearching(false);
        }
    };

    const handleSavePublication = useCallback((publication: Publication) => {
        setPublications(prev => {
            const index = prev.findIndex(p => p.id === publication.id);
            if (index > -1) {
                const newPubs = [...prev];
                newPubs[index] = publication;
                return newPubs;
            }
            return [...prev, publication];
        });
    }, [setPublications]);
    
    const handleImportData = useCallback((data: any) => {
        if (data.articles) setArticles(data.articles);
        if (data.papers) setPapers(data.papers);
        if (data.chapters) setChapters(data.chapters);
        if (data.publishedTheses) setPublishedTheses(data.publishedTheses);
        if (data.publications) setPublications(data.publications);
        if (data.researchNotes) setResearchNotes(data.researchNotes);
    }, [setArticles, setPapers, setChapters, setPublishedTheses, setPublications, setResearchNotes]);

    // === TRASH & DELETE LOGIC ===
    const openDeleteConfirmation = (item: DeletableItem, type: DeletableItemType) => {
        setItemToDelete({ item, type });
    };

    const openMultiDeleteConfirmation = (ids: Set<string>, type: 'article-multiple' | 'paper-multiple' | 'chapter-multiple') => {
        setItemToDelete({ item: ids, type });
    };

    const handleConfirmDelete = () => {
        if (!itemToDelete) return;

        const { item, type } = itemToDelete;

        const markAsDeleted = (setter: React.Dispatch<React.SetStateAction<any[]>>, ids: string[]) => {
            setter((prev: any[]) =>
                prev.map(i => ids.includes(i.id) ? { ...i, isDeleted: true } : i)
            );
        };

        if (type === 'article' || type === 'paper' || type === 'chapter' || type === 'thesis' || type === 'publication' || type === 'note') {
            const id = (item as DeletableItem).id;
            switch (type) {
                case 'article': markAsDeleted(setArticles, [id]); if (selectedArticle?.id === id) setSelectedArticle(null); break;
                case 'paper': markAsDeleted(setPapers, [id]); if (selectedPaper?.id === id) setSelectedPaper(null); break;
                case 'chapter': markAsDeleted(setChapters, [id]); if (selectedChapter?.id === id) setSelectedChapter(null); break;
                case 'thesis': markAsDeleted(setPublishedTheses, [id]); if (selectedThesis?.id === id) setSelectedThesis(null); break;
                case 'publication': markAsDeleted(setPublications, [id]); break;
                case 'note': markAsDeleted(setResearchNotes, [id]); if (selectedNote?.id === id) setSelectedNote(null); break;
            }
        } else if (type === 'article-multiple' || type === 'paper-multiple' || type === 'chapter-multiple') {
            const ids = Array.from(item as Set<string>);
            if (type === 'article-multiple') {
                markAsDeleted(setArticles, ids);
                setSelectedArticleIds(new Set());
            } else if (type === 'paper-multiple') {
                markAsDeleted(setPapers, ids);
                setSelectedPaperIds(new Set());
            } else {
                markAsDeleted(setChapters, ids);
                setSelectedChapterIds(new Set());
            }
        }

        setItemToDelete(null);
    };

    const handleRestoreItem = (item: DeletableItem, type: DeletableItemType) => {
        const restore = (setter: React.Dispatch<React.SetStateAction<any[]>>) => {
            setter((prev: any[]) =>
                prev.map(i => i.id === item.id ? { ...i, isDeleted: false } : i)
            );
        };
        switch (type) {
            case 'article': restore(setArticles); break;
            case 'paper': restore(setPapers); break;
            case 'chapter': restore(setChapters); break;
            case 'thesis': restore(setPublishedTheses); break;
            case 'publication': restore(setPublications); break;
            case 'note': restore(setResearchNotes); break;
        }
    };
    
    const handlePermanentlyDeleteItem = (item: DeletableItem, type: DeletableItemType) => {
        if (!window.confirm("Esta acción es irreversible. ¿Está seguro de que desea eliminar este elemento permanentemente?")) return;
        
        const permanentlyDelete = (setter: React.Dispatch<React.SetStateAction<any[]>>) => {
            setter((prev: any[]) => prev.filter(i => i.id !== item.id));
        };
        switch (type) {
            case 'article': permanentlyDelete(setArticles); break;
            case 'paper': permanentlyDelete(setPapers); break;
            case 'chapter': permanentlyDelete(setChapters); break;
            case 'thesis': permanentlyDelete(setPublishedTheses); break;
            case 'publication': permanentlyDelete(setPublications); break;
            case 'note': permanentlyDelete(setResearchNotes); break;
        }
    };


    // === MULTI-SELECTION HANDLERS ===
    const handleToggleArticleSelection = useCallback((id: string) => {
        setSelectedArticleIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    }, []);

    const handleToggleAllArticles = useCallback(() => {
        if (selectedArticleIds.size === filteredArticles.length) {
            setSelectedArticleIds(new Set());
        } else {
            setSelectedArticleIds(new Set(filteredArticles.map(a => a.id)));
        }
    }, [filteredArticles, selectedArticleIds.size]);

    const handleTogglePaperSelection = useCallback((id: string) => {
        setSelectedPaperIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    }, []);

    const handleToggleAllPapers = useCallback(() => {
        if (selectedPaperIds.size === papers.filter(p => !p.isDeleted).length) {
            setSelectedPaperIds(new Set());
        } else {
            setSelectedPaperIds(new Set(papers.filter(p => !p.isDeleted).map(p => p.id)));
        }
    }, [papers, selectedPaperIds.size]);

    const handleToggleChapterSelection = useCallback((id: string) => {
        setSelectedChapterIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    }, []);

    const handleToggleAllChapters = useCallback(() => {
        if (selectedChapterIds.size === chapters.filter(c => !c.isDeleted).length) {
            setSelectedChapterIds(new Set());
        } else {
            setSelectedChapterIds(new Set(chapters.filter(c => !c.isDeleted).map(c => c.id)));
        }
    }, [chapters, selectedChapterIds.size]);

    const handleGenerateConsensus = useCallback(async (ids: string[]) => {
        const selectedPapers = papers.filter(p => ids.includes(p.id));
        setIsAnalyzingConsensus(true);
        try {
            const result = await analyzeConsensusDissent(selectedPapers);
            setConsensusDissentResult(result);
            setIsConsensusModalVisible(true);
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsAnalyzingConsensus(false);
        }
    }, [papers]);

    const handleGenerateMatrix = useCallback(async (ids: string[]) => {
        const selectedPapers = papers.filter(p => ids.includes(p.id));
        setIsGeneratingMatrix(true);
        try {
            const result = await generateHistoriographicalMatrix(selectedPapers);
            setHistoriographicalMatrixResult(result);
            setIsMatrixModalVisible(true);
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsGeneratingMatrix(false);
        }
    }, [papers]);

    const handleSynthesizeMulti = useCallback(async (ids: string[]) => {
        const topic = prompt("Ingrese el tema para la síntesis (ej: 'Modernidad en los años 20'):");
        if (!topic) return;
        
        const selectedPapers = papers.filter(p => ids.includes(p.id));
        setIsSynthesizingMulti(true);
        try {
            const result = await synthesizeMultiSource(selectedPapers, topic);
            setMultiSourceSynthesisResult(result);
            setIsSynthesisModalVisible(true);
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsSynthesizingMulti(false);
        }
    }, [papers]);

    const handleSynthesize = useCallback(async (notes: ResearchNote[]) => {
        setIsSynthesizingNotes(true);
        try {
            const result = await synthesizeNotesWithAI(notes);
            setSynthesisNotesResult(result);
            setIsSynthesisNotesModalVisible(true);
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsSynthesizingNotes(false);
        }
    }, []);


    const handleGenerateReport = useCallback(async () => {
        if (filteredArticles.length === 0) {
            alert("No hay artículos seleccionados para generar un informe.");
            return;
        }
        setIsGeneratingReport(true);
        try {
            const report = await generateSynthesisReport(filteredArticles);
            setSynthesisReport(report);
            setIsReportVisible(true);
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsGeneratingReport(false);
        }
    }, [filteredArticles]);

    const handleRefreshPaperAnalysis = useCallback(async (paperId: string) => {
        const paperToRefresh = papers.find(p => p.id === paperId);
        if (!paperToRefresh || !paperToRefresh.fullText) {
            alert("No se encontró el texto completo para re-analizar.");
            return;
        }
        setIsRefreshingPaper(true);
        try {
            const analysisResult = await generateAdvancedPaperAnalysis(paperToRefresh.fullText, articles);
            const updatedPaper = { ...paperToRefresh, ...analysisResult };
            
            setPapers(prev => prev.map(p => p.id === paperId ? updatedPaper : p));
            if (selectedPaper?.id === paperId) {
                setSelectedPaper(updatedPaper);
            }
             if (analysisResult.linkedArticleIds) {
                updateArticlePaperLinks(paperId, analysisResult.linkedArticleIds);
            }
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsRefreshingPaper(false);
        }
    }, [papers, articles, selectedPaper, setPapers, updateArticlePaperLinks]);
    
    const handleAnalyzeChapter = useCallback(async (chapterId: string) => {
        const chapterToAnalyze = chapters.find(c => c.id === chapterId);
        if (!chapterToAnalyze) return;
        
        setIsAnalyzingChapter(true);
        try {
            const contentToAnalyze = chapterToAnalyze.content || chapterToAnalyze.researcherNotes || '';
            const result = await analyzeThesisChapter(contentToAnalyze, articles.filter(a => !a.isDeleted), papers.filter(p => !p.isDeleted), publishedTheses.filter(t => !t.isDeleted));
            const updatedChapter = { 
                ...chapterToAnalyze, 
                aiSuggestions: result.aiSuggestions,
                linkedArticles: [...(chapterToAnalyze.linkedArticles || []), ...(result.linkedArticles || []).filter((a: any) => !chapterToAnalyze.linkedArticles?.some(la => la.id === a.id))],
                linkedPapers: [...(chapterToAnalyze.linkedPapers || []), ...(result.linkedPapers || []).filter((p: any) => !chapterToAnalyze.linkedPapers?.some(lp => lp.id === p.id))],
                linkedTheses: [...(chapterToAnalyze.linkedTheses || []), ...(result.linkedTheses || []).filter((t: any) => !chapterToAnalyze.linkedTheses?.some(lt => lt.id === t.id))],
            };
            setChapters(prev => prev.map(c => c.id === chapterId ? updatedChapter : c));
            if(selectedChapter?.id === chapterId) {
                setSelectedChapter(updatedChapter);
            }
        } catch (error) {
            alert((error as Error).message);
        } finally {
            setIsAnalyzingChapter(false);
        }
    }, [chapters, articles, papers, publishedTheses, selectedChapter, setChapters]);
    
    const handleSendMessage = async (message: string, contextTypes: string[]) => {
        setIsChatLoading(true);
        const userMessage: ChatMessage = { role: 'user', content: message };
        setChatHistory(prev => [...prev, userMessage]);

        const context = {
            articles: contextTypes.includes('articles') ? articles.filter(i => !i.isDeleted) : [],
            papers: contextTypes.includes('papers') ? papers.filter(i => !i.isDeleted) : [],
            chapters: contextTypes.includes('chapters') ? chapters.filter(i => !i.isDeleted) : [],
        };

        try {
            const response = await askResearchAssistant(message, context);
            const modelMessage: ChatMessage = { 
                role: 'model', 
                content: response.answer,
                sources: response.citedSources
            };
            setChatHistory(prev => [...prev, modelMessage]);
        } catch (error: any) {
            const errorMessage: ChatMessage = {
                role: 'model',
                content: `Lo siento, ha ocurrido un error: ${error.message}`
            };
            setChatHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsChatLoading(false);
        }
    };
    
    const handleStartComparison = useCallback((articleIds: string[]) => {
        if (articleIds.length !== 2) return;
        const articlesForComparison = articles.filter(a => articleIds.includes(a.id));
        if (articlesForComparison.length === 2) {
            setArticlesToCompare([articlesForComparison[0], articlesForComparison[1]]);
            setIsComparisonVisible(true);
        }
    }, [articles]);

    const handleAnalyzePublication = useCallback(async (publicationId: string) => {
        const publication = publications.find(p => p.id === publicationId);
        if (!publication) return;

        setPublicationAnalysis(prev => ({ ...prev, [publicationId]: { ...prev[publicationId], isLoading: true, error: undefined } }));
        
        const articlesFromPub = articles.filter(a => a.publicationId === publicationId && !a.isDeleted);
        
        try {
            const report = await analyzePublicationCorpus(publication.nombre, articlesFromPub);
            setPublicationAnalysis(prev => ({ ...prev, [publicationId]: { report, isLoading: false } }));
        } catch (error: any) {
            setPublicationAnalysis(prev => ({ ...prev, [publicationId]: { report: null, isLoading: false, error: error.message } }));
        }
    }, [articles, publications]);

    const handleAnalyzeCoverage = useCallback(async () => {
        setIsCoverageAnalysisVisible(true);
        setIsAnalyzingCoverage(true);
        setCoverageAnalysisError(null);
        setCoverageAnalysisResult(null);
        try {
            const result = await generateCoverageAnalysis(articles.filter(a => !a.isDeleted), papers.filter(p => !p.isDeleted));
            setCoverageAnalysisResult(result);
        } catch (error: any) {
            setCoverageAnalysisError(error.message);
        } finally {
            setIsAnalyzingCoverage(false);
        }
    }, [articles, papers]);

    const handleComparePublications = useCallback((pub1Id: string, pub2Id: string) => {
        const pub1 = publications.find(p => p.id === pub1Id);
        const pub2 = publications.find(p => p.id === pub2Id);
        if (pub1 && pub2) {
            setPubsToCompare([pub1, pub2]);
            setIsPubComparisonVisible(true);
        }
    }, [publications]);
    
    const handleFindRelatedContent = useCallback(async (source: Article | Paper | ThesisChapter) => {
        setIsFindingRelated(source.id);
        try {
            const related = await findRelatedContent(source, { articles, papers, chapters });
            if ('publicationId' in source) { // It's an Article
                const updatedArticle = { ...source, aiRelatedContent: related };
                setArticles(prev => prev.map(a => a.id === source.id ? updatedArticle : a));
                if (selectedArticle?.id === source.id) {
                    setSelectedArticle(updatedArticle);
                }
            } else if ('part' in source) { // It's a ThesisChapter
                const updatedChapter = { ...source, aiRelatedContent: related };
                setChapters(prev => prev.map(c => c.id === source.id ? updatedChapter : c));
                if (selectedChapter?.id === source.id) {
                    setSelectedChapter(updatedChapter);
                }
            } else if ('authors' in source) { // It's a Paper
                const updatedPaper = { ...source, aiRelatedContent: related };
                setPapers(prev => prev.map(p => p.id === source.id ? updatedPaper : p));
                if (selectedPaper?.id === source.id) {
                    setSelectedPaper(updatedPaper);
                }
            }
        } catch(error: any) {
            alert(`Error al buscar contenido relacionado: ${error.message}`);
        } finally {
            setIsFindingRelated(null);
        }
    }, [articles, papers, chapters, setArticles, setPapers, setChapters, selectedArticle, selectedPaper, selectedChapter]);

    // === UI HANDLERS ===
    // publicationMap moved up to avoid conditional hook call error

    const handleSelectArticle = useCallback((article: Article) => {
        // Find the full article object from state to ensure it's up-to-date
        const fullArticle = articles.find(a => a.id === article.id) || article;
        setSelectedArticle(fullArticle);
        setActiveSourceType('articles');
        setCurrentView('DETAIL');
        setSelectedArticleIds(new Set()); // Clear multi-selection
        setIsGeoMapVisible(false); // Close map if open
    }, [articles]);

    const handleSelectPaper = useCallback((paper: Paper) => {
        const fullPaper = papers.find(p => p.id === paper.id) || paper;
        setSelectedPaper(fullPaper);
        setActiveSourceType('papers');
        setCurrentView('DETAIL');
        setSelectedPaperIds(new Set()); // Clear multi-selection
    }, [papers]);
    
    const handleSelectChapter = useCallback((chapter: ThesisChapter) => {
        setSelectedChapter(chapter);
        setActiveSourceType('chapters');
        setCurrentView('DETAIL');
    }, []);
    
    const handleSelectThesis = useCallback((thesis: PublishedThesis) => {
        setSelectedThesis(thesis);
        setActiveSourceType('theses');
        setCurrentView('DETAIL');
    }, []);

    const handleSelectNote = useCallback((note: ResearchNote) => {
        setSelectedNote(note);
        setActiveSourceType('notes');
        setCurrentView('DETAIL');
    }, []);

    const handleSwitchSourceType = useCallback((type: SourceType) => {
        setActiveSourceType(type);
        setCurrentView('LIST');
        setSelectedArticle(null);
        setSelectedPaper(null);
        setSelectedChapter(null);
        setSelectedThesis(null);
        setSelectedNote(null);
        setSelectedIndexSource(null);
        setSelectedArticleIds(new Set());
        setSelectedPaperIds(new Set());
    }, []);

    const handleAddNewArticleFromWelcome = useCallback(() => {
        setActiveSourceType('articles');
        setCurrentView('FORM');
        setEditingArticle({});
    }, []);

    const handleAddNewPaperFromWelcome = useCallback(() => {
        setActiveSourceType('papers');
        setCurrentView('FORM');
        setEditingPaper({});
    }, []);

    const handleAddNewChapterFromWelcome = useCallback(() => {
        const newChapter: ThesisChapter = {
            id: crypto.randomUUID(),
            title: 'Nuevo Capítulo',
            content: '',
            status: 'Borrador',
            order: chapters.length + 1
        };
        setChapters(prev => [...prev, newChapter]);
        setActiveSourceType('chapters');
        setSelectedIndexSource(null);
        setSelectedChapter(newChapter);
        setCurrentView('DETAIL');
    }, [chapters.length, setChapters]);

    const handleAddNewThesisFromWelcome = useCallback(() => {
        setActiveSourceType('theses');
        setCurrentView('FORM');
        setEditingThesis({});
    }, []);
    
    const handleAddNewNoteFromWelcome = useCallback(() => {
        setSidebarEditingNote({
            date: new Date().toISOString().split('T')[0],
            tags: [],
            sourceType: 'none'
        });
        setSidebarView('FORM');
        setIsNotesSidebarOpen(true);
    }, []);
    
    const handleOpenDashboard = useCallback(() => {
        setCurrentView('LIST');
        setSelectedArticle(null);
        setSelectedPaper(null);
        setSelectedChapter(null);
        setSelectedThesis(null);
        setSelectedNote(null);
        setSelectedIndexSource(null);
    }, []);
    
    const isLoadingData = loadingArticles || loadingPapers || loadingChapters || loadingPublications || loadingNotes;

    // === UI HANDLERS ===
    const publicationMap = useMemo(() => new Map(publications.map(p => [p.id, p])), [publications]);

    const renderMainContent = () => {
        if (isLoadingData) {
            return <div className="flex flex-col items-center justify-center h-screen bg-[#fdfaf6] text-[#3d352a]">
                <LoadingSpinner className="w-12 h-12 mb-4 text-[#8e7a60]" />
                <p className="text-lg font-medium">Cargando base de datos...</p>
            </div>;
        }

        const allItems = [...articles, ...papers, ...chapters, ...publishedTheses, ...researchNotes];
        const isDbEmpty = allItems.filter(i => !i.isDeleted).length === 0;

        const renderWelcomeScreen = () => (
            <div className="flex flex-col items-center justify-center h-full bg-white/50 text-center p-8">
                <BookOpenIcon className="w-24 h-24 text-[#8e7a60] opacity-30 mb-6" />
                <h2 className="text-4xl font-bold text-[#3d352a]">Bienvenido a su Hemeroteca Histórica</h2>
                <p className="mt-4 max-w-2xl text-lg text-[#6f614e]">
                    Comience a construir su base de datos para potenciar su investigación.
                </p>
                <div className="mt-10 flex flex-wrap justify-center gap-4">
                    <button onClick={handleAddNewArticleFromWelcome} className="flex items-center space-x-2 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg shadow-md hover:bg-teal-700 transition-transform hover:scale-105">
                        <NewspaperIcon className="w-6 h-6" />
                        <span>Añadir Artículo de Prensa</span>
                    </button>
                    <button onClick={handleAddNewPaperFromWelcome} className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-transform hover:scale-105">
                        <ScienceIcon className="w-6 h-6" />
                        <span>Añadir Paper Científico</span>
                    </button>
                    <button onClick={handleAddNewChapterFromWelcome} className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-transform hover:scale-105">
                        <QuillIcon className="w-6 h-6" />
                        <span>Añadir Capítulo de Tesis</span>
                    </button>
                    <button onClick={handleAddNewThesisFromWelcome} className="flex items-center space-x-2 px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg shadow-md hover:bg-amber-700 transition-transform hover:scale-105">
                        <ScholarIcon className="w-6 h-6" />
                        <span>Añadir Tesis Publicada</span>
                    </button>
                    <button onClick={handleAddNewNoteFromWelcome} className="flex items-center space-x-2 px-6 py-3 bg-teal-800 text-white font-semibold rounded-lg shadow-md hover:bg-teal-900 transition-transform hover:scale-105">
                        <NotebookIcon className="w-6 h-6" />
                        <span>Añadir Nota de Investigación</span>
                    </button>
                    <button onClick={() => setCurrentView('ARCHITECT')} className="flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-transform hover:scale-105">
                        <SparklesIcon className="w-6 h-6" />
                        <span>Arquitecto Historiográfico</span>
                    </button>
                </div>
            </div>
        );

        return (
            <div className="flex h-full overflow-hidden relative">
                {/* LEFT SIDEBAR: LISTS */}
                <div className="w-[260px] lg:w-[280px] flex-shrink-0 h-full border-r border-[#e9e3d9] overflow-hidden bg-[#fdfaf6]">
                    {activeSourceType === 'articles' && (
                        <ArticleList
                            articles={articles.filter(a => !a.isDeleted)}
                            filteredArticles={filteredArticles}
                            publicationMap={publicationMap}
                            selectedArticle={selectedArticle}
                            onSelectArticle={handleSelectArticle}
                            onDeleteArticle={(id) => openDeleteConfirmation(articles.find(a=>a.id===id)!, 'article')}
                            onAddNew={() => { setCurrentView('FORM'); setEditingArticle({}); setSelectedArticle(null); }}
                            onOpenBatchImport={() => setIsBatchImportVisible(true)}
                            onOpenConsole={() => setIsFilterConsoleVisible(true)}
                            onOpenTimeline={() => setIsTimelineVisible(true)}
                            onOpenSocialNetwork={() => setIsSocialNetworkVisible(true)}
                            onOpenStats={() => setIsStatsModalVisible(true)}
                            onOpenGeoMap={() => setIsGeoMapVisible(true)}
                            onOpenGlossary={() => setIsGlossaryVisible(true)}
                            activeFilterCount={activeFilterCount}
                            onGenerateReport={handleGenerateReport}
                            filteredArticleCount={filteredArticles.length}
                            selectedArticleIds={selectedArticleIds}
                            onToggleArticleSelection={handleToggleArticleSelection}
                            onToggleAllArticles={handleToggleAllArticles}
                            onDeleteSelectedArticles={() => openMultiDeleteConfirmation(selectedArticleIds, 'article-multiple')}
                            onCompareSelectedArticles={() => handleStartComparison(Array.from(selectedArticleIds))}
                            onSemanticSearch={handleSemanticSearch}
                            isSemanticSearching={isSemanticSearching}
                            hasSemanticResults={semanticSearchResults !== null}
                            onClearSemanticSearch={() => setSemanticSearchResults(null)}
                            filters={filters}
                            onFilterChange={setFilters}
                            publications={publications}
                            claseSocialOptions={filterOptions.claseSocial}
                            chapters={chapters.filter(c => !c.isDeleted)}
                        />
                    )}
                    {activeSourceType === 'papers' && (
                        <PaperList
                            papers={papers.filter(p => !p.isDeleted)}
                            selectedPaper={selectedPaper}
                            onSelectPaper={handleSelectPaper}
                            onDeletePaper={(id) => openDeleteConfirmation(papers.find(p=>p.id===id)!, 'paper')}
                            onAddNew={() => { setCurrentView('FORM'); setEditingPaper({}); setSelectedPaper(null); }}
                            selectedPaperIds={selectedPaperIds}
                            onTogglePaperSelection={handleTogglePaperSelection}
                            onToggleAllPapers={handleToggleAllPapers}
                            onDeleteSelectedPapers={() => openMultiDeleteConfirmation(selectedPaperIds, 'paper-multiple')}
                            onGenerateConsensus={handleGenerateConsensus}
                            onGenerateMatrix={handleGenerateMatrix}
                            onSynthesize={handleSynthesizeMulti}
                            chapters={chapters.filter(c => !c.isDeleted)}
                        />
                    )}
                    {activeSourceType === 'chapters' && (
                        <ThesisIndexSidebar
                            chapters={chapters.filter(c => !c.isDeleted)}
                            articles={articles.filter(a => !a.isDeleted)}
                            papers={papers.filter(p => !p.isDeleted)}
                            publishedTheses={publishedTheses.filter(t => !t.isDeleted)}
                            selectedChapter={selectedChapter}
                            onSelectChapter={(chapter) => {
                                setSelectedIndexSource(null);
                                setSelectedChapter(chapter);
                                setCurrentView('DETAIL');
                            }}
                            onAddChapter={() => {
                                const newChapter: ThesisChapter = {
                                    id: crypto.randomUUID(),
                                    title: 'Nuevo Capítulo',
                                    content: '',
                                    status: 'Borrador',
                                    order: chapters.length + 1
                                };
                                setChapters(prev => [...prev, newChapter]);
                                setSelectedIndexSource(null);
                                setSelectedChapter(newChapter);
                                setCurrentView('DETAIL');
                            }}
                            onDeleteChapter={(id) => openDeleteConfirmation(chapters.find(c=>c.id===id)!, 'chapter')}
                            onUpdateChapter={handleSaveChapter}
                            selectedSource={selectedIndexSource}
                            onSelectSource={(source) => {
                                setSelectedChapter(null);
                                setSelectedIndexSource(source);
                                setCurrentView('DETAIL');
                            }}
                        />
                    )}
                    {activeSourceType === 'theses' && (
                        <PublishedThesisList
                            theses={publishedTheses.filter(t => !t.isDeleted)}
                            selectedThesis={selectedThesis}
                            onSelectThesis={handleSelectThesis}
                            onDeleteThesis={(id) => openDeleteConfirmation(publishedTheses.find(t=>t.id===id)!, 'thesis')}
                            onAddNew={() => { setCurrentView('FORM'); setEditingThesis({}); setSelectedThesis(null); }}
                            chapters={chapters.filter(c => !c.isDeleted)}
                        />
                    )}
                </div>

                {/* MAIN CONTENT AREA */}
                <div className="flex-grow h-full overflow-hidden bg-white relative">
                    {currentView === 'KANBAN' ? (
                        <ResearchKanbanBoard
                            articles={filteredArticles}
                            onUpdateStatus={handleUpdateArticleStatus}
                            onSelectArticle={handleSelectArticle}
                        />
                    ) : (
                        isDbEmpty && activeSourceType === 'articles' && currentView === 'LIST' && !selectedArticle && !selectedPaper && !selectedChapter && !selectedThesis && !selectedNote && !editingArticle && !editingPaper && !editingChapter && !editingThesis && !editingNote ? (
                            renderWelcomeScreen()
                        ) : (
                            <>
                                {currentView === 'ARCHITECT' && (
                                <ArchitectView 
                                    articles={articles.filter(a => !a.isDeleted)}
                                    papers={papers.filter(p => !p.isDeleted)}
                                    notes={researchNotes.filter(n => !n.isDeleted)}
                                    onCreateChapter={(chapter) => {
                                        setChapters(prev => [...prev, chapter]);
                                        setSelectedChapter(chapter);
                                        setSelectedIndexSource(null);
                                        setCurrentView('DETAIL');
                                        setActiveSourceType('chapters');
                                    }}
                                    onCreatePaper={(paper) => {
                                        setPapers(prev => [...prev, paper]);
                                        setSelectedPaper(paper);
                                        setCurrentView('DETAIL');
                                        setActiveSourceType('papers');
                                    }}
                                />
                            )}
                            {activeSourceType === 'articles' && currentView !== 'ARCHITECT' && (
                                <>
                                    {currentView === 'LIST' && !selectedArticle && <Dashboard articles={articles} papers={papers} chapters={chapters} publishedTheses={publishedTheses} researchNotes={researchNotes} onAddNewArticle={handleAddNewArticleFromWelcome} onAddNewPaper={handleAddNewPaperFromWelcome} onAddNewChapter={handleAddNewChapterFromWelcome} onAddNewThesis={handleAddNewThesisFromWelcome} onAddNewNote={handleAddNewNoteFromWelcome} />}
                                    {currentView === 'DETAIL' && selectedArticle && <ArticleDetail article={selectedArticle} publication={publicationMap.get(selectedArticle.publicationId)} papers={papers} chapters={chapters.filter(c => !c.isDeleted)} onEdit={() => {setCurrentView('FORM'); setEditingArticle(selectedArticle);}} onDelete={() => openDeleteConfirmation(selectedArticle, 'article')} onSelectPaper={handleSelectPaper} onClose={handleOpenDashboard} onFindRelatedContent={handleFindRelatedContent} isFindingRelated={isFindingRelated === selectedArticle.id} onSelectArticle={handleSelectArticle} onOpenOCRCorrection={() => setIsOCRCorrectionVisible(true)} />}
                                    {currentView === 'FORM' && <ArticleForm article={editingArticle} publications={publications} onSave={handleSaveArticle} onCancel={() => {setCurrentView(editingArticle?.id ? 'DETAIL' : 'LIST'); setEditingArticle(null);}} onCreatePublication={(name, ideology) => { const newPub = { id: crypto.randomUUID(), nombre: name, ideologia: ideology }; setPublications(p => [...p, newPub]); return newPub; }} />}
                                </>
                            )}
                            {activeSourceType === 'papers' && (
                                <>
                                    {currentView === 'LIST' && !selectedPaper && <Dashboard articles={articles} papers={papers} chapters={chapters} publishedTheses={publishedTheses} researchNotes={researchNotes} onAddNewArticle={handleAddNewArticleFromWelcome} onAddNewPaper={handleAddNewPaperFromWelcome} onAddNewChapter={handleAddNewChapterFromWelcome} onAddNewThesis={handleAddNewThesisFromWelcome} onAddNewNote={handleAddNewNoteFromWelcome} />}
                                    {currentView === 'DETAIL' && selectedPaper && <PaperDetail paper={selectedPaper} articles={articles} chapters={chapters.filter(c => !c.isDeleted)} onEdit={() => {setCurrentView('FORM'); setEditingPaper(selectedPaper);}} onDelete={() => openDeleteConfirmation(selectedPaper, 'paper')} onSelectArticle={handleSelectArticle} onRefreshAnalysis={handleRefreshPaperAnalysis} isRefreshing={isRefreshingPaper} onClose={handleOpenDashboard} onFindRelatedContent={handleFindRelatedContent} isFindingRelated={isFindingRelated === selectedPaper.id} onSelectPaper={handleSelectPaper} />}
                                    {currentView === 'FORM' && <PaperForm paper={editingPaper} articles={articles} onSave={handleSavePaper} onCancel={() => {setCurrentView(editingPaper?.id ? 'DETAIL' : 'LIST'); setEditingPaper(null);}} />}
                                </>
                            )}
                            {activeSourceType === 'chapters' && (
                                <>
                                    {currentView === 'LIST' && !selectedChapter && !selectedIndexSource && <Dashboard articles={articles} papers={papers} chapters={chapters} publishedTheses={publishedTheses} researchNotes={researchNotes} onAddNewArticle={handleAddNewArticleFromWelcome} onAddNewPaper={handleAddNewPaperFromWelcome} onAddNewChapter={handleAddNewChapterFromWelcome} onAddNewThesis={handleAddNewThesisFromWelcome} onAddNewNote={handleAddNewNoteFromWelcome} />}
                                    {currentView === 'DETAIL' && (selectedChapter || selectedIndexSource) && (
                                        <ThesisIndexDetail 
                                            chapter={selectedChapter}
                                            source={selectedIndexSource}
                                            articles={articles.filter(a => !a.isDeleted)}
                                            papers={papers.filter(p => !p.isDeleted)}
                                            publishedTheses={publishedTheses.filter(t => !t.isDeleted)}
                                            chapters={chapters.filter(c => !c.isDeleted)}
                                            onUpdateChapter={handleSaveChapter}
                                            onDeleteChapter={(id) => openDeleteConfirmation(chapters.find(c=>c.id===id)!, 'chapter')}
                                            onLinkSourceToChapter={handleLinkSourceToChapter}
                                            onUnlinkSourceFromChapter={handleUnlinkSourceFromChapter}
                                            onFindRelatedContent={handleFindRelatedContent}
                                            isFindingRelated={selectedChapter ? isFindingRelated === selectedChapter.id : false}
                                            onAnalyzeChapter={handleAnalyzeChapter}
                                            isAnalyzingChapter={isAnalyzingChapter}
                                        />
                                    )}
                                </>
                            )}
                            {activeSourceType === 'theses' && (
                                <>
                                    {currentView === 'LIST' && !selectedThesis && <Dashboard articles={articles} papers={papers} chapters={chapters} publishedTheses={publishedTheses} researchNotes={researchNotes} onAddNewArticle={handleAddNewArticleFromWelcome} onAddNewPaper={handleAddNewPaperFromWelcome} onAddNewChapter={handleAddNewChapterFromWelcome} onAddNewThesis={handleAddNewThesisFromWelcome} onAddNewNote={handleAddNewNoteFromWelcome} />}
                                    {currentView === 'DETAIL' && selectedThesis && <PublishedThesisDetail thesis={selectedThesis} chapters={chapters.filter(c => !c.isDeleted)} onEdit={() => {setCurrentView('FORM'); setEditingThesis(selectedThesis);}} onDelete={() => openDeleteConfirmation(selectedThesis, 'thesis')} onClose={handleOpenDashboard} />}
                                    {currentView === 'FORM' && <PublishedThesisForm thesis={editingThesis} articles={articles} papers={papers} onSave={handleSaveThesis} onCancel={() => {setCurrentView(editingThesis?.id ? 'DETAIL' : 'LIST'); setEditingThesis(null);}} />}
                                </>
                            )}
                            {activeSourceType === 'notes' && (
                                <>
                                    {currentView === 'LIST' && !selectedNote && <Dashboard articles={articles} papers={papers} chapters={chapters} publishedTheses={publishedTheses} researchNotes={researchNotes} onAddNewArticle={handleAddNewArticleFromWelcome} onAddNewPaper={handleAddNewPaperFromWelcome} onAddNewChapter={handleAddNewChapterFromWelcome} onAddNewThesis={handleAddNewThesisFromWelcome} onAddNewNote={handleAddNewNoteFromWelcome} />}
                                    {currentView === 'DETAIL' && selectedNote && <ResearchNoteDetail note={selectedNote} articles={articles} papers={papers} chapters={chapters} onClose={handleOpenDashboard} onEdit={() => {setCurrentView('FORM'); setEditingNote(selectedNote);}} onDelete={() => openDeleteConfirmation(selectedNote, 'note')} onUpdate={handleSaveNote} onSplitScreen={() => {}} />}
                                    {currentView === 'FORM' && <ResearchNoteForm note={editingNote} articles={articles} papers={papers} chapters={chapters} onSave={handleSaveNote} onCancel={() => {setCurrentView(editingNote?.id ? 'DETAIL' : 'LIST'); setEditingNote(null);}} />}
                                </>
                            )}
                        </>
                    )
                )}
                </div>
            </div>
        );
    };

    const handleAddNew = useCallback(() => {
        if (activeSourceType === 'chapters') {
            const newChapter: ThesisChapter = {
                id: crypto.randomUUID(),
                title: 'Nuevo Capítulo',
                content: '',
                status: 'Borrador',
                order: chapters.length + 1
            };
            setChapters(prev => [...prev, newChapter]);
            setSelectedIndexSource(null);
            setSelectedChapter(newChapter);
            setCurrentView('DETAIL');
            return;
        }

        setCurrentView('FORM');
        if (activeSourceType === 'articles') {
            setEditingArticle({});
            setSelectedArticle(null);
        } else if (activeSourceType === 'papers') {
            setEditingPaper({});
            setSelectedPaper(null);
        } else if (activeSourceType === 'theses') {
            setEditingThesis({});
            setSelectedThesis(null);
        }
    }, [activeSourceType, chapters.length, setChapters]);

    return (
        <div className="flex flex-col h-screen bg-[#fdfaf6] text-[#3d352a]">
            <Header
                activeSourceType={activeSourceType}
                onSwitchSourceType={handleSwitchSourceType}
                onAddNew={handleAddNew}
                onOpenPublicationManager={() => setIsPublicationManagerVisible(true)}
                onOpenResearchAssistant={() => setIsResearchAssistantVisible(true)}
                onOpenDashboard={handleOpenDashboard}
                onOpenCoverageAnalysis={handleAnalyzeCoverage}
                onOpenCrossAnalysisDashboard={() => setIsCrossAnalysisDashboardVisible(true)}
                onOpenDiachronicAnalysis={() => setIsDiachronicAnalysisVisible(true)}
                onOpenResearchQuestions={() => setIsResearchQuestionsVisible(true)}
                onOpenDebates={() => setIsDebatesVisible(true)}
                onOpenHistoriografia={() => setIsHistoriografiaVisible(true)}
                onOpenSentimentAnalysis={() => setIsSentimentAnalysisVisible(true)}
                onOpenKnowledgeGraph={() => setIsKnowledgeGraphVisible(true)}
                onOpenScrapingAnalytics={() => setIsScrapingAnalyticsVisible(true)}
                onOpenArchitect={() => setCurrentView('ARCHITECT')}
                onOpenTriageInbox={() => setIsTriageInboxVisible(true)}
                onOpenKanban={handleOpenKanban}
                quarantineCount={quarantineArticles.length}
                onOpenTrash={() => setIsTrashVisible(true)}
                onOpenSettings={() => setIsSettingsVisible(true)}
                articlesCount={articles.filter(a => !a.isDeleted && a.status !== 'quarantine' && a.status !== 'rejected').length}
                papersCount={papers.filter(p => !p.isDeleted).length}
                chaptersCount={chapters.filter(c => !c.isDeleted).length}
                thesesCount={publishedTheses.filter(t => !t.isDeleted).length}
                notesCount={researchNotes.filter(n => !n.isDeleted).length}
                onToggleNotes={() => setIsNotesSidebarOpen(prev => !prev)}
            />
            <main className="flex-grow overflow-hidden relative">
                {renderMainContent()}
                
                {/* RIGHT SIDEBAR: PERSISTENT NOTES (DRAWER) */}
                <div className={`absolute top-0 right-0 h-full w-[320px] lg:w-[380px] bg-[#f5f1eb] border-l-2 border-[#d1c7b8] shadow-2xl transform transition-transform duration-300 ease-in-out z-40 ${isNotesSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <NotesSidebar 
                        notes={researchNotes.filter(n => !n.isDeleted)}
                        articles={articles}
                        papers={papers}
                        chapters={chapters}
                        onSaveNote={handleSaveNote}
                        onDeleteNote={(id) => openDeleteConfirmation(researchNotes.find(n => n.id === id)!, 'note')}
                        onSynthesize={handleSynthesize}
                        view={sidebarView}
                        setView={setSidebarView}
                        selectedNote={sidebarSelectedNote}
                        setSelectedNote={setSidebarSelectedNote}
                        editingNote={sidebarEditingNote}
                        setEditingNote={setSidebarEditingNote}
                    />
                </div>
                
                {/* BACKDROP FOR DRAWER */}
                {isNotesSidebarOpen && (
                    <div 
                        className="absolute inset-0 bg-black/20 z-30 transition-opacity"
                        onClick={() => setIsNotesSidebarOpen(false)}
                    />
                )}
            </main>

            <button onClick={() => setIsWorkspaceVisible(true)} className="fixed bottom-20 right-5 bg-teal-600 text-white p-4 rounded-full shadow-lg hover:bg-teal-700 transition-transform hover:scale-110 z-40" title="Constructor de Argumentos">
                <DesktopComputerIcon className="w-8 h-8"/>
            </button>

            <button onClick={() => setIsChatOpen(prev => !prev)} className="fixed bottom-5 right-5 bg-purple-600 text-white p-4 rounded-full shadow-lg hover:bg-purple-700 transition-transform hover:scale-110 z-40">
                <ChatIcon className="w-8 h-8"/>
            </button>
            
            {/* Modals and Overlays */}
            <ChatAssistant isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} history={chatHistory} onSendMessage={handleSendMessage} isLoading={isChatLoading} />
            <FilterConsole isVisible={isFilterConsoleVisible} onClose={() => setIsFilterConsoleVisible(false)} options={filterOptions} filters={filters} onFilterChange={setFilters} />
            {isReportVisible && synthesisReport && <SynthesisReportView report={synthesisReport} onClose={() => setIsReportVisible(false)} />}
            {isPublicationManagerVisible && <PublicationManager publications={publications} articles={articles} onSave={handleSavePublication} onDelete={(id) => openDeleteConfirmation(publications.find(p=>p.id===id)!, 'publication')} onClose={() => setIsPublicationManagerVisible(false)} onAnalyzePublication={handleAnalyzePublication} publicationAnalysis={publicationAnalysis} onComparePublications={handleComparePublications} />}
            <TimelineView isVisible={isTimelineVisible} onClose={() => setIsTimelineVisible(false)} articles={filteredArticles} onSelectArticle={handleSelectArticle} />
            <SocialNetworkView isVisible={isSocialNetworkVisible} onClose={() => setIsSocialNetworkVisible(false)} articles={filteredArticles} />
            <StatsModal isVisible={isStatsModalVisible} onClose={() => setIsStatsModalVisible(false)} articles={filteredArticles} />
            <ResearchAssistantModal isVisible={isResearchAssistantVisible} onClose={() => setIsResearchAssistantVisible(false)} articles={articles} papers={papers} chapters={chapters} />
            <GeographicalMapView isVisible={isGeoMapVisible} onClose={() => setIsGeoMapVisible(false)} articles={filteredArticles} onSelectArticle={handleSelectArticle} />
            <GlossaryView isVisible={isGlossaryVisible} onClose={() => setIsGlossaryVisible(false)} articles={filteredArticles} />
            {isComparisonVisible && articlesToCompare && <ComparativeAnalysisModal articles={articlesToCompare} onClose={() => setIsComparisonVisible(false)} />}
            <CoverageAnalysisModal isVisible={isCoverageAnalysisVisible} onClose={() => setIsCoverageAnalysisVisible(false)} analysis={coverageAnalysisResult} isLoading={isAnalyzingCoverage} error={coverageAnalysisError} />
            {isCrossAnalysisDashboardVisible && <CrossAnalysisDashboard articles={articles} papers={papers} chapters={chapters} filterOptions={filterOptions} onClose={() => setIsCrossAnalysisDashboardVisible(false)} />}
            <BatchImportModal 
                isVisible={isBatchImportVisible} 
                onClose={() => setIsBatchImportVisible(false)} 
                publications={publications} 
                existingArticles={articles}
                onArticleCreated={handleArticleCreatedFromBatch} 
                onArticleUpdated={handleArticleUpdatedFromBatch}
                onCreatePublication={(name, ideology) => { 
                    const newPub = { id: crypto.randomUUID(), nombre: name, ideologia: ideology }; 
                    setPublications(p => [...p, newPub]); 
                    return newPub; 
                }} 
            />
            <ThematicEvolutionModal isVisible={isDiachronicAnalysisVisible} onClose={() => setIsDiachronicAnalysisVisible(false)} articles={articles} />
            <ResearchQuestionsModal isVisible={isResearchQuestionsVisible} onClose={() => setIsResearchQuestionsVisible(false)} articles={articles} papers={papers} />
            <HistoriographicalDebatesModal isVisible={isDebatesVisible} onClose={() => setIsDebatesVisible(false)} papers={papers.filter(p => !p.isDeleted)} />
            <HistoriografiaModal
                isVisible={isHistoriografiaVisible}
                onClose={() => setIsHistoriografiaVisible(false)}
                papers={papers.filter(p => !p.isDeleted)}
                theses={publishedTheses.filter(t => !t.isDeleted)}
                articles={articles.filter(a => !a.isDeleted)}
                onSelectArticle={(id) => {
                    const article = articles.find(a => a.id === id);
                    if (article) {
                        handleSelectArticle(article);
                        setIsHistoriografiaVisible(false);
                    }
                }}
            />
            <SentimentAnalysisModal isVisible={isSentimentAnalysisVisible} onClose={() => setIsSentimentAnalysisVisible(false)} articles={articles.filter(a => !a.isDeleted)} />
            <KnowledgeGraphModal isVisible={isKnowledgeGraphVisible} onClose={() => setIsKnowledgeGraphVisible(false)} articles={articles.filter(a => !a.isDeleted)} papers={papers.filter(p => !p.isDeleted)} chapters={chapters.filter(c => !c.isDeleted)} onSelectArticle={handleSelectArticle} onSelectPaper={handleSelectPaper} />
            <ScrapingAnalyticsModal isVisible={isScrapingAnalyticsVisible} onClose={() => setIsScrapingAnalyticsVisible(false)} articles={articles} />
            <TriageInboxModal isVisible={isTriageInboxVisible} onClose={() => setIsTriageInboxVisible(false)} quarantineArticles={quarantineArticles} onApprove={handleApproveQuarantine} onReject={handleRejectQuarantine} />
            <ConsensusModal
                isVisible={isConsensusModalVisible}
                onClose={() => setIsConsensusModalVisible(false)}
                results={consensusDissentResult}
                isLoading={isAnalyzingConsensus}
            />
            <MatrixModal
                isVisible={isMatrixModalVisible}
                onClose={() => setIsMatrixModalVisible(false)}
                results={historiographicalMatrixResult}
                isLoading={isGeneratingMatrix}
            />
            <SynthesisModal
                isVisible={isSynthesisModalVisible}
                onClose={() => setIsSynthesisModalVisible(false)}
                result={multiSourceSynthesisResult}
                isLoading={isSynthesizingMulti}
            />
            <SynthesisNotesModal
                isVisible={isSynthesisNotesModalVisible}
                onClose={() => setIsSynthesisNotesModalVisible(false)}
                result={synthesisNotesResult}
                isLoading={isSynthesizingNotes}
            />
            {isOCRCorrectionVisible && selectedArticle && (
                <OCRCorrectionView
                    article={selectedArticle}
                    onSave={(updatedArticle) => {
                        setArticles(prev => prev.map(a => a.id === updatedArticle.id ? updatedArticle : a));
                        setSelectedArticle(updatedArticle);
                    }}
                    onClose={() => setIsOCRCorrectionVisible(false)}
                />
            )}
            {isPubComparisonVisible && pubsToCompare && <PublicationComparisonModal isVisible={isPubComparisonVisible} onClose={() => setIsPubComparisonVisible(false)} publications={pubsToCompare} articles={articles} />}
            {itemToDelete && <ConfirmationModal onConfirm={handleConfirmDelete} onCancel={() => setItemToDelete(null)} />}
            <TrashModal
                isVisible={isTrashVisible}
                onClose={() => setIsTrashVisible(false)}
                items={{ articles, papers, chapters, publishedTheses, publications, researchNotes }}
                onRestore={handleRestoreItem}
                onDelete={handlePermanentlyDeleteItem}
            />
            <SettingsModal
                isVisible={isSettingsVisible}
                onClose={() => setIsSettingsVisible(false)}
                data={{ articles, papers, chapters, publishedTheses, publications, researchNotes }}
                onImport={handleImportData}
            />
            <WorkspaceView
                isVisible={isWorkspaceVisible}
                onClose={() => setIsWorkspaceVisible(false)}
                articles={articles}
                papers={papers}
                chapters={chapters}
                workspaceItems={workspaceItems}
                setWorkspaceItems={setWorkspaceItems}
                workspaceConnections={workspaceConnections}
                setWorkspaceConnections={setWorkspaceConnections}
                onSelectArticle={handleSelectArticle}
                onSelectPaper={handleSelectPaper}
            />
        </div>
    );
};

export default App;
