import React, { useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { ResearchNote } from '../types';

interface ResearchNoteGraphProps {
  notes: ResearchNote[];
  onNodeClick: (note: ResearchNote) => void;
}

const ResearchNoteGraph: React.FC<ResearchNoteGraphProps> = ({ notes, onNodeClick }) => {
  const data = useMemo(() => {
    const nodes = notes.map(note => ({
      id: note.id,
      name: note.title,
      val: 5
    }));

    const links: { source: string; target: string }[] = [];
    notes.forEach(note => {
      notes.forEach(otherNote => {
        if (note.id !== otherNote.id) {
          // Connect if they share at least one tag
          const sharedTags = note.tags.filter(tag => otherNote.tags.includes(tag));
          if (sharedTags.length > 0) {
            links.push({ source: note.id, target: otherNote.id });
          }
        }
      });
    });

    return { nodes, links };
  }, [notes]);

  return (
    <div className="h-full w-full bg-white rounded-xl shadow-inner border border-gray-200 overflow-hidden">
      <ForceGraph2D
        graphData={data}
        nodeLabel="name"
        nodeAutoColorBy="group"
        onNodeClick={(node: any) => {
          const note = notes.find(n => n.id === node.id);
          if (note) onNodeClick(note);
        }}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.name;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#3d352a';
          ctx.fillText(label as string, node.x!, node.y!);
        }}
      />
    </div>
  );
};

export default ResearchNoteGraph;
