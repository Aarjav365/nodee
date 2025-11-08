
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BranchIcon, XIcon } from './icons';
import { Logo } from './Logo';

interface QueryBarProps {
    onGenerate: (query: string) => void;
    isLoading: boolean;
    error: string | null;
    clearError: () => void;
}

export const QueryBar = ({ onGenerate, isLoading, error, clearError }: QueryBarProps) => {
    const [query, setQuery] = useState('');
    
    // Typewriter effect state
    const [placeholder, setPlaceholder] = useState('');
    const [showCursor, setShowCursor] = useState(true);
    const placeholderTexts = useMemo(() => [
        "NVIDIA Q4 2023 earnings...",
        "Impact of interest rates on tech stocks...",
        "Apple's supply chain analysis...",
        "Future of renewable energy investments...",
        "Compare Tesla and Rivian financials...",
    ], []);
    const textIndex = useRef(0);
    const charIndex = useRef(0);
    const isDeleting = useRef(false);

    // Typewriter effect logic
    useEffect(() => {
        const typingSpeed = 100;
        const deletingSpeed = 50;
        const pauseDuration = 2000;

        const type = () => {
            const currentText = placeholderTexts[textIndex.current];
            let newText;

            if (isDeleting.current) {
                newText = currentText.substring(0, charIndex.current - 1);
                charIndex.current--;
            } else {
                newText = currentText.substring(0, charIndex.current + 1);
                charIndex.current++;
            }
            setPlaceholder(newText);
            
            if (!isDeleting.current && newText === currentText) {
                isDeleting.current = true;
                // Pause at the end of the text
                setTimeout(type, pauseDuration);
            } else if (isDeleting.current && newText === '') {
                isDeleting.current = false;
                textIndex.current = (textIndex.current + 1) % placeholderTexts.length;
                 // Pause before typing new text
                setTimeout(type, 500);
            } else {
                setTimeout(type, isDeleting.current ? deletingSpeed : typingSpeed);
            }
        };
        
        const timeoutId = setTimeout(type, 500); // Initial delay
        return () => clearTimeout(timeoutId);
    }, [placeholderTexts]);

    // Blinking cursor effect
    useEffect(() => {
        const cursorInterval = setInterval(() => {
            setShowCursor(prev => !prev);
        }, 500);
        return () => clearInterval(cursorInterval);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim() || isLoading) return;
        onGenerate(query);
    };

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                clearError();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, clearError]);

    return (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 w-full max-w-2xl px-4">
            <div className="relative">
                <form onSubmit={handleSubmit} className="w-full bg-slate-900/70 backdrop-blur-md border border-slate-700 rounded-lg shadow-2xl flex items-center transition-all duration-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/50">
                    <div className="pl-5 pr-3 pointer-events-none">
                         <Logo className="w-16 h-auto opacity-40" />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={`Input a topic like ${placeholder}${showCursor && !query ? '|' : ''}`}
                        className="w-full bg-transparent p-4 pl-0 text-lg text-gray-200 placeholder-gray-500 focus:outline-none"
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading || !query.trim()} className="p-3 text-gray-300 hover:text-white disabled:text-gray-600 disabled:cursor-not-allowed transition-colors mr-2">
                        {isLoading ? (
                            <div className="w-6 h-6 border-2 border-slate-500 border-t-slate-200 rounded-full animate-spin"></div>
                        ) : (
                            <BranchIcon className="w-6 h-6" />
                        )}
                    </button>
                </form>

                 {error && (
                     <div className="absolute top-full mt-2 w-full bg-red-900/80 backdrop-blur-md border border-red-700 text-red-200 p-3 rounded-md flex justify-between items-center">
                         <span className="text-sm">{error}</span>
                         <button onClick={clearError} className="p-1 -mr-1">
                            <XIcon className="w-4 h-4" />
                         </button>
                     </div>
                 )}
            </div>
        </div>
    );
};