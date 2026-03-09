import { Article, Paper, PublishedThesis } from '../types';

export const generateArticleCitation = (article: Article, publicationName: string, format: 'APA' | 'Chicago'): string => {
    const author = article.autoria?.nombre && article.autoria.nombre !== 'No firmado' ? article.autoria.nombre : '';
    const dateObj = new Date(article.fechaPublicacion);
    const year = dateObj.getFullYear();
    const formattedDate = dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    
    if (format === 'APA') {
        const authorPart = author ? `${author}. ` : '';
        return `${authorPart}(${formattedDate}). ${article.titulo}. ${publicationName}${article.pagina ? `, p. ${article.pagina}` : ''}.`;
    } else { // Chicago
        const authorPart = author ? `${author}, ` : '';
        return `${authorPart}"${article.titulo}," ${publicationName}, ${formattedDate}${article.pagina ? `, ${article.pagina}` : ''}.`;
    }
};

export const generatePaperCitation = (paper: Paper, format: 'APA' | 'Chicago'): string => {
    const authors = paper.authors && paper.authors.length > 0 ? paper.authors.join(', ') : 'Autor desconocido';
    const year = paper.publicationYear || 's.f.';
    const title = paper.title || 'Título desconocido';
    const journal = paper.journal || 'Revista desconocida';

    if (format === 'APA') {
        return `${authors}. (${year}). ${title}. ${journal}.`;
    } else { // Chicago
        return `${authors}. "${title}." ${journal} (${year}).`;
    }
};

export const generateThesisCitation = (thesis: PublishedThesis, format: 'APA' | 'Chicago'): string => {
    const author = thesis.author || 'Autor desconocido';
    const year = thesis.publicationYear || 's.f.';
    const title = thesis.title || 'Título desconocido';

    if (format === 'APA') {
        return `${author}. (${year}). ${title} [Tesis doctoral].`;
    } else { // Chicago
        return `${author}. "${title}." Tesis doctoral, ${year}.`;
    }
};
