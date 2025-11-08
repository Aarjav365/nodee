import { useState, useCallback, useEffect, useRef } from 'react';
import { NodeData, EdgeData, Workspace, GeneratedGraph, EntityType, RatingAttributes, LayoutType } from '../types';
import { getRatingForNode } from '../services/geminiService';

const LOCAL_STORAGE_KEY = 'node-app-workspaces';
const ACTIVE_WORKSPACE_KEY = `${LOCAL_STORAGE_KEY}-active`;

const createInitialWorkspace = (): Workspace => ({
    id: `ws-${Date.now()}`,
    name: 'New Workspace',
    nodes: [
        {
            id: 'node-1',
            label: 'Welcome to Node',
            position: [window.innerWidth / 2, window.innerHeight / 2 - 100],
            entityType: EntityType.GENERAL,
            data: { 
                summary: 'Use the search bar at the top to generate a knowledge graph on a financial topic. Right-click nodes for more options.',
                attributes: {},
            }
        },
    ],
    edges: [],
    selectedNodeId: null,
});

const generateUniqueWorkspaceName = (existingNames: string[]): string => {
    let newName = 'New Workspace';
    let counter = 2;
    while (existingNames.includes(newName)) {
        newName = `New Workspace ${counter}`;
        counter++;
    }
    return newName;
};

const loadInitialState = () => {
    try {
        const savedWorkspacesRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedWorkspacesRaw) {
            const savedWorkspaces = JSON.parse(savedWorkspacesRaw);
            if (Object.keys(savedWorkspaces).length > 0) {
                // Basic migration for old data structure
                Object.values(savedWorkspaces).forEach((ws: any) => {
                    ws.nodes.forEach((node: any) => {
                        if (!node.entityType) {
                            node.entityType = EntityType.GENERAL;
                        }
                        if (node.data && typeof node.data.content !== 'undefined') {
                            node.data.summary = node.data.content;
                            delete node.data.content;
                        }
                         if (!node.data.attributes) {
                            node.data.attributes = {};
                        }
                    });
                });
                const savedActiveId = window.localStorage.getItem(ACTIVE_WORKSPACE_KEY);
                const activeWorkspaceId = (savedActiveId && savedWorkspaces[savedActiveId])
                    ? savedActiveId
                    : Object.keys(savedWorkspaces)[0];
                return { workspaces: savedWorkspaces, activeWorkspaceId };
            }
        }
    } catch (e) {
        console.error("Failed to load workspaces from localStorage:", e);
    }
    
    const initialWorkspace = createInitialWorkspace();
    return {
        workspaces: { [initialWorkspace.id]: initialWorkspace },
        activeWorkspaceId: initialWorkspace.id,
    };
};

// Standalone layout functions
const _applyForceDirectedLayout = (nodes: NodeData[], edges: EdgeData[]): NodeData[] => {
    if (nodes.length < 2) return nodes;

    let layoutNodes = JSON.parse(JSON.stringify(nodes)) as NodeData[];

    // Simulation parameters - tuned for better aesthetics
    const iterations = 250;
    const repulsionStrength = 80000;
    const attractionStrength = 0.04;
    const idealLength = 350;
    const gravity = 0.05; // Centering force
    const damping = 0.8;

    const center = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
    };

    for (let i = 0; i < iterations; i++) {
        const forces: { [nodeId: string]: { x: number; y: number } } = {};
        layoutNodes.forEach(node => {
            forces[node.id] = { x: 0, y: 0 };
        });

        // Repulsive forces between all pairs of nodes
        for (let j = 0; j < layoutNodes.length; j++) {
            for (let k = j + 1; k < layoutNodes.length; k++) {
                const nodeA = layoutNodes[j];
                const nodeB = layoutNodes[k];
                const dx = nodeB.position[0] - nodeA.position[0];
                const dy = nodeB.position[1] - nodeA.position[1];
                const distance = Math.sqrt(dx * dx + dy * dy) || 1;

                const force = repulsionStrength / (distance * distance);
                const fx = (dx / distance) * force;
                const fy = (dy / distance) * force;

                forces[nodeA.id].x -= fx;
                forces[nodeA.id].y -= fy;
                forces[nodeB.id].x += fx;
                forces[nodeB.id].y += fy;
            }
        }

        // Attractive forces along edges
        edges.forEach(edge => {
            const sourceNode = layoutNodes.find(n => n.id === edge.source);
            const targetNode = layoutNodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return;

            const dx = targetNode.position[0] - sourceNode.position[0];
            const dy = targetNode.position[1] - sourceNode.position[1];
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            
            const displacement = distance - idealLength;
            const force = attractionStrength * displacement;
            
            const fx = (dx / distance) * force;
            const fy = (dy / distance) * force;

            forces[sourceNode.id].x += fx;
            forces[sourceNode.id].y += fy;
            forces[targetNode.id].x -= fx;
            forces[targetNode.id].y -= fy;
        });

        // Centering force (gravity)
        layoutNodes.forEach(node => {
            const dx = center.x - node.position[0];
            const dy = center.y - node.position[1];
            forces[node.id].x += dx * gravity;
            forces[node.id].y += dy * gravity;
        });

        // Update positions
        layoutNodes = layoutNodes.map(node => {
            const force = forces[node.id];
            const forceMagnitude = Math.sqrt(force.x * force.x + force.y * force.y);
            const maxForce = 150; // Prevent explosion
            if (forceMagnitude > maxForce) {
                force.x = (force.x / forceMagnitude) * maxForce;
                force.y = (force.y / forceMagnitude) * maxForce;
            }

            const newPosition: [number, number] = [
                node.position[0] + force.x * damping,
                node.position[1] + force.y * damping,
            ];
            return { ...node, position: newPosition };
        });
    }
    return layoutNodes;
};

const _applyCircularLayout = (nodes: NodeData[]): NodeData[] => {
    if (nodes.length === 0) return [];
    const center = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const radius = Math.min(window.innerWidth, window.innerHeight) / 3;
    const angleStep = (2 * Math.PI) / nodes.length;

    return nodes.map((node, i) => {
        const angle = i * angleStep;
        const x = center.x + radius * Math.cos(angle);
        const y = center.y + radius * Math.sin(angle);
        return { ...node, position: [x, y] };
    });
};

const _applyGridLayout = (nodes: NodeData[]): NodeData[] => {
    if (nodes.length === 0) return [];
    const numNodes = nodes.length;
    const cols = Math.ceil(Math.sqrt(numNodes));
    const gapX = 300;
    const gapY = 150;
    const totalWidth = (cols - 1) * gapX;
    const startX = window.innerWidth / 2 - totalWidth / 2;

    return nodes.map((node, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        // Center the last row if it's not full
        const nodesInThisRow = Math.min(cols, numNodes - row * cols);
        const rowWidth = (nodesInThisRow - 1) * gapX;
        const rowStartX = window.innerWidth / 2 - rowWidth / 2;

        const x = rowStartX + col * gapX;
        const y = window.innerHeight / 2 - (Math.floor((numNodes-1)/(2*cols)) * gapY) + row * gapY;
        return { ...node, position: [x, y] };
    });
};

const _applyHierarchicalLayout = (nodes: NodeData[], edges: EdgeData[]): NodeData[] => {
    if (nodes.length < 2) return [];

    const adj: { [id: string]: string[] } = {};
    const inDegree: { [id: string]: number } = {};
    const nodeMap = new Map(nodes.map(n => [n.id, n]));

    nodes.forEach(node => {
        adj[node.id] = [];
        inDegree[node.id] = 0;
    });

    edges.forEach(edge => {
        if (adj[edge.source] && nodeMap.has(edge.target)) {
            adj[edge.source].push(edge.target);
            inDegree[edge.target]++;
        }
    });

    let queue = nodes.filter(node => inDegree[node.id] === 0);
    if (queue.length === 0 && nodes.length > 0) {
        // Handle cycles by picking a node with the most outgoing edges as a root
        const pseudoRoot = nodes.reduce((a, b) => (adj[a.id]?.length || 0) > (adj[b.id]?.length || 0) ? a : b);
        queue.push(pseudoRoot);
    }
    
    const levels: string[][] = [];
    const visited = new Set<string>();

    while (queue.length > 0) {
        const levelSize = queue.length;
        const currentLevel: string[] = [];
        for (let i = 0; i < levelSize; i++) {
            const u = queue.shift()!;
            if (visited.has(u.id)) continue;
            
            visited.add(u.id);
            currentLevel.push(u.id);

            (adj[u.id] || []).forEach(vId => {
                if (nodeMap.has(vId)) {
                     inDegree[vId]--;
                    if (inDegree[vId] === 0) {
                        queue.push(nodeMap.get(vId)!);
                    }
                }
            });
        }
        if (currentLevel.length > 0) {
            levels.push(currentLevel);
        }
    }
    
    const unvisited = nodes.filter(n => !visited.has(n.id));
    if (unvisited.length > 0) levels.push(unvisited.map(n => n.id));


    const gapY = 200;
    const gapX = 300;
    const startY = window.innerHeight / 2 - ((levels.length - 1) * gapY) / 2;
    
    const newNodes = [...nodes];

    levels.forEach((level, i) => {
        const levelWidth = (level.length - 1) * gapX;
        const startX = window.innerWidth / 2 - levelWidth / 2;
        level.forEach((nodeId, j) => {
            const nodeIndex = newNodes.findIndex(n => n.id === nodeId);
            if (nodeIndex !== -1) {
                newNodes[nodeIndex].position = [startX + j * gapX, startY + i * gapY];
            }
        });
    });

    return newNodes;
};

export const useWorkspaceManager = () => {
    const [initialState] = useState(loadInitialState);
    const [workspaces, setWorkspaces] = useState<Record<string, Workspace>>(initialState.workspaces);
    const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(initialState.activeWorkspaceId);
    const saveTimeoutRef = useRef<number | null>(null);
    
    useEffect(() => {
        // Debounce saving to localStorage
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = window.setTimeout(() => {
            try {
                window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(workspaces));
                window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, activeWorkspaceId);
            } catch (error) {
                console.error("Failed to save state to localStorage", error);
            }
        }, 1000); // Save after 1 second of inactivity

        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, [workspaces, activeWorkspaceId]);


    const getActiveWorkspace = useCallback(() => workspaces[activeWorkspaceId], [workspaces, activeWorkspaceId]);

    const addWorkspace = useCallback(() => {
        const newWorkspace = createInitialWorkspace();
        newWorkspace.nodes = []; // Start new workspaces empty
        
        // Fix: Explicitly type 'ws' to ensure the 'name' property is accessible, resolving a TypeScript inference issue.
        const existingNames = Object.values(workspaces).map((ws: Workspace) => ws.name);
        newWorkspace.name = generateUniqueWorkspaceName(existingNames);

        setWorkspaces(prev => ({ ...prev, [newWorkspace.id]: newWorkspace }));
        setActiveWorkspaceId(newWorkspace.id);
    }, [workspaces]);
    
    const renameWorkspace = useCallback((workspaceId: string, newName: string) => {
        if (!newName.trim()) return;
        setWorkspaces(prev => {
            if (!prev[workspaceId]) return prev;
            return {
                ...prev,
                [workspaceId]: {
                    ...prev[workspaceId],
                    name: newName,
                }
            }
        });
    }, []);

    const deleteWorkspace = useCallback((workspaceId: string) => {
        setWorkspaces(prev => {
            const newWorkspaces = { ...prev };
            delete newWorkspaces[workspaceId];
    
            if (activeWorkspaceId === workspaceId) {
                const remainingIds = Object.keys(newWorkspaces);
                if (remainingIds.length > 0) {
                    setActiveWorkspaceId(remainingIds[0]);
                } else {
                    const newInitial = createInitialWorkspace();
                    // Ensure the replacement workspace is empty and has a unique name
                    newInitial.nodes = [];
                    // Fix: Explicitly type 'ws' to ensure the 'name' property is accessible, resolving a TypeScript inference issue.
                    const existingNames = Object.values(newWorkspaces).map((ws: Workspace) => ws.name);
                    newInitial.name = generateUniqueWorkspaceName(existingNames);
                    
                    newWorkspaces[newInitial.id] = newInitial;
                    setActiveWorkspaceId(newInitial.id);
                }
            }
            
            return newWorkspaces;
        });
    }, [activeWorkspaceId]);

    const setSelectedNodeId = useCallback((nodeId: string | null) => {
        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...prev[activeWorkspaceId],
                selectedNodeId: nodeId,
            }
        }));
    }, [activeWorkspaceId]);
    
    const addGeneratedGraph = useCallback((graph: GeneratedGraph, citations: {title: string, uri: string}[]) => {
        const activeWs = getActiveWorkspace();
        if (!activeWs) return;

        const newNodes: NodeData[] = [];
        const newEdges: EdgeData[] = [];
        const newNodeIdMap = new Map<number, string>();
        
        // Use existing nodes as anchor points for new node positions
        const numExistingNodes = activeWs.nodes.length;
        const center_x = numExistingNodes > 0 
            ? activeWs.nodes.reduce((sum, node) => sum + node.position[0], 0) / numExistingNodes
            : window.innerWidth / 2;
        const center_y = numExistingNodes > 0
            ? activeWs.nodes.reduce((sum, node) => sum + node.position[1], 0) / numExistingNodes
            : window.innerHeight / 2;
        
        const radius = 350 + (numExistingNodes * 5);
        const angleStep = (2 * Math.PI) / (graph.nodes.length || 1);

        graph.nodes.forEach((nodeInfo, i) => {
            const angle = i * angleStep;
            const x = center_x + radius * Math.cos(angle);
            const y = center_y + radius * Math.sin(angle);

            const permanentId = `node-${Date.now()}-${i}`;
            newNodeIdMap.set(i, permanentId);

            const nodeCitations = nodeInfo.citationIndices
                .map(index => citations[index])
                .filter(Boolean);

            let parsedAttributes: { [key:string]: any } = {};
            try {
                if (typeof nodeInfo.attributes === 'string' && nodeInfo.attributes.trim()) {
                    parsedAttributes = JSON.parse(nodeInfo.attributes);
                }
            } catch(e) {
                console.error(`Failed to parse attributes JSON for node "${nodeInfo.label}":`, nodeInfo.attributes, e);
            }

            const newNode: NodeData = {
                id: permanentId,
                label: nodeInfo.label,
                entityType: nodeInfo.entityType,
                position: [x, y],
                data: { 
                    summary: nodeInfo.summary,
                    attributes: parsedAttributes,
                    citations: nodeCitations
                },
            };
            newNodes.push(newNode);
        });
        
        graph.edges.forEach((edgeInfo, i) => {
            const sourceId = newNodeIdMap.get(edgeInfo.sourceIndex);
            const targetId = newNodeIdMap.get(edgeInfo.targetIndex);

            if (sourceId && targetId && sourceId !== targetId) {
                newEdges.push({
                    id: `edge-inter-${sourceId}-${targetId}-${i}`,
                    source: sourceId,
                    target: targetId,
                });
            }
        });

        const allNodes = [...activeWs.nodes, ...newNodes];
        const allEdges = [...activeWs.edges, ...newEdges];
        const laidOutNodes = _applyForceDirectedLayout(allNodes, allEdges);

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: laidOutNodes,
                edges: allEdges,
            }
        }));

    }, [activeWorkspaceId, getActiveWorkspace]);

    const addRatingNodeFor = useCallback(async (targetNodeId: string) => {
        const activeWs = getActiveWorkspace();
        const targetNode = activeWs?.nodes.find(n => n.id === targetNodeId);
        if (!activeWs || !targetNode) throw new Error("Target node not found.");

        const ratingData = await getRatingForNode(targetNode.label, targetNode.data.summary);
        
        const ratingNodeId = `node-rating-${Date.now()}`;
        const newRatingNode: NodeData = {
            id: ratingNodeId,
            label: 'Rating',
            entityType: EntityType.RATING,
            position: [targetNode.position[0] + 250, targetNode.position[1]],
            data: {
                summary: ratingData.summary,
                attributes: ratingData,
                citations: [{ title: `Source: ${new URL(ratingData.source).hostname}`, uri: ratingData.source }]
            }
        };

        const newEdge: EdgeData = {
            id: `edge-rating-${targetNodeId}-${ratingNodeId}`,
            source: targetNodeId,
            target: ratingNodeId,
        };

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: [...activeWs.nodes, newRatingNode],
                edges: [...activeWs.edges, newEdge],
            }
        }));
        setSelectedNodeId(ratingNodeId);
    }, [activeWorkspaceId, getActiveWorkspace]);

    const reorganizeLayout = useCallback((layoutType: LayoutType = 'force') => {
        const activeWs = getActiveWorkspace();
        if (!activeWs || activeWs.nodes.length < 2) return;
        
        let laidOutNodes: NodeData[];
        switch (layoutType) {
            case 'circular':
                laidOutNodes = _applyCircularLayout(activeWs.nodes);
                break;
            case 'grid':
                laidOutNodes = _applyGridLayout(activeWs.nodes);
                break;
            case 'hierarchical':
                laidOutNodes = _applyHierarchicalLayout(activeWs.nodes, activeWs.edges);
                break;
            case 'force':
            default:
                laidOutNodes = _applyForceDirectedLayout(activeWs.nodes, activeWs.edges);
        }
        
        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: laidOutNodes,
            }
        }));
    }, [activeWorkspaceId, getActiveWorkspace]);

    const updateNodeData = useCallback((nodeId: string, data: Partial<NodeData['data']>) => {
        const activeWs = getActiveWorkspace();
        if (!activeWs) return;

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: activeWs.nodes.map(n =>
                    n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
                ),
            }
        }));
    }, [activeWorkspaceId, getActiveWorkspace]);
    
    const updateNodeLabel = useCallback((nodeId: string, label: string) => {
        const activeWs = getActiveWorkspace();
        if (!activeWs) return;

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: activeWs.nodes.map(n =>
                    n.id === nodeId ? { ...n, label } : n
                ),
            }
        }));
    }, [activeWorkspaceId, getActiveWorkspace]);
    
    const deleteNode = useCallback((nodeId: string) => {
        const activeWs = getActiveWorkspace();
        if (!activeWs) return;

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: activeWs.nodes.filter(n => n.id !== nodeId),
                edges: activeWs.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
                selectedNodeId: activeWs.selectedNodeId === nodeId ? null : activeWs.selectedNodeId,
            }
        }));
    }, [activeWorkspaceId, getActiveWorkspace]);

    const addEdge = useCallback((sourceId: string, targetId: string) => {
        const activeWs = getActiveWorkspace();
        if (!activeWs) return;

        if (sourceId === targetId) return;

        const edgeExists = activeWs.edges.some(edge => 
            (edge.source === sourceId && edge.target === targetId) ||
            (edge.source === targetId && edge.source === sourceId)
        );

        if (edgeExists) return;

        const newEdge: EdgeData = {
            id: `edge-${sourceId}-${targetId}-${Date.now()}`,
            source: sourceId,
            target: targetId,
        };

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                edges: [...activeWs.edges, newEdge],
            }
        }));
    }, [activeWorkspaceId, getActiveWorkspace]);

    const updateNodePosition = useCallback((nodeId: string, position: [number, number]) => {
        const activeWs = getActiveWorkspace();
        if (!activeWs) return;

        setWorkspaces(prev => ({
            ...prev,
            [activeWorkspaceId]: {
                ...activeWs,
                nodes: activeWs.nodes.map(n =>
                    n.id === nodeId ? { ...n, position } : n
                ),
            }
        }));
    }, [activeWorkspaceId, getActiveWorkspace]);

    const getNodes = useCallback(() => getActiveWorkspace()?.nodes || [], [getActiveWorkspace]);
    const getEdges = useCallback(() => getActiveWorkspace()?.edges || [], [getActiveWorkspace]);
    const selectedNodeId = getActiveWorkspace()?.selectedNodeId;

    return {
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
    };
};