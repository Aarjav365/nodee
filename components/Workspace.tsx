
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Node3D } from './Node3D'; 
import type { NodeData, EdgeData } from '../types';

interface WorkspaceProps {
    nodes: NodeData[];
    edges: EdgeData[];
    onNodeClick: (nodeId: string) => void;
    onNodeDoubleClick: (nodeId: string) => void;
    selectedNodeId: string | null;
    onNodePositionChange: (nodeId: string, position: [number, number]) => void;
    onNodeContextMenu: (event: React.MouseEvent, nodeId: string) => void;
    editingNodeId: string | null;
    onNodeLabelUpdate: (nodeId: string, newLabel: string) => void;
    highlightedNodeIds?: string[];
    connectedNodeIds?: string[];
    focusNodeId?: string | null;
}

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 2.5;

export const Workspace = (props: WorkspaceProps) => {
    const { 
        nodes, edges, onNodeClick, onNodeDoubleClick, selectedNodeId, onNodePositionChange,
        onNodeContextMenu, editingNodeId, onNodeLabelUpdate, 
        highlightedNodeIds = [], connectedNodeIds = [], focusNodeId
    } = props;

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const workspaceRef = useRef<HTMLDivElement>(null);
    const panStartRef = useRef<{ startX: number; startY: number; panX: number; panY: number; } | null>(null);
    const [isInteracting, setIsInteracting] = useState(false);

    useEffect(() => {
        if (focusNodeId) {
            const nodeToFocus = nodes.find(n => n.id === focusNodeId);
            if (nodeToFocus && workspaceRef.current) {
                const targetZoom = 1.2;
                const { clientWidth, clientHeight } = workspaceRef.current;
                
                const newPanX = (clientWidth / 2) - (nodeToFocus.position[0] * targetZoom);
                const newPanY = (clientHeight / 2) - (nodeToFocus.position[1] * targetZoom);

                setIsInteracting(false); // Ensure transitions are enabled for focus
                setZoom(targetZoom);
                setPan({ x: newPanX, y: newPanY });
            }
        }
    }, [focusNodeId, nodes]);

    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();
        if (!workspaceRef.current) return;
        setIsInteracting(true);

        // Use Ctrl + Scroll or Pinch gesture for zooming
        if (e.ctrlKey) {
            const rect = workspaceRef.current.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
    
            const zoomFactor = 1.1;
            const nextZoom = e.deltaY < 0 ? zoom * zoomFactor : zoom / zoomFactor;
            const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    
            const ratio = clampedZoom / zoom;
            const newPanX = mouseX - (mouseX - pan.x) * ratio;
            const newPanY = mouseY - (mouseY - pan.y) * ratio;
    
            setZoom(clampedZoom);
            setPan({ x: newPanX, y: newPanY });
        } else {
            // Use two-finger scroll for panning
            setPan(currentPan => ({
                x: currentPan.x - e.deltaX,
                y: currentPan.y - e.deltaY,
            }));
        }
    }, [zoom, pan.x, pan.y]);

    const handlePointerDown = useCallback((e: React.PointerEvent) => {
        if (e.target !== e.currentTarget) return;
        setIsInteracting(true);
        panStartRef.current = { startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y };
        workspaceRef.current?.setPointerCapture(e.pointerId);
        if (workspaceRef.current) {
            workspaceRef.current.style.cursor = 'grabbing';
        }
    }, [pan.x, pan.y]);

    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        if (!panStartRef.current || !workspaceRef.current?.hasPointerCapture(e.pointerId)) return;

        const dx = e.clientX - panStartRef.current.startX;
        const dy = e.clientY - panStartRef.current.startY;

        setPan({
            x: panStartRef.current.panX + dx,
            y: panStartRef.current.panY + dy,
        });
    }, []);

    const handlePointerUp = useCallback((e: React.PointerEvent) => {
        setIsInteracting(false);
        panStartRef.current = null;
        if (workspaceRef.current?.hasPointerCapture(e.pointerId)) {
            workspaceRef.current.releasePointerCapture(e.pointerId);
        }
        if (workspaceRef.current) {
            workspaceRef.current.style.cursor = 'crosshair';
        }
    }, []);

    const edgePaths = edges.map(edge => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);
        if (sourceNode && targetNode) {
            return {
                id: edge.id,
                x1: sourceNode.position[0],
                y1: sourceNode.position[1],
                x2: targetNode.position[0],
                y2: targetNode.position[1],
            };
        }
        return null;
    }).filter(Boolean) as { id: string; x1: number; y1: number; x2: number; y2: number }[];

    return (
        <div
            ref={workspaceRef}
            className="w-full h-full bg-black relative overflow-hidden cursor-crosshair"
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
        >
            <svg width="100%" height="100%" className="absolute top-0 left-0">
                <defs>
                    <pattern id="smallGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                        <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#1E293B" strokeWidth="0.5"/>
                    </pattern>
                    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
                        <rect width="80" height="80" fill="url(#smallGrid)"/>
                        <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#334155" strokeWidth="1"/>
                    </pattern>
                </defs>
                 <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
            
            <div
                className={`absolute top-0 left-0 ${!isInteracting ? 'transition-transform duration-500 ease-in-out' : ''}`}
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '0 0' }}
            >
                 <svg className="absolute top-0 left-0 pointer-events-none" style={{ overflow: 'visible' }}>
                    {edgePaths.map(path => (
                        <line
                            key={path.id}
                            x1={path.x1}
                            y1={path.y1}
                            x2={path.x2}
                            y2={path.y2}
                            stroke="#666"
                            strokeWidth={1.5}
                        />
                    ))}
                </svg>

                {nodes.map(node => (
                    <Node3D
                        key={node.id}
                        node={node}
                        onClick={onNodeClick}
                        onDoubleClick={onNodeDoubleClick}
                        isSelected={node.id === selectedNodeId}
                        onPositionChange={onNodePositionChange}
                        zoom={zoom}
                        onContextMenu={onNodeContextMenu}
                        isEditing={node.id === editingNodeId}
                        onLabelUpdate={onNodeLabelUpdate}
                        isHighlighted={highlightedNodeIds.includes(node.id)}
                        isConnected={connectedNodeIds.includes(node.id)}
                        isFocused={node.id === focusNodeId}
                    />
                ))}
            </div>
        </div>
    );
};