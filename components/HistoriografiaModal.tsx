import React, { useState, useCallback } from 'react';
import { Paper, PublishedThesis, Article } from '../types';
import { generateHistoriographyAnalysis, generateHistoriographyWithCorpus } from '../services/geminiService';

// ============================================================
// TIPOS INTERNOS
// ============================================================

interface CampoHistoriografico {
  nombre: string;
  descripcion: string;
  autoresClave: string[];
  debatesAbiertos: string[];
  consensos: string[];
  huecoQueRellenaLaTesis: string;
  cobertura: 'alta' | 'media' | 'baja';
  originalidad: 'transitado' | 'moderado' | 'virgen';
  fuentesRelacionadas: string[];
}

interface MarcoMetodologico {
  metodosDetectados: { metodo: string; frecuencia: number; fuentes: string[] }[];
  coherenciaConCorpus: string;
  tensionesMetodologicas: string[];
  justificacionSugerida: string;
  huecosSinCubrir: string[];
}

interface PosicionamientoArgumentativo {
  debatesClave: { debate: string; posicionAutores: string; huecoParaTesis: string }[];
  tensionesNoResueltas: string[];
  originalidadGlobal: string;
}

interface MarcoTeoricoAusente {
  marcoTeorico: string;
  autoresCanonicos: string[];
  campoAplicacion: string;
  relevanciaParaTesis: string;
  ausenciaImpacto: string;
  obraFundamental: string;
}

interface LineaTeoricaPorCampo {
  campo: string;
  corrientesPresentes: string[];
  corrientesAusentes: string[];
  recomendacionPrioritaria: string;
}

interface RecomendacionBibliografica {
  tipo: 'marco_teorico' | 'obra_empirica' | 'metodologia' | 'fuente_comparada';
  referencia: string;
  campoHistoriografico: string;
  justificacion: string;
  urgencia: 'alta' | 'media' | 'baja';
  disponibilidad: string;
}

interface EvidenciaEmpirica {
  marcoTeorico: string;
  articulosQueLoIlustran: {
    id: string;
    titulo: string;
    fechaPublicacion: string;
    publicacion: string;
    citaClave: string;
    relevancia: string;
  }[];
  totalArticulos: number;
  periodoConcentracion: string;
  publicacionesPrincipales: string[];
}

interface LagunaTeorica {
  patronEmpírico: string;
  corrienteHistoriograficaQueEncaja: string;
  autoresCanonicos: string[];
  ausenciaEnBibliografia: string;
  articulosEjemplo: string[];
  impactoEnTesis: string;
}

interface ResultadoHistoriografia {
  camposHistoriograficos: CampoHistoriografico[];
  estadoDeLaCuestion: {
    textoAcademico: string;
    bloquesEstructurados: { campo: string; contenido: string; bullets: string[] }[];
  };
  marcoMetodologico: MarcoMetodologico;
  posicionamiento: PosicionamientoArgumentativo;
  marcosTeoricosAusentes: MarcoTeoricoAusente[];
  lineasTeoricasPorCampo: LineaTeoricaPorCampo[];
  recomendacionesBibliograficas: RecomendacionBibliografica[];
  fechaGeneracion: string;
  evidenciaEmpirica?: EvidenciaEmpirica[];
  lagunasTeoricasDesdeCorpus?: LagunaTeorica[];
}

// ============================================================
// PROPS
// ============================================================

interface HistoriografiaModalProps {
  isVisible: boolean;
  onClose: () => void;
  papers: Paper[];
  theses: PublishedThesis[];
  articles?: Article[];
  onSelectArticle?: (id: string) => void;
}

// ============================================================
// SUBCOMPONENTES
// ============================================================

const OriginalidadBadge: React.FC<{ nivel: 'transitado' | 'moderado' | 'virgen' }> = ({ nivel }) => {
  const config = {
    transitado: { color: 'bg-red-100 text-red-700 border-red-200', label: '🔴 Territorio transitado' },
    moderado:   { color: 'bg-amber-100 text-amber-700 border-amber-200', label: '🟡 Moderadamente explorado' },
    virgen:     { color: 'bg-green-100 text-green-700 border-green-200', label: '🟢 Territorio virgen' },
  };
  const { color, label } = config[nivel];
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${color}`}>{label}</span>;
};

const CoberturaBadge: React.FC<{ nivel: 'alta' | 'media' | 'baja' }> = ({ nivel }) => {
  const config = {
    alta:  { color: 'bg-teal-100 text-teal-700', label: 'Cobertura alta' },
    media: { color: 'bg-blue-100 text-blue-700', label: 'Cobertura media' },
    baja:  { color: 'bg-gray-100 text-gray-600', label: 'Cobertura baja' },
  };
  const { color, label } = config[nivel];
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>{label}</span>;
};

const LoadingState: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-24 text-[#6f614e]">
    <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-6" />
    <p className="text-lg font-medium text-[#3d352a]">Construyendo el marco historiográfico...</p>
    <p className="text-sm mt-2 max-w-sm text-center">
      Esto puede tardar unos minutos. La IA está leyendo todas tus fuentes y comparándolas con el estado del campo.
    </p>
  </div>
);

const EmptyState: React.FC<{ papersCount: number; thesesCount: number }> = ({ papersCount, thesesCount }) => (
  <div className="flex flex-col items-center justify-center py-24 text-[#6f614e]">
    <span className="text-6xl mb-4">📚</span>
    <h3 className="text-xl font-semibold text-[#3d352a] mb-2">Sin fuentes suficientes</h3>
    <p className="text-sm text-center max-w-md">
      Necesitas al menos <strong>1 paper académico o 1 tesis publicada</strong> para construir el estado de la cuestión.
    </p>
    <div className="mt-4 flex gap-6 text-sm">
      <span className={papersCount > 0 ? 'text-green-600' : 'text-red-500'}>
        {papersCount > 0 ? '✓' : '✗'} {papersCount} papers
      </span>
      <span className={thesesCount > 0 ? 'text-green-600' : 'text-red-500'}>
        {thesesCount > 0 ? '✓' : '✗'} {thesesCount} tesis
      </span>
    </div>
  </div>
);

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

const HistoriografiaModal: React.FC<HistoriografiaModalProps> = ({
  isVisible,
  onClose,
  papers,
  theses,
  articles = [],
  onSelectArticle,
}) => {
  const [resultado, setResultado] = useState<ResultadoHistoriografia | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'campos' | 'estado' | 'metodologia' | 'posicionamiento' | 'evidencia'>('campos');
  const [vistaEstado, setVistaEstado] = useState<'academica' | 'trabajo'>('academica');
  const [expandedCampo, setExpandedCampo] = useState<string | null>(null);
  const [copiadoId, setCopiadoId] = useState<string | null>(null);

  const papersValidos = papers.filter(p => !p.isDeleted && (p.aiSummary || p.abstract));
  const thesesValidas = theses.filter(t => !t.isDeleted && t.aiCentralArgument);
  const articlesValidos = articles.filter(a => !a.isDeleted && a.status !== 'quarantine' && a.status !== 'rejected');
  const tieneFuentes = papersValidos.length > 0 || thesesValidas.length > 0;

  const copiar = useCallback((texto: string, id: string) => {
    navigator.clipboard.writeText(texto);
    setCopiadoId(id);
    setTimeout(() => setCopiadoId(null), 2000);
  }, []);

  const generarHistoriografia = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setResultado(null);

    const contextoFuentes = {
      papers: papersValidos.map(p => ({
        titulo: p.title,
        autores: p.authors?.join(', ') || 'Desconocido',
        año: p.publicationYear || 's.f.',
        resumen: p.aiSummary || p.abstract || '',
        argumentosClave: p.aiKeyArguments || [],
        metodologia: p.aiMethodology || '',
        marcoTeorico: p.aiTheoreticalFramework || '',
        debatesHistoriograficos: p.aiHistoriographicalDebate || '',
        contribucion: p.aiContribution || '',
        keywords: p.keywords || [],
      })),
      tesis: thesesValidas.map(t => ({
        titulo: t.title,
        autor: t.author,
        año: t.publicationYear || 's.f.',
        argumentoCentral: t.aiCentralArgument || '',
        analisisEstructural: t.aiStructuralAnalysis || '',
        metodologia: t.aiMethodologicalAnalysis || '',
        posicionamientoHistoriografico: t.aiHistoriographicalPositioning || '',
        fuentesPrimarias: t.aiPrimarySources || '',
      })),
    };

    try {
      const parsed = await generateHistoriographyAnalysis(contextoFuentes);
      setResultado(parsed);
      setActiveTab('campos');
    } catch (err: any) {
      console.error('Error generando historiografía:', err);
      setError(`Error al generar el análisis: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [papersValidos, thesesValidas]);

  if (!isVisible) return null;

  const tabs = [
    { id: 'campos' as const, label: '📚 Campos', count: resultado?.camposHistoriograficos.length },
    { id: 'estado' as const, label: '📝 Estado de la cuestión' },
    { id: 'metodologia' as const, label: '🔬 Marco metodológico' },
    { id: 'posicionamiento' as const, label: '🎯 Posicionamiento y teoría' },
  ];

  const urgenciaConfig = {
    alta:  { color: 'bg-red-100 text-red-700 border-red-200', label: 'Urgente' },
    media: { color: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Recomendado' },
    baja:  { color: 'bg-gray-100 text-gray-600 border-gray-200', label: 'Opcional' },
  };

  const tipoIcon: Record<string, string> = {
    marco_teorico: '🧭',
    obra_empirica: '📊',
    metodologia: '🔬',
    fuente_comparada: '🌍',
  };

  const handleDownloadReport = () => {
    if (!resultado) return;

    const fecha = new Date().toLocaleDateString('es-ES');
    let content = `# Informe de Análisis Historiográfico\n`;
    content += `Generado el: ${fecha}\n`;
    content += `Fuentes analizadas: ${papersValidos.length} papers, ${thesesValidas.length} tesis, ${articlesValidos.length} artículos de prensa\n\n`;
    
    content += `## 1. Mapeo de Campos Historiográficos\n\n`;
    resultado.camposHistoriograficos.forEach(c => {
      content += `### ${c.nombre} (${c.originalidad.toUpperCase()} - Cobertura ${c.cobertura})\n`;
      content += `*${c.descripcion}*\n\n`;
      content += `- **Autores clave:** ${c.autoresClave.join(', ')}\n`;
      content += `- **Debates:** ${c.debatesAbiertos.join('; ')}\n`;
      content += `- **Consensos:** ${c.consensos.join('; ')}\n`;
      content += `- **Hueco para la tesis:** ${c.huecoQueRellenaLaTesis}\n\n`;
    });

    content += `## 2. Estado de la Cuestión (Texto Académico)\n\n`;
    content += `${resultado.estadoDeLaCuestion.textoAcademico}\n\n`;

    content += `## 3. Marco Metodológico\n\n`;
    content += `### Métodos detectados\n`;
    resultado.marcoMetodologico.metodosDetectados.forEach(m => {
      content += `- **${m.metodo}** (${m.frecuencia} fuentes): ${m.fuentes.join(', ')}\n`;
    });
    content += `\n### Coherencia y Tensiones\n`;
    content += `- **Coherencia:** ${resultado.marcoMetodologico.coherenciaConCorpus}\n`;
    content += `- **Tensiones:**\n${resultado.marcoMetodologico.tensionesMetodologicas.map(t => `  - ${t}`).join('\n')}\n`;
    content += `\n### Justificación Sugerida\n${resultado.marcoMetodologico.justificacionSugerida}\n\n`;

    content += `## 4. Posicionamiento y Teoría\n\n`;
    content += `### Debates Clave\n`;
    resultado.posicionamiento.debatesClave.forEach(d => {
      content += `- **${d.debate}**\n  - Posición autores: ${d.posicionAutores}\n  - Espacio tesis: ${d.huecoParaTesis}\n`;
    });
    
    if (resultado.marcosTeoricosAusentes?.length > 0) {
      content += `\n### Marcos Teóricos Ausentes\n`;
      resultado.marcosTeoricosAusentes.forEach(m => {
        content += `- **${m.marcoTeorico}** (${m.autoresCanonicos.join(', ')}): ${m.relevanciaParaTesis}\n`;
      });
    }

    if (resultado.evidenciaEmpirica && resultado.evidenciaEmpirica.length > 0) {
      content += `\n## 5. Evidencia Empírica del Corpus\n\n`;
      resultado.evidenciaEmpirica.forEach(e => {
        content += `### ${e.marcoTeorico}\n`;
        content += `- **Total artículos:** ${e.totalArticulos}\n`;
        content += `- **Concentración:** ${e.periodoConcentracion}\n`;
        content += `- **Publicaciones:** ${e.publicacionesPrincipales.join(', ')}\n`;
        content += `- **Ejemplos representativos:**\n`;
        e.articulosQueLoIlustran.forEach(a => {
          content += `  - "${a.titulo}" (${new Date(a.fechaPublicacion).getFullYear()}, ${a.publicacion}): *${a.citaClave}* -> ${a.relevancia}\n`;
        });
        content += `\n`;
      });
    }

    if (resultado.lagunasTeoricasDesdeCorpus && resultado.lagunasTeoricasDesdeCorpus.length > 0) {
        content += `\n## 6. Lagunas Detectadas (Evidencia sin Teoría)\n\n`;
        resultado.lagunasTeoricasDesdeCorpus.forEach(l => {
            content += `### Patrón: ${l.patronEmpírico}\n`;
            content += `- **Corriente sugerida:** ${l.corrienteHistoriograficaQueEncaja} (${l.autoresCanonicos.join(', ')})\n`;
            content += `- **Ausencia bibliográfica:** ${l.ausenciaEnBibliografia}\n`;
            content += `- **Impacto en tesis:** ${l.impactoEnTesis}\n\n`;
        });
    }

    content += `\n## 7. Recomendaciones Bibliográficas\n\n`;
    resultado.recomendacionesBibliograficas.forEach(r => {
      content += `- [${r.urgencia.toUpperCase()}] **${r.referencia}** (${r.tipo}): ${r.justificacion}\n`;
    });

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historiografia-analisis-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e8e0d5] bg-gradient-to-r from-purple-50 to-[#fdfaf6]">
          <div>
            <h2 className="text-xl font-bold text-[#3d352a]">📖 Historiografía</h2>
            <p className="text-sm text-[#6f614e] mt-0.5">
              Estado de la cuestión · Marco metodológico · Marcos teóricos ·{' '}
              {papersValidos.length} papers · {thesesValidas.length} tesis · {articlesValidos.length} artículos
            </p>
          </div>
          <div className="flex items-center gap-3">
            {resultado && (
              <>
                <button
                    onClick={handleDownloadReport}
                    className="text-sm px-4 py-2 bg-white border border-[#d1c7b8] text-[#5a4e3e] rounded-lg hover:bg-[#f5f1eb] transition-colors font-medium flex items-center gap-2"
                    title="Descargar informe completo en Markdown"
                >
                    <span>📥</span> Exportar
                </button>
                <button
                    onClick={generarHistoriografia}
                    disabled={isLoading}
                    className="text-sm px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium disabled:opacity-50"
                >
                    ↺ Regenerar
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#e8e0d5] transition-colors text-[#6f614e]"
            >
              ✕
            </button>
          </div>
        </div>

        {/* CONTENIDO */}
        <div className="flex-grow overflow-y-auto">

          {/* PANTALLA INICIAL */}
          {!resultado && !isLoading && !error && (
            <div className="flex flex-col items-center justify-center py-16 px-8">
              {tieneFuentes ? (
                <>
                  <span className="text-7xl mb-6">🏛️</span>
                  <h3 className="text-2xl font-bold text-[#3d352a] mb-3">Construir el marco historiográfico</h3>
                  <p className="text-[#6f614e] text-center max-w-lg mb-4">
                    La IA analizará tus <strong>{papersValidos.length} papers</strong>,{' '}
                    <strong>{thesesValidas.length} tesis</strong> y <strong>{articlesValidos.length} artículos</strong> para compararlos con el estado canónico del campo:
                  </p>
                  <ul className="text-sm text-[#6f614e] space-y-2 mb-8 text-left max-w-md">
                    <li>📚 Mapa de campos historiográficos con semáforo de originalidad</li>
                    <li>📝 Estado de la cuestión listo para insertar en la tesis</li>
                    <li>🔬 Marco metodológico con coherencia y tensiones</li>
                    <li>🎯 Posicionamiento argumentativo respecto a los debates</li>
                    <li>🧭 Marcos teóricos canónicos ausentes (Elias, Bourdieu, Foucault, Scott…)</li>
                    <li>🗺️ Cobertura teórica por campo — corrientes presentes y ausentes</li>
                    <li>📌 Lecturas recomendadas ordenadas por urgencia con justificación específica</li>
                  </ul>
                  <button
                    onClick={generarHistoriografia}
                    className="px-8 py-3 bg-purple-600 text-white font-semibold rounded-xl shadow-md hover:bg-purple-700 transition-all hover:scale-105"
                  >
                    Generar análisis historiográfico
                  </button>
                  <p className="text-xs text-[#9e8f7e] mt-3">Tiempo estimado: 2-4 minutos</p>
                </>
              ) : (
                <EmptyState papersCount={papersValidos.length} thesesCount={thesesValidas.length} />
              )}
            </div>
          )}

          {isLoading && <LoadingState />}

          {error && (
            <div className="p-8 text-center">
              <p className="text-red-600 font-medium mb-4">{error}</p>
              <button onClick={generarHistoriografia} className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                Reintentar
              </button>
            </div>
          )}

          {/* RESULTADO */}
          {resultado && !isLoading && (
            <>
              {/* TABS */}
              <div className="flex border-b border-[#e8e0d5] bg-white/50 px-6 sticky top-0 z-10 overflow-x-auto">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-purple-600 text-purple-700'
                        : 'border-transparent text-[#6f614e] hover:text-[#3d352a]'
                    }`}
                  >
                    {tab.label}
                    {'count' in tab && tab.count !== undefined && (
                      <span className="ml-1.5 bg-purple-100 text-purple-700 text-xs px-1.5 py-0.5 rounded-full">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="p-6 space-y-6">

                {/* ── CAMPOS HISTORIOGRÁFICOS ── */}
                {activeTab === 'campos' && (
                  <div className="space-y-4">
                    <p className="text-sm text-[#6f614e]">
                      Campos detectados a partir de tu bibliografía secundaria. El semáforo indica
                      el territorio de originalidad de tu tesis en cada campo.
                    </p>
                    {resultado.camposHistoriograficos.map((campo, i) => (
                      <div key={i} className="border border-[#e8e0d5] rounded-xl overflow-hidden bg-white">
                        <button
                          className="w-full flex items-start justify-between p-4 text-left hover:bg-purple-50/50 transition-colors"
                          onClick={() => setExpandedCampo(expandedCampo === campo.nombre ? null : campo.nombre)}
                        >
                          <div className="flex-1 pr-4">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="font-semibold text-[#3d352a]">{campo.nombre}</h3>
                              <OriginalidadBadge nivel={campo.originalidad} />
                              <CoberturaBadge nivel={campo.cobertura} />
                            </div>
                            <p className="text-sm text-[#6f614e]">{campo.descripcion}</p>
                          </div>
                          <span className="text-[#9e8f7e] mt-1 flex-shrink-0">
                            {expandedCampo === campo.nombre ? '▲' : '▼'}
                          </span>
                        </button>

                        {expandedCampo === campo.nombre && (
                          <div className="border-t border-[#e8e0d5] p-4 bg-[#fdfaf6] grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-2">Autores clave</h4>
                              <ul className="text-sm text-[#3d352a] space-y-1">
                                {campo.autoresClave.map((a, j) => (
                                  <li key={j} className="flex items-start gap-1.5">
                                    <span className="text-purple-400 mt-0.5 flex-shrink-0">•</span>{a}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Debates abiertos</h4>
                              <ul className="text-sm text-[#3d352a] space-y-1">
                                {campo.debatesAbiertos.map((d, j) => (
                                  <li key={j} className="flex items-start gap-1.5">
                                    <span className="text-amber-400 mt-0.5 flex-shrink-0">↔</span>{d}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold text-teal-700 uppercase tracking-wide mb-2">Consensos</h4>
                              <ul className="text-sm text-[#3d352a] space-y-1">
                                {campo.consensos.map((c, j) => (
                                  <li key={j} className="flex items-start gap-1.5">
                                    <span className="text-teal-400 mt-0.5 flex-shrink-0">✓</span>{c}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">Hueco que rellena tu tesis</h4>
                              <p className="text-sm text-[#3d352a] bg-green-50 p-3 rounded-lg border border-green-100">
                                {campo.huecoQueRellenaLaTesis}
                              </p>
                            </div>
                            {campo.fuentesRelacionadas.length > 0 && (
                              <div className="md:col-span-2">
                                <h4 className="text-xs font-semibold text-[#6f614e] uppercase tracking-wide mb-2">
                                  Fuentes de tu corpus que alimentan este campo
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {campo.fuentesRelacionadas.map((f, j) => (
                                    <span key={j} className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-full border border-purple-100">
                                      {f}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* ── ESTADO DE LA CUESTIÓN ── */}
                {activeTab === 'estado' && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex bg-[#e8e0d5] rounded-lg p-1">
                        <button
                          onClick={() => setVistaEstado('academica')}
                          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                            vistaEstado === 'academica' ? 'bg-white text-purple-700 shadow-sm' : 'text-[#6f614e]'
                          }`}
                        >
                          Vista académica
                        </button>
                        <button
                          onClick={() => setVistaEstado('trabajo')}
                          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                            vistaEstado === 'trabajo' ? 'bg-white text-purple-700 shadow-sm' : 'text-[#6f614e]'
                          }`}
                        >
                          Vista de trabajo
                        </button>
                      </div>
                      {vistaEstado === 'academica' && (
                        <button
                          onClick={() => copiar(resultado.estadoDeLaCuestion.textoAcademico, 'estado-academico')}
                          className="text-sm px-3 py-1.5 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-colors"
                        >
                          {copiadoId === 'estado-academico' ? '✓ Copiado' : '📋 Copiar texto'}
                        </button>
                      )}
                    </div>

                    {vistaEstado === 'academica' && (
                      <div className="bg-white border border-[#e8e0d5] rounded-xl p-6">
                        <div className="prose prose-sm max-w-none text-[#3d352a] leading-relaxed whitespace-pre-line font-serif text-base">
                          {resultado.estadoDeLaCuestion.textoAcademico}
                        </div>
                        <p className="text-xs text-[#9e8f7e] mt-4 pt-4 border-t border-[#e8e0d5]">
                          Generado el {new Date(resultado.fechaGeneracion).toLocaleDateString('es-ES', {
                            day: 'numeric', month: 'long', year: 'numeric'
                          })}. Revisa y edita antes de incorporar a la tesis.
                        </p>
                      </div>
                    )}

                    {vistaEstado === 'trabajo' && (
                      <div className="space-y-4">
                        {resultado.estadoDeLaCuestion.bloquesEstructurados.map((bloque, i) => (
                          <div key={i} className="border border-[#e8e0d5] rounded-xl overflow-hidden bg-white">
                            <div className="flex items-center justify-between px-4 py-3 bg-purple-50 border-b border-purple-100">
                              <h3 className="font-semibold text-purple-800">{bloque.campo}</h3>
                              <button
                                onClick={() => copiar(
                                  `${bloque.campo}\n\n${bloque.contenido}\n\n${bloque.bullets.map(b => `• ${b}`).join('\n')}`,
                                  `bloque-${i}`
                                )}
                                className="text-xs text-purple-600 hover:text-purple-800"
                              >
                                {copiadoId === `bloque-${i}` ? '✓ Copiado' : '📋 Copiar'}
                              </button>
                            </div>
                            <div className="p-4">
                              <p className="text-sm text-[#3d352a] leading-relaxed mb-3">{bloque.contenido}</p>
                              <ul className="space-y-1.5">
                                {bloque.bullets.map((bullet, j) => (
                                  <li key={j} className="flex items-start gap-2 text-sm text-[#6f614e]">
                                    <span className="text-purple-400 mt-0.5 flex-shrink-0">→</span>
                                    {bullet}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── MARCO METODOLÓGICO ── */}
                {activeTab === 'metodologia' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-[#3d352a] mb-3">Métodos detectados en tu bibliografía</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {resultado.marcoMetodologico.metodosDetectados.map((m, i) => (
                          <div key={i} className="bg-white border border-[#e8e0d5] rounded-xl p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-sm text-[#3d352a]">{m.metodo}</span>
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                {m.frecuencia} {m.frecuencia === 1 ? 'fuente' : 'fuentes'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {m.fuentes.map((f, j) => (
                                <span key={j} className="text-xs text-[#6f614e] bg-[#f0ece6] px-2 py-0.5 rounded">{f}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                      <h3 className="font-semibold text-blue-800 mb-2">🔗 Coherencia con tu corpus primario</h3>
                      <p className="text-sm text-blue-900 leading-relaxed">{resultado.marcoMetodologico.coherenciaConCorpus}</p>
                    </div>

                    {resultado.marcoMetodologico.tensionesMetodologicas.length > 0 && (
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                        <h3 className="font-semibold text-amber-800 mb-2">⚡ Tensiones metodológicas</h3>
                        <ul className="space-y-2">
                          {resultado.marcoMetodologico.tensionesMetodologicas.map((t, i) => (
                            <li key={i} className="text-sm text-amber-900 flex items-start gap-2">
                              <span className="mt-0.5 flex-shrink-0">▲</span>{t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="bg-white border border-[#e8e0d5] rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-[#3d352a]">📄 Justificación metodológica sugerida</h3>
                        <button
                          onClick={() => copiar(resultado.marcoMetodologico.justificacionSugerida, 'justificacion')}
                          className="text-xs text-teal-600 hover:text-teal-800"
                        >
                          {copiadoId === 'justificacion' ? '✓ Copiado' : '📋 Copiar'}
                        </button>
                      </div>
                      <p className="text-sm text-[#3d352a] leading-relaxed font-serif">
                        {resultado.marcoMetodologico.justificacionSugerida}
                      </p>
                    </div>

                    {resultado.marcoMetodologico.huecosSinCubrir.length > 0 && (
                      <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                        <h3 className="font-semibold text-red-700 mb-2">⚠️ Huecos metodológicos sin cubrir</h3>
                        <ul className="space-y-2">
                          {resultado.marcoMetodologico.huecosSinCubrir.map((h, i) => (
                            <li key={i} className="text-sm text-red-800 flex items-start gap-2">
                              <span className="mt-0.5 flex-shrink-0">!</span>{h}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* ── EVIDENCIA EMPÍRICA ── */}
                {activeTab === 'evidencia' && resultado.evidenciaEmpirica && (
                  <div className="space-y-6">
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
                      <h3 className="font-bold text-blue-800 mb-2">Conexión Teoría ↔ Evidencia</h3>
                      <p className="text-sm text-blue-900">
                        Esta sección muestra qué artículos de tu corpus primario ilustran mejor los marcos teóricos detectados.
                        Utiliza estos ejemplos para "aterrizar" la teoría en tu análisis empírico.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                      {resultado.evidenciaEmpirica.map((evidencia, i) => (
                        <div key={i} className="bg-white border border-[#e8e0d5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                          <div className="bg-[#f7f3ee] px-5 py-3 border-b border-[#e8e0d5] flex justify-between items-center flex-wrap gap-2">
                            <h3 className="font-bold text-[#3d352a] text-lg">{evidencia.marcoTeorico}</h3>
                            <span className="bg-white border border-[#d1c7b8] text-[#6f614e] text-xs font-medium px-2.5 py-0.5 rounded-full">
                              {evidencia.totalArticulos} artículos
                            </span>
                          </div>
                          
                          <div className="p-5">
                            <div className="flex flex-wrap gap-4 mb-4 text-sm text-[#6f614e]">
                              <div className="flex items-center gap-1.5">
                                <span className="text-lg">📅</span>
                                <span className="font-medium">Concentración:</span> {evidencia.periodoConcentracion}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-lg">📰</span>
                                <span className="font-medium">Publicaciones:</span> {evidencia.publicacionesPrincipales.join(', ')}
                              </div>
                            </div>

                            <h4 className="text-xs font-bold text-[#9e8f7e] uppercase tracking-wide mb-3">Artículos representativos</h4>
                            <div className="space-y-3">
                              {evidencia.articulosQueLoIlustran.map((art, j) => (
                                <div 
                                  key={j} 
                                  className="group border border-[#e8e0d5] rounded-lg p-3 hover:border-purple-300 hover:bg-purple-50/30 transition-all cursor-pointer"
                                  onClick={() => onSelectArticle && onSelectArticle(art.id)}
                                >
                                  <div className="flex justify-between items-start mb-1">
                                    <h5 className="font-semibold text-[#3d352a] group-hover:text-purple-700 transition-colors">
                                      {art.titulo}
                                    </h5>
                                    <span className="text-xs text-[#9e8f7e] whitespace-nowrap ml-2">
                                      {new Date(art.fechaPublicacion).getFullYear()}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#6f614e] mb-2">{art.publicacion}</p>
                                  
                                  <div className="bg-[#fdfaf6] p-2 rounded border border-[#f0ece6] mb-2">
                                    <p className="text-xs text-[#5a4e3e] italic font-serif">"{art.citaClave}"</p>
                                  </div>
                                  
                                  <p className="text-xs text-purple-700 font-medium">
                                    💡 {art.relevancia}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── POSICIONAMIENTO Y TEORÍA ── */}
                {activeTab === 'posicionamiento' && (
                  <div className="space-y-8">

                    {/* Debates clave */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-[#3d352a]">Debates del campo y espacio para tu aportación</h3>
                      {resultado.posicionamiento.debatesClave.map((d, i) => (
                        <div key={i} className="border border-[#e8e0d5] rounded-xl overflow-hidden bg-white">
                          <div className="px-4 py-3 bg-[#f7f3ee] border-b border-[#e8e0d5]">
                            <h4 className="font-semibold text-[#3d352a]">{d.debate}</h4>
                          </div>
                          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-xs font-semibold text-[#6f614e] uppercase">Posición de los autores</span>
                              <p className="text-sm text-[#3d352a] mt-1">{d.posicionAutores}</p>
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-green-700 uppercase">Espacio para tu tesis</span>
                              <p className="text-sm text-[#3d352a] mt-1 bg-green-50 p-2 rounded-lg">{d.huecoParaTesis}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tensiones no resueltas */}
                    {resultado.posicionamiento.tensionesNoResueltas.length > 0 && (
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                        <h3 className="font-semibold text-amber-800 mb-1">🔥 Tensiones no resueltas en tu corpus</h3>
                        <p className="text-xs text-amber-700 mb-3">Contradicciones entre fuentes que deberás abordar en la tesis.</p>
                        <ul className="space-y-2">
                          {resultado.posicionamiento.tensionesNoResueltas.map((t, i) => (
                            <li key={i} className="text-sm text-amber-900 flex items-start gap-2">
                              <span className="mt-0.5 flex-shrink-0">↔</span>{t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Lagunas detectadas desde el corpus */}
                    {resultado.lagunasTeoricasDesdeCorpus && resultado.lagunasTeoricasDesdeCorpus.length > 0 && (
                      <div className="space-y-4 pt-4 border-t border-[#e8e0d5]">
                        <h3 className="font-semibold text-[#3d352a] flex items-center gap-2">
                          <span>🔍</span> Lagunas detectadas desde el corpus
                        </h3>
                        {resultado.lagunasTeoricasDesdeCorpus.map((laguna, i) => (
                          <div key={i} className="bg-white border border-purple-100 rounded-xl p-5 shadow-sm">
                            <div className="flex items-start gap-3 mb-3">
                              <span className="text-2xl">🧩</span>
                              <div>
                                <h4 className="font-bold text-purple-800 text-lg">{laguna.corrienteHistoriograficaQueEncaja}</h4>
                                <p className="text-sm text-[#6f614e]">Autores canónicos: {laguna.autoresCanonicos.join(', ')}</p>
                              </div>
                            </div>
                            
                            <div className="bg-purple-50 p-3 rounded-lg mb-3 border border-purple-100">
                              <span className="text-xs font-bold text-purple-700 uppercase tracking-wide block mb-1">Patrón empírico detectado</span>
                              <p className="text-sm text-[#3d352a]">{laguna.patronEmpírico}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                              <div>
                                <span className="text-xs font-bold text-red-600 uppercase tracking-wide block mb-1">Ausencia bibliográfica</span>
                                <p className="text-sm text-[#3d352a]">{laguna.ausenciaEnBibliografia}</p>
                              </div>
                              <div>
                                <span className="text-xs font-bold text-green-600 uppercase tracking-wide block mb-1">Impacto en tesis</span>
                                <p className="text-sm text-[#3d352a]">{laguna.impactoEnTesis}</p>
                              </div>
                            </div>

                            {onSelectArticle && laguna.articulosEjemplo.length > 0 && (
                              <div className="flex justify-end">
                                <button
                                  onClick={() => {
                                    if (laguna.articulosEjemplo[0]) onSelectArticle(laguna.articulosEjemplo[0]);
                                  }}
                                  className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
                                >
                                  Ver {laguna.articulosEjemplo.length} artículos ejemplo →
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Originalidad global */}
                    <div className="bg-white border border-[#e8e0d5] rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-[#3d352a]">🏆 Valoración de originalidad global</h3>
                        <button
                          onClick={() => copiar(resultado.posicionamiento.originalidadGlobal, 'originalidad')}
                          className="text-xs text-teal-600 hover:text-teal-800"
                        >
                          {copiadoId === 'originalidad' ? '✓ Copiado' : '📋 Copiar'}
                        </button>
                      </div>
                      <p className="text-sm text-[#3d352a] leading-relaxed font-serif">
                        {resultado.posicionamiento.originalidadGlobal}
                      </p>
                    </div>

                    {/* ── MARCOS TEÓRICOS AUSENTES ── */}
                    {resultado.marcosTeoricosAusentes?.length > 0 && (
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-[#3d352a]">
                            🧭 Marcos teóricos canónicos ausentes en tu bibliografía
                          </h3>
                          <p className="text-xs text-[#6f614e] mt-1">
                            Corrientes teóricas dominantes en el campo que no están representadas en tu corpus
                            secundario y que debilitan tu posicionamiento ante el tribunal.
                          </p>
                        </div>
                        {resultado.marcosTeoricosAusentes.map((m, i) => (
                          <div key={i} className="border border-amber-200 bg-amber-50 rounded-xl p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-amber-900">{m.marcoTeorico}</h4>
                              <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                                {m.campoAplicacion}
                              </span>
                            </div>
                            <p className="text-xs text-amber-700 mb-2">
                              <strong>Autores canónicos:</strong> {m.autoresCanonicos.join(', ')}
                            </p>
                            <p className="text-sm text-amber-900 leading-relaxed mb-3">{m.relevanciaParaTesis}</p>
                            <div className="bg-white/70 rounded-lg p-3 border border-amber-100 mb-2">
                              <p className="text-xs text-amber-800">
                                <strong>⚠️ Impacto de su ausencia:</strong> {m.ausenciaImpacto}
                              </p>
                            </div>
                            <p className="text-xs text-amber-700">
                              📖 <em>{m.obraFundamental}</em>
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ── LÍNEAS TEÓRICAS POR CAMPO ── */}
                    {resultado.lineasTeoricasPorCampo?.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-[#3d352a]">🗺️ Cobertura teórica por campo</h3>
                        {resultado.lineasTeoricasPorCampo.map((l, i) => (
                          <div key={i} className="border border-[#e8e0d5] bg-white rounded-xl p-4">
                            <h4 className="font-semibold text-[#3d352a] mb-3">{l.campo}</h4>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <span className="text-xs font-semibold text-green-700 uppercase">✓ Presentes</span>
                                <ul className="mt-1 space-y-1">
                                  {l.corrientesPresentes.map((c, j) => (
                                    <li key={j} className="text-xs text-[#3d352a] flex items-start gap-1">
                                      <span className="text-green-400 mt-0.5 flex-shrink-0">•</span>{c}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <span className="text-xs font-semibold text-red-600 uppercase">✗ Ausentes</span>
                                <ul className="mt-1 space-y-1">
                                  {l.corrientesAusentes.map((c, j) => (
                                    <li key={j} className="text-xs text-[#3d352a] flex items-start gap-1">
                                      <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>{c}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-2 border border-purple-100">
                              <p className="text-xs text-purple-800">
                                <strong>Prioridad:</strong> {l.recomendacionPrioritaria}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ── RECOMENDACIONES BIBLIOGRÁFICAS ── */}
                    {resultado.recomendacionesBibliograficas?.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-[#3d352a]">📌 Lecturas recomendadas</h3>
                        {[...resultado.recomendacionesBibliograficas]
                          .sort((a, b) =>
                            a.urgencia === 'alta' ? -1 : b.urgencia === 'alta' ? 1 :
                            a.urgencia === 'media' ? -1 : b.urgencia === 'media' ? 1 : 0
                          )
                          .map((r, i) => (
                            <div key={i} className="border border-[#e8e0d5] bg-white rounded-xl p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2 flex-1 pr-2">
                                  <span className="flex-shrink-0">{tipoIcon[r.tipo] || '📖'}</span>
                                  <span className="text-sm font-medium text-[#3d352a] italic">{r.referencia}</span>
                                </div>
                                <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${urgenciaConfig[r.urgencia].color}`}>
                                  {urgenciaConfig[r.urgencia].label}
                                </span>
                              </div>
                              <p className="text-sm text-[#6f614e] leading-relaxed mb-2">{r.justificacion}</p>
                              <div className="flex items-center justify-between text-xs text-[#9e8f7e]">
                                <span>Campo: {r.campoHistoriografico}</span>
                                <span className="text-right">{r.disponibilidad}</span>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}

                  </div>
                )}

              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoriografiaModal;
