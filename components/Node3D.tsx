import React, { useCallback, useRef, useEffect, useState, memo } from 'react';
import { NodeData, EntityType, RatingAttributes } from '../types';
import { 
    BuildingLibraryIcon, ChartPieIcon, UserGroupIcon, DocumentTextIcon, UserCircleIcon, CubeIcon, StarIcon
} from './icons';
import { RatingNodeContent } from './RatingNodeContent';

interface Node3DProps {
    node: NodeData;
    onClick: (nodeId: string) => void;
    onDoubleClick: (nodeId: string) => void;
    isSelected: boolean;
    onPositionChange: (nodeId: string, newPosition: [number, number]) => void;
    zoom: number;
    onContextMenu: (event: React.MouseEvent, nodeId: string) => void;
    isEditing: boolean;
    onLabelUpdate: (nodeId: string, newLabel: string) => void;
    isHighlighted?: boolean;
    isConnected?: boolean;
    isFocused?: boolean;
}

const NODE_WIDTH = 180;
const NODE_HEIGHT = 80;
const RATING_NODE_SIZE = 160;

const EntityIcon = memo(({ type, className }: { type: EntityType, className: string }) => {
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
});


export const Node3D: React.FC<Node3DProps> = memo(({ node, onClick, onDoubleClick, isSelected, onPositionChange, zoom, onContextMenu, isEditing, onLabelUpdate, isHighlighted, isConnected, isFocused }) => {
    const nodeRef = useRef<HTMLDivElement>(null);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const originalPos = useRef({ x: 0, y: 0 });
    const [editedLabel, setEditedLabel] = useState(node.label);
    const inputRef = useRef<HTMLInputElement>(null);
    const clickTimeoutRef = useRef<number | null>(null);

    // Tooltip state
    const [isTooltipVisible, setIsTooltipVisible] = useState(false);
    const tooltipTimeoutRef = useRef<number | null>(null);
    
    const isRatingNode = node.entityType === EntityType.RATING;
    const width = isRatingNode ? RATING_NODE_SIZE : NODE_WIDTH;
    const height = isRatingNode ? RATING_NODE_SIZE : NODE_HEIGHT;

    useEffect(() => {
        if (isEditing) {
            setEditedLabel(node.label);
            inputRef.current?.select();
        }
    }, [isEditing, node.label]);

    useEffect(() => {
        return () => {
            if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
            if (tooltipTimeoutRef.current) clearTimeout(tooltipTimeoutRef.current);
        };
    }, []);
    
    const handleMouseEnter = useCallback(() => {
        if (tooltipTimeoutRef.current) clearTimeout(tooltipTimeoutRef.current);
        tooltipTimeoutRef.current = window.setTimeout(() => {
            setIsTooltipVisible(true);
        }, 500); // 500ms delay before showing
    }, []);

    const handleMouseLeave = useCallback(() => {
        if (tooltipTimeoutRef.current) {
            clearTimeout(tooltipTimeoutRef.current);
            tooltipTimeoutRef.current = null;
        }
        setIsTooltipVisible(false);
    }, []);

    const handlePointerDown = useCallback((e: React.PointerEvent) => {
        if (!nodeRef.current || isEditing) return;
        e.stopPropagation();
        nodeRef.current.setPointerCapture(e.pointerId);
        nodeRef.current.style.transition = 'none'; // Disable transition during drag for responsiveness
        nodeRef.current.style.zIndex = '100';

        dragStartPos.current = { x: e.clientX, y: e.clientY };
        originalPos.current = { x: node.position[0], y: node.position[1] };
    }, [node.position, isEditing]);

    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        if (!nodeRef.current || !nodeRef.current.hasPointerCapture(e.pointerId)) return;
        e.stopPropagation();
        
        const dx = e.clientX - dragStartPos.current.x;
        const dy = e.clientY - dragStartPos.current.y;
        
        const newX = originalPos.current.x + (dx / zoom);
        const newY = originalPos.current.y + (dy / zoom);
        
        nodeRef.current.style.left = `${newX}px`;
        nodeRef.current.style.top = `${newY}px`;

    }, [zoom]);

    const handlePointerUp = useCallback((e: React.PointerEvent) => {
        if (!nodeRef.current || !nodeRef.current.hasPointerCapture(e.pointerId)) return;
        e.stopPropagation();
        nodeRef.current.releasePointerCapture(e.pointerId);
        nodeRef.current.style.transition = ''; // Re-enable transitions
        nodeRef.current.style.zIndex = '';

        const dx = e.clientX - dragStartPos.current.x;
        const dy = e.clientY - dragStartPos.current.y;
        
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
            // This is a click, not a drag. Check for double click.
            if (clickTimeoutRef.current) {
                clearTimeout(clickTimeoutRef.current);
                clickTimeoutRef.current = null;
                onDoubleClick(node.id);
            } else {
                clickTimeoutRef.current = window.setTimeout(() => {
                    onClick(node.id);
                    clickTimeoutRef.current = null;
                }, 250);
            }
        } else {
             const newPosition: [number, number] = [
                originalPos.current.x + (dx / zoom), 
                originalPos.current.y + (dy / zoom)
            ];
            onPositionChange(node.id, newPosition);
        }
    }, [node.id, onPositionChange, onClick, onDoubleClick, zoom]);

    const handleLabelChangeCommit = () => {
        onLabelUpdate(node.id, editedLabel);
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleLabelChangeCommit();
        } else if (e.key === 'Escape') {
            onLabelUpdate(node.id, node.label); // Revert changes
        }
    };
    
    const selectedClasses = isSelected ? 'border-blue-500 shadow-lg shadow-blue-500/30' : 'border-gray-700 hover:border-slate-600';
    const focusClasses = isFocused ? 'animate-pulse-strong' : '';
    const ratingNodeClasses = isRatingNode ? 'p-0' : 'p-3';
    
    // Ring highlights: search (yellow) takes precedence over connection (purple)
    let ringClasses = '';
    if (isHighlighted && !isFocused) {
        ringClasses = 'ring-2 ring-yellow-400';
    } else if (isConnected) {
        ringClasses = 'ring-2 ring-purple-500';
    }


    return (
        <div
            ref={nodeRef}
            style={{
                position: 'absolute',
                left: `${node.position[0]}px`,
                top: `${node.position[1]}px`,
                width: `${width}px`,
                height: `${height}px`,
                transform: `translate(-${width / 2}px, -${height / 2}px)`,
                touchAction: 'none',
                borderWidth: isSelected || isEditing ? '2px' : '1px',
            }}
            className={`relative flex items-center justify-center rounded-lg bg-slate-900 cursor-grab text-center border-solid ${selectedClasses} ${ringClasses} ${focusClasses} ${ratingNodeClasses} transition-all duration-200 hover:bg-slate-800 hover:scale-105 hover:z-10 ${!isSelected && 'hover:shadow-lg hover:shadow-blue-500/10'} overflow-hidden`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(e, node.id); }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
             {isTooltipVisible && !isEditing && (
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 bg-slate-950/90 backdrop-blur-sm border border-slate-700 text-white text-sm rounded-lg shadow-2xl p-3 z-50 pointer-events-none animate-fade-in">
                     <h4 className="font-bold text-base mb-1 text-blue-300 truncate">{node.label}</h4>
                     <p className="text-xs text-gray-300 leading-snug line-clamp-3">{node.data.summary}</p>
                 </div>
            )}
             <div className="absolute top-1 left-2 flex items-center space-x-1 text-gray-500">
                <EntityIcon type={node.entityType} className="w-3 h-3" />
                <span className="text-xs font-mono uppercase" style={{ fontSize: '0.6rem' }}>{node.entityType.split('/')[0]}</span>
            </div>
            
            {isEditing ? (
                <input
                    ref={inputRef}
                    type="text"
                    value={editedLabel}
                    onChange={(e) => setEditedLabel(e.target.value)}
                    onBlur={handleLabelChangeCommit}
                    onKeyDown={handleKeyDown}
                    className="w-full h-full bg-slate-700 text-white text-sm text-center font-medium focus:outline-none focus:ring-1 focus:ring-blue-400 rounded-sm"
                    onClick={(e) => e.stopPropagation()} // Prevent node click-through
                />
            ) : isRatingNode ? (
                <RatingNodeContent attributes={node.data.attributes as RatingAttributes} />
            ) : (
                <p 
                    className="text-sm text-white font-medium select-none pointer-events-none pt-2"
                    style={{ lineHeight: 1.2 }}
                >
                    {node.label}
                </p>
            )}
        </div>
    );
});
