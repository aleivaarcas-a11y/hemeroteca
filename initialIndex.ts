import { ThesisChapter } from './types';

export const INITIAL_THESIS_INDEX = [
  { title: 'Justificación y estado de la cuestión', part: 'INTRODUCCIÓN', order: 1 },
  { title: 'Fuentes y metodología (corpus hemerográfico BNE/MCU)', part: 'INTRODUCCIÓN', order: 2 },
  { title: 'Estructura de la tesis', part: 'INTRODUCCIÓN', order: 3 },

  { title: 'Historia del deporte femenino en España: balance historiográfico', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque A — Estado de la cuestión', order: 4 },
  { title: 'Historia del deporte femenino en perspectiva internacional', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque A — Estado de la cuestión', order: 5 },
  { title: 'Historia de la prensa y estudios hemerográficos aplicados al género', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque A — Estado de la cuestión', order: 6 },

  { title: 'Proceso civilizador y deporte femenino (Elias y Dunning)', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque B — Marco teórico', order: 7 },
  { title: 'Campo, capital y distinción: el deporte como espacio social (Bourdieu)', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque B — Marco teórico', order: 8 },
  { title: 'Biopoder, disciplina y el cuerpo femenino (Foucault)', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque B — Marco teórico', order: 9 },
  { title: 'Género y deporte: aportaciones desde la historia cultural (Scott, Butler)', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque B — Marco teórico', order: 10 },
  { title: 'Modernidad, nación y cuerpo femenino: marcos complementarios', part: 'PARTE I — ESTADO DE LA CUESTIÓN Y MARCO TEÓRICO', block: 'Bloque B — Marco teórico', order: 11 },

  { title: 'España en el siglo XIX: liberalismo, higienismo y modernidad', part: 'PARTE II — CONTEXTO HISTÓRICO GENERAL', order: 12 },
  { title: 'El deporte moderno llega a España: élites, clase y género', part: 'PARTE II — CONTEXTO HISTÓRICO GENERAL', order: 13 },
  { title: 'De la Restauración a la República: transformaciones del espacio público femenino', part: 'PARTE II — CONTEXTO HISTÓRICO GENERAL', order: 14 },

  { title: 'El cuerpo femenino en el discurso médico e higienista liberal', part: 'PARTE III — ORÍGENES (1800–1880): PERÍODO LIBERAL', order: 15 },
  { title: 'La gimnasia y la educación física: entre la salud y la moral burguesa', part: 'PARTE III — ORÍGENES (1800–1880): PERÍODO LIBERAL', order: 16 },
  { title: 'Las primeras prácticas deportivas femeninas en la prensa liberal', part: 'PARTE III — ORÍGENES (1800–1880): PERÍODO LIBERAL', order: 17 },
  { title: 'Amazonas y ecuación de género: la equitación y la clase social', part: 'PARTE III — ORÍGENES (1800–1880): PERÍODO LIBERAL', order: 18 },
  { title: 'Balnearios, paseos y sociabilidad deportiva femenina', part: 'PARTE III — ORÍGENES (1800–1880): PERÍODO LIBERAL', order: 19 },
  { title: 'La prensa liberal ante el cuerpo femenino activo: entre la celebración y la cautela', part: 'PARTE III — ORÍGENES (1800–1880): PERÍODO LIBERAL', order: 20 },

  { title: 'Los deportes de la Belle Époque: modernidad y feminidad en tensión', part: 'PARTE IV — RESTAURACIÓN (1880–1914): NUEVAS MUJERES, NUEVOS CUERPOS', order: 21 },
  { title: 'El ciclismo femenino: escándalo, libertad y debate moral', part: 'PARTE IV — RESTAURACIÓN (1880–1914): NUEVAS MUJERES, NUEVOS CUERPOS', order: 22 },
  { title: 'El tenis y los deportes de raqueta: distinción social y feminidad aceptable', part: 'PARTE IV — RESTAURACIÓN (1880–1914): NUEVAS MUJERES, NUEVOS CUERPOS', order: 23 },
  { title: 'El movimiento olímpico y sus exclusiones: España ante el deporte internacional', part: 'PARTE IV — RESTAURACIÓN (1880–1914): NUEVAS MUJERES, NUEVOS CUERPOS', order: 24 },
  { title: 'El asociacionismo deportivo femenino: clubs, pioneras y espacios de sociabilidad', part: 'PARTE IV — RESTAURACIÓN (1880–1914): NUEVAS MUJERES, NUEVOS CUERPOS', order: 25 },
  { title: 'La prensa ilustrada y la imagen de la atleta femenina', part: 'PARTE IV — RESTAURACIÓN (1880–1914): NUEVAS MUJERES, NUEVOS CUERPOS', order: 26 },

  { title: 'La I Guerra Mundial y sus ecos en España: deporte, nación y cuerpo femenino', part: 'PARTE V — DICTADURA DE PRIMO DE RIVERA (1914–1931): CONTROL Y ESPECTÁCULO', order: 27 },
  { title: 'El régimen de Primo de Rivera y la regulación del deporte femenino', part: 'PARTE V — DICTADURA DE PRIMO DE RIVERA (1914–1931): CONTROL Y ESPECTÁCULO', order: 28 },
  { title: 'El deporte de masas y la espectacularización: la mujer como objeto y sujeto', part: 'PARTE V — DICTADURA DE PRIMO DE RIVERA (1914–1931): CONTROL Y ESPECTÁCULO', order: 29 },
  { title: 'Natación y atletismo: el cuerpo femenino en la competición pública', part: 'PARTE V — DICTADURA DE PRIMO DE RIVERA (1914–1931): CONTROL Y ESPECTÁCULO', order: 30 },
  { title: 'La prensa conservadora y el ideal de feminidad deportiva controlada', part: 'PARTE V — DICTADURA DE PRIMO DE RIVERA (1914–1931): CONTROL Y ESPECTÁCULO', order: 31 },

  { title: 'El proyecto republicano y la educación física femenina', part: 'PARTE VI — SEGUNDA REPÚBLICA (1931–1936): EMANCIPACIÓN INTERRUMPIDA', order: 32 },
  { title: 'Deporte, feminismo y organizaciones políticas: izquierda, anarquismo y mujeres', part: 'PARTE VI — SEGUNDA REPÚBLICA (1931–1936): EMANCIPACIÓN INTERRUMPIDA', order: 33 },
  { title: 'La Olimpiada Popular de Barcelona (1936): el deporte como utopía', part: 'PARTE VI — SEGUNDA REPÚBLICA (1931–1936): EMANCIPACIÓN INTERRUMPIDA', order: 34 },
  { title: 'La prensa republicana y el nuevo imaginario deportivo femenino', part: 'PARTE VI — SEGUNDA REPÚBLICA (1931–1936): EMANCIPACIÓN INTERRUMPIDA', order: 35 },
  { title: '1936: guerra, deporte y fin del proyecto moderno', part: 'PARTE VI — SEGUNDA REPÚBLICA (1931–1936): EMANCIPACIÓN INTERRUMPIDA', order: 36 },

  { title: 'El discurso médico: higiene, maternidad y aptitud física a lo largo del siglo', part: 'PARTE VII — ACTORES SOCIALES', order: 37 },
  { title: 'Pedagogos y educación física femenina: de la gimnasia sueca a la escuela moderna', part: 'PARTE VII — ACTORES SOCIALES', order: 38 },
  { title: 'La Iglesia católica ante el deporte femenino: moral, decencia y resistencia', part: 'PARTE VII — ACTORES SOCIALES', order: 39 },
  { title: 'El Estado y la regulación del cuerpo femenino: políticas públicas y legislación', part: 'PARTE VII — ACTORES SOCIALES', order: 40 },
  { title: 'La voz propia de las mujeres: asociaciones, clubs y pioneras', part: 'PARTE VII — ACTORES SOCIALES', order: 41 },

  { title: 'Gimnasia y educación física: el deporte institucionalizado', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 42 },
  { title: 'Ciclismo: modernidad, escándalo y libertad', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 43 },
  { title: 'Tenis y deportes de raqueta: distinción y feminidad aceptable', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 44 },
  { title: 'Natación: el cuerpo expuesto y sus controversias', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 45 },
  { title: 'Atletismo y competición: la disputa por el rendimiento femenino', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 46 },
  { title: 'Deportes de montaña: senderismo, alpinismo e identidades nuevas', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 47 },
  { title: 'Fútbol y deportes de equipo: masculinidad, intrusión y debate', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 48 },
  { title: 'Equitación y tauromaquia: tradición, clase y género', part: 'PARTE VIII — DEPORTES ESPECÍFICOS', order: 49 },

  { title: 'Cataluña: prensa, catalanismo y deporte femenino moderno', part: 'PARTE IX — ANÁLISIS REGIONAL', order: 50 },
  { title: 'País Vasco: pelota, industria y asociacionismo deportivo', part: 'PARTE IX — ANÁLISIS REGIONAL', order: 51 },
  { title: 'Madrid: capital, corte y modernidad deportiva', part: 'PARTE IX — ANÁLISIS REGIONAL', order: 52 },
  { title: 'Andalucía: equitación, tauromaquia y tradición', part: 'PARTE IX — ANÁLISIS REGIONAL', order: 53 },
  { title: 'Galicia y norte atlántico: prensa regional y culturas del cuerpo', part: 'PARTE IX — ANÁLISIS REGIONAL', order: 54 },
  { title: 'Convergencias y divergencias: hacia un mapa del deporte femenino español', part: 'PARTE IX — ANÁLISIS REGIONAL', order: 55 },

  { title: 'Vocabulario y semántica: cómo nombra la prensa el cuerpo femenino deportivo', part: 'PARTE X — ANÁLISIS DEL DISCURSO HEMEROGRÁFICO', order: 56 },
  { title: 'Iconografía y visualidad: la imagen de la atleta en la prensa ilustrada', part: 'PARTE X — ANÁLISIS DEL DISCURSO HEMEROGRÁFICO', order: 57 },
  { title: 'Prensa conservadora vs. prensa progresista: dos imaginarios enfrentados', part: 'PARTE X — ANÁLISIS DEL DISCURSO HEMEROGRÁFICO', order: 58 },
  { title: 'Evolución del discurso 1800–1936: continuidades y rupturas', part: 'PARTE X — ANÁLISIS DEL DISCURSO HEMEROGRÁFICO', order: 59 },

  { title: 'Respuesta a las preguntas de investigación', part: 'CONCLUSIONES', order: 60 },
  { title: 'Síntesis de hallazgos', part: 'CONCLUSIONES', order: 61 },
  { title: 'Aportaciones al campo', part: 'CONCLUSIONES', order: 62 },
  { title: 'Líneas de investigación futura', part: 'CONCLUSIONES', order: 63 },

  { title: 'Corpus de fuentes hemerográficas (BNE y MCU)', part: 'APÉNDICES', order: 64 },
  { title: 'Glosario de palabras clave por categoría', part: 'APÉNDICES', order: 65 },
  { title: 'Fichas de cabeceras analizadas por región y período', part: 'APÉNDICES', order: 66 },
  { title: 'Tablas de frecuencia de términos por década', part: 'APÉNDICES', order: 67 },
];
