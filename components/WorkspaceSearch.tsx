import React, { forwardRef, useEffect } from 'react';
import { SearchIcon, XIcon, CubeIcon, BuildingLibraryIcon, ChartPieIcon, UserCircleIcon, DocumentTextIcon, UserGroupIcon, StarIcon } from './icons';
import { EntityType } from '../types';

interface SearchResult {
    id: string;
    label: string;
    type: EntityType;
}

interface WorkspaceSearchProps {
    isVisible: boolean;
    onClose: () => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    results: SearchResult[];
    onResultClick: (nodeId: string) => void;
}


const EntityIcon = ({ type, className }: { type: EntityType, className: string }) => {
    const icons: Record<EntityType, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
        [EntityType.STOCK]: ChartPieIcon,
        [EntityType.MUTUAL_FUND_HOUSE]: UserGroupIcon,
        [EntityType.FINANCIAL_INSTITUTION]: BuildingLibraryIcon,
        [EntityType.FINANCIAL_REPORT]: DocumentTextIcon,
        [EntityType.PERSON]: UserCircleIcon,
        [EntityType.MARKET_INSTRUMENT]: CubeIcon,
        [EntityType.MARKET_INDEX]: CubeIcon,
        [EntityType.REGULATORY_BODY]: BuildingLibraryIcon,
        [EntityType.RATING]: StarIcon,
        [EntityType.GENERAL]: CubeIcon,
    };
    const IconComponent = icons[type] || CubeIcon;
    return <IconComponent className={className} />;
};


export const WorkspaceSearch = forwardRef<HTMLInputElement, WorkspaceSearchProps>(
    ({ isVisible, onClose, searchQuery, onSearchChange, results, onResultClick }, ref) => {
        
        useEffect(() => {
            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    onClose();
                }
            };
            if (isVisible) {
                window.addEventListener('keydown', handleKeyDown);
            }
            return () => {
                window.removeEventListener('keydown', handleKeyDown);
            }
        }, [isVisible, onClose]);
        
        if (!isVisible) return null;

        return (
            <div 
                className="fixed inset-0 z-30 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            >
                <div 
                    className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-lg shadow-2xl flex flex-col overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center p-2 border-b border-slate-800">
                        <div className="pl-3 pr-2 pointer-events-none">
                            <SearchIcon className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                            ref={ref}
                            type="text"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search nodes by label or content..."
                            className="w-full bg-transparent p-2 text-lg text-gray-200 placeholder-gray-500 focus:outline-none"
                        />
                         <button 
                            onClick={onClose} 
                            className="p-2 text-gray-400 hover:text-white"
                            aria-label="Close search"
                        >
                            <XIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto">
                        {searchQuery && results.length > 0 && (
                            <ul className="p-2">
                                {results.map(result => (
                                    <li key={result.id}>
                                        <button 
                                            onClick={() => onResultClick(result.id)}
                                            className="w-full flex items-center text-left p-3 rounded-md hover:bg-slate-800 focus:bg-slate-700 focus:outline-none transition-colors"
                                        >
                                            <div className="mr-4 flex-shrink-0 text-gray-500">
                                                <EntityIcon type={result.type} className="w-5 h-5" />
                                            </div>
                                            <div className="flex-grow overflow-hidden">
                                                <p className="text-gray-200 truncate">{result.label}</p>
                                                <p className="text-xs text-gray-500 truncate">{result.type}</p>
                                            </div>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {searchQuery && results.length === 0 && (
                            <div className="p-8 text-center text-gray-500">
                                <p>No results found for "{searchQuery}"</p>
                            </div>
                        )}
                        {!searchQuery && (
                            <div className="p-8 text-center text-gray-500">
                                <p>Start typing to search your workspace.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }
);