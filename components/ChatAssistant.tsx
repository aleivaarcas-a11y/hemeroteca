import React, { useState, useEffect, useRef } from 'react';
import { ChatIcon, SendIcon, XMarkIcon } from './icons';

interface ChatMessage {
    role: 'user' | 'model';
    content: string;
    sources?: { id: string, title: string, type: string }[];
}

interface ChatAssistantProps {
    isOpen: boolean;
    onClose: () => void;
    history: ChatMessage[];
    onSendMessage: (message: string, context: string[]) => void;
    isLoading: boolean;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ isOpen, onClose, history, onSendMessage, isLoading }) => {
    const [input, setInput] = useState('');
    const [context, setContext] = useState<string[]>(['articles', 'papers', 'chapters']);
    const chatBodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [history, isLoading]);

    const handleSend = () => {
        if (input.trim() && !isLoading) {
            onSendMessage(input.trim(), context);
            setInput('');
        }
    };

    const handleContextChange = (type: string) => {
        setContext(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };
    
    const renderMarkdown = (text: string) => {
        const html = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
        return { __html: html };
    };

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-20 right-5 w-full max-w-md h-[600px] bg-[#f5f1eb] rounded-lg shadow-2xl z-50 flex flex-col border-2 border-[#d1c7b8]">
            <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
                <div className="flex items-center">
                    <ChatIcon className="w-6 h-6 text-purple-600" />
                    <h3 className="text-lg font-bold text-[#3d352a] ml-2">Asistente de Investigación</h3>
                </div>
                <button onClick={onClose} className="text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">
                    <XMarkIcon className="w-6 h-6" />
                </button>
            </header>

            <div ref={chatBodyRef} className="flex-grow p-4 overflow-y-auto space-y-4">
                {history.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user' ? 'bg-teal-600 text-white' : 'bg-white text-[#3d352a] shadow-sm border border-[#e9e3d9]'}`}>
                           <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={renderMarkdown(msg.content)} />
                           {msg.sources && msg.sources.length > 0 && (
                               <div className="mt-3 border-t border-gray-200 pt-2">
                                   <h4 className="text-xs font-bold mb-1">Fuentes:</h4>
                                   <ul className="text-xs space-y-1">
                                       {msg.sources.map(source => (
                                           <li key={source.id} className="truncate" title={source.title}>- {source.title} ({source.type})</li>
                                       ))}
                                   </ul>
                               </div>
                           )}
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex justify-start">
                        <div className="max-w-[80%] p-3 rounded-lg bg-white text-[#3d352a] shadow-sm border border-[#e9e3d9] flex items-center space-x-2">
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-75"></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-150"></div>
                        </div>
                    </div>
                )}
            </div>

            <footer className="p-4 border-t-2 border-[#d1c7b8] flex-shrink-0 bg-[#fdfaf6]">
                <div className="flex items-center space-x-2 mb-2">
                    <p className="text-xs font-semibold text-[#5a4e3e]">Buscar en:</p>
                    <Checkbox label="Prensa" checked={context.includes('articles')} onChange={() => handleContextChange('articles')} />
                    <Checkbox label="Papers" checked={context.includes('papers')} onChange={() => handleContextChange('papers')} />
                    <Checkbox label="Capítulos" checked={context.includes('chapters')} onChange={() => handleContextChange('chapters')} />
                </div>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSend()}
                        placeholder="Pregunte a sus fuentes..."
                        className="flex-grow shadow-sm sm:text-sm border-[#d1c7b8] rounded-md"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-[#8e7a60] text-white p-2 rounded-md hover:bg-[#7a6a51] disabled:bg-gray-400">
                        <SendIcon className="w-5 h-5"/>
                    </button>
                </div>
            </footer>
        </div>
    );
};

const Checkbox: React.FC<{ label: string, checked: boolean, onChange: () => void }> = ({ label, checked, onChange }) => (
     <label className="flex items-center space-x-1 text-xs text-[#5a4e3e] cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="rounded text-purple-600 focus:ring-purple-500 border-[#d1c7b8]" />
        <span>{label}</span>
    </label>
);

export default ChatAssistant;
