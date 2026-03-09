
import { Article, Paper, ThesisChapter, PublishedThesis, SynthesisReport, Protagonista } from '../types';

/**
 * Utility to escape strings for YAML frontmatter
 */
const escapeYaml = (str: string | undefined): string => {
  if (!str) return '""';
  return `"${str.replace(/"/g, '\\"')}"`;
};

/**
 * Utility to format arrays for YAML
 */
const formatYamlArray = (arr: string[] | undefined): string => {
  if (!arr || arr.length === 0) return '[]';
  return `[${arr.map(item => `"${item.replace(/"/g, '\\"')}"`).join(', ')}]`;
};

/**
 * Simple client-side wikilinker that wraps known entities in [[ ]]
 */
export const autoWikilink = (text: string, entities: string[]): string => {
  let linkedText = text;
  // Sort entities by length descending to avoid partial matches (e.g., "Lilí Álvarez" before "Lilí")
  const sortedEntities = [...new Set(entities)].sort((a, b) => b.length - a.length);
  
  sortedEntities.forEach(entity => {
    if (entity.length < 3) return; // Skip very short strings
    const escapedEntity = entity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<!\\[\\[)\\b${escapedEntity}\\b(?!\\]\\])`, 'gi');
    linkedText = linkedText.replace(regex, `[[${entity}]]`);
  });
  
  return linkedText;
};

export const articleToObsidian = (article: Article, publicationName: string): string => {
  const entities = [
    ...article.deportes,
    ...article.protagonistas.map(p => p.nombre),
    ...(article.tags || []),
    publicationName
  ];

  const linkedSummary = autoWikilink(article.resumen, entities);
  const linkedCita = article.citaClave ? autoWikilink(article.citaClave, entities) : '';

  return `---
tipo: articulo_prensa
titulo: ${escapeYaml(article.titulo)}
publicacion: ${escapeYaml(publicationName)}
fecha: ${article.fechaPublicacion}
deportes: ${formatYamlArray(article.deportes)}
protagonistas: ${formatYamlArray(article.protagonistas.map(p => p.nombre))}
tono: ${formatYamlArray(article.tonoDiscurso)}
eje_analitico: ${formatYamlArray(article.ejeAnalitico)}
clase_social: ${formatYamlArray(article.claseSocial)}
tags: ${formatYamlArray(article.tags)}
relevancia: ${article.relevanciaTesis || 0}
---

# ${article.titulo}

## Resumen
${linkedSummary}

## Cita Clave
> ${linkedCita}

## Análisis del Discurso
- **Tono**: ${article.tonoDiscurso.join(', ')}
- **Eje Analítico**: ${article.ejeAnalitico.join(', ')}
- **Representación Corporal**: ${article.representacionCorporal.join(', ')}
- **Clase Social**: ${article.claseSocial.join(', ')}
- **Lenguaje Clave**: ${article.lenguajeClave.join(', ')}

## Análisis Visual (IA)
${article.descripcionImagen ? `### Descripción General\n${article.descripcionImagen}\n` : ''}
${article.analisisComposicionVisual ? `### Composición Visual\n${article.analisisComposicionVisual}\n` : ''}
${article.analisisSimbolicoImagen ? `### Análisis Simbólico\n${article.analisisSimbolicoImagen}\n` : ''}
${article.impactoEmocionalImagen ? `### Impacto Emocional\n${article.impactoEmocionalImagen}\n` : ''}

## Análisis Deporte Femenino (s. XIX - XX)
${article.analisisDeporteFemenino?.tipoVestimenta ? `- **Vestimenta**: ${article.analisisDeporteFemenino.tipoVestimenta}` : ''}
${article.analisisDeporteFemenino?.espacioPractica ? `- **Espacio**: ${article.analisisDeporteFemenino.espacioPractica}` : ''}
${article.analisisDeporteFemenino?.nivelCompetitividad ? `- **Nivel**: ${article.analisisDeporteFemenino.nivelCompetitividad}` : ''}
${article.analisisDeporteFemenino?.rolEspectador ? `- **Rol Espectador**: ${article.analisisDeporteFemenino.rolEspectador}` : ''}
${article.analisisDeporteFemenino?.influenciaExtranjera ? `- **Influencia**: ${article.analisisDeporteFemenino.influenciaExtranjera}` : ''}
${article.analisisDeporteFemenino?.terminologiaEspecifica ? `- **Terminología**: ${article.analisisDeporteFemenino.terminologiaEspecifica}` : ''}
${article.analisisDeporteFemenino?.argumentosFavorContra ? `- **Argumentos**: ${article.analisisDeporteFemenino.argumentosFavorContra}` : ''}

## Contexto Histórico (IA)
${article.contextoHistoricoBreve || 'No disponible'}

## Análisis de Expertos
### Historiador del Deporte
${article.analisisHistoriadorDeporte || 'No disponible'}

### Historiadora de la Mujer
${article.analisisHistoriadoraMujer || 'No disponible'}

### Contexto General
${article.analisisContextoHistorico || 'No disponible'}

## Transcripción Completa
\`\`\`text
${article.transcripcionCompleta || 'Sin transcripción'}
\`\`\`

## Notas del Investigador
${article.notasAnalisis || 'Sin notas'}

## Vinculaciones
${(article.linkedPaperIds || []).map(id => `- [[Paper ${id}]]`).join('\n')}
`;
};

export const paperToObsidian = (paper: Paper): string => {
  const entities = [
    ...(paper.keywords || []),
    ...(paper.tags || []),
    ...(paper.authors || [])
  ];

  const linkedSummary = paper.aiSummary ? autoWikilink(paper.aiSummary, entities) : '';

  return `---
tipo: paper_academico
titulo: ${escapeYaml(paper.title)}
autores: ${formatYamlArray(paper.authors)}
revista: ${escapeYaml(paper.journal)}
año: "${paper.publicationYear || ''}"
keywords: ${formatYamlArray(paper.keywords)}
tags: ${formatYamlArray(paper.tags)}
---

# ${paper.title}

## Resumen (IA)
${linkedSummary}

## Argumentos Clave
${(paper.aiKeyArguments || []).map(arg => `- ${arg}`).join('\n')}

## Análisis Crítico para la Tesis
${paper.aiCriticalAnalysis || 'No disponible'}

## Conexiones con la Tesis
${paper.aiConnectionsToThesis || 'No disponible'}

## Puntos Clave para la Tesis
${(paper.aiKeyThesisPoints || []).map(point => `- ${point}`).join('\n')}

## Metodología
${paper.aiMethodology || 'No disponible'}

## Marco Teórico
${paper.aiTheoreticalFramework || 'No disponible'}

## Notas del Investigador
${paper.notasAnalisis || 'Sin notas'}

## Artículos de Prensa Vinculados
${(paper.linkedArticleIds || []).map(id => `- [[Articulo ${id}]]`).join('\n')}
`;
};

export const chapterToObsidian = (chapter: ThesisChapter): string => {
  return `---
tipo: capitulo_tesis
titulo: ${escapeYaml(chapter.title)}
estado: ${chapter.status}
tags: ${formatYamlArray(chapter.tags)}
---

# ${chapter.title}

## Resumen del Argumento (IA)
${chapter.aiSuggestions?.argumentSummary || 'No disponible'}

## Contenido
${chapter.content}

## Feedback Estructural (IA)
${chapter.aiSuggestions?.structuralFeedback || 'No disponible'}

## Sugerencias de Citas
${(chapter.aiSuggestions?.citationSuggestions || []).map(s => `- **"${s.textFromChapter}"**: Sugerido [[${s.suggestedSourceTitle}]] (${s.reason})`).join('\n')}

## Temas a Expandir
${(chapter.aiSuggestions?.themesToExpand || []).map(t => `- ${t}`).join('\n')}

## Preguntas Críticas
${(chapter.aiSuggestions?.criticalQuestions || []).map(q => `- ${q}`).join('\n')}
`;
};

export const reportToObsidian = (report: SynthesisReport): string => {
  return `---
tipo: informe_sintesis
fecha: ${new Date().toISOString().split('T')[0]}
---

# Informe de Síntesis: Deporte Femenino (1900-1939)

## Resumen Ejecutivo
${report.summary}

## Ejes Analíticos Principales
${report.themes.map(t => `- **${t.theme}**: ${t.count} menciones`).join('\n')}

## Protagonistas Destacados
${report.protagonists.map(p => `- [[${p}]]`).join('\n')}

## Citas Clave del Corpus
${report.keyQuotes.map(q => `> ${q}`).join('\n\n')}

## Líneas Argumentales Sugeridas
${report.suggestedArguments.map(a => `- ${a}`).join('\n')}

## Artículos Incluidos en este Informe
${report.includedArticles.map(a => `- [[${a.title}]]`).join('\n')}
`;
};

export const thesisToObsidian = (thesis: PublishedThesis): string => {
  return `---
tipo: tesis_publicada
titulo: ${escapeYaml(thesis.title)}
autor: ${escapeYaml(thesis.author)}
año: "${thesis.publicationYear}"
tags: ${formatYamlArray(thesis.tags)}
---

# ${thesis.title}

## Inspiración para mi Tesis (IA)
${thesis.aiInspirationForYourThesis || 'No disponible'}

## Argumento Central
${thesis.aiCentralArgument || 'No disponible'}

## Análisis Estructural
${thesis.aiStructuralAnalysis || 'No disponible'}

## Análisis Metodológico
${thesis.aiMethodologicalAnalysis || 'No disponible'}

## Posicionamiento Historiográfico
${thesis.aiHistoriographicalPositioning || 'No disponible'}

## Análisis de Fuentes Primarias
${thesis.aiPrimarySourcesAnalysis || 'No disponible'}
`;
};

export const networkAnalysisToObsidian = (result: { analysisReport: string; centralFigures: string[]; keyRelationships: string[]; potentialClusters: string[] }): string => {
  return `---
tipo: analisis_red_social
fecha: ${new Date().toISOString().split('T')[0]}
---

# Análisis de Red Social: Protagonistas (1900-1939)

## Informe de Análisis (IA)
${result.analysisReport}

## Figuras Centrales
${result.centralFigures.map(f => `- [[${f}]]`).join('\n')}

## Vínculos Clave
${result.keyRelationships.map(r => `- ${r}`).join('\n')}

## Grupos Potenciales
${result.potentialClusters.map(c => `- ${c}`).join('\n')}
`;
};

export const thematicEvolutionToObsidian = (theme: string, result: { analysisEssay: string; citedArticles: { id: string, title: string }[]; evolutionPoints?: { year: string, intensity: number, description: string }[] }): string => {
  const evolutionSection = result.evolutionPoints 
    ? `\n## Puntos de Evolución\n${result.evolutionPoints.map(p => `- **${p.year}**: ${p.description} (Intensidad: ${p.intensity})`).join('\n')}\n`
    : '';

  return `---
tipo: analisis_evolucion_tematica
tema: ${escapeYaml(theme)}
fecha: ${new Date().toISOString().split('T')[0]}
---

# Evolución Temática: ${theme}

## Ensayo Narrativo (IA)
${result.analysisEssay}
${evolutionSection}
## Artículos Citados
${result.citedArticles.map(a => `- [[${a.title}]]`).join('\n')}
`;
};

export const comparativeAnalysisToObsidian = (articles: [Article, Article], result: { comparisonSummary: string; toneComparison: string; bodyRepresentationComparison: string; keyDifferences: string[]; keySimilarities: string[] }): string => {
  return `---
tipo: analisis_comparativo
articulos: [${escapeYaml(articles[0].titulo)}, ${escapeYaml(articles[1].titulo)}]
fecha: ${new Date().toISOString().split('T')[0]}
---

# Análisis Comparativo

## Artículos Comparados
1. [[${articles[0].titulo}]]
2. [[${articles[1].titulo}]]

## Resumen Comparativo (IA)
${result.comparisonSummary}

## Análisis del Tono
${result.toneComparison}

## Representación Corporal
${result.bodyRepresentationComparison}

## Diferencias Clave
${result.keyDifferences.map(d => `- ${d}`).join('\n')}

## Similitudes Clave
${result.keySimilarities.map(s => `- ${s}`).join('\n')}
`;
};

export const researchQuestionsToObsidian = (questions: { question: string, factors: string[] }[]): string => {
  return `---
tipo: preguntas_investigacion
fecha: ${new Date().toISOString().split('T')[0]}
---

# Preguntas de Investigación Generadas por IA

${questions.map((q, i) => `## ${i + 1}. ${q.question}\n\n**Factores a investigar:**\n${q.factors.map(f => `- [[${f}]]`).join('\n')}\n`).join('\n')}
`;
};

export const downloadObsidianNote = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename.replace(/[/\\?%*:|"<>]/g, '-')}.md`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
