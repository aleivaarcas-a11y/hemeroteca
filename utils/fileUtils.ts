import * as pdfjs from 'pdfjs-dist';

export const fileToImageBase64 = (file: File): Promise<{base64: string, mimeType: string}> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve({ base64, mimeType: file.type });
        };
        reader.onerror = error => reject(error);
    });
};

export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
};

export const pdfToImageBase64 = async (file: File): Promise<{base64: string, mimeType: string}> => {
    const fileBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument(fileBuffer).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    if (!context) throw new Error('Could not get canvas context');
    
    // FIX: The type definitions for 'pdfjs-dist' in this project seem to require the 'canvasContext' property for RenderParameters.
    await page.render({
        canvasContext: context,
        viewport: viewport,
    }).promise;
    const mimeType = 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, 0.9);
    return { base64: dataUrl.split(',')[1], mimeType };
};

export const pdfToText = async (file: File): Promise<string> => {
    const fileBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument(fileBuffer).promise;
    const numPages = pdf.numPages;
    let fullText = '';
    for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
        fullText += '\n\n'; // page break
    }
    return fullText;
};

export const parseFilename = (filename: string): { date?: string; publicationName?: string } => {
    const nameWithoutExt = filename.split('.').slice(0, -1).join('.');
    
    // Regex to find a date in YYYY-MM-DD format
    const dateMatch = nameWithoutExt.match(/(\d{4}-\d{2}-\d{2})/);
    const date = dateMatch ? dateMatch[0] : undefined;

    let publicationName: string | undefined;
    if (date) {
        // Find the string between the date and the next underscore
        const dateIndex = nameWithoutExt.indexOf(date);
        const restOfString = nameWithoutExt.substring(dateIndex + date.length);
        const nextPart = restOfString.split('_').find(p => p.length > 0);
        if (nextPart) {
            publicationName = nextPart.replace(/-/g, ' ');
        }
    }
    
    return { date, publicationName };
};
