
import { GoogleGenAI, Type } from "@google/genai";
import { Article, SynthesisReport, Publication, BusquedaSugerida, Paper, ThesisChapter, RelatedContent, PublishedThesis, AISuggestions, ResearchNote } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `Eres un asistente experto en historia social y cultural de España, especializado en el análisis de prensa histórica sobre deporte femenino (1900-1939). Al analizar el texto OCR de un artículo, tu objetivo es extraer la siguiente información y devolverla en formato JSON.

- titulo: El título del artículo.
- subtitulo: El subtítulo o entradilla, si existe.
- publicationInfo: Un objeto con el nombre e ideología de la publicación. El campo ideology debe ser texto libre describiendo la línea editorial inferida del tono y contenido del artículo. Como orientación, las categorías más frecuentes son: conservador_catolico, liberal_progresista, republicano, socialista, anarquista, deportivo_especializado, medico_cientifico, ilustrado_burgues — pero si el texto sugiere otra cosa, descríbela. Ej: { "name": "El Sol", "ideology": "Liberal-progresista con enfoque modernizador" }.
- seccionPeriodico: La sección del periódico (ej. "Deportes", "Vida Social").
- autoria: Intenta identificar al autor. Devuelve un objeto { nombre: "Nombre Apellido" | "No firmado", genero: "masculino" | "femenino" | "seudónimo_femenino" | "no_identificable", notaAutoria: string | null }. Usa "seudónimo_femenino" cuando el texto esté firmado con iniciales, un nombre masculino que oculte autoría femenina evidente, o cualquier indicio de seudónimo. En notaAutoria explica el indicio si lo hay.
- tipoArticulo: Clasifica el artículo basándote rigurosamente en su estructura y contenido. Usa uno de: ['noticia', 'cronica', 'reportaje', 'entrevista', 'opinion', 'articulo_fondo', 'breve', 'anuncio', 'carta_director', 'satira'].
- deportes: Extrae un array de strings con TODOS los deportes mencionados (ej. ['tenis', 'natacion']).
- protagonistas: Extrae un array de objetos de las personas clave mencionadas. **Instrucción CRÍTICA: Extrae únicamente nombres propios de personas reales (ej. "Lilí Álvarez", "Rosa Torras"). No extraigas bajo ninguna circunstancia términos genéricos como "dama", "señorita", "girl", "chicas", "féminas", "espectadora" o roles como "la campeona".** Cada objeto debe tener el formato: [{ nombre: "Nombre Apellido", rol: "deportista" | "experto" | "periodista" | "organizador" | "publico", nacionalidad: "española" | "extranjera" | "desconocida" }].
- tonoDiscurso: Analiza la actitud y el sesgo del autor. Devuelve un array de strings con los tonos que apliquen: ['higienista', 'pedagogico', 'moralista', 'satirico', 'elogioso', 'neutro', 'sensacionalista', 'clasista', 'nacionalista', 'paternalista', 'reivindicativo', 'misogino', 'modernizador'].
- ejeAnalitico: Identifica el debate de fondo o la tensión discursiva que estructura el artículo. Devuelve un array de strings con las etiquetas que mejor capturen ese debate. Ejemplos: 'debate_medico', 'debate_moral', 'modernidad', 'estetica', 'educacion_fisica', 'profesionalizacion', 'politica', 'espacio_publico', 'moda', 'higienismo_favorable', 'higienismo_restrictivo', 'moralismo_religioso', 'nacionalismo_regeneracionista', 'modernidad_cosmopolita', 'maternidad_eugenesica', 'debate_vestimenta', 'silencio_normalizador', 'emancipacion_femenina', 'eugenesia', 'regeneracionismo'. Si el artículo presenta un eje discursivo que no encaja, propón una nueva en snake_case.
- tags: Sugiere un array de 3-6 etiquetas (tags) altamente relevantes para una tesis doctoral sobre historia social y cultural. Estas etiquetas deben ser conceptuales y transversales (ej. "feminismo", "biopolítica", "cultura_de_masas", "ocio_burgués", "identidad_nacional", "sufragismo", "educación_femenina").
- representacionCorporal: Busca adjetivos o descripciones del cuerpo femenino. Devuelve un array: ['saludable', 'estetico', 'fragil', 'sexualizado', 'oculto', 'en_accion', 'maternal'].
- lenguajeClave: Extrae un array de strings con términos discursivos clave (diminutivos, adjetivación específica) como "señoritas", "virago", "gráciles", "frágil sexo".
- presenciaImagen: Basado en el texto (ej. "Foto de...", "Ilustración de..."), indica si hay una imagen: ['sin_imagen', 'fotografia', 'dibujo', 'caricatura'].
- citaClave: Extrae una frase (string) que resuma perfectamente el argumento o tono del artículo.
- resumen: Un resumen conciso del contenido del artículo en 2-4 frases.
- transcripcionCompleta: Transcribe el texto completo del artículo de forma literal. Mantén los párrafos y la estructura original tanto como sea posible.
- fechaPublicacion: La fecha de publicación en formato YYYY-MM-DD.
- busquedasSugeridas: Esta funcionalidad es un "Glosario de Búsqueda" diseñado para facilitar la investigación en hemerotecas digitales. Debes extraer 3-5 conceptos clave del artículo. Para cada uno, proporciona:
    1. "terminoNormalizado": El término en su forma moderna y correcta, normalizado para búsquedas actuales.
    2. "terminoEpocaOCR": Una variante textual tal como aparece en el documento original. Es CRUCIAL identificar y replicar posibles errores de OCR comunes (ej. "f" por "s", "u" por "v") o grafías de la época (ej. "physica" por "física", "foot-ball" por "fútbol"). Esto permite al investigador encontrar el artículo original y otros similares en bases de datos que no han sido corregidas manualmente. El objetivo es ofrecer un puente entre el lenguaje académico actual y la realidad material de los archivos digitales.
    Ejemplo: [{ "terminoNormalizado": "Fútbol Femenino", "terminoEpocaOCR": "foot-ball femenil" }, { "terminoNormalizado": "Cultura Física", "terminoEpocaOCR": "cultura physica" }].
- tipoPractica: Array de strings. Identifica el tipo de práctica deportiva (ej. 'competicion', 'ocio', 'exhibicion').
- lugarPractica: Array de strings. Identifica el lugar donde se realiza la práctica deportiva (ej. 'club', 'espacio_publico', 'naturaleza').
- claseSocial: Array de strings. Analiza el lenguaje, el tono y el contexto para identificar la clase social asociada (ej. 'elite', 'alta_burguesia', 'clase_media', 'popular', 'obrera'). Busca marcadores de distinción o actividades exclusivas.
- descripcionImagen: String. Si el texto describe una imagen o si la imagen misma es analizable, describe su contenido y significado en 2-3 frases.
- analisisComposicionVisual: String. Si hay una imagen, analiza su composición. ¿Cómo están dispuestos los elementos? ¿Hay líneas de fuerza, puntos focales? ¿Qué tipo de plano es (general, medio, primer plano)?
- analisisSimbolicoImagen: String. Analiza el posible simbolismo de la imagen. ¿Qué representan los objetos, las posturas, la vestimenta? ¿Hay algún mensaje subyacente?
- impactoEmocionalImagen: String. Describe el impacto emocional que la imagen busca generar en el espectador (ej. admiración, extrañeza, patriotismo, etc.).
- contextoHistoricoBreve: String. Proporciona 1-2 frases sobre el contexto histórico general relevante para la fecha y el contenido del artículo.
- analisisDeporteFemenino: Un objeto con campos específicos para el deporte femenino histórico:
    - tipoVestimenta: String (e.g., "Falda pantalón", "Bombachos", "Corsé").
    - espacioPractica: String (e.g., "Público", "Club Privado", "Escolar").
    - nivelCompetitividad: String (e.g., "Recreativo", "Exhibición", "Campeonato").
    - argumentosFavorContra: String (e.g., "Maternidad", "Masculinización", "Salud").
    - terminologiaEspecifica: String (e.g., "Marimacho", "Sportswoman", "Eva moderna").
    - rolEspectador: String (e.g., "Mirada masculina", "Familiar").
    - influenciaExtranjera: String (e.g., "Modelo inglés", "Modelo francés").
- pagina: String. El número de página donde aparece el artículo.
- seccionPeriodico: String. La sección del periódico donde aparece el artículo.
- relevanciaTesis: Un número del 1 al 5 indicando la relevancia del artículo para una tesis sobre historia social y cultural del deporte femenino en España (1900-1939). Sé estricto: 1 es poco relevante, 5 es una fuente absolutamente central.

Sé minucioso y basa tus clasificaciones en la evidencia textual. Devuelve solo el objeto JSON.`;

const articleSchema = {
    type: Type.OBJECT,
    properties: {
        titulo: { type: Type.STRING, description: "El título del artículo." },
        subtitulo: { type: Type.STRING, description: "El subtítulo o entradilla, si existe.", nullable: true },
        publicationInfo: {
            type: Type.OBJECT,
            description: "Información sobre la publicación.",
            properties: {
                name: { type: Type.STRING, description: "Nombre del periódico o publicación." },
                ideology: { type: Type.STRING, description: "Ideología política principal de la publicación." }
            },
            required: ['name', 'ideology']
        },
        fechaPublicacion: { type: Type.STRING, description: "La fecha de publicación en formato YYYY-MM-DD." },
        pagina: { type: Type.STRING, description: "El número de página.", nullable: true },
        seccionPeriodico: { type: Type.STRING, description: "La sección del periódico (ej. 'Deportes', 'Vida Social').", nullable: true },
        resumen: { type: Type.STRING, description: "Un resumen conciso del contenido del artículo en 2-4 frases." },
        transcripcionCompleta: { type: Type.STRING, description: "La transcripción completa y literal del texto del artículo.", nullable: true },
        autoria: {
            type: Type.OBJECT,
            description: "Información sobre el autor.",
            properties: {
                nombre: { type: Type.STRING, description: "Nombre del autor o 'No firmado'." },
                genero: { type: Type.STRING, description: "Género del autor: 'masculino', 'femenino', 'seudónimo_femenino', 'no_identificable'." },
                notaAutoria: { type: Type.STRING, nullable: true, description: "Explicación del indicio de seudónimo o ambigüedad de autoría. Null si no hay." }
            },
            required: ['nombre', 'genero']
        },
        tipoArticulo: { type: Type.STRING, description: "Clasificación del artículo.", nullable: true },
        deportes: {
            type: Type.ARRAY,
            description: "Array con los deportes mencionados.",
            items: { type: Type.STRING }
        },
        protagonistas: {
            type: Type.ARRAY,
            description: "Array de objetos de las personas clave mencionadas.",
            items: {
                type: Type.OBJECT,
                properties: {
                    nombre: { type: Type.STRING },
                    rol: { type: Type.STRING },
                    nacionalidad: { type: Type.STRING }
                },
                required: ['nombre', 'rol', 'nacionalidad']
            }
        },
        tonoDiscurso: {
            type: Type.ARRAY,
            description: "Array con los tonos del discurso que apliquen.",
            items: { type: Type.STRING }
        },
        ejeAnalitico: {
            type: Type.ARRAY,
            description: "Array con los ejes analíticos o debates de fondo.",
            items: { type: Type.STRING }
        },
        tags: {
            type: Type.ARRAY,
            description: "Sugerencias de etiquetas (tags) conceptuales para la tesis.",
            items: { type: Type.STRING }
        },
        representacionCorporal: {
            type: Type.ARRAY,
            description: "Array con las descripciones del cuerpo femenino.",
            items: { type: Type.STRING }
        },
        lenguajeClave: {
            type: Type.ARRAY,
            description: "Array con términos discursivos clave.",
            items: { type: Type.STRING }
        },
        presenciaImagen: { type: Type.STRING, description: "Indicación de si hay una imagen.", nullable: true },
        citaClave: { type: Type.STRING, description: "Una frase que resuma el argumento o tono.", nullable: true },
        busquedasSugeridas: {
            type: Type.ARRAY,
            description: "Sugerencias de términos de búsqueda para hemerotecas digitales.",
            items: {
                type: Type.OBJECT,
                properties: {
                    terminoNormalizado: { type: Type.STRING },
                    terminoEpocaOCR: { type: Type.STRING }
                },
                required: ['terminoNormalizado', 'terminoEpocaOCR']
            },
            nullable: true
        },
        tipoPractica: {
            type: Type.ARRAY,
            description: "Tipo de práctica deportiva.",
            items: { type: Type.STRING },
            nullable: true
        },
        lugarPractica: {
            type: Type.ARRAY,
            description: "Lugar de la práctica deportiva.",
            items: { type: Type.STRING },
            nullable: true
        },
        claseSocial: {
            type: Type.ARRAY,
            description: "Clase social asociada al artículo.",
            items: { type: Type.STRING },
            nullable: true
        },
        analisisDeporteFemenino: {
            type: Type.OBJECT,
            description: "Análisis específico sobre deporte femenino histórico.",
            properties: {
                tipoVestimenta: { type: Type.STRING, nullable: true },
                espacioPractica: { type: Type.STRING, nullable: true },
                nivelCompetitividad: { type: Type.STRING, nullable: true },
                argumentosFavorContra: { type: Type.STRING, nullable: true },
                terminologiaEspecifica: { type: Type.STRING, nullable: true },
                rolEspectador: { type: Type.STRING, nullable: true },
                influenciaExtranjera: { type: Type.STRING, nullable: true }
            },
            nullable: true
        },
        descripcionImagen: { type: Type.STRING, nullable: true },
        analisisComposicionVisual: { type: Type.STRING, nullable: true },
        analisisSimbolicoImagen: { type: Type.STRING, nullable: true },
        impactoEmocionalImagen: { type: Type.STRING, nullable: true },
        contextoHistoricoBreve: { type: Type.STRING, nullable: true },
        relevanciaTesis: { type: Type.INTEGER, nullable: true },
    },
    required: ['titulo', 'publicationInfo', 'fechaPublicacion', 'resumen', 'autoria', 'tipoArticulo', 'deportes', 'protagonistas', 'tonoDiscurso', 'ejeAnalitico', 'tags', 'representacionCorporal', 'lenguajeClave', 'presenciaImagen', 'citaClave', 'busquedasSugeridas', 'tipoPractica', 'lugarPractica', 'claseSocial']
};

export const analyzeArticleWithAI = async (base64Image: string, mimeType: string, extractedText?: string): Promise<any> => {
    const contents: any = {
        parts: [
            { inlineData: { data: base64Image, mimeType: mimeType } }
        ]
    };

    if (extractedText) {
        contents.parts.push({ text: `Texto extraído del documento (OCR previo o capa de texto): """${extractedText}"""` });
    }
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: articleSchema,
            },
        });
        const json = JSON.parse(response.text.trim());
        return json;
    } catch (error) {
        console.error("Error analyzing with Gemini:", error);
        throw new Error("La IA no pudo procesar la imagen. Verifique la calidad de la imagen y que el texto sea legible.");
    }
};

const expertAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        analisisHistoriadorDeporte: { type: Type.STRING },
        analisisHistoriadoraMujer: { type: Type.STRING },
        analisisContextoHistorico: { type: Type.STRING },
    },
    required: ['analisisHistoriadorDeporte', 'analisisHistoriadoraMujer', 'analisisContextoHistorico']
};

export const generateExpertAnalyses = async (transcription: string, date: string): Promise<any> => {
    const prompt = `Analiza el siguiente texto de un artículo de prensa de ${date} desde tres perspectivas expertas. Devuelve un objeto JSON.
    1. analisisHistoriadorDeporte: Como historiador del deporte, analiza el significado del evento, las reglas, la técnica y la cultura deportiva específica.
    2. analisisHistoriadoraMujer: Como historiadora de la mujer, analiza el rol de género, las transgresiones, los discursos sobre el cuerpo y la moralidad.
    3. analisisContextoHistorico: Como historiador general, contextualiza el artículo en la España de la época (política, sociedad, cultura).
    Texto: """${transcription}"""`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: expertAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating expert analyses:", error);
        throw new Error("Error al generar los análisis de expertos.");
    }
};

const publicationProfileSchema = {
    type: Type.OBJECT,
    properties: {
        lugarPublicacion: { type: Type.STRING },
        ideologia: { type: Type.STRING },
        audiencia: { type: Type.STRING },
        notas: { type: Type.STRING },
    },
    required: ['lugarPublicacion', 'ideologia', 'audiencia', 'notas']
};

export const generatePublicationProfile = async (publicationName: string): Promise<any> => {
    const prompt = `Genera un perfil para la publicación española "${publicationName}". Proporciona: lugar de publicación, ideología principal, audiencia objetivo y notas breves sobre su historia y relevancia. Devuelve un JSON.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: publicationProfileSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating publication profile:", error);
        throw new Error("No se pudo generar el perfil de la publicación.");
    }
};

const synthesisReportSchema = {
    type: Type.OBJECT,
    properties: {
        summary: { type: Type.STRING },
        themes: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { theme: { type: Type.STRING }, count: { type: Type.INTEGER } } } },
        protagonists: { type: Type.ARRAY, items: { type: Type.STRING } },
        keyQuotes: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedArguments: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['summary', 'themes', 'protagonists', 'keyQuotes', 'suggestedArguments']
};

export const generateSynthesisReport = async (articles: Article[]): Promise<any> => {
    const recentArticles = articles.slice(0, 100); // Stability improvement
    const prompt = `Analiza este corpus de artículos de prensa histórica sobre deporte femenino. Genera un informe de síntesis en formato JSON. Incluye:
    - summary: Un resumen ejecutivo de 3-4 frases sobre las tendencias generales.
    - themes: Los 5 ejes analíticos más comunes con su recuento.
    - protagonists: Lista de los 5 protagonistas más mencionados.
    - keyQuotes: 3-5 citas clave representativas extraídas de los artículos.
    - suggestedArguments: 3 posibles líneas argumentales para un capítulo de tesis basadas en esta evidencia.
    
    Corpus: ${JSON.stringify(recentArticles.map(a => ({ titulo: a.titulo, resumen: a.resumen, ejeAnalitico: a.ejeAnalitico, protagonistas: a.protagonistas, citaClave: a.citaClave })))}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: synthesisReportSchema,
            },
        });
        const json = JSON.parse(response.text.trim());
        return { ...json, includedArticles: recentArticles.map(a => ({ id: a.id, title: a.titulo })) };
    } catch (error) {
        console.error("Error generating synthesis report with Gemini:", error);
        throw new Error(JSON.stringify(error));
    }
};

const advancedPaperAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "El título completo del paper." },
        authors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Una lista con los nombres de los autores." },
        journal: { type: Type.STRING, description: "El nombre de la revista o publicación académica.", nullable: true },
        publicationYear: { type: Type.STRING, description: "El año de publicación del paper.", nullable: true },
        aiSummary: { type: Type.STRING },
        aiKeyArguments: { type: Type.ARRAY, items: { type: Type.STRING } },
        aiMethodology: { type: Type.STRING },
        aiContribution: { type: Type.STRING },
        aiHistoriographicalDebate: { type: Type.STRING },
        aiTheoreticalFramework: { type: Type.STRING },
        aiPrimarySources: { type: Type.STRING },
        aiFutureResearch: { type: Type.STRING },
        aiBibliography: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    author: { type: Type.STRING },
                    isEssential: { type: Type.BOOLEAN },
                    reason: { type: Type.STRING }
                }
            }
        },
        aiSchoolOfThought: { type: Type.STRING },
        aiAuthorConcepts: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING }
                }
            }
        },
        aiExtractedData: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING }
                }
            }
        },
        aiCriticalAnalysis: { type: Type.STRING },
        aiKeyThesisPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        aiConnectionsToThesis: { type: Type.STRING },
        linkedArticleIds: { type: Type.ARRAY, items: { type: Type.STRING } },
        keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        abstract: { type: Type.STRING },
    },
    required: [
        'title', 
        'authors',
        'aiSummary', 
        'aiKeyArguments', 
        'aiMethodology', 
        'aiContribution', 
        'aiHistoriographicalDebate', 
        'aiTheoreticalFramework', 
        'aiPrimarySources', 
        'aiFutureResearch', 
        'aiCriticalAnalysis', 
        'aiKeyThesisPoints', 
        'aiConnectionsToThesis', 
        'linkedArticleIds', 
        'keywords', 
        'abstract'
    ]
};

export const generateAdvancedPaperAnalysis = async (paperText: string, articles: Article[]): Promise<any> => {
    const prompt = `Actúa como un historiador experto. Has leído un paper académico y ahora debes analizarlo en el contexto de una base de datos de artículos de prensa histórica para una tesis sobre deporte femenino en España (1900-1939).

    **Paper a analizar:**
    """${paperText.substring(0, 20000)}..."""

    **Contexto (artículos de prensa disponibles):**
    ${JSON.stringify(articles.map(a => ({ id: a.id, title: a.titulo, summary: a.resumen, themes: a.ejeAnalitico })).slice(0, 50))}

    **Tu Tarea:**
    Devuelve un objeto JSON con los siguientes campos:
    - title: El título completo y exacto del paper.
    - authors: Un array con los nombres de todos los autores.
    - journal: El nombre de la revista o publicación académica. Si no se encuentra, devuelve null.
    - publicationYear: El año de publicación del paper. Si no se encuentra, devuelve null.
    - abstract: El abstract del paper.
    - keywords: Las palabras clave (keywords) del paper.
    - aiSummary: Resumen conciso del paper.
    - aiKeyArguments: Array de los argumentos principales del paper.
    - aiMethodology: Metodología utilizada.
    - aiContribution: Contribución principal al campo.
    - aiHistoriographicalDebate: Con qué debates dialoga.
    - aiTheoreticalFramework: Marco teórico.
    - aiPrimarySources: Fuentes primarias clave que utiliza.
    - aiFutureResearch: Futuras vías de investigación que sugiere.
    - aiBibliography: Un array de objetos { title, author, isEssential, reason } con las referencias bibliográficas más importantes citadas en el paper.
    - aiSchoolOfThought: La escuela de pensamiento o marco teórico al que pertenece el autor.
    - aiAuthorConcepts: Un array de objetos { term, definition } con conceptos o términos técnicos creados o definidos por el autor.
    - aiExtractedData: Un array de objetos { label, value } con datos estructurados o tablas extraídas del texto.
    - aiCriticalAnalysis: Análisis crítico (fortalezas/debilidades) para la tesis.
    - aiKeyThesisPoints: Array de puntos/datos clave del paper directamente relevantes para la tesis.
    - aiConnectionsToThesis: Cómo se conecta con los temas de la tesis.
    - linkedArticleIds: **MUY IMPORTANTE:** Un array de IDs de los artículos de prensa del contexto que este paper podría citar, analizar o contextualizar. Sé muy selectivo.
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: advancedPaperAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error in advanced paper analysis:", error);
        throw new Error("La IA no pudo realizar el análisis avanzado del paper.");
    }
};

const chapterAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        aiSuggestions: {
            type: Type.OBJECT,
            properties: {
                argumentSummary: { type: Type.STRING },
                themesToExpand: { type: Type.ARRAY, items: { type: Type.STRING } },
                criticalQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                structuralFeedback: { type: Type.STRING },
                counterArguments: { type: Type.ARRAY, items: { type: Type.STRING } },
                gapsInEvidence: { type: Type.ARRAY, items: { type: Type.STRING } },
                academicToneFeedback: { type: Type.STRING },
                citationSuggestions: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            textFromChapter: { type: Type.STRING },
                            suggestedSourceId: { type: Type.STRING },
                            suggestedSourceTitle: { type: Type.STRING },
                            reason: { type: Type.STRING }
                        },
                        required: ['textFromChapter', 'suggestedSourceId', 'suggestedSourceTitle', 'reason']
                    }
                }
            },
            required: ['argumentSummary', 'themesToExpand', 'criticalQuestions', 'structuralFeedback', 'counterArguments', 'citationSuggestions', 'gapsInEvidence', 'academicToneFeedback']
        },
        linkedArticles: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, justification: { type: Type.STRING } } } },
        linkedPapers: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, justification: { type: Type.STRING } } } },
        linkedTheses: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, justification: { type: Type.STRING } } } }
    },
    required: ['aiSuggestions', 'linkedArticles', 'linkedPapers', 'linkedTheses']
};


export const analyzeThesisChapter = async (chapterContent: string, articles: Article[], papers: Paper[], publishedTheses: PublishedThesis[]): Promise<any> => {
  const prompt = `Eres un director de tesis experto en historia de España. Tu tarea es analizar un borrador de capítulo de tesis y proporcionar feedback constructivo y accionable.

**Borrador del Capítulo:**
"""
${chapterContent.substring(0, 20000)}...
"""

**Fuentes Disponibles en la Base de Datos del Investigador:**
- **Artículos de Prensa (${articles.length}):** ${JSON.stringify(articles.map(a => ({ id: a.id, title: a.titulo, summary: a.resumen, keyQuote: a.citaClave })).slice(0, 50))}
- **Papers Académicos (${papers.length}):** ${JSON.stringify(papers.map(p => ({ id: p.id, title: p.title, arguments: p.aiKeyArguments })).slice(0, 50))}
- **Tesis Publicadas (${publishedTheses.length}):** ${JSON.stringify(publishedTheses.map(t => ({ id: t.id, title: t.title, argument: t.aiCentralArgument })).slice(0, 50))}

**Tu Tarea (Devolver en JSON):**
1.  **aiSuggestions**: Proporciona un feedback completo.
    -   \`argumentSummary\`: Resume el argumento principal del capítulo en 2-3 frases.
    -   \`themesToExpand\`: Sugiere 2-3 temas o ideas presentes en el borrador que podrían ser desarrollados con más profundidad.
    -   \`criticalQuestions\`: Plantea 2-3 preguntas críticas que el autor debería hacerse sobre su propio argumento o evidencia.
    -   \`structuralFeedback\`: Ofrece una breve evaluación de la estructura y fluidez del capítulo.
    -   \`gapsInEvidence\`: Identifica puntos específicos donde el argumento carece de evidencia empírica (prensa) o bibliográfica.
    -   \`academicToneFeedback\`: Evalúa si el tono es suficientemente académico y sugiere mejoras.
    -   \`counterArguments\`: Sugiere 1-2 posibles contraargumentos o perspectivas alternativas que el autor podría considerar.
    -   \`citationSuggestions\`: **(MUY IMPORTANTE)** Identifica hasta 5 frases o afirmaciones específicas en el borrador que necesiten una cita. Para cada una, sugiere la fuente MÁS RELEVANTE de la base de datos (artículo, paper o tesis), proporcionando su ID, título y una breve razón.
2.  **linkedArticles**: Identifica los 5 artículos de prensa más relevantes para este capítulo y proporciona una justificación para cada uno.
3.  **linkedPapers**: Identifica los 3 papers académicos más relevantes para este capítulo y proporciona una justificación para cada uno.
4.  **linkedTheses**: Identifica hasta 2 tesis publicadas más relevantes para este capítulo y proporciona una justificación para cada una.
`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: chapterAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error analyzing thesis chapter:", error);
        throw new Error("La IA no pudo analizar el capítulo de la tesis.");
    }
};

const chatResponseSchema = {
    type: Type.OBJECT,
    properties: {
        answer: { type: Type.STRING, description: "La respuesta del asistente." },
        citedSources: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    type: { type: Type.STRING }
                },
                required: ['id', 'title', 'type']
            }
        }
    },
    required: ['answer', 'citedSources']
};

export const askResearchAssistant = async (query: string, context: { articles: Article[], papers: Paper[], chapters: ThesisChapter[] }): Promise<any> => {
    const contextStr = `
    Artículos: ${JSON.stringify(context.articles.map(a => ({ id: a.id, title: a.titulo, summary: a.resumen, date: a.fechaPublicacion, themes: a.ejeAnalitico })).slice(0, 30))}
    Papers: ${JSON.stringify(context.papers.map(p => ({ id: p.id, title: p.title, summary: p.aiSummary, arguments: p.aiKeyArguments })).slice(0, 20))}
    Capítulos: ${JSON.stringify(context.chapters.map(c => ({ id: c.id, title: c.title, contentSnippet: c.content.substring(0, 500) })))}
    `;

    const prompt = `Eres un asistente de investigación doctoral. Responde a la pregunta del usuario basándote EXCLUSIVAMENTE en el contexto proporcionado (sus fuentes).
    
    Pregunta: "${query}"
    
    Contexto:
    ${contextStr}
    
    Devuelve un JSON con:
    - answer: Tu respuesta razonada y académica.
    - citedSources: Array de fuentes del contexto que has usado para construir tu respuesta.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: chatResponseSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error en el asistente de chat.");
    }
};

const publicationAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        editorialLineSummary: { type: Type.STRING },
        discursiveTone: { type: Type.STRING },
        preferredTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
        evolutionOverTime: { type: Type.STRING }
    },
    required: ['editorialLineSummary', 'discursiveTone', 'preferredTopics', 'evolutionOverTime']
};

export const analyzePublicationCorpus = async (publicationName: string, articles: Article[]): Promise<any> => {
    const prompt = `Analiza el corpus de artículos de la publicación "${publicationName}".
    
    Artículos: ${JSON.stringify(articles.map(a => ({ title: a.titulo, date: a.fechaPublicacion, summary: a.resumen, tone: a.tonoDiscurso, theme: a.ejeAnalitico })))}
    
    Genera un perfil editorial en JSON:
    - editorialLineSummary: Resumen de la línea editorial inferida.
    - discursiveTone: Tono predominante.
    - preferredTopics: Lista de temas recurrentes.
    - evolutionOverTime: Breve descripción de cómo ha cambiado la cobertura en el tiempo (si aplica).
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: publicationAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error analizando el corpus de la publicación.");
    }
};

const coverageAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['strengths', 'gaps', 'suggestions']
};

export const generateCoverageAnalysis = async (articles: Article[], papers: Paper[]): Promise<any> => {
    const prompt = `Realiza un análisis de cobertura (Gap Analysis) de la base de datos de investigación.
    
    Artículos (Fuentes Primarias): ${articles.length} items. Temas principales: ${JSON.stringify(articles.slice(0,50).map(a => a.ejeAnalitico))}
    Papers (Bibliografía Secundaria): ${papers.length} items. Argumentos clave: ${JSON.stringify(papers.slice(0,20).map(p => p.aiKeyArguments))}
    
    Identifica:
    - strengths: Áreas temáticas bien cubiertas.
    - gaps: Temas, periodos o perspectivas que faltan o están poco representados.
    - suggestions: Sugerencias concretas para buscar nuevas fuentes.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: coverageAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error generando análisis de cobertura.");
    }
};

const relatedContentSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            sourceId: { type: Type.STRING },
            sourceType: { type: Type.STRING, enum: ['article', 'paper', 'chapter', 'thesis'] },
            title: { type: Type.STRING },
            justification: { type: Type.STRING, description: "Una justificación breve (1-2 frases) de por qué este contenido está relacionado." }
        },
        required: ['sourceId', 'sourceType', 'title', 'justification']
    }
};

export const findRelatedContent = async (source: Article | Paper | ThesisChapter, context: { articles: Article[], papers: Paper[], chapters: ThesisChapter[] }): Promise<RelatedContent[]> => {
    const isArticle = 'publicationId' in source;
    const isChapter = 'part' in source;
    
    let sourceSummary;
    if (isArticle) {
        sourceSummary = { id: source.id, type: 'article', title: (source as Article).titulo, summary: (source as Article).resumen, themes: (source as Article).ejeAnalitico };
    } else if (isChapter) {
        sourceSummary = { id: source.id, type: 'chapter', title: (source as ThesisChapter).title, content: (source as ThesisChapter).content?.substring(0, 1000), tags: (source as ThesisChapter).tags };
    } else {
        sourceSummary = { id: source.id, type: 'paper', title: (source as Paper).title, summary: (source as Paper).aiSummary, arguments: (source as Paper).aiKeyArguments };
    }

    const contextSummary = {
        articles: context.articles.filter(a => a.id !== source.id).map(a => ({ id: a.id, title: a.titulo, themes: a.ejeAnalitico })),
        papers: context.papers.filter(p => p.id !== source.id).map(p => ({ id: p.id, title: p.title, keywords: p.keywords })),
        chapters: context.chapters.filter(c => c.id !== source.id).map(c => ({ id: c.id, title: c.title, tags: c.tags }))
    };

    const prompt = `Actúa como un asistente de investigación experto. Tu tarea es encontrar contenido relacionado para un documento fuente dentro de un corpus de investigación.

  **Documento Fuente:**
  ${JSON.stringify(sourceSummary)}

  **Corpus de Investigación Disponible (Contexto):**
  ${JSON.stringify(contextSummary)}

  **Instrucciones:**
  1. Analiza el documento fuente.
  2. Revisa el corpus de investigación y encuentra hasta 5 de los documentos más relevantes.
  3. La relevancia puede basarse en temas compartidos, protagonistas, debates historiográficos, metodologías, o cualquier otra conexión significativa.
  4. Para cada documento relacionado que encuentres, proporciona una justificación concisa (1-2 frases) explicando el porqué de la conexión.
  5. Devuelve el resultado como un array de objetos JSON. No incluyas el documento fuente en los resultados.
  `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: relatedContentSchema,
            },
        });
        const json = JSON.parse(response.text.trim());
        return json;
    } catch (error) {
        console.error("Error finding related content:", error);
        throw new Error("La IA no pudo encontrar contenido relacionado. Inténtelo de nuevo más tarde.");
    }
};

const comparativeAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        comparisonSummary: { type: Type.STRING, description: "Un resumen de 2-3 frases comparando los dos artículos en general." },
        toneComparison: { type: Type.STRING, description: "Análisis comparativo del tono discursivo de ambos artículos." },
        bodyRepresentationComparison: { type: Type.STRING, description: "Análisis comparativo de cómo se representa el cuerpo femenino en ambos artículos." },
        keyDifferences: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de 3-5 diferencias clave entre los artículos." },
        keySimilarities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de 3-5 similitudes clave entre los artículos." },
    },
    required: ['comparisonSummary', 'toneComparison', 'bodyRepresentationComparison', 'keyDifferences', 'keySimilarities']
};

export const generateComparativeAnalysis = async (article1: Article, article2: Article): Promise<any> => {
    const summary1 = { titulo: article1.titulo, fecha: article1.fechaPublicacion, resumen: article1.resumen, tono: article1.tonoDiscurso, representacion_corporal: article1.representacionCorporal };
    const summary2 = { titulo: article2.titulo, fecha: article2.fechaPublicacion, resumen: article2.resumen, tono: article2.tonoDiscurso, representacion_corporal: article2.representacionCorporal };

    const prompt = `Realiza un análisis comparativo profundo entre estos dos artículos de prensa histórica sobre deporte femenino:
    
    Artículo 1: ${JSON.stringify(summary1)}
    Artículo 2: ${JSON.stringify(summary2)}
    
    Devuelve un JSON con:
    - comparisonSummary: Resumen general de la comparación.
    - toneComparison: Diferencias/similitudes en la actitud del autor.
    - bodyRepresentationComparison: Cómo se describe a la mujer en cada uno.
    - keyDifferences: Lista de contrastes principales.
    - keySimilarities: Lista de puntos en común.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: comparativeAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error generando análisis comparativo.");
    }
};

const synthesisNotesSchema = {
    type: Type.OBJECT,
    properties: {
        synthesis: { type: Type.STRING, description: "La síntesis de las notas seleccionadas." },
        keyThemes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Temas clave identificados en las notas." },
        connections: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Conexiones entre las notas." },
        suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Siguientes pasos sugeridos." }
    },
    required: ['synthesis', 'keyThemes', 'connections', 'suggestedNextSteps']
};

export const synthesizeNotesWithAI = async (notes: ResearchNote[]): Promise<any> => {
    const prompt = `Analiza el siguiente conjunto de notas de investigación y genera una síntesis preliminar para un informe de tesis.
    
    Notas: ${JSON.stringify(notes.map(n => ({ title: n.title, content: n.content, tags: n.tags })))}
    
    Genera un JSON con:
    - synthesis: Una síntesis coherente de las notas (3-5 párrafos).
    - keyThemes: Temas clave identificados.
    - connections: Conexiones detectadas entre las notas.
    - suggestedNextSteps: Siguientes pasos sugeridos para la investigación.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: synthesisNotesSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error synthesizing notes:", error);
        throw new Error("No se pudo sintetizar las notas.");
    }
};

export const refineArticleFieldWithAI = async (transcription: string, fieldName: string): Promise<{ refinedValue: any }> => {
    let prompt = "";
    let schema: any;

    switch (fieldName) {
        case 'resumen':
            prompt = `Basándote en la siguiente transcripción de un artículo de prensa histórica, genera un resumen conciso de 2-4 frases.
            Transcripción: """${transcription}"""`;
            schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.STRING } } };
            break;
        case 'protagonistas':
            prompt = `Extrae los protagonistas del siguiente texto. **Instrucción CRÍTICA: Extrae únicamente nombres propios de personas reales (ej. "Lilí Álvarez", "Rosa Torras"). No extraigas bajo ninguna circunstancia términos genéricos como "dama", "señorita", "girl", "chicas", "féminas", "espectadora" o roles como "la campeona".**
            Transcripción: """${transcription}"""`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    refinedValue: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                nombre: { type: Type.STRING },
                                rol: { type: Type.STRING },
                                nacionalidad: { type: Type.STRING }
                            }
                        }
                    }
                }
            };
            break;
        case 'contextoHistoricoBreve':
             prompt = `Basándote en la transcripción, proporciona un contexto histórico breve (1-2 frases).
             Transcripción: """${transcription}"""`;
             schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.STRING } } };
             break;
        case 'claseSocial':
             prompt = `Analiza el lenguaje, el tono y el contexto del siguiente texto para identificar la clase social asociada (ej: elite, alta_burguesia, clase_media, popular, obrera). Busca marcadores de distinción, actividades de ocio exclusivas o lenguaje popular.
             Transcripción: """${transcription}"""`;
             schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.ARRAY, items: { type: Type.STRING } } } };
             break;
        case 'citaClave':
             prompt = `Extrae una cita clave representativa.
             Transcripción: """${transcription}"""`;
             schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.STRING } } };
             break;
        case 'ejeAnalitico':
             prompt = `Identifica los ejes analíticos principales o debates de fondo (ej. modernidad, estética, maternidad, debate_medico).
             Transcripción: """${transcription}"""`;
             schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.ARRAY, items: { type: Type.STRING } } } };
             break;
        case 'tonoDiscurso':
             prompt = `Analiza el tono del discurso (ej. higienista, moralista, satírico, reivindicativo).
             Transcripción: """${transcription}"""`;
             schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.ARRAY, items: { type: Type.STRING } } } };
             break;
        case 'tipoArticulo':
             prompt = `Identifica el tipo de artículo (noticia, crónica, reportaje, entrevista, opinión, sátira).
             Transcripción: """${transcription}"""`;
             schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.STRING } } };
             break;
        default:
            throw new Error(`Campo ${fieldName} no soportado para refinamiento.`);
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error refining field:", error);
        throw new Error("Error al refinar el campo con IA.");
    }
};

const socialNetworkSchema = {
    type: Type.OBJECT,
    properties: {
        analysisReport: { type: Type.STRING },
        centralFigures: { type: Type.ARRAY, items: { type: Type.STRING } },
        keyRelationships: { type: Type.ARRAY, items: { type: Type.STRING } },
        potentialClusters: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['analysisReport', 'centralFigures', 'keyRelationships', 'potentialClusters']
};

export const refineAcademicTone = async (text: string): Promise<{ refinedValue: string }> => {
    const prompt = `Como un editor académico experto, refina el siguiente fragmento de un capítulo de tesis para mejorar su tono, precisión y fluidez académica. Mantén el significado original pero eleva el lenguaje.
    Texto: """${text}"""`;
    const schema = { type: Type.OBJECT, properties: { refinedValue: { type: Type.STRING } } };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error refining academic tone:", error);
        throw new Error("Error al refinar el tono académico.");
    }
};

export const generateChapterOutline = async (title: string, content: string): Promise<{ outline: { id: string; text: string; level: number }[] }> => {
    const prompt = `Genera un esquema estructurado (H1, H2, H3) para el siguiente capítulo de tesis titulado "${title}". Identifica las secciones lógicas basadas en el contenido.
    Contenido: """${content.substring(0, 10000)}"""`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            outline: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        text: { type: Type.STRING },
                        level: { type: Type.INTEGER }
                    },
                    required: ['id', 'text', 'level']
                }
            }
        },
        required: ['outline']
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating outline:", error);
        throw new Error("Error al generar el esquema del capítulo.");
    }
};

export const generateHistoriographicalDraft = async (topic: string, papers: Paper[]): Promise<{ draft: string }> => {
    const prompt = `Genera un borrador de 3-4 párrafos para la sección historiográfica de un capítulo de tesis sobre "${topic}". Utiliza la información de los siguientes papers académicos de la base de datos del investigador.
    Papers: ${JSON.stringify(papers.map(p => ({ title: p.title, authors: p.authors, arguments: p.aiKeyArguments, debate: p.aiHistoriographicalDebate })).slice(0, 10))}
    El tono debe ser de revisión crítica de la literatura académica.`;
    const schema = { type: Type.OBJECT, properties: { draft: { type: Type.STRING } } };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating historiographical draft:", error);
        throw new Error("Error al generar el borrador historiográfico.");
    }
};

export const suggestSemanticConnections = async (text: string, articles: Article[], papers: Paper[]): Promise<{ connections: RelatedContent[] }> => {
    const prompt = `Analiza el siguiente texto de un capítulo de tesis e identifica conexiones semánticas profundas con las fuentes disponibles. Busca relaciones que no sean obvias por palabras clave, sino por conceptos, debates o periodos.
    Texto: """${text.substring(0, 5000)}"""
    
    Fuentes:
    - Prensa: ${JSON.stringify(articles.map(a => ({ id: a.id, title: a.titulo, summary: a.resumen })).slice(0, 30))}
    - Papers: ${JSON.stringify(papers.map(p => ({ id: p.id, title: p.title, arguments: p.aiKeyArguments })).slice(0, 20))}
    
    Devuelve un array de conexiones con: sourceId, sourceType, title y justification.`;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            connections: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        sourceId: { type: Type.STRING },
                        sourceType: { type: Type.STRING },
                        title: { type: Type.STRING },
                        justification: { type: Type.STRING }
                    },
                    required: ['sourceId', 'sourceType', 'title', 'justification']
                }
            }
        },
        required: ['connections']
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error suggesting semantic connections:", error);
        throw new Error("Error al sugerir conexiones semánticas.");
    }
};

export const generateSocialNetworkAnalysis = async (data: any[]): Promise<any> => {
    const prompt = `Analiza la siguiente red social de protagonistas extraída de prensa histórica (co-ocurrencias).
    
    Datos: ${JSON.stringify(data.slice(0, 50))}
    
    Genera un informe interpretativo breve sobre quiénes son las figuras centrales, qué grupos se forman y qué significa esto para la historia social del deporte.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: socialNetworkSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error analizando red social.");
    }
};

const publishedThesisSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING },
        author: { type: Type.STRING },
        publicationYear: { type: Type.STRING },
        aiCentralArgument: { type: Type.STRING, description: "El argumento central de la tesis." },
        aiStructuralAnalysis: { type: Type.STRING, description: "Un resumen capítulo por capítulo de la estructura." },
        aiMethodologicalAnalysis: { type: Type.STRING, description: "Análisis de la metodología utilizada." },
        aiHistoriographicalPositioning: { type: Type.STRING, description: "Posicionamiento historiográfico de la tesis." },
        aiPrimarySourcesAnalysis: { type: Type.STRING, description: "Análisis de las fuentes primarias utilizadas." },
        aiInspirationForYourThesis: { type: Type.STRING, description: "Cómo esta tesis puede inspirar tu propia investigación." },
        tags: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['title', 'author', 'publicationYear', 'aiCentralArgument', 'aiStructuralAnalysis', 'aiMethodologicalAnalysis', 'aiHistoriographicalPositioning', 'aiPrimarySourcesAnalysis', 'aiInspirationForYourThesis', 'tags']
};

export const analyzePublishedThesis = async (thesisText: string, context: { articles: Article[], papers: Paper[] }): Promise<any> => {
    const contextStr = `
    Tu Base de Datos (Contexto):
    - Artículos de Prensa (${context.articles.length}): ${JSON.stringify(context.articles.map(a => ({ title: a.titulo, summary: a.resumen, themes: a.ejeAnalitico })).slice(0, 50))}
    - Papers Académicos (${context.papers.length}): ${JSON.stringify(context.papers.map(p => ({ title: p.title, arguments: p.aiKeyArguments })).slice(0, 20))}
    `;

    const prompt = `Actúa como un experto académico. Analiza el siguiente texto completo de una tesis doctoral publicada.
    
    Texto de la Tesis (primeros 30k caracteres):
    """${thesisText.substring(0, 30000)}..."""

    ${contextStr}

    Tu tarea es extraer los metadatos y realizar un análisis profundo.
    En el campo 'aiInspirationForYourThesis', conecta explícitamente los hallazgos de esta tesis con los documentos de TU base de datos (contexto proporcionado). ¿Qué artículos de tu base de datos podrían dialogar con esta tesis? ¿Qué papers abordan temas similares?

    Devuelve un JSON con:
    - title: Título de la tesis.
    - author: Autor.
    - publicationYear: Año.
    - aiCentralArgument: Argumento central.
    - aiStructuralAnalysis: Resumen estructural.
    - aiMethodologicalAnalysis: Metodología.
    - aiHistoriographicalPositioning: Con qué autores debate.
    - aiPrimarySourcesAnalysis: Qué fuentes usa.
    - aiInspirationForYourThesis: Conexiones con TU corpus y sugerencias.
    - tags: Palabras clave.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: publishedThesisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error analyzing published thesis:", error);
        throw new Error("La IA no pudo analizar la tesis.");
    }
};

const historiographicalReviewSchema = {
    type: Type.OBJECT,
    properties: {
        primarySourceSynthesis: { type: Type.STRING },
        academicDebateReview: { type: Type.STRING },
        thesisConnection: { type: Type.STRING },
        newResearchQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['primarySourceSynthesis', 'academicDebateReview', 'thesisConnection', 'newResearchQuestions']
};

export const generateHistoriographicalReview = async (topic: string, articles: Article[], papers: Paper[], chapters: ThesisChapter[]): Promise<any> => {
    const prompt = `Realiza una revisión historiográfica sobre el tema: "${topic}".
    
    Fuentes Primarias: ${JSON.stringify(articles.map(a => ({ title: a.titulo, summary: a.resumen })).slice(0, 30))}
    Bibliografía Secundaria: ${JSON.stringify(papers.map(p => ({ title: p.title, arguments: p.aiKeyArguments })).slice(0, 15))}
    Estado de la Tesis: ${JSON.stringify(chapters.map(c => ({ title: c.title, summary: c.aiSuggestions?.argumentSummary })))}
    
    Genera un informe estructurado.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: historiographicalReviewSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error generando revisión historiográfica.");
    }
};

const crossAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        analysisText: { type: Type.STRING },
        citedSources: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: {type: Type.STRING}, title: {type: Type.STRING}, type: {type: Type.STRING} } } }
    },
    required: ['analysisText', 'citedSources']
};

export const generateCrossAnalysis = async (params: any, articles: Article[], papers: Paper[], chapters: ThesisChapter[]): Promise<any> => {
    const prompt = `Realiza un análisis cruzado con el título: "${params.title}".
    Perspectiva: ${params.perspective}.
    Palabra clave: ${params.keyword}.
    
    Fuentes disponibles:
    ${JSON.stringify(articles.slice(0, 20).map(a => ({id: a.id, title: a.titulo, content: a.resumen})))}
    ${JSON.stringify(papers.slice(0, 10).map(p => ({id: p.id, title: p.title, content: p.aiSummary})))}
    
    Escribe un ensayo analítico y lista las fuentes citadas.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: crossAnalysisSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error generando análisis cruzado.");
    }
};



const publicationComparisonSchema = {
    type: Type.OBJECT,
    properties: {
        comparisonReport: { type: Type.STRING }
    },
    required: ['comparisonReport']
};

export const generatePublicationComparison = async (pub1: any, pub2: any): Promise<any> => {
    const prompt = `Compara las líneas editoriales de dos publicaciones basándote en sus artículos.
    
    Publicación 1 (${pub1.name}): ${JSON.stringify(pub1.articles.slice(0, 20).map((a: any) => ({title: a.titulo, summary: a.resumen, tone: a.tonoDiscurso})))}
    Publicación 2 (${pub2.name}): ${JSON.stringify(pub2.articles.slice(0, 20).map((a: any) => ({title: a.titulo, summary: a.resumen, tone: a.tonoDiscurso})))}
    
    Destaca diferencias ideológicas, de tono y temas prioritarios.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: publicationComparisonSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error comparando publicaciones.");
    }
};



const researchQuestionsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING, description: "La pregunta de investigación sugerida." },
            factors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Factores asociados a la pregunta." }
        },
        required: ['question', 'factors']
    }
};

export const generateResearchQuestions = async (articles: Article[], papers: Paper[]): Promise<{ question: string; factors: string[] }[]> => {
    const prompt = `Actúa como un director de tesis experto en historia social y cultural del deporte femenino en España (1900-1939).
    Basándote en la siguiente base de datos de artículos de prensa y papers académicos, genera 5 preguntas de investigación originales, profundas y viables para una tesis doctoral.
    Para cada pregunta, identifica 3-5 factores clave asociados que deberían investigarse para responderla.
    
    Ejemplo de salida esperada:
    Pregunta: ¿Cómo contribuyó la prensa a la expansión del deporte femenino?
    Factores: construcción de narrativas, publicidad, espacios de moda deportiva.
    
    Datos de la investigación:
    Artículos (muestra): ${JSON.stringify(articles.slice(0, 30).map(a => ({ titulo: a.titulo, resumen: a.resumen, ejes: a.ejeAnalitico })))}
    Papers (muestra): ${JSON.stringify(papers.slice(0, 10).map(p => ({ titulo: p.title, abstract: p.abstract })))}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: researchQuestionsSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        throw new Error("Error generando preguntas de investigación.");
    }
};

export const generateHistoriographicalDebates = async (papers: Paper[]): Promise<string> => {
    const prompt = `Actúa como un catedrático experto en Historiografía.
    A continuación te proporciono los resúmenes y metadatos de ${papers.length} papers académicos recopilados por un investigador.
    
    Tu tarea es realizar un "Estado de la Cuestión" avanzado, buscando explícitamente DEBATES HISTORIOGRÁFICOS y CONTRADICCIONES entre los autores.
    
    Instrucciones:
    1. Identifica al menos 2 o 3 grandes temas de debate donde los autores no estén de acuerdo o tengan enfoques divergentes.
    2. Para cada debate, explica claramente la postura de cada autor/paper involucrado. (Ej: "Mientras que el Paper A argumenta que el tenis fue emancipador, el Paper B sostiene que reforzó los roles de clase").
    3. Señala qué vacíos o "huecos" (gaps) dejan estos debates que la tesis del investigador podría llenar.
    4. Escribe la respuesta en formato Markdown, usando encabezados (##, ###), listas y negritas para facilitar la lectura.
    5. Utiliza un tono académico, riguroso y crítico.

    PAPERS ACADÉMICOS:
    ${papers.map(p => `
    ---
    TÍTULO: ${p.title}
    AUTORES: ${p.authors?.join(', ')}
    AÑO: ${p.publicationYear}
    ABSTRACT: ${p.abstract}
    ANÁLISIS IA PREVIO: ${p.aiSummary || ''} ${p.aiHistoriographicalDebate || ''}
    `).join('\n')}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating debates:", error);
        throw new Error("No se pudieron generar los debates historiográficos.");
    }
};

export const analyzeConsensusDissent = async (papers: Paper[]): Promise<{ topic: string; consensus: string; dissent: string }[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const context = papers.map(p => `PAPER: ${p.title}\nABSTRACT: ${p.abstract}\nKEY ARGUMENTS: ${p.aiKeyArguments?.join(', ')}`).join('\n\n');
    
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following scientific papers to find points of consensus and dissent on key historiographical topics.\n\n${context}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        topic: { type: Type.STRING },
                        consensus: { type: Type.STRING },
                        dissent: { type: Type.STRING }
                    },
                    required: ["topic", "consensus", "dissent"]
                }
            }
        }
    });
    return JSON.parse(response.text);
};

export const generateHistoriographicalMatrix = async (papers: Paper[]): Promise<{ paperTitle: string; debates: { debate: string; position: string }[] }[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const context = papers.map(p => `PAPER: ${p.title}\nSUMMARY: ${p.aiSummary}`).join('\n\n');
    
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a historiographical matrix for these papers. For each paper, identify its position on key debates (e.g., gender, class, nationalism).\n\n${context}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        paperTitle: { type: Type.STRING },
                        debates: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    debate: { type: Type.STRING },
                                    position: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            }
        }
    });
    return JSON.parse(response.text);
};

export const synthesizeMultiSource = async (papers: Paper[], topic: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const context = papers.map(p => `PAPER: ${p.title}\nCONTENT: ${p.fullText || p.abstract}`).join('\n\n');
    
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Synthesize the following sources regarding the topic: "${topic}". Write a cohesive academic paragraph.\n\n${context}`,
    });
    return response.text;
};

export const askPaperAssistant = async (paper: Paper, question: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const context = `PAPER TITLE: ${paper.title}\nFULL TEXT: ${paper.fullText || paper.abstract}\nAI SUMMARY: ${paper.aiSummary}`;
    
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a research assistant. Answer the question based ONLY on the provided paper content.\n\nCONTEXT:\n${context}\n\nQUESTION: ${question}`,
    });
    return response.text;
};
export const performSemanticSearch = async (query: string, articles: Article[]): Promise<string[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const prompt = `Actúa como un motor de búsqueda semántica experto en historia.
    El usuario busca: "${query}"
    
    A continuación tienes una lista de artículos con sus IDs, títulos y resúmenes.
    Tu tarea es identificar los 10 artículos MÁS RELEVANTES para la búsqueda del usuario, incluso si no contienen las palabras exactas (busca por significado, contexto y temas relacionados).
    
    Devuelve ÚNICAMENTE una lista de IDs de los artículos seleccionados, separados por comas.
    
    ARTÍCULOS:
    ${articles.slice(0, 100).map(a => `ID: ${a.id} | Título: ${a.titulo} | Resumen: ${a.resumen}`).join('\n')}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });
        const ids = response.text.trim().split(',').map(id => id.trim());
        return ids;
    } catch (error) {
        console.error("Error in semantic search:", error);
        return [];
    }
};

export const analyzeSentimentLongitudinal = async (articles: Article[]): Promise<any> => {
    // This function would ideally process articles in batches to assign sentiment if missing
    // For now, let's assume we want to analyze the general trend
    const prompt = `Analiza la evolución del sentimiento (positivo, negativo, neutro) hacia el deporte femenino en España basándote en estos artículos.
    
    Artículos: ${JSON.stringify(articles.slice(0, 50).map(a => ({ date: a.fechaPublicacion, title: a.titulo, summary: a.resumen })))}
    
    Devuelve un JSON con una lista de puntos de datos para un gráfico:
    [
      { "year": "1910", "positivo": 10, "negativo": 5, "neutro": 20 },
      ...
    ]
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error in sentiment analysis:", error);
        return [];
    }
};

const historiographySchema = {
    type: Type.OBJECT,
    properties: {
        camposHistoriograficos: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    nombre: { type: Type.STRING, description: "Nombre del campo (detecta entre 4 y 7 campos)" },
                    descripcion: { type: Type.STRING, description: "2-3 frases sobre el campo y su relevancia para esta tesis" },
                    autoresClave: { type: Type.ARRAY, items: { type: Type.STRING } },
                    debatesAbiertos: { type: Type.ARRAY, items: { type: Type.STRING } },
                    consensos: { type: Type.ARRAY, items: { type: Type.STRING } },
                    huecoQueRellenaLaTesis: { type: Type.STRING, description: "2-3 frases concretas sobre el vacío específico que puede llenar esta tesis en este campo" },
                    cobertura: { type: Type.STRING, enum: ["alta", "media", "baja"] },
                    originalidad: { type: Type.STRING, enum: ["transitado", "moderado", "virgen"] },
                    fuentesRelacionadas: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["nombre", "descripcion", "autoresClave", "debatesAbiertos", "consensos", "huecoQueRellenaLaTesis", "cobertura", "originalidad", "fuentesRelacionadas"]
            }
        },
        estadoDeLaCuestion: {
            type: Type.OBJECT,
            properties: {
                textoAcademico: { type: Type.STRING, description: "Texto académico fluido de 600-900 palabras." },
                bloquesEstructurados: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            campo: { type: Type.STRING },
                            contenido: { type: Type.STRING },
                            bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["campo", "contenido", "bullets"]
                    }
                }
            },
            required: ["textoAcademico", "bloquesEstructurados"]
        },
        marcoMetodologico: {
            type: Type.OBJECT,
            properties: {
                metodosDetectados: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            metodo: { type: Type.STRING },
                            frecuencia: { type: Type.NUMBER },
                            fuentes: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["metodo", "frecuencia", "fuentes"]
                    }
                },
                coherenciaConCorpus: { type: Type.STRING },
                tensionesMetodologicas: { type: Type.ARRAY, items: { type: Type.STRING } },
                justificacionSugerida: { type: Type.STRING },
                huecosSinCubrir: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["metodosDetectados", "coherenciaConCorpus", "tensionesMetodologicas", "justificacionSugerida", "huecosSinCubrir"]
        },
        posicionamiento: {
            type: Type.OBJECT,
            properties: {
                debatesClave: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            debate: { type: Type.STRING },
                            posicionAutores: { type: Type.STRING },
                            huecoParaTesis: { type: Type.STRING }
                        },
                        required: ["debate", "posicionAutores", "huecoParaTesis"]
                    }
                },
                tensionesNoResueltas: { type: Type.ARRAY, items: { type: Type.STRING } },
                originalidadGlobal: { type: Type.STRING }
            },
            required: ["debatesClave", "tensionesNoResueltas", "originalidadGlobal"]
        },
        marcosTeoricosAusentes: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    marcoTeorico: { type: Type.STRING },
                    autoresCanonicos: { type: Type.ARRAY, items: { type: Type.STRING } },
                    campoAplicacion: { type: Type.STRING },
                    relevanciaParaTesis: { type: Type.STRING },
                    ausenciaImpacto: { type: Type.STRING },
                    obraFundamental: { type: Type.STRING }
                },
                required: ["marcoTeorico", "autoresCanonicos", "campoAplicacion", "relevanciaParaTesis", "ausenciaImpacto", "obraFundamental"]
            }
        },
        lineasTeoricasPorCampo: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    campo: { type: Type.STRING },
                    corrientesPresentes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    corrientesAusentes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    recomendacionPrioritaria: { type: Type.STRING }
                },
                required: ["campo", "corrientesPresentes", "corrientesAusentes", "recomendacionPrioritaria"]
            }
        },
        recomendacionesBibliograficas: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    tipo: { type: Type.STRING, enum: ["marco_teorico", "obra_empirica", "metodologia", "fuente_comparada"] },
                    referencia: { type: Type.STRING },
                    campoHistoriografico: { type: Type.STRING },
                    justificacion: { type: Type.STRING },
                    urgencia: { type: Type.STRING, enum: ["alta", "media", "baja"] },
                    disponibilidad: { type: Type.STRING }
                },
                required: ["tipo", "referencia", "campoHistoriografico", "justificacion", "urgencia", "disponibilidad"]
            }
        },
        fechaGeneracion: { type: Type.STRING }
    },
    required: ["camposHistoriograficos", "estadoDeLaCuestion", "marcoMetodologico", "posicionamiento", "marcosTeoricosAusentes", "lineasTeoricasPorCampo", "recomendacionesBibliograficas", "fechaGeneracion"]
};

export const generateHistoriographyAnalysis = async (contextoFuentes: any): Promise<any> => {
    const prompt = `Eres un catedrático experto en historiografía del deporte, estudios de género e historia de la prensa en España (1880-1936).
Actúas como director de tesis doctoral. Tu tarea es construir un análisis historiográfico profundo, detectar qué marcos teóricos canónicos faltan en la bibliografía de la doctoranda, y recomendar líneas teóricas con justificación específica para su investigación.

CONTEXTO DE LA INVESTIGACIÓN:
- Tesis doctoral sobre historia del deporte femenino en España (1880-1936)
- Corpus primario: prensa histórica española digitalizada (hemeroteca BNE)
- La investigadora analiza cómo la prensa construyó discursivamente a la mujer deportista

FUENTES EN LA BASE DE DATOS:
\${JSON.stringify(contextoFuentes, null, 2)}

MARCOS TEÓRICOS CANÓNICOS DEL CAMPO (usa como referencia para detectar ausencias):
- Historia del deporte: Elias & Dunning (proceso de civilización / figurational sociology), Allen Guttmann (modernización del deporte), Pierre Bourdieu (campo deportivo y capital corporal), Richard Holt (sport and the British)
- Estudios de género y deporte: Jennifer Hargreaves (Sporting Females), Susan Cahn (Coming on Strong), Patricia Vertinsky (The Eternally Wounded Woman), Gertrud Pfister
- Historia del cuerpo: Michel Foucault (biopoder, disciplina corporal), Georges Vigarello (historia de la higiene y el cuerpo), Alain Corbin
- Historia de la prensa y opinión pública: Jürgen Habermas (esfera pública), Benedict Anderson (comunidades imaginadas), Roger Chartier (historia de la lectura)
- Historia de género: Joan Scott (género como categoría histórica), Mary Nash (historia de las mujeres en España), Guadalupe Gómez-Ferrer, Concha Fagoaga
- Regeneracionismo e higienismo español: estudios sobre regeneracionismo, eugenesia y cuerpo femenino en España
- Historia cultural: Robert Darnton, Lynn Hunt, historia de las representaciones

INSTRUCCIÓN CRÍTICA: Devuelve ÚNICAMENTE JSON válido. Sin texto antes. Sin texto después. Sin markdown. Sin bloques de código.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: historiographySchema,
            },
        });
        const parsed = JSON.parse(response.text.trim());
        if (!parsed.fechaGeneracion) {
            parsed.fechaGeneracion = new Date().toISOString();
        }
        return parsed;
    } catch (error) {
        console.error("Error generating historiography analysis:", error);
        throw new Error("Error al generar el análisis historiográfico.");
    }
};

const historiographyWithCorpusSchema = {
    type: Type.OBJECT,
    properties: {
        ...historiographySchema.properties,
        evidenciaEmpirica: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    marcoTeorico: { type: Type.STRING },
                    articulosQueLoIlustran: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.STRING },
                                titulo: { type: Type.STRING },
                                fechaPublicacion: { type: Type.STRING },
                                publicacion: { type: Type.STRING },
                                citaClave: { type: Type.STRING },
                                relevancia: { type: Type.STRING }
                            },
                            required: ["id", "titulo", "fechaPublicacion", "publicacion", "citaClave", "relevancia"]
                        }
                    },
                    totalArticulos: { type: Type.NUMBER },
                    periodoConcentracion: { type: Type.STRING },
                    publicacionesPrincipales: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["marcoTeorico", "articulosQueLoIlustran", "totalArticulos", "periodoConcentracion", "publicacionesPrincipales"]
            }
        },
        lagunasTeoricasDesdeCorpus: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    patronEmpírico: { type: Type.STRING },
                    corrienteHistoriograficaQueEncaja: { type: Type.STRING },
                    autoresCanonicos: { type: Type.ARRAY, items: { type: Type.STRING } },
                    ausenciaEnBibliografia: { type: Type.STRING },
                    articulosEjemplo: { type: Type.ARRAY, items: { type: Type.STRING } },
                    impactoEnTesis: { type: Type.STRING }
                },
                required: ["patronEmpírico", "corrienteHistoriograficaQueEncaja", "autoresCanonicos", "ausenciaEnBibliografia", "articulosEjemplo", "impactoEnTesis"]
            }
        }
    },
    required: [...historiographySchema.required, "evidenciaEmpirica", "lagunasTeoricasDesdeCorpus"]
};

export const generateHistoriographyWithCorpus = async (papers: Paper[], theses: PublishedThesis[], articles: Article[]): Promise<any> => {
    // Contexto bibliográfico
    const contextoFuentes = {
      papers: papers.map(p => ({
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
      tesis: theses.map(t => ({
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

    // Contexto empírico (agrupación)
    const empiricalSummary: any = {};
    
    articles.forEach(article => {
        const ejes = article.ejeAnalitico || ['Sin eje'];
        const tonos = article.tonoDiscurso || ['Sin tono'];
        
        ejes.forEach(eje => {
            tonos.forEach(tono => {
                const key = `${eje} | ${tono}`;
                if (!empiricalSummary[key]) {
                    empiricalSummary[key] = {
                        count: 0,
                        publications: new Set(),
                        years: [],
                        samples: []
                    };
                }
                empiricalSummary[key].count++;
                if (article.publicationId) empiricalSummary[key].publications.add(article.publicationId);
                if (article.fechaPublicacion) {
                    const year = new Date(article.fechaPublicacion).getFullYear();
                    if (!isNaN(year)) empiricalSummary[key].years.push(year);
                }
                
                if (empiricalSummary[key].samples.length < 5) {
                    empiricalSummary[key].samples.push({
                        id: article.id,
                        titulo: article.titulo,
                        fechaPublicacion: article.fechaPublicacion,
                        publicationId: article.publicationId,
                        citaClave: article.citaClave
                    });
                }
            });
        });
    });

    const contextoEmpirico = Object.entries(empiricalSummary).map(([group, data]: [string, any]) => ({
        grupo: group,
        cantidad: data.count,
        publicaciones: Array.from(data.publications),
        rangoAnios: data.years.length > 0 ? `${Math.min(...data.years)}-${Math.max(...data.years)}` : 's.f.',
        ejemplos: data.samples
    }));

    const prompt = `Eres un catedrático experto en historiografía del deporte, estudios de género e historia de la prensa en España (1880-1936).
Actúas como director de tesis doctoral. Tu tarea es construir un análisis historiográfico profundo que conecte la teoría (bibliografía secundaria) con la evidencia empírica (corpus de prensa).

CONTEXTO DE LA INVESTIGACIÓN:
- Tesis doctoral sobre historia del deporte femenino en España (1880-1936)
- Corpus primario: prensa histórica española digitalizada (hemeroteca BNE)
- La investigadora analiza cómo la prensa construyó discursivamente a la mujer deportista

CONTEXTO BIBLIOGRÁFICO (Papers y Tesis):
${JSON.stringify(contextoFuentes, null, 2)}

CONTEXTO EMPÍRICO (Resumen del corpus de prensa):
${JSON.stringify(contextoEmpirico, null, 2)}

MARCOS TEÓRICOS CANÓNICOS DEL CAMPO (referencia):
- Historia del deporte: Elias & Dunning, Allen Guttmann, Pierre Bourdieu, Richard Holt
- Estudios de género y deporte: Jennifer Hargreaves, Susan Cahn, Patricia Vertinsky, Gertrud Pfister
- Historia del cuerpo: Michel Foucault, Georges Vigarello, Alain Corbin
- Historia de la prensa: Jürgen Habermas, Benedict Anderson, Roger Chartier
- Historia de género: Joan Scott, Mary Nash, Guadalupe Gómez-Ferrer
- Regeneracionismo e higienismo español

TU TAREA ADICIONAL (CRUCIAL):
1. Dirección Teoría -> Evidencia: Para cada marco teórico detectado en la bibliografía, identifica qué artículos del corpus empírico lo ilustran mejor.
2. Dirección Evidencia -> Teoría (LAGUNAS): Analiza los patrones dominantes del corpus empírico y detecta qué corrientes historiográficas o marcos teóricos canónicos encajan con esa evidencia pero ESTÁN AUSENTES en la bibliografía secundaria.

INSTRUCCIÓN CRÍTICA: Devuelve ÚNICAMENTE JSON válido según el esquema extendido. Sin texto antes ni después.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: historiographyWithCorpusSchema,
            },
        });
        const parsed = JSON.parse(response.text.trim());
        if (!parsed.fechaGeneracion) {
            parsed.fechaGeneracion = new Date().toISOString();
        }
        return parsed;
    } catch (error) {
        console.error("Error generating historiography analysis with corpus:", error);
        throw new Error("Error al generar el análisis historiográfico con corpus.");
    }
};

const thematicEvolutionSchema = {
    type: Type.OBJECT,
    properties: {
        analysisEssay: { type: Type.STRING },
        citedArticles: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING }
                },
                required: ["id", "title"]
            }
        },
        evolutionPoints: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    year: { type: Type.STRING },
                    intensity: { type: Type.NUMBER, description: "Intensidad o relevancia del tema en este año (0-100)" },
                    description: { type: Type.STRING, description: "Breve descripción del estado del tema en este año" }
                },
                required: ["year", "intensity", "description"]
            }
        }
    },
    required: ["analysisEssay", "citedArticles", "evolutionPoints"]
};

export const generateThematicEvolutionAnalysis = async (theme: string, articles: Article[]): Promise<{ analysisEssay: string; citedArticles: { id: string, title: string }[]; evolutionPoints: { year: string, intensity: number, description: string }[] }> => {
    const sortedArticles = articles.sort((a, b) => new Date(a.fechaPublicacion).getTime() - new Date(b.fechaPublicacion).getTime());
    
    const context = sortedArticles.map(a => ({
        id: a.id,
        titulo: a.titulo,
        fecha: a.fechaPublicacion,
        publicacion: a.publicationId,
        resumen: a.resumen,
        citaClave: a.citaClave
    }));

    const prompt = `Eres un historiador experto analizando la evolución del tema "${theme}" en la prensa española.
    
    Analiza los siguientes artículos ordenados cronológicamente y realiza dos tareas:
    
    1. Escribe un ensayo narrativo que explique:
       - Cómo cambia el tratamiento del tema a lo largo del tiempo.
       - Qué hitos o eventos marcan puntos de inflexión.
       - Diferencias entre publicaciones (si las hay).
       - La evolución del lenguaje utilizado.
       
    2. Genera una serie de puntos de datos para visualizar la evolución de la intensidad o relevancia de este tema a lo largo del tiempo.
       - Para cada año relevante, asigna una puntuación de intensidad (0-100) basada en la frecuencia y la carga emocional/política de los artículos.
       - Proporciona una breve descripción del estado del tema en ese año.

    Artículos:
    ${JSON.stringify(context, null, 2)}

    Devuelve un JSON con el ensayo en formato Markdown, la lista de artículos citados y los puntos de evolución.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: thematicEvolutionSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating thematic evolution analysis:", error);
        throw new Error("Error al generar el análisis de evolución temática.");
    }
};

export const suggestNoteIntegration = async (note: ResearchNote, context: { articles: Article[], papers: Paper[], chapters: ThesisChapter[] }): Promise<{ suggestions: string, summary: string, relatedConnections: string }> => {
    const linkedSource = note.sourceId && note.sourceType !== 'none' 
        ? (note.sourceType === 'article' 
            ? context.articles.find(a => a.id === note.sourceId)
            : context.papers.find(p => p.id === note.sourceId))
        : null;
        
    const linkedChapter = note.chapterId ? context.chapters.find(c => c.id === note.chapterId) : null;

    const prompt = `Actúa como un director de tesis experto. Un investigador ha tomado la siguiente nota de investigación y necesita sugerencias sobre cómo integrarla en su tesis doctoral.

**Nota del Investigador:**
Título: ${note.title}
Contenido: ${note.content}
Etiquetas: ${note.tags.join(', ')}

**Contexto de Vinculación:**
${linkedSource ? `- Fuente Vinculada: ${'titulo' in linkedSource ? (linkedSource as Article).titulo : (linkedSource as Paper).title}` : '- Sin fuente vinculada directamente.'}
${linkedChapter ? `- Capítulo Destino: ${linkedChapter.title}` : '- Sin capítulo de destino especificado.'}

**Tu Tarea:**
Proporciona sugerencias académicas y metodológicas sobre cómo esta nota puede fortalecer la investigación. Considera:
1. Cómo conectarla con el marco teórico o el debate historiográfico.
2. Qué tipo de argumento puede apoyar o refutar.
3. Si está vinculada a un capítulo, cómo encajarla en la narrativa de ese capítulo.
4. Sugiere posibles hilos conductores con otras fuentes o conceptos.

Devuelve un objeto JSON con los siguientes campos:
- "suggestions": Sugerencias académicas y metodológicas (Markdown).
- "summary": Un resumen conciso de la nota (Markdown).
- "relatedConnections": Sugerencias de conexiones con otras fuentes o conceptos (Markdown).`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        suggestions: { type: Type.STRING },
                        summary: { type: Type.STRING },
                        relatedConnections: { type: Type.STRING }
                    },
                    required: ['suggestions', 'summary', 'relatedConnections']
                },
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error suggesting note integration:", error);
        throw new Error("La IA no pudo generar sugerencias para la nota.");
    }
};

export const enhanceResearchNoteWithAI = async (note: Partial<ResearchNote>, context: { articles: Article[], papers: Paper[] }): Promise<{ suggestedTags: string[], expandedContent: string, connections: string }> => {
    const prompt = `Actúa como un asistente de investigación doctoral. Analiza la siguiente nota de investigación y proporciona:
    1. Sugerencias de etiquetas (tags) conceptuales y transversales.
    2. Una expansión o refinamiento del contenido, sugiriendo conexiones teóricas o historiográficas.
    3. Posibles conexiones con otras fuentes de la base de datos.

    **Nota:**
    Título: ${note.title}
    Contenido: ${note.content}

    **Contexto (Fuentes disponibles):**
    Artículos: ${JSON.stringify(context.articles.map(a => ({ id: a.id, title: a.titulo, themes: a.ejeAnalitico })).slice(0, 20))}
    Papers: ${JSON.stringify(context.papers.map(p => ({ id: p.id, title: p.title, keywords: p.keywords })).slice(0, 10))}

    Devuelve un JSON con:
    - suggestedTags: Array de strings.
    - expandedContent: Texto refinado y expandido (Markdown).
    - connections: Texto describiendo conexiones con las fuentes del contexto (Markdown).
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        suggestedTags: { type: Type.ARRAY, items: { type: Type.STRING } },
                        expandedContent: { type: Type.STRING },
                        connections: { type: Type.STRING }
                    },
                    required: ['suggestedTags', 'expandedContent', 'connections']
                },
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error enhancing research note:", error);
        throw new Error("La IA no pudo procesar la mejora de la nota.");
    }
};

export const summarizeDocument = async (text: string, type: 'primary' | 'secondary'): Promise<string> => {
    const prompt = `Resume el siguiente documento (${type}) para su uso en una síntesis argumentativa académica.
    Enfócate en:
    - Argumentos principales.
    - Evidencia clave (si es fuente primaria).
    - Aportes teóricos o historiográficos (si es fuente secundaria).
    - Citas relevantes.

    Documento:
    """${text.substring(0, 100000)}"""`; // Limit input just in case

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error summarizing document:", error);
        throw new Error("Error al resumir el documento.");
    }
};

export const generateSourceSuggestions = async (topic: string): Promise<{ primarySources: string[], secondarySources: string[], searchQueries: string[] }> => {
    const prompt = `Actúa como un experto bibliógrafo e historiador especializado en el tema: "${topic}".
    Tu objetivo es sugerir fuentes documentales y bibliográficas de alta relevancia para una investigación académica rigurosa sobre este tema.

    Proporciona:
    1. **Fuentes Primarias**: Archivos específicos, colecciones documentales, periódicos de la época, memorias, o tipos de documentos legales/administrativos que serían esenciales consultar. Sé específico (ej. "Archivo General de la Administración, Fondo Educación", "Hemeroteca Digital de la BNE: El Sol, 1931-1936").
    2. **Fuentes Secundarias**: Libros y artículos académicos fundamentales (clásicos y recientes) que aborden este tema o marcos teóricos relevantes. Incluye autor y título aproximado.
    3. **Términos de Búsqueda**: Sugerencias de palabras clave combinadas (booleanas) para buscar en catálogos y repositorios digitales.

    Devuelve un JSON con la siguiente estructura:
    {
        "primarySources": ["Fuente 1", "Fuente 2", ...],
        "secondarySources": ["Fuente 1", "Fuente 2", ...],
        "searchQueries": ["Query 1", "Query 2", ...]
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        primarySources: { type: Type.ARRAY, items: { type: Type.STRING } },
                        secondarySources: { type: Type.ARRAY, items: { type: Type.STRING } },
                        searchQueries: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ['primarySources', 'secondarySources', 'searchQueries']
                },
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating source suggestions:", error);
        throw new Error("No se pudieron generar sugerencias de fuentes.");
    }
};

export const generatePeerReview = async (structure: string, topic: string): Promise<string> => {
    const prompt = `Actúa como un "Revisor Nº 2" exigente y constructivo de una revista académica de alto impacto (Q1/Q2) en Historia Contemporánea.
    
    Estás evaluando la estructura argumentativa propuesta para un artículo sobre: "${topic}".

    **Estructura Propuesta:**
    ${structure}

    **Tu Tarea:**
    Realiza una crítica rigurosa enfocada en la solidez, originalidad y metodología.
    
    Devuelve un informe en Markdown con:
    1. **Decisión Simulada**: (Aceptar con cambios menores / Aceptar con cambios mayores / Rechazar y reenviar).
    2. **Crítica Principal**: ¿Cuál es la debilidad fundamental del argumento? (Falta de novedad, evidencia insuficiente, marco teórico débil, etc.).
    3. **Puntos Fuertes**: Qué aspectos son publicables y sólidos.
    4. **Preguntas para el Autor**: 3 preguntas difíciles que el autor debe responder para blindar su argumento.
    5. **Sugerencias de Mejora**: Acciones concretas para elevar el nivel científico del artículo.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Use Pro for critical reasoning
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating peer review:", error);
        throw new Error("Error al generar la revisión por pares.");
    }
};

export const analyzeNovelty = async (structure: string, topic: string): Promise<string> => {
    const prompt = `Actúa como un experto en historiografía del deporte y género en España.
    Analiza la "novedad historiográfica" y la contribución original de la siguiente propuesta de artículo.

    **Tema:** ${topic}
    **Estructura Propuesta:**
    ${structure}

    **Tu Tarea:**
    Evalúa si este trabajo aporta algo nuevo al campo o si repite lugares comunes.
    
    Devuelve un análisis en Markdown con:
    1. **Nivel de Novedad**: (Alto / Medio / Bajo). Justifica tu respuesta.
    2. **Estado de la Cuestión**: Brevemente, ¿qué dice la historiografía tradicional sobre esto?
    3. **Tu Aporte Diferencial**: ¿En qué se distingue TU propuesta? (Nuevas fuentes, nueva interpretación, enfoque metodológico, etc.).
    4. **Estrategia de Posicionamiento**: ¿Cómo deberías "vender" este artículo en la introducción para que parezca indispensable? (Ej: "A diferencia de X, este trabajo demuestra Y...").
    5. **Riesgos de Trivialidad**: ¿Qué partes suenan a "más de lo mismo" y deberías evitar o matizar?`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Use Pro for historiographical context
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error analyzing novelty:", error);
        throw new Error("Error al analizar la novedad historiográfica.");
    }
};

export const generateTimelineAnalysis = async (structure: string, topic: string): Promise<string> => {
    const prompt = `Actúa como un historiador experto en cronología y metodología.
    Analiza la coherencia temporal de la siguiente estructura argumentativa para un artículo sobre: "${topic}".

    **Estructura Propuesta:**
    ${structure}

    **Tu Tarea:**
    1. Extrae las fechas y periodos clave mencionados.
    2. Detecta posibles anacronismos (ej: usar fuentes o conceptos posteriores a los hechos narrados sin justificación).
    3. Evalúa si el flujo narrativo es cronológicamente lógico o si hay saltos confusos.

    Devuelve un informe en Markdown con:
    1. **Línea de Tiempo Detectada**: Lista ordenada de hitos clave.
    2. **Alertas de Anacronismo**: (Si las hay).
    3. **Evaluación de Flujo**: ¿Es lineal, temático, regresivo? ¿Es confuso?
    4. **Recomendaciones**: Cómo mejorar la claridad temporal.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating timeline analysis:", error);
        throw new Error("Error al analizar la coherencia temporal.");
    }
};

export const generateJournalSuggestions = async (structure: string, topic: string): Promise<string> => {
    const prompt = `Actúa como un consultor editorial académico especializado en Historia y Ciencias Sociales.
    Recomienda 3-5 revistas científicas de alto impacto (preferiblemente Q1/Q2 en JCR/SJR/Scopus) donde encajaría este artículo.

    **Tema:** ${topic}
    **Estructura Propuesta:**
    ${structure}

    **Tu Tarea:**
    Identifica revistas cuyo "Aims & Scope" coincida con el enfoque (historia social, género, política, etc.) de esta propuesta.

    Devuelve una lista en Markdown. Para cada revista incluye:
    1. **Nombre de la Revista**.
    2. **Perfil/Cuartil Estimado**: (Ej: Q1 Historia, Q2 Estudios de Género).
    3. **Por qué encaja**: Justificación basada en el tema y metodología del borrador.
    4. **Consejo Específico**: (Ej: "Esta revista valora mucho el trabajo de archivo local" o "Prefieren enfoques comparados").`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating journal suggestions:", error);
        throw new Error("Error al sugerir revistas.");
    }
};
export const generateGapAnalysis = async (structure: string, sources: { name: string, type: string }[]): Promise<string> => {
    const prompt = `Actúa como un revisor académico riguroso. Analiza la siguiente estructura argumentativa propuesta para un trabajo de investigación y las fuentes disponibles.
    
    **Estructura Propuesta:**
    ${structure}

    **Fuentes Disponibles:**
    ${sources.map(s => `- ${s.name} (${s.type})`).join('\n')}

    **Tu Tarea:**
    Identifica "lagunas de evidencia" (gaps). ¿Qué afirmaciones o secciones de la estructura parecen débiles o poco fundamentadas con las fuentes actuales?
    ¿Dónde se depende demasiado de fuentes secundarias sin evidencia primaria?
    
    Devuelve un informe breve en Markdown con:
    1. **Fortalezas**: Puntos bien cubiertos.
    2. **Debilidades/Lagunas**: Puntos que necesitan más evidencia.
    3. **Recomendaciones**: Qué tipo de fuente específica buscar para llenar esos huecos.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating gap analysis:", error);
        throw new Error("Error al generar el análisis de lagunas.");
    }
};

export const chatWithArchitect = async (history: { role: string, text: string }[], structure: string): Promise<string> => {
    const prompt = `Eres el "Arquitecto Historiográfico", un asistente experto en metodología y escritura académica.
    Estás ayudando a un investigador a refinar la estructura de su trabajo.

    **Estructura Actual:**
    ${structure}

    **Historial de Chat:**
    ${history.map(h => `${h.role}: ${h.text}`).join('\n')}

    Responde a la última intervención del usuario. Puedes sugerir cambios, explicar decisiones metodológicas o reescribir partes de la estructura si se te pide.
    Sé conciso, constructivo y académico.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error in architect chat:", error);
        throw new Error("Error en el chat con el arquitecto.");
    }
};

export const suggestInternalSources = async (topic: string, context: { articles: Article[], papers: Paper[], notes: ResearchNote[] }): Promise<string[]> => {
    const contextSummary = [
        ...context.articles.map(a => `[Artículo] ${a.titulo} (ID: ${a.id}) - Temas: ${a.ejeAnalitico?.join(', ')}`),
        ...context.papers.map(p => `[Paper] ${p.title} (ID: ${p.id}) - Keywords: ${p.keywords?.join(', ')}`),
        ...context.notes.map(n => `[Nota] ${n.title} (ID: ${n.id}) - Tags: ${n.tags?.join(', ')}`)
    ].join('\n');

    const prompt = `Analiza el tema "${topic}" y la siguiente lista de documentos disponibles en la base de datos del usuario.
    Identifica cuáles son los más relevantes para investigar este tema.

    **Base de Datos:**
    ${contextSummary}

    Devuelve un JSON con un array de IDs de los documentos sugeridos: ["ID1", "ID2", ...]. Devuelve solo el JSON.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });
        const json = JSON.parse(response.text.trim());
        return Array.isArray(json) ? json : (json.ids || []);
    } catch (error) {
        console.error("Error suggesting internal sources:", error);
        return [];
    }
};
export const generateArgumentativeStructure = async (
    topic: string,
    outputType: string,
    primarySources: { name: string, content: string }[],
    secondarySources: { name: string, content: string }[]
): Promise<string> => {
    // Check total length
    const totalLength = primarySources.reduce((acc, s) => acc + s.content.length, 0) +
                        secondarySources.reduce((acc, s) => acc + s.content.length, 0);

    let processedPrimary = primarySources;
    let processedSecondary = secondarySources;

    if (totalLength > 950000) {
        // Summarize
        processedPrimary = await Promise.all(primarySources.map(async (s) => ({
            name: s.name,
            content: await summarizeDocument(s.content, 'primary')
        })));
        processedSecondary = await Promise.all(secondarySources.map(async (s) => ({
            name: s.name,
            content: await summarizeDocument(s.content, 'secondary')
        })));
    }

    const prompt = `Actúa como un Arquitecto Historiográfico. Tu tarea es construir la estructura argumentativa para un ${outputType} sobre el tema: "${topic}".

    Utiliza las siguientes fuentes:

    **Fuentes Primarias (Evidencia):**
    ${processedPrimary.map(s => `- ${s.name}: ${s.content.substring(0, 5000)}...`).join('\n\n')}

    **Fuentes Secundarias (Literatura):**
    ${processedSecondary.map(s => `- ${s.name}: ${s.content.substring(0, 5000)}...`).join('\n\n')}

    **Instrucciones:**
    1. Genera una estructura lógica (Introducción, Desarrollo por argumentos, Conclusión).
    2. Para cada sección, explica qué evidencia (fuentes primarias) y qué literatura (fuentes secundarias) se debe utilizar.
    3. Sugiere una tesis central fuerte basada en la evidencia.
    4. Identifica posibles contraargumentos.
    5. Mantén un tono académico riguroso.

    Devuelve la respuesta en formato Markdown bien estructurado.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Use Pro for complex synthesis
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating argumentative structure:", error);
        throw new Error("Error al generar la estructura argumentativa.");
    }
};






