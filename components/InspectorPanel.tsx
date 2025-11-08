import React, { useState, useEffect } from 'react';
import { EntityType } from '../types';
import type { NodeData, HistoricalDataPoint } from '../types';
import { runComplexAnalysis, getHistoricalDataForNode, getRelatedNodes } from '../services/geminiService';
import { XIcon, LightningBoltIcon, LinkIcon, ChartBarIcon } from './icons';
import { FinancialChart } from './FinancialChart';

interface InspectorPanelProps {
    node: NodeData | null;
    nodes: NodeData[];
    onClose: () => void;
    pendingAnalysisNodeId: string | null;
    onPendingAnalysisHandled: () => void;
    onAddEdge: (sourceId: string, targetId: string) => void;
    onFocusNode: (nodeId: string) => void;
}

// Helper to format attribute keys (e.g., "marketCap" -> "Market Cap")
const formatKey = (key: string) => {
    return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (str) => str.toUpperCase());
};

const AnalysisRenderer = ({ text }: { text: string }) => {
    // A simple markdown to HTML converter for bold and newlines.
    const html = text
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br />');
    
    return <div className="leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
};


export const InspectorPanel = ({ node, nodes, onClose, pendingAnalysisNodeId, onPendingAnalysisHandled, onAddEdge, onFocusNode }: InspectorPanelProps) => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState('');
    const [error, setError] = useState('');
    
    // State for visualization
    const [isVisualizing, setIsVisualizing] = useState(false);
    const [chartData, setChartData] = useState<HistoricalDataPoint[] | null>(null);
    const [visualizationError, setVisualizationError] = useState('');
    
    // State for suggestions
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [suggestions, setSuggestions] = useState<NodeData[]>([]);
    const [suggestionError, setSuggestionError] = useState('');

    const handleAnalyze = async () => {
        if (!node?.data.summary) return;
        setIsAnalyzing(true);
        setAnalysisResult('');
        setError('');
        try {
            const result = await runComplexAnalysis(node.data.summary);
            setAnalysisResult(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleVisualize = async () => {
        if (!node) return;
        setIsVisualizing(true);
        setChartData(null);
        setVisualizationError('');
        try {
            const data = await getHistoricalDataForNode(node.label, node.data.attributes);
            setChartData(data);
        } catch (err) {
            setVisualizationError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsVisualizing(false);
        }
    };
    
     const handleSuggestConnections = async () => {
        if (!node) return;
        setIsSuggesting(true);
        setSuggestionError('');
        setSuggestions([]);

        try {
            const otherNodes = nodes.filter(n => n.id !== node.id);
            const relatedNodeIds = await getRelatedNodes(node, otherNodes);
            
            if (relatedNodeIds.length === 0) {
                setSuggestionError("No strong connections found in the workspace.");
            } else {
                 const relatedNodes = nodes.filter(n => relatedNodeIds.includes(n.id));
                 setSuggestions(relatedNodes);
            }
        } catch (err) {
            setSuggestionError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsSuggesting(false);
        }
    };

    useEffect(() => {
        if (node) {
            setAnalysisResult('');
            setError('');
            setChartData(null);
            setVisualizationError('');
            setIsSuggesting(false);
            setSuggestions([]);
            setSuggestionError('');
            if (pendingAnalysisNodeId && node.id === pendingAnalysisNodeId) {
                handleAnalyze();
                onPendingAnalysisHandled();
            }
        }
    }, [node, pendingAnalysisNodeId, onPendingAnalysisHandled]);

    if (!node) return null;

    const attributes = node.data.attributes || {};
    const hasAttributes = Object.keys(attributes).length > 0;
    const isVisualizable = [EntityType.STOCK, EntityType.MARKET_INDEX].includes(node.entityType);

    return (
        <aside className="absolute top-0 right-0 h-full w-96 bg-black/80 backdrop-blur-sm border-l border-gray-800 p-6 z-10 overflow-y-auto transition-transform duration-300 ease-in-out">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">{node.label}</h2>
                <button onClick={onClose} className="p-1 text-gray-400 hover:text-white transition-colors">
                    <XIcon className="w-6 h-6" />
                </button>
            </div>
            
            <div className="space-y-6">
                <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Entity Type</h3>
                    <p className="text-gray-300 bg-slate-900 p-3 rounded-md font-medium">{node.entityType}</p>
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Summary</h3>
                    <p className="text-gray-300 bg-slate-900 p-3 rounded-md">{node.data.summary}</p>
                </div>

                {hasAttributes && (
                     <div>
                        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Attributes</h3>
                        <div className="bg-slate-900 p-3 rounded-md space-y-2">
                            {Object.entries(attributes).map(([key, value]) => (
                                <div key={key} className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="text-gray-400 font-medium truncate">{formatKey(key)}</span>
                                    <span className="text-gray-200 text-right truncate">{Array.isArray(value) ? value.join(', ') : value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {isVisualizable && (
                    <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Data Visualization</h3>
                        <button 
                            onClick={handleVisualize} 
                            disabled={isVisualizing} 
                            className="w-full flex items-center justify-center p-2 rounded-md bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors text-white font-semibold"
                        >
                            {isVisualizing ? 'Loading Chart...' : <><ChartBarIcon className="w-5 h-5 mr-2" /> Visualize Price History</>}
                        </button>
                        {isVisualizing && (
                            <div className="flex justify-center items-center h-64 mt-2 bg-slate-900 rounded-md">
                                <div className="w-8 h-8 border-4 border-slate-500 border-t-slate-200 rounded-full animate-spin"></div>
                            </div>
                        )}
                        {visualizationError && <p className="text-sm text-red-400 mt-2">{visualizationError}</p>}
                        {chartData && chartData.length > 0 && (
                            <div className="bg-slate-900 p-3 rounded-md">
                                <FinancialChart data={chartData} nodeLabel={node.label} />
                            </div>
                        )}
                    </div>
                )}

                {node.data.citations && node.data.citations.length > 0 && (
                    <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase">Citations</h3>
                        {node.data.citations.map((citation, index) => (
                             <a href={citation.uri} key={index} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm text-gray-300 hover:text-blue-400 bg-slate-900 p-2 rounded-md transition-colors group">
                                <LinkIcon className="w-4 h-4 mr-2 flex-shrink-0 text-gray-500 group-hover:text-blue-400 transition-colors" />
                                <span className="truncate">{citation.title}</span>
                            </a>
                        ))}
                    </div>
                )}
                
                <div className="space-y-2 pt-4 border-t border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase">Connections</h3>
                    <button
                        onClick={handleSuggestConnections}
                        disabled={isSuggesting}
                        className="w-full flex items-center justify-center p-2 rounded-md bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors text-white font-semibold"
                    >
                        {isSuggesting ? 'Finding Connections...' : <><LightningBoltIcon className="w-5 h-5 mr-2" /> Suggest Connections</>}
                    </button>

                    {isSuggesting && (
                        <div className="flex justify-center items-center h-24 mt-2 bg-slate-900 rounded-md">
                            <div className="w-6 h-6 border-2 border-slate-500 border-t-slate-200 rounded-full animate-spin"></div>
                        </div>
                    )}

                    {suggestionError && !isSuggesting && <p className="text-sm text-yellow-400 mt-2 text-center">{suggestionError}</p>}
                    
                    {suggestions.length > 0 && !isSuggesting && (
                        <div className="space-y-2 mt-2">
                            {suggestions.map(suggestedNode => (
                                <div key={suggestedNode.id} className="group flex items-center justify-between bg-slate-900 p-2 rounded-md">
                                    <button onClick={() => onFocusNode(suggestedNode.id)} className="flex-1 text-left truncate">
                                        <p className="text-sm font-medium text-gray-200 group-hover:text-blue-400 transition-colors truncate">{suggestedNode.label}</p>
                                        <p className="text-xs text-gray-500 truncate">{suggestedNode.entityType}</p>
                                    </button>
                                    <button 
                                        onClick={() => onAddEdge(node.id, suggestedNode.id)}
                                        className="ml-2 p-2 rounded-md bg-slate-700 hover:bg-slate-600 text-gray-300 hover:text-white transition-colors"
                                        aria-label={`Link to ${suggestedNode.label}`}
                                    >
                                        <LinkIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                
                <div className="space-y-2 pt-4 border-t border-gray-800">
                     <h3 className="text-sm font-semibold text-gray-400 uppercase">Thinking Mode</h3>
                    <button onClick={handleAnalyze} disabled={isAnalyzing || !node.data.summary} className="w-full flex items-center justify-center p-2 rounded-md bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors text-white font-semibold">
                        {isAnalyzing ? 'Analyzing...' : <><LightningBoltIcon className="w-5 h-5 mr-2" /> Deep Analysis</>}
                    </button>
                    {analysisResult && (
                        <div className="text-sm text-gray-300 bg-slate-900 p-3 rounded-md mt-2">
                           <AnalysisRenderer text={analysisResult} />
                        </div>
                    )}
                </div>
                
                {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
            </div>
        </aside>
    );
};