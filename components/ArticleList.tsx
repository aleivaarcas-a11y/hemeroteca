
import React from 'react';
import { Article, Publication } from '../types';
import ArticleListItem from './ArticleListItem';
import { PlusIcon, DownloadIcon, FilterIcon, DocumentReportIcon, TimelineIcon, UsersIcon, ChartBarIcon, CompareIcon, MapIcon, TagIcon, UploadIcon, BeakerIcon, XIcon, NotebookIcon } from './icons';

interface ArticleListProps {
  articles: Article[];
  filteredArticles: Article[];
  publicationMap: Map<string, Publication>;
  onSelectArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
  selectedArticle: Article | null;
  onAddNew: () => void;
  onOpenBatchImport: () => void;
  onOpenConsole: () => void;
  onOpenTimeline: () => void;
  onOpenSocialNetwork: () => void;
  onOpenStats: () => void;
  onOpenGeoMap: () => void;
  onOpenGlossary: () => void;
  activeFilterCount: number;
  onGenerateReport: () => void;
  filteredArticleCount: number;
  selectedArticleIds: Set<string>;
  onToggleArticleSelection: (id: string) => void;
  onToggleAllArticles: () => void;
  onDeleteSelectedArticles: () => void;
  onCompareSelectedArticles: () => void;
  onSemanticSearch: (query: string) => void;
  isSemanticSearching: boolean;
  hasSemanticResults: boolean;
  onClearSemanticSearch: () => void;
  filters: any;
  onFilterChange: React.Dispatch<React.SetStateAction<any>>;
  publications: Publication[];
  claseSocialOptions: string[];
  chapters: import('../types').ThesisChapter[];
}

const ArticleList: React.FC<ArticleListProps> = ({ 
  articles, 
  filteredArticles, 
  publicationMap, 
  onSelectArticle, 
  onDeleteArticle, 
  selectedArticle, 
  onAddNew, 
  onOpenBatchImport,
  onOpenConsole, 
  onOpenTimeline, 
  onOpenSocialNetwork, 
  onOpenStats,
  onOpenGeoMap,
  onOpenGlossary,
  activeFilterCount, 
  onGenerateReport, 
  filteredArticleCount,
  selectedArticleIds,
  onToggleArticleSelection,
  onToggleAllArticles,
  onDeleteSelectedArticles,
  onCompareSelectedArticles,
  onSemanticSearch,
  isSemanticSearching,
  hasSemanticResults,
  onClearSemanticSearch,
  filters,
  onFilterChange,
  publications,
  claseSocialOptions,
  chapters
}) => {
  const [semanticQuery, setSemanticQuery] = React.useState('');
  const [sortBy, setSortBy] = React.useState<'date' | 'title'>('date');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 20;

  const sortedArticles = React.useMemo(() => {
    return [...filteredArticles].sort((a, b) => {
      if (sortBy === 'date') {
        const dateA = new Date(a.fechaPublicacion).getTime();
        const dateB = new Date(b.fechaPublicacion).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      } else {
        return sortOrder === 'asc' 
          ? a.titulo.localeCompare(b.titulo) 
          : b.titulo.localeCompare(a.titulo);
      }
    });
  }, [filteredArticles, sortBy, sortOrder]);

  const totalPages = Math.ceil(sortedArticles.length / itemsPerPage);
  const paginatedArticles = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedArticles.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedArticles, currentPage]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [filteredArticles]);
  const handleFilterInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onFilterChange((prev: any) => ({ ...prev, [name]: value }));
  };

  const exportToNotebookLM = () => {
    const selected = articles.filter(a => selectedArticleIds.has(a.id));
    if (selected.length === 0) {
        alert("Seleccione al menos un artículo para exportar.");
        return;
    }

    let content = "FUENTE: HEMEROTECA HISTÓRICA AI\n";
    content += `Generado para NotebookLM - ${new Date().toLocaleDateString()}\n\n`;

    selected.forEach(article => {
        const pubName = publicationMap.get(article.publicationId)?.nombre || 'Desconocida';
        content += "================================================================\n";
        content += `# TÍTULO: ${article.titulo}\n`;
        content += `FECHA: ${article.fechaPublicacion}\n`;
        content += `PUBLICACIÓN: ${pubName}\n`;
        content += `AUTORÍA: ${article.autoria?.nombre || 'No firmado'} (${article.autoria?.genero || '?'})\n`;
        content += "================================================================\n\n";

        if (article.resumen) {
            content += "## RESUMEN\n";
            content += `${article.resumen}\n\n`;
        }

        if (article.transcripcionCompleta) {
            content += "## TRANSCRIPCIÓN COMPLETA\n";
            content += `${article.transcripcionCompleta}\n\n`;
        } else if (article.descripcionImagen) {
             content += "## DESCRIPCIÓN DE IMAGEN (IA)\n";
             content += `${article.descripcionImagen}\n\n`;
        }

        content += "## ANÁLISIS IA\n";
        if (article.contextoHistoricoBreve) content += `### Contexto Histórico:\n${article.contextoHistoricoBreve}\n\n`;
        if (article.analisisSimbolicoImagen) content += `### Análisis Simbólico:\n${article.analisisSimbolicoImagen}\n\n`;
        if (article.analisisHistoriadorDeporte) content += `### Análisis Historiador Deporte:\n${article.analisisHistoriadorDeporte}\n\n`;
        if (article.analisisHistoriadoraMujer) content += `### Análisis Historiadora Mujer:\n${article.analisisHistoriadoraMujer}\n\n`;
        if (article.analisisContextoHistorico) content += `### Análisis Contexto Histórico:\n${article.analisisContextoHistorico}\n\n`;

        if (article.notasAnalisis) {
             content += "## NOTAS DEL INVESTIGADOR\n";
             content += `${article.notasAnalisis}\n\n`;
        }
        
        if (article.citaClave) {
             content += "## CITA CLAVE\n";
             content += `"${article.citaClave}"\n\n`;
        }

        content += "\n\n";
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `export_notebooklm_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToCSV = () => {
    if (filteredArticles.length === 0) {
        alert("No hay artículos para exportar.");
        return;
    }

    const headers = Object.keys(filteredArticles[0]).filter(key => key !== 'imagen');
    const csvRows = [headers.join(',')];

    for (const article of filteredArticles) {
        const values = headers.map(header => {
            let value = (article as any)[header];
            if (header === 'publicationId') {
                value = publicationMap.get(value)?.nombre || value;
            }
            if (typeof value === 'object' && value !== null) {
                value = JSON.stringify(value).replace(/"/g, '""');
            } else {
                 value = value || '';
            }
            const escaped = ('' + value).replace(/"/g, '""');
            return `"${escaped}"`;
        });
        csvRows.push(values.join(','));
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'hemeroteca_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#f5f1eb] border-r border-[#e9e3d9] flex flex-col h-full">
      <div className="p-3 border-b border-[#e9e3d9] flex justify-between items-center flex-wrap gap-y-2">
        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-bold text-[#3d352a]">Prensa Histórica</h2>
          <button
            onClick={onAddNew}
            className="text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Añadir nuevo artículo"
          >
            <PlusIcon className="w-4 h-4" />
          </button>
           <button
            onClick={onOpenBatchImport}
            className="text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Importación por Lotes"
          >
            <UploadIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center space-x-1">
           <button
            onClick={onOpenStats}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Ver Estadísticas"
          >
            <ChartBarIcon className="w-4 h-4" />
          </button>
           <button
            onClick={onOpenGlossary}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Glosario de Búsqueda"
          >
            <TagIcon className="w-4 h-4" />
          </button>
           <button
            onClick={onOpenGeoMap}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Ver Mapa Geográfico"
          >
            <MapIcon className="w-4 h-4" />
          </button>
           <button
            onClick={onOpenTimeline}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Ver Línea de Tiempo"
          >
            <TimelineIcon className="w-4 h-4" />
          </button>
           <button
            onClick={onOpenSocialNetwork}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Análisis de Redes Sociales"
          >
            <UsersIcon className="w-4 h-4" />
          </button>
           <button
            onClick={exportToCSV}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
            title="Exportar a CSV"
          >
            <DownloadIcon className="w-4 h-4" />
          </button>
           <button
            onClick={onOpenConsole}
            className="text-[#5a4e3e] p-1.5 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200 relative"
            title="Abrir consola de filtros"
          >
            <FilterIcon className="w-4 h-4" />
            {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                    {activeFilterCount}
                </span>
            )}
          </button>
        </div>
      </div>
       {articles.length > 0 && (
        <div className="p-3 border-b border-[#e9e3d9] bg-white space-y-2">
            <div className="flex flex-col md:flex-row gap-2">
                <div className="flex-grow relative">
                    <input
                        type="text"
                        name="searchTerm"
                        placeholder="Buscar por palabras clave..."
                        value={filters.searchTerm}
                        onChange={handleFilterInputChange}
                        className="w-full pl-8 pr-3 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-md text-xs focus:ring-1 focus:ring-[#8e7a60] focus:border-transparent outline-none transition-all"
                    />
                    <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>
                </div>
            <div className="flex gap-2">
                <div className="relative flex-grow md:flex-grow-0">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'date' | 'title')}
                        className="w-full md:w-32 pl-2 pr-6 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-md text-xs focus:ring-1 focus:ring-[#8e7a60] outline-none appearance-none"
                    >
                        <option value="date">Fecha</option>
                        <option value="title">Título</option>
                    </select>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
                <div className="relative flex-grow md:flex-grow-0">
                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                        className="w-full md:w-24 pl-2 pr-6 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-md text-xs focus:ring-1 focus:ring-[#8e7a60] outline-none appearance-none"
                    >
                        <option value="desc">Desc</option>
                        <option value="asc">Asc</option>
                    </select>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
            </div>
            <div className="flex gap-2">
                <div className="relative flex-grow md:flex-grow-0">
                    <select
                        name="publicationId"
                        value={filters.publicationId[0] || ''}
                        onChange={(e) => onFilterChange((prev: any) => ({ ...prev, publicationId: e.target.value ? [e.target.value] : [] }))}
                        className="w-full md:w-40 pl-2 pr-6 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-md text-xs focus:ring-1 focus:ring-[#8e7a60] outline-none appearance-none"
                    >
                        <option value="">Todas las Publicaciones</option>
                        {publications.map(pub => (
                            <option key={pub.id} value={pub.id}>{pub.nombre}</option>
                        ))}
                    </select>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
                <div className="relative flex-grow md:flex-grow-0">
                    <select
                        name="claseSocial"
                        value={filters.claseSocial[0] || ''}
                        onChange={(e) => onFilterChange((prev: any) => ({ ...prev, claseSocial: e.target.value ? [e.target.value] : [] }))}
                        className="w-full md:w-36 pl-2 pr-6 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-md text-xs focus:ring-1 focus:ring-[#8e7a60] outline-none appearance-none"
                    >
                        <option value="">Clase Social</option>
                        {claseSocialOptions.map(clase => (
                            <option key={clase} value={clase}>{clase}</option>
                        ))}
                    </select>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
            </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] font-bold text-[#5a4e3e] uppercase">Desde:</span>
                    <input
                        type="date"
                        name="startDate"
                        value={filters.startDate}
                        onChange={handleFilterInputChange}
                        className="text-xs border-[#d1c7b8] rounded-md focus:ring-[#8e7a60] bg-[#fdfaf6] py-1 px-2"
                    />
                </div>
                <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] font-bold text-[#5a4e3e] uppercase">Hasta:</span>
                    <input
                        type="date"
                        name="endDate"
                        value={filters.endDate}
                        onChange={handleFilterInputChange}
                        className="text-xs border-[#d1c7b8] rounded-md focus:ring-[#8e7a60] bg-[#fdfaf6] py-1 px-2"
                    />
                </div>
                {(filters.searchTerm || filters.publicationId.length > 0 || filters.claseSocial.length > 0 || filters.startDate || filters.endDate) && (
                    <button 
                        onClick={() => onFilterChange((prev: any) => ({ ...prev, searchTerm: '', publicationId: [], claseSocial: [], startDate: '', endDate: '' }))}
                        className="text-[10px] text-red-600 hover:underline font-medium"
                    >
                        Limpiar búsqueda
                    </button>
                )}
            </div>
        </div>
       )}
       {articles.length > 0 && (
        <div className="p-2 border-b border-[#e9e3d9] bg-[#e9e3d9] flex items-center justify-between h-[40px]">
            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    className="rounded text-[#8e7a60] focus:ring-[#7a6a51]"
                    checked={filteredArticles.length > 0 && selectedArticleIds.size === filteredArticles.length}
                    onChange={onToggleAllArticles}
                    title="Seleccionar todo"
                />
                <span className="text-xs font-semibold text-[#5a4e3e]">
                    {selectedArticleIds.size > 0 ? `${selectedArticleIds.size} seleccionado(s)` : ''}
                </span>
            </div>
            <div className="flex items-center space-x-1">
                {selectedArticleIds.size > 0 && (
                    <button
                        onClick={exportToNotebookLM}
                        className="px-2 py-1 border border-indigo-500 text-[11px] font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50 flex items-center"
                        title="Exportar selección para NotebookLM"
                    >
                        <NotebookIcon className="w-3.5 h-3.5 mr-1" />
                        NotebookLM
                    </button>
                )}
                {selectedArticleIds.size === 2 && (
                    <button
                        onClick={onCompareSelectedArticles}
                        className="px-2 py-1 border border-teal-500 text-[11px] font-medium rounded-md text-teal-600 bg-white hover:bg-teal-50 flex items-center"
                    >
                        <CompareIcon className="w-3.5 h-3.5 mr-1" />
                        Comparar
                    </button>
                )}
                {selectedArticleIds.size > 0 && (
                    <button
                        onClick={onDeleteSelectedArticles}
                        className="px-2 py-1 border border-red-500 text-[11px] font-medium rounded-md text-red-600 bg-white hover:bg-red-50"
                    >
                        Borrar
                    </button>
                )}
            </div>
        </div>
       )}
      <div className="p-3 border-b border-[#e9e3d9] bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Búsqueda Semántica (IA)..."
            className="w-full pl-8 pr-20 py-1.5 bg-[#fdfaf6] border border-[#d1c7b8] rounded-md text-xs focus:ring-1 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            value={semanticQuery}
            onChange={(e) => setSemanticQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSemanticSearch(semanticQuery)}
          />
          <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-indigo-500">
            <BeakerIcon className="w-3.5 h-3.5" />
          </div>
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center space-x-1">
            {hasSemanticResults && (
              <button 
                onClick={() => { setSemanticQuery(''); onClearSemanticSearch(); }}
                className="p-1 text-red-500 hover:bg-red-50 rounded"
                title="Limpiar resultados semánticos"
              >
                <XIcon className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => onSemanticSearch(semanticQuery)}
              disabled={isSemanticSearching}
              className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${isSemanticSearching ? 'bg-gray-200 text-gray-400' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
            >
              {isSemanticSearching ? 'Buscando...' : 'IA Search'}
            </button>
          </div>
        </div>
        {hasSemanticResults && (
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider">Resultados Semánticos Activos</span>
            <button onClick={onClearSemanticSearch} className="text-[9px] text-gray-500 hover:underline">Volver a filtros normales</button>
          </div>
        )}
      </div>

      <div className="p-3 border-b border-[#e9e3d9] bg-white/50">
        <button
          onClick={onGenerateReport}
          disabled={filteredArticles.length === 0}
          className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-bold rounded-lg shadow-sm text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.99]"
          title="Generar un informe de síntesis a partir de los artículos filtrados"
        >
          <DocumentReportIcon className="w-4 h-4 mr-2"/>
          Generar Informe ({filteredArticles.length})
        </button>
      </div>

      <div className="overflow-y-auto flex-grow">
        {paginatedArticles.length > 0 ? (
          <>
            <ul>
              {paginatedArticles.map((article) => (
                <ArticleListItem
                  key={article.id}
                  article={article}
                  publicationName={publicationMap.get(article.publicationId)?.nombre || 'Publicación desconocida'}
                  onSelect={onSelectArticle}
                  onDelete={onDeleteArticle}
                  isSelected={selectedArticle?.id === article.id}
                  onToggleSelection={onToggleArticleSelection}
                  isMultiSelected={selectedArticleIds.has(article.id)}
                  chapters={chapters}
                />
              ))}
            </ul>
            {totalPages > 1 && (
              <div className="p-4 flex justify-center items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 bg-white border border-[#d1c7b8] rounded text-xs disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="text-xs text-[#5a4e3e]">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 bg-white border border-[#d1c7b8] rounded text-xs disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="p-4 text-center text-[#6f614e] italic text-sm">
            {articles.length > 0 ? (
                 <p>No se encontraron artículos que coincidan con los filtros.</p>
            ) : (
                <>
                    <p>No hay artículos registrados.</p>
                    <p>Haga clic en el botón '+' junto al título para añadir uno nuevo.</p>
                </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticleList;