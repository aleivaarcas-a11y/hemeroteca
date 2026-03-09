
export type GeneroAutoria = 'masculino' | 'femenino' | 'no_identificable' | 'colectivo' | 'pseudonimo' | 'seudónimo_femenino';
export type TipoArticulo = 'noticia' | 'cronica' | 'reportaje' | 'entrevista' | 'opinion' | 'articulo_fondo' | 'breve' | 'anuncio' | 'carta_director' | 'satira' | '';
export type RolProtagonista = 'deportista' | 'experto' | 'periodista' | 'organizador' | 'publico' | '';
export type PresenciaImagen = 'sin_imagen' | 'fotografia' | 'dibujo' | 'caricatura' | 'grafico' | '';
export type EncuadreFotografico = 'plano_general' | 'plano_medio' | 'primer_plano' | 'detalle' | 'accion' | 'pose' | '';

export interface Publication {
  id: string;
  nombre: string;
  lugarPublicacion?: string;
  ideologia?: string;
  audiencia?: string;
  notas?: string;
  isDeleted?: boolean;
}

export interface Autoria {
  nombre: string;
  genero: GeneroAutoria;
  notaAutoria?: string | null;
}

export interface Protagonista {
  nombre: string;
  rol: RolProtagonista;
  nacionalidad: string;
}

export interface BusquedaSugerida {
  terminoNormalizado: string;
  terminoEpocaOCR: string;
}

export interface ResearchQuestion {
  question: string;
  factors: string[];
}

export interface SynthesisReport {
  summary: string;
  themes: { theme: string; count: number }[];
  protagonists: string[];
  keyQuotes: string[];
  suggestedArguments: string[];
  includedArticles: { id: string; title: string }[];
}

export interface RelatedContent {
    sourceId: string;
    sourceType: 'article' | 'paper' | 'chapter' | 'thesis';
    title: string;
    justification: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  journal?: string;
  publicationYear?: string;
  pdfFile?: string; // base64 of the PDF file for storage/download
  
  // Extracted/Generated content
  abstract: string;
  keywords: string[];
  fullText?: string;

  // AI Analysis - Basic
  aiSummary?: string;
  aiKeyArguments?: string[];
  aiMethodology?: string;
  
  // AI Analysis - Advanced Historiographical
  aiContribution?: string;
  aiHistoriographicalDebate?: string;
  aiTheoreticalFramework?: string;
  aiPrimarySources?: string;
  aiFutureResearch?: string;
  
  // New: Advanced Literature Mapping
  aiBibliography?: { title: string; author: string; isEssential: boolean; reason: string }[];
  aiSchoolOfThought?: string;
  aiAuthorConcepts?: { term: string; definition: string }[];
  aiExtractedData?: { label: string; value: string }[];

  // AI Analysis - Critical for Thesis
  aiCriticalAnalysis?: string; // A critical analysis of the paper's strengths/weaknesses for the thesis.
  aiKeyThesisPoints?: string[]; // Key points/data from the paper directly relevant to the thesis.
  aiConnectionsToThesis?: string; // How this paper connects to the main themes of the thesis.

  // Linking
  linkedArticleIds?: string[];
  tags?: string[];
  notasAnalisis?: string;
  aiRelatedContent?: RelatedContent[];
  isDeleted?: boolean;
}

export type ChapterStatus = 'Borrador' | 'En revisión' | 'Completo';

export interface LinkedSource {
  id: string;
  justification: string;
}

export interface CitationSuggestion {
  textFromChapter: string;
  suggestedSourceId: string;
  suggestedSourceTitle: string;
  reason: string;
}

export interface AISuggestions {
  argumentSummary?: string;
  themesToExpand?: string[];
  criticalQuestions?: string[];
  suggestedSources?: string;
  structuralFeedback?: string;
  counterArguments?: string[];
  citationSuggestions?: CitationSuggestion[];
  gapsInEvidence?: string[];
  semanticConnections?: RelatedContent[];
  academicToneFeedback?: string;
  consensusDissent?: { topic: string; consensus: string; dissent: string }; // New for multi-paper analysis
}

export interface Footnote {
  id: string;
  index: number;
  content: string;
}

export interface ChapterFigure {
  id: string;
  title: string;
  caption: string;
  image: string; // base64
  sourceId?: string;
  sourceType?: 'article' | 'paper';
}

export interface ChapterVersion {
    date: string;
    content: string;
}

export interface ThesisChapter {
  id: string;
  title: string;
  content: string;
  status: ChapterStatus;
  
  // Hierarchy
  part?: string;
  block?: string;
  order?: number;

  // Linking
  linkedArticles?: LinkedSource[];
  linkedPapers?: LinkedSource[];
  linkedTheses?: LinkedSource[];

  // Structure
  outline?: { id: string; text: string; level: number }[];
  footnotes?: Footnote[];
  figures?: ChapterFigure[];

  // AI Analysis
  aiSuggestions?: AISuggestions;
  aiRelatedContent?: RelatedContent[];
  tags?: string[];
  versionHistory?: ChapterVersion[];
  researcherNotes?: string; // Internal notes for this chapter
  isDeleted?: boolean;
}

export interface PublishedThesis {
  id: string;
  title: string;
  author: string;
  publicationYear: string;
  pdfFile?: string;
  fullText?: string;

  // AI Analysis
  aiStructuralAnalysis?: string; // Chapter-by-chapter summary
  aiMethodologicalAnalysis?: string;
  aiHistoriographicalPositioning?: string;
  aiPrimarySources?: string;
  aiPrimarySourcesAnalysis?: string;
  aiCentralArgument?: string;
  aiInspirationForYourThesis?: string;

  tags?: string[];
  isDeleted?: boolean;
}

// FIX: Add WorkspaceItem and WorkspaceConnection types for the WorkspaceView component.
export interface WorkspaceItem {
  id: string;
  type: 'quote' | 'argument' | 'main_argument' | 'note' | 'image';
  title?: string;
  content: string;
  sourceId: string;
  sourceType: 'article' | 'paper' | 'none';
  x: number;
  y: number;
}

export interface WorkspaceConnection {
  from: string;
  to: string;
}


export interface AnalisisDeporteFemenino {
  tipoVestimenta?: string; // e.g., "Falda pantalón", "Bombachos", "Corsé"
  espacioPractica?: string; // e.g., "Público", "Club Privado", "Escolar"
  nivelCompetitividad?: string; // e.g., "Recreativo", "Exhibición", "Campeonato"
  argumentosFavorContra?: string; // e.g., "Maternidad", "Masculinización", "Salud"
  terminologiaEspecifica?: string; // e.g., "Marimacho", "Sportswoman", "Eva moderna"
  rolEspectador?: string; // e.g., "Mirada masculina", "Familiar"
  influenciaExtranjera?: string; // e.g., "Modelo inglés", "Modelo francés"
}

export interface Article {
  id: string;
  // Campos de Identificación
  titulo: string;
  subtitulo?: string;
  publicationId: string;
  fechaPublicacion: string; // YYYY-MM-DD
  fechaDescubrimiento?: string; // YYYY-MM-DD
  fechaIndexacion?: string; // YYYY-MM-DD
  pagina?: string;
  seccionPeriodico?: string;
  autoria: Autoria;
  
  // Nivel 1: Descriptivo
  tipoArticulo?: TipoArticulo;
  resumen: string;
  transcripcionCompleta?: string;
  deportes: string[];
  protagonistas: Protagonista[];
  tipoPractica: string[];
  lugarPractica: string[];

  // Nivel 2: Discursivo
  tonoDiscurso: string[];
  ejeAnalitico: string[];
  representacionCorporal: string[];
  lenguajeClave: string[];
  claseSocial: string[];
  palabrasClave?: string; 

  // Nivel 3: Visual/Material
  imagen?: string; // base64
  presenciaImagen?: PresenciaImagen;
  encuadreFotografico?: EncuadreFotografico;
  publicidadAdyacente?: string;

  // Campos del Investigador
  relevanciaTesis?: number; // 1-5
  citaClave?: string;
  notasAnalisis?: string; 
  busquedasSugeridas?: BusquedaSugerida[];
  tags?: string[];

  // Nivel 4: Análisis de Expertos IA
  analisisHistoriadorDeporte?: string;
  analisisHistoriadoraMujer?: string;
  analisisContextoHistorico?: string;

  // Nivel 5: Análisis Específico Deporte Femenino (s. XIX - XX)
  analisisDeporteFemenino?: AnalisisDeporteFemenino;

  // Nuevos campos de IA
  descripcionImagen?: string;
  contextoHistoricoBreve?: string;
  analisisComposicionVisual?: string;
  analisisSimbolicoImagen?: string;
  impactoEmocionalImagen?: string;

  // Pipeline de Ingesta Masiva (Python)
  status?: 'quarantine' | 'approved' | 'rejected';
  scrapingKeyword?: string;
  _csv_row_id?: string; // ID único opcional proveniente de scripts externos para control de duplicados

  // Análisis de Sentimiento
  sentiment?: 'positivo' | 'negativo' | 'neutro';
  sentimentScore?: number; // -1 to 1

  // Archivo PDF
  pdfFile?: string; // base64

  // Workflow Status for Kanban
  workflowStatus?: 'inbox' | 'reading' | 'analyzed' | 'cited';

  // Linking
  linkedPaperIds?: string[];
  aiRelatedContent?: RelatedContent[];
  isDeleted?: boolean;
}

export interface ResearchNote {
  id: string;
  title: string;
  content: string;
  date: string;
  
  // Linking
  sourceId?: string;
  sourceType?: 'article' | 'paper' | 'thesis' | 'chapter' | 'custom' | 'none';
  chapterId?: string;
  
  // Custom Citation
  customCitation?: {
    author: string;
    year: string;
    title: string;
    publication?: string;
  };
  
  tags: string[];
  
  // AI Suggestions
  aiIntegrationSuggestions?: string;
  aiSummary?: string;
  aiRelatedConnections?: string;
  
  isDeleted?: boolean;
}

// FIX: Export DeletableItem and DeletableItemType to be used across the application.
export type DeletableItem = Article | Paper | ThesisChapter | PublishedThesis | Publication | ResearchNote;
export type DeletableItemType = 'article' | 'paper' | 'chapter' | 'thesis' | 'publication' | 'note' | 'article-multiple' | 'paper-multiple' | 'chapter-multiple' | 'note-multiple';

export interface ArchitectDocument {
  id: string;
  file: File;
  name: string;
  type: 'primary' | 'secondary';
  text: string;
  summary?: string;
  status: 'pending' | 'extracting' | 'extracted' | 'summarizing' | 'ready' | 'error';
}

export interface ArchitectAnalysis {
  id: string;
  date: string;
  topic: string;
  outputType: string;
  documents: { name: string; type: 'primary' | 'secondary' }[];
  result: string;
}
