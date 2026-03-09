
import React from 'react';
import { Paper } from '../types';
import PaperListItem from './PaperListItem';
import { PlusIcon, NotebookIcon, DocumentReportIcon, CompareIcon, BeakerIcon } from './icons';

interface PaperListProps {
  papers: Paper[];
  onSelectPaper: (paper: Paper) => void;
  onDeletePaper: (id: string) => void;
  selectedPaper: Paper | null;
  onAddNew: () => void;
  selectedPaperIds: Set<string>;
  onTogglePaperSelection: (id: string) => void;
  onToggleAllPapers: () => void;
  onDeleteSelectedPapers: () => void;
  onGenerateConsensus: (ids: string[]) => void;
  onGenerateMatrix: (ids: string[]) => void;
  onSynthesize: (ids: string[]) => void;
  chapters: import('../types').ThesisChapter[];
}

const PaperList: React.FC<PaperListProps> = ({ 
  papers, 
  onSelectPaper, 
  onDeletePaper, 
  selectedPaper, 
  onAddNew,
  selectedPaperIds,
  onTogglePaperSelection,
  onToggleAllPapers,
  onDeleteSelectedPapers,
  onGenerateConsensus,
  onGenerateMatrix,
  onSynthesize,
  chapters
}) => {
  const exportToNotebookLM = () => {
    const selected = papers.filter(p => selectedPaperIds.has(p.id));
    if (selected.length === 0) {
        alert("Seleccione al menos un paper para exportar.");
        return;
    }

    let content = "FUENTE: HEMEROTECA HISTÓRICA AI - PAPERS\n";
    content += `Generado para NotebookLM - ${new Date().toLocaleDateString()}\n\n`;

    selected.forEach(paper => {
        content += "================================================================\n";
        content += `# TÍTULO: ${paper.title}\n`;
        content += `AUTORES: ${paper.authors.join(', ')}\n`;
        content += `AÑO: ${paper.publicationYear || '?'}\n`;
        content += `REVISTA: ${paper.journal || '?'}\n`;
        content += "================================================================\n\n";

        content += "## ABSTRACT\n";
        content += `${paper.abstract}\n\n`;

        content += "## ANÁLISIS IA\n";
        if (paper.aiSummary) content += `### Resumen:\n${paper.aiSummary}\n\n`;
        if (paper.aiKeyArguments) content += `### Argumentos Clave:\n${paper.aiKeyArguments.join('\n')}\n\n`;
        if (paper.aiMethodology) content += `### Metodología:\n${paper.aiMethodology}\n\n`;
        if (paper.aiContribution) content += `### Contribución:\n${paper.aiContribution}\n\n`;
        if (paper.aiHistoriographicalDebate) content += `### Debate Historiográfico:\n${paper.aiHistoriographicalDebate}\n\n`;
        if (paper.aiTheoreticalFramework) content += `### Marco Teórico:\n${paper.aiTheoreticalFramework}\n\n`;
        if (paper.aiSchoolOfThought) content += `### Escuela de Pensamiento:\n${paper.aiSchoolOfThought}\n\n`;
        
        if (paper.aiAuthorConcepts && paper.aiAuthorConcepts.length > 0) {
            content += "### Conceptos del Autor:\n";
            paper.aiAuthorConcepts.forEach(c => content += `- ${c.term}: ${c.definition}\n`);
            content += "\n";
        }

        if (paper.aiKeyThesisPoints && paper.aiKeyThesisPoints.length > 0) {
            content += "### Puntos Clave para la Tesis:\n";
            paper.aiKeyThesisPoints.forEach(p => content += `- ${p}\n`);
            content += "\n";
        }

        if (paper.notasAnalisis) {
             content += "## NOTAS DEL INVESTIGADOR\n";
             content += `${paper.notasAnalisis}\n\n`;
        }

        content += "\n\n";
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `export_papers_notebooklm_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#f5f1eb] border-r border-[#e9e3d9] flex flex-col h-full">
      <div className="p-3 border-b border-[#e9e3d9] flex justify-between items-center">
        <h2 className="text-lg font-bold text-[#3d352a]">Papers Científicos</h2>
        <button
          onClick={onAddNew}
          className="text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9] transition-colors duration-200"
          title="Añadir nuevo paper"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>
       {papers.length > 0 && (
        <div className="p-2 border-b border-[#e9e3d9] bg-[#e9e3d9] flex items-center justify-between h-[40px]">
            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    className="rounded text-[#8e7a60] focus:ring-[#7a6a51]"
                    checked={papers.length > 0 && selectedPaperIds.size === papers.length}
                    onChange={onToggleAllPapers}
                    title="Seleccionar todo"
                />
                <span className="text-xs font-semibold text-[#5a4e3e]">
                    {selectedPaperIds.size > 0 ? `${selectedPaperIds.size} seleccionado(s)` : ''}
                </span>
            </div>
            <div className="flex items-center space-x-1">
                {selectedPaperIds.size > 0 && (
                    <button
                        onClick={exportToNotebookLM}
                        className="px-2 py-1 border border-indigo-500 text-[11px] font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50 flex items-center"
                        title="Exportar selección para NotebookLM"
                    >
                        <NotebookIcon className="w-3.5 h-3.5 mr-1" />
                        NotebookLM
                    </button>
                )}
                {selectedPaperIds.size >= 2 && (
                    <>
                        <button
                            onClick={() => onGenerateConsensus(Array.from(selectedPaperIds))}
                            className="px-2 py-1 border border-amber-500 text-[11px] font-medium rounded-md text-amber-600 bg-white hover:bg-amber-50 flex items-center"
                            title="Analizar Consenso/Disenso"
                        >
                            <BeakerIcon className="w-3.5 h-3.5 mr-1" />
                            Consenso
                        </button>
                        <button
                            onClick={() => onGenerateMatrix(Array.from(selectedPaperIds))}
                            className="px-2 py-1 border border-teal-500 text-[11px] font-medium rounded-md text-teal-600 bg-white hover:bg-teal-50 flex items-center"
                            title="Matriz de Debates"
                        >
                            <CompareIcon className="w-3.5 h-3.5 mr-1" />
                            Matriz
                        </button>
                        <button
                            onClick={() => onSynthesize(Array.from(selectedPaperIds))}
                            className="px-2 py-1 border border-purple-500 text-[11px] font-medium rounded-md text-purple-600 bg-white hover:bg-purple-50 flex items-center"
                            title="Sintetizador Multi-fuente"
                        >
                            <DocumentReportIcon className="w-3.5 h-3.5 mr-1" />
                            Sintetizar
                        </button>
                    </>
                )}
                {selectedPaperIds.size > 0 && (
                    <button
                        onClick={onDeleteSelectedPapers}
                        className="px-2 py-1 border border-red-500 text-[11px] font-medium rounded-md text-red-600 bg-white hover:bg-red-50"
                    >
                        Borrar
                    </button>
                )}
            </div>
        </div>
       )}
      <div className="overflow-y-auto flex-grow">
        {papers.length > 0 ? (
          <ul>
            {papers.map((paper) => (
              <PaperListItem
                key={paper.id}
                paper={paper}
                onSelect={onSelectPaper}
                onDelete={onDeletePaper}
                isSelected={selectedPaper?.id === paper.id}
                onToggleSelection={onTogglePaperSelection}
                isMultiSelected={selectedPaperIds.has(paper.id)}
                chapters={chapters}
              />
            ))}
          </ul>
        ) : (
          <div className="p-4 text-center text-[#6f614e] italic text-sm">
            <p>No hay papers registrados.</p>
            <p>Haga clic en el botón '+' para añadir uno nuevo.</p>
          </div>
        )}
      </div>
      <footer className="p-2 border-t border-[#e9e3d9] bg-[#e9e3d9] text-xs text-center text-[#5a4e3e] flex-shrink-0">
        <strong>{papers.length}</strong> {papers.length === 1 ? 'paper' : 'papers'} en total
      </footer>
    </div>
  );
};

export default PaperList;
