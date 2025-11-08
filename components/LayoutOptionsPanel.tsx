import React from 'react';
import { SparklesIcon, SitemapIcon, CircleIcon, LayoutGridIcon } from './icons';
import { LayoutType } from '../types';

interface LayoutOptionsPanelProps {
    onSelectLayout: (layoutType: LayoutType) => void;
}

const layoutOptions: { type: LayoutType, label: string, icon: React.ReactNode }[] = [
    {
        type: 'force',
        label: 'Force-Directed',
        icon: <SparklesIcon className="w-5 h-5 mr-3 text-blue-400" />,
    },
    {
        type: 'hierarchical',
        label: 'Hierarchical',
        icon: <SitemapIcon className="w-5 h-5 mr-3 text-blue-400" />,
    },
    {
        type: 'circular',
        label: 'Circular',
        icon: <CircleIcon className="w-5 h-5 mr-3 text-blue-400" />,
    },
    {
        type: 'grid',
        label: 'Grid',
        icon: <LayoutGridIcon className="w-5 h-5 mr-3 text-blue-400" />,
    }
];

export const LayoutOptionsPanel = ({ onSelectLayout }: LayoutOptionsPanelProps) => {
    return (
        <div 
            className="absolute bottom-full mb-2 w-56 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-2 animate-fade-in"
            onClick={e => e.stopPropagation()}
        >
            <div className="flex flex-col space-y-1">
                {layoutOptions.map(({ type, label, icon }) => (
                    <button
                        key={type}
                        onClick={() => onSelectLayout(type)}
                        className="w-full flex items-center p-2 rounded-md text-sm text-gray-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                        {icon}
                        <span>{label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};