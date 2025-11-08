import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Workspace } from './components/Workspace';
import { InspectorPanel } from './components/InspectorPanel';
import { Chatbot } from './components/Chatbot';
import { QueryBar } from './components/QueryBar';
import { SaveStatus } from './components/SaveStatus';
import { WorkspaceSearch } from './components/WorkspaceSearch';
import { ContextMenu } from './components/ContextMenu';
import { LayoutOptionsPanel } from './components/LayoutOptionsPanel';
import { useWorkspaceManager } from './hooks/useWorkspaceManager';
import { MenuIcon, XIcon, TrashIcon, PencilIcon, LightningBoltIcon, ChartBarIcon, SparklesIcon } from './components/icons';
import { Logo } from './components/Logo';
import { getGroundedKnowledge } from './services/geminiService';
import { NodeData, EntityType, LayoutType } from './types';
import { LandingPage } from './components/LandingPage';
import { Onboarding } from './components/Onboarding';

// Fix: Define a type for context menu items to allow for optional properties like 'className'.
interface ContextMenuItem {
    label: string;
    action: () => void;
    icon?: React.ReactElement;
    className?: string;
}

const Dashboard = () => {
     const {
        workspaces,
        activeWorkspaceId,
        setActiveWorkspaceId,
        addWorkspace,
        renameWorkspace,
        deleteWorkspace,
        getNodes,
        getEdges,
        addGeneratedGraph,
        addRatingNodeFor,
        reorganizeLayout,
        updateNodeData,
        updateNodeLabel,
        deleteNode,
        addEdge,
        setSelectedNodeId,
        selectedNodeId,
        updateNodePosition,
    } = useWorkspaceManager();

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isRating, setIsRating] = useState(false);
    const [generationError, setGenerationError] = useState<string | null>(null);
    const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
    
    // Context Menu State
    const [nodeContextMenu, setNodeContextMenu] = useState<{ x: number; y: number; nodeId: string } | null>(null);
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [pendingAnalysisNodeId, setPendingAnalysisNodeId] = useState<string | null>(null);
    const [manualFocusNodeId, setManualFocusNodeId] = useState<string | null>(null);

    // Layout Panel State
    const [isLayoutOpen, setIsLayoutOpen] = useState(false);
    const layoutPanelRef = useRef<HTMLDivElement>(null);


    // Search state
    const [isSearchVisible, setIsSearchVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [matchingNodeIds, setMatchingNodeIds] = useState<string[]>([]);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const activeWorkspace = workspaces[activeWorkspaceId];
    const nodes = useMemo(() => getNodes(), [getNodes]);
    const edges = useMemo(() => getEdges(), [getEdges]);
    const selectedNode = useMemo(() => nodes.find(n => n.id === selectedNodeId) || null, [nodes, selectedNodeId]);
    
    // Find all nodes connected to the selected node
    const connectedNodeIds = useMemo(() => {
        if (!selectedNodeId) return [];

        const adjList: Record<string, string[]> = {};
        nodes.forEach(node => adjList[node.id] = []);
        edges.forEach(edge => {
            adjList[edge.source].push(edge.target);
            adjList[edge.target].push(edge.source);
        });

        const visited = new Set<string>();
        const queue = [selectedNodeId];
        visited.add(selectedNodeId);

        while (queue.length > 0) {
            const currentNodeId = queue.shift()!;
            const neighbors = adjList[currentNodeId] || [];
            for (const neighborId of neighbors) {
                if (!visited.has(neighborId)) {
                    visited.add(neighborId);
                    queue.push(neighborId);
                }
            }
        }
        return Array.from(visited);
    }, [selectedNodeId, nodes, edges]);

    const handleSetSelectedNodeId = useCallback((nodeId: string | null) => {
        setSelectedNodeId(nodeId);
        if (!nodeId) {
            setManualFocusNodeId(null);
        }
    }, [setSelectedNodeId]);

    const handleCloseContextMenus = useCallback(() => {
        setNodeContextMenu(null);
    }, []);

    // Effect to handle the save status indicator
    useEffect(() => {
        setSaveState('saving');
        const timer = setTimeout(() => {
            setSaveState('saved');
        }, 1000);
        return () => clearTimeout(timer);
    }, [workspaces]);

    // Effect for global clicks to close context/layout menus
    useEffect(() => {
        const handleClick = (event: MouseEvent) => {
            handleCloseContextMenus();
            if (layoutPanelRef.current && !layoutPanelRef.current.contains(event.target as Node)) {
                setIsLayoutOpen(false);
            }
        };
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, [handleCloseContextMenus]);

    // Effect for workspace search shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't interfere if an input is focused, we are editing a node, or a context menu is open
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable || editingNodeId || nodeContextMenu) {
                return;
            }

            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsSearchVisible(true);
                setTimeout(() => searchInputRef.current?.focus(), 0);
            }

            if (e.key === 'Escape') {
                if(isSearchVisible) {
                    setIsSearchVisible(false);
                    setSearchQuery('');
                }
                 if(isLayoutOpen) {
                    setIsLayoutOpen(false);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isSearchVisible, editingNodeId, nodeContextMenu, isLayoutOpen]);

    // Effect to perform search
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setMatchingNodeIds([]);
            return;
        }

        const searchLower = searchQuery.toLowerCase();
        const matches = nodes
            .filter(node => {
                const labelMatch = node.label.toLowerCase().includes(searchLower);
                const summaryMatch = node.data.summary.toLowerCase().includes(searchLower);
                const attributesMatch = Object.values(node.data.attributes)
                    .some(val => String(val).toLowerCase().includes(searchLower));
                return labelMatch || summaryMatch || attributesMatch;
            })
            .map(node => node.id);
        
        setMatchingNodeIds(matches);
    }, [searchQuery, nodes]);

    const matchingNodes = useMemo(() => {
        if (!searchQuery.trim()) return [];
        return nodes
            .filter(node => matchingNodeIds.includes(node.id))
            .map(node => ({ id: node.id, label: node.label, type: node.entityType }));
    }, [matchingNodeIds, nodes, searchQuery]);

    const handleSearchResultClick = useCallback((nodeId: string) => {
        setManualFocusNodeId(nodeId);
        setIsSearchVisible(false);
        setSearchQuery('');
    }, []);


    const handleUpdateNode = (nodeId: string, data: Partial<NodeData['data']>) => {
        updateNodeData(nodeId, data);
    };
    
    const handleNodeLabelUpdate = (nodeId: string, newLabel: string) => {
        if (newLabel.trim()) {
            updateNodeLabel(nodeId, newLabel.trim());
        }
        setEditingNodeId(null);
    };

    const handleGenerateGraph = useCallback(async (query: string) => {
        setIsGenerating(true);
        setGenerationError(null);
        try {
            const { graph, citations } = await getGroundedKnowledge(query);
            if (graph.nodes.length === 0) {
                throw new Error("No relevant information could be extracted for this topic.");
            }
            addGeneratedGraph(graph, citations);
        } catch (err) {
            setGenerationError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsGenerating(false);
        }
    }, [addGeneratedGraph]);

    const handleGetRating = useCallback(async (nodeId: string) => {
        setIsRating(true);
        setGenerationError(null);
        try {
            await addRatingNodeFor(nodeId);
        } catch (err) {
            setGenerationError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsRating(false);
        }
    }, [addRatingNodeFor]);
    
    const handleNodeContextMenu = (e: React.MouseEvent, nodeId: string) => {
        e.preventDefault();
        e.stopPropagation();
        setNodeContextMenu({ x: e.clientX, y: e.clientY, nodeId });
    };

    const handleReorganize = (layoutType: LayoutType) => {
        reorganizeLayout(layoutType);
        setIsLayoutOpen(false);
    };

    const nodeContextMenuItems = useMemo(() => {
        if (!nodeContextMenu) return [];
        const { nodeId } = nodeContextMenu;
        const node = nodes.find(n => n.id === nodeId);
        const isRatable = node && [EntityType.STOCK, EntityType.MUTUAL_FUND_HOUSE, EntityType.FINANCIAL_INSTITUTION, EntityType.MARKET_INSTRUMENT].includes(node.entityType);

        const items: ContextMenuItem[] = [
            { label: 'Edit Label', icon: <PencilIcon className="w-4 h-4 mr-2" />, action: () => { setEditingNodeId(nodeId); handleCloseContextMenus(); } },
            { label: 'Analyze Content', icon: <LightningBoltIcon className="w-4 h-4 mr-2" />, action: () => { handleSetSelectedNodeId(nodeId); setPendingAnalysisNodeId(nodeId); handleCloseContextMenus(); } },
        ];

        if (isRatable) {
            items.splice(1, 0, { label: 'Get Rating Analysis', icon: <ChartBarIcon className="w-4 h-4 mr-2" />, action: () => { handleGetRating(nodeId); handleCloseContextMenus(); } });
        }

        items.push({ label: 'Delete Node', icon: <TrashIcon className="w-4 h-4 mr-2" />, action: () => { deleteNode(nodeId); handleCloseContextMenus(); }, className: 'text-red-400 hover:bg-red-900/50 hover:text-red-300' });

        return items;
    }, [nodeContextMenu, deleteNode, handleSetSelectedNodeId, handleCloseContextMenus, nodes, handleGetRating]);

    return (
        <div className="relative w-screen h-screen bg-black text-gray-200 font-poppins overflow-hidden">
            <div className="absolute top-0 left-0 p-4 z-20">
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-gray-900/50 rounded-md hover:bg-gray-800/70 transition-colors">
                    {isSidebarOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
                </button>
            </div>

            <SaveStatus state={saveState} />
            
            <QueryBar 
                onGenerate={handleGenerateGraph}
                isLoading={isGenerating || isRating}
                error={generationError}
                clearError={() => setGenerationError(null)}
            />

            <Sidebar
                isOpen={isSidebarOpen}
                workspaces={Object.values(workspaces)}
                activeWorkspaceId={activeWorkspaceId}
                onSelectWorkspace={setActiveWorkspaceId}
                onAddWorkspace={addWorkspace}
                onRenameWorkspace={renameWorkspace}
                onDeleteWorkspace={deleteWorkspace}
            />

            <main className={`transition-all duration-300 ease-in-out h-full ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
                <Workspace
                    nodes={nodes}
                    edges={edges}
                    onNodeClick={(nodeId) => handleSetSelectedNodeId(nodeId)}
                    onNodeDoubleClick={(nodeId) => setEditingNodeId(nodeId)}
                    selectedNodeId={selectedNodeId}
                    onNodePositionChange={updateNodePosition}
                    onNodeContextMenu={handleNodeContextMenu}
                    editingNodeId={editingNodeId}
                    onNodeLabelUpdate={handleNodeLabelUpdate}
                    highlightedNodeIds={matchingNodeIds}
                    connectedNodeIds={connectedNodeIds}
                    focusNodeId={manualFocusNodeId}
                />
                 <WorkspaceSearch
                    ref={searchInputRef}
                    isVisible={isSearchVisible}
                    onClose={() => {
                        setIsSearchVisible(false);
                        setSearchQuery('');
                    }}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    results={matchingNodes}
                    onResultClick={handleSearchResultClick}
                />
            </main>

            <InspectorPanel
                node={selectedNode}
                nodes={nodes}
                onClose={() => handleSetSelectedNodeId(null)}
                pendingAnalysisNodeId={pendingAnalysisNodeId}
                onPendingAnalysisHandled={() => setPendingAnalysisNodeId(null)}
                onAddEdge={addEdge}
                onFocusNode={setManualFocusNodeId}
            />
            
            {nodeContextMenu && (
                <ContextMenu
                    x={nodeContextMenu.x}
                    y={nodeContextMenu.y}
                    onClose={handleCloseContextMenus}
                    items={nodeContextMenuItems}
                />
            )}

            <div className="absolute bottom-4 right-4 z-20">
                <button 
                    onClick={() => setIsChatOpen(!isChatOpen)} 
                    className="w-16 h-16 bg-slate-800 rounded-full shadow-lg hover:bg-slate-700 transition-all duration-200 hover:scale-110 flex items-center justify-center"
                    aria-label="Open Node Assistant"
                >
                    <Logo className="w-12 h-auto" />
                </button>
            </div>
            
            {isChatOpen && (
                <Chatbot 
                    onClose={() => setIsChatOpen(false)} 
                    nodes={nodes}
                    selectedNodeId={selectedNodeId}
                />
            )}

            <div ref={layoutPanelRef} className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                {isLayoutOpen && <LayoutOptionsPanel onSelectLayout={handleReorganize} />}
                <div className="flex items-center space-x-2 bg-slate-900/70 backdrop-blur-md border border-slate-700 rounded-lg p-1 mt-2">
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsLayoutOpen(!isLayoutOpen);
                        }}
                        className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2 rounded-md"
                    >
                        <SparklesIcon className="w-4 h-4"/>
                        <span>Reorganize</span>
                    </button>
                    <div className="w-px h-6 bg-slate-700"></div>
                    <button 
                        onClick={() => {
                            setIsSearchVisible(true);
                            setTimeout(() => searchInputRef.current?.focus(), 0);
                        }}
                        className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2 rounded-md"
                    >
                        <span>Search</span>
                        <kbd className="px-2 py-1 text-xs font-sans font-semibold text-gray-400 bg-slate-800 border border-slate-700 rounded-md">
                            {navigator.userAgent.includes("Mac") ? "⌘" : "Ctrl"} K
                        </kbd>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function App() {
    const [appState, setAppState] = useState<'landing' | 'onboarding' | 'dashboard'>('landing');

    const handleEnter = () => {
        setAppState('onboarding');
    };

    const handleOnboardingComplete = () => {
        setAppState('dashboard');
    };

    switch (appState) {
        case 'landing':
            return <LandingPage onEnter={handleEnter} />;
        case 'onboarding':
            return <Onboarding onComplete={handleOnboardingComplete} />;
        case 'dashboard':
            return <Dashboard />;
        default:
            return <LandingPage onEnter={handleEnter} />;
    }
}