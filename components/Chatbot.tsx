import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, NodeData } from '../types';
import { getChatbotResponse } from '../services/geminiService';
import { XIcon, PaperAirplaneIcon } from './icons';

interface ChatbotProps {
    onClose: () => void;
    nodes: NodeData[];
    selectedNodeId: string | null;
}

export const Chatbot = ({ onClose, nodes, selectedNodeId }: ChatbotProps) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: 'Hello! Ask me about your workspace or any financial topic.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        try {
            const responseText = await getChatbotResponse(currentInput, { nodes, selectedNodeId });
            const modelMessage: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
            setMessages(prev => [...prev, modelMessage]);
        } catch (error) {
            const errorText = error instanceof Error ? error.message : 'Sorry, I encountered an error. Please try again.';
            const errorMessage: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: errorText };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="absolute bottom-20 right-4 w-96 h-[32rem] bg-black/80 backdrop-blur-md border border-gray-800 rounded-lg shadow-2xl flex flex-col z-30">
            <header className="flex justify-between items-center p-4 border-b border-gray-800">
                <h3 className="text-lg font-semibold text-white">Node Assistant</h3>
                <button onClick={onClose} className="p-1 text-gray-400 hover:text-white transition-colors">
                    <XIcon className="w-6 h-6" />
                </button>
            </header>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-200'}`}>
                             <div className="text-sm leading-relaxed" dangerouslySetInnerHTML={{
                                __html: msg.text
                                    .replace(/</g, "&lt;")
                                    .replace(/>/g, "&gt;")
                                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                    .replace(/\*(.*?)\*/g, '<em>$1</em>')
                                    .replace(/\n/g, '<br />')
                            }} />
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex justify-start">
                        <div className="max-w-xs px-4 py-2 rounded-lg bg-slate-700 text-gray-200">
                           <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <footer className="p-4 border-t border-gray-800">
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about your workspace..."
                        className="flex-1 p-2 bg-slate-900 border border-slate-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors text-white"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-2 bg-blue-600 rounded-md hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors">
                        <PaperAirplaneIcon className="w-5 h-5 text-white transform rotate-90" />
                    </button>
                </div>
            </footer>
        </div>
    );
};