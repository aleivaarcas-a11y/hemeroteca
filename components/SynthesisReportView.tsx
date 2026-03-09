import React, { useCallback } from 'react';
import { SynthesisReport } from '../types';
import { SparklesIcon, DocumentReportIcon, DownloadIcon } from './icons';
import { reportToObsidian, downloadObsidianNote } from '../utils/obsidianUtils';

interface SynthesisReportViewProps {
  report: SynthesisReport;
  onClose: () => void;
}

const ReportSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h3 className="text-xl font-semibold text-[#5a4e3e] border-b border-[#d1c7b8] pb-2 mb-3 flex items-center">
            <SparklesIcon className="w-5 h-5 mr-2 text-teal-600" />
            {title}
        </h3>
        <div className="prose prose-sm max-w-none text-[#3d352a] leading-relaxed">
            {children}
        </div>
    </div>
);

const SynthesisReportView: React.FC<SynthesisReportViewProps> = ({ report, onClose }) => {

    const copyToClipboard = useCallback(() => {
        let textToCopy = `INFORME DE SÍNTESIS\n=======================\n\n`;
        textToCopy += `RESUMEN EJECUTIVO\n------------------\n${report.summary}\n\n`;
        
        textToCopy += `ANÁLISIS TEMÁTICO\n------------------\n`;
        report.themes.forEach(theme => {
            textToCopy += `- ${theme.theme} (Menciones: ${theme.count})\n`;
        });
        textToCopy += `\n`;

        textToCopy += `PROTAGONISTAS RELEVANTES\n-------------------------\n`;
        textToCopy += report.protagonists.join(', ') + `\n\n`;

        textToCopy += `EVIDENCIA TEXTUAL SUGERIDA (CITAS CLAVE)\n----------------------------------------\n`;
        report.keyQuotes.forEach(quote => {
            textToCopy += `- "${quote}"\n`;
        });
        textToCopy += `\n`;

        textToCopy += `POSIBLES LÍNEAS ARGUMENTALES\n-----------------------------\n`;
        report.suggestedArguments.forEach(arg => {
            textToCopy += `- ${arg}\n`;
        });
        textToCopy += `\n`;

        textToCopy += `FUENTES INCLUIDAS EN ESTE ANÁLISIS\n--------------------------------------\n`;
        report.includedArticles.forEach(article => {
            textToCopy += `- (ID: ${article.id}) ${article.title}\n`;
        });

        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('Informe copiado al portapapeles.');
        }, (err) => {
            console.error('Could not copy text: ', err);
            alert('No se pudo copiar el informe.');
        });
    }, [report]);

    const handleExportToObsidian = useCallback(() => {
        const markdown = reportToObsidian(report);
        downloadObsidianNote(markdown, `Informe_Sintesis_${new Date().toISOString().split('T')[0]}`);
    }, [report]);

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#fdfaf6] w-full max-w-4xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
                <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                    <div className="flex items-center">
                       <DocumentReportIcon className="w-7 h-7 text-[#5a4e3e]" />
                       <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Informe de Síntesis</h2>
                    </div>
                    <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </header>
                
                <main className="flex-grow p-6 lg:p-8 overflow-y-auto space-y-8">
                    <ReportSection title="Resumen Ejecutivo">
                        <p>{report.summary}</p>
                    </ReportSection>

                    <ReportSection title="Análisis Temático">
                        <ul className="list-disc pl-5">
                            {report.themes.map((theme, index) => (
                                <li key={index}>
                                    <strong>{theme.theme}:</strong> {theme.count} {theme.count > 1 ? 'menciones' : 'mención'}
                                </li>
                            ))}
                        </ul>
                    </ReportSection>

                     <ReportSection title="Protagonistas Relevantes">
                        <div className="flex flex-wrap gap-2">
                           {report.protagonists.map((name, index) => (
                             <span key={index} className="bg-[#e9e3d9] text-[#5a4e3e] text-sm font-medium px-3 py-1 rounded-full">{name}</span>
                           ))}
                        </div>
                    </ReportSection>

                     <ReportSection title="Evidencia Textual Sugerida (Citas Clave)">
                        <div className="space-y-4">
                            {report.keyQuotes.map((quote, index) => (
                                <blockquote key={index} className="border-l-4 border-[#8e7a60] pl-4 italic text-[#3d352a]">"{quote}"</blockquote>
                            ))}
                        </div>
                    </ReportSection>

                    <ReportSection title="Posibles Líneas Argumentales">
                        <ul className="list-disc pl-5 space-y-2">
                           {report.suggestedArguments.map((arg, index) => (
                                <li key={index}>{arg}</li>
                           ))}
                        </ul>
                    </ReportSection>
                     
                    <ReportSection title="Fuentes Incluidas en este Análisis">
                        <ul className="text-xs list-disc pl-5">
                            {report.includedArticles.map(article => (
                                <li key={article.id}>({article.id}) - {article.title}</li>
                            ))}
                        </ul>
                    </ReportSection>
                </main>

                <footer className="p-4 border-t-2 border-[#d1c7b8] flex-shrink-0 flex gap-3">
                     <button 
                        onClick={copyToClipboard} 
                        className="flex-1 text-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#8e7a60] hover:bg-[#7a6a51]"
                     >
                        Copiar Informe
                    </button>
                    <button 
                        onClick={handleExportToObsidian} 
                        className="flex-1 flex items-center justify-center py-2 px-4 border border-[#8e7a60] rounded-md shadow-sm text-sm font-medium text-[#8e7a60] bg-white hover:bg-[#fdfaf6]"
                    >
                        <DownloadIcon className="w-4 h-4 mr-2" />
                        Exportar a Obsidian
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default SynthesisReportView;
