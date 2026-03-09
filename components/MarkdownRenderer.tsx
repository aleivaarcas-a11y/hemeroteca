import React, { useMemo } from 'react';

interface MarkdownRendererProps {
  content: string | undefined;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className }) => {
  const formattedContent = useMemo(() => {
    if (!content) return '';
    
    // Process lines to avoid incorrect <br> insertions inside block elements
    const lines = content.split('\n');
    let html = '';
    let inList = false;

    for (const line of lines) {
      let processedLine = line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');

      if (processedLine.startsWith('> ')) {
        if (inList) {
            html += '</ul>';
            inList = false;
        }
        html += `<blockquote class="border-l-4 border-gray-300 pl-4 italic my-2">${processedLine.substring(2)}</blockquote>`;
      } else if (processedLine.startsWith('- ')) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        html += `<li>${processedLine.substring(2)}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        // Add line break only if it's not the start of a new block
        if (html.length > 0 && !processedLine.trim().startsWith('<') && !html.endsWith('</blockquote>')) {
            html += '<br />';
        }
        html += processedLine;
      }
    }
    
    if (inList) {
        html += '</ul>';
    }

    return html;
  }, [content]);

  return <div className={className} dangerouslySetInnerHTML={{ __html: formattedContent }} />;
};

export default MarkdownRenderer;