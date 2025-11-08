import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Workspace } from '../types';
import { PlusIcon, DotsHorizontalIcon, PencilIcon, TrashIcon } from './icons';
import { Logo } from './Logo';
import { ContextMenu } from './ContextMenu';

interface SidebarProps {
    isOpen: boolean;
    workspaces: Workspace[];
    activeWorkspaceId: string;
    onSelectWorkspace: (id: string) => void;
    onAddWorkspace: () => void;
    onRenameWorkspace: (id: string, newName: string) => void;
    onDeleteWorkspace: (id: string) => void;
}

export const Sidebar = ({ isOpen, workspaces, activeWorkspaceId, onSelectWorkspace, onAddWorkspace, onRenameWorkspace, onDeleteWorkspace }: SidebarProps) => {
    const [editingWorkspaceId, setEditingWorkspaceId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; workspaceId: string } | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleCloseContextMenu = useCallback(() => setContextMenu(null), []);

    useEffect(() => {
        if (editingWorkspaceId && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [editingWorkspaceId]);
    
    useEffect(() => {
        window.addEventListener('click', handleCloseContextMenu);
        return () => window.removeEventListener('click', handleCloseContextMenu);
    }, [handleCloseContextMenu]);

    const handleRename = (ws: Workspace) => {
        if (editingWorkspaceId === ws.id) return;
        setEditingWorkspaceId(ws.id);
        setEditingName(ws.name);
    };
    
    const handleCommitRename = () => {
        if (editingWorkspaceId && editingName.trim()) {
            onRenameWorkspace(editingWorkspaceId, editingName.trim());
        }
        setEditingWorkspaceId(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleCommitRename();
        } else if (e.key === 'Escape') {
            setEditingWorkspaceId(null);
        }
    };

    const handleOpenContextMenu = (e: React.MouseEvent, workspaceId: string) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu({ x: e.clientX, y: e.clientY, workspaceId });
    };

    const contextMenuItems = [
        {
            label: 'Rename',
            icon: <PencilIcon className="w-4 h-4 mr-2" />,
            action: () => {
                if (!contextMenu) return;
                const workspaceToRename = workspaces.find(ws => ws.id === contextMenu.workspaceId);
                if (workspaceToRename) handleRename(workspaceToRename);
            }
        },
        {
            label: 'Delete',
            icon: <TrashIcon className="w-4 h-4 mr-2" />,
            action: () => {
                if (!contextMenu) return;
                if (window.confirm(`Are you sure you want to delete this workspace? This action cannot be undone.`)) {
                    onDeleteWorkspace(contextMenu.workspaceId);
                }
            },
            className: 'text-red-400 hover:bg-red-900/50 hover:text-red-300'
        }
    ];

    return (
        <>
            <aside className={`absolute top-0 left-0 h-full w-64 bg-black/80 backdrop-blur-sm border-r border-gray-800 p-4 z-10 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="mb-8 ml-12">
                  <Logo />
                </div>
                <h2 className="text-sm font-semibold text-gray-400 uppercase mb-2">Workspaces</h2>
                <div className="flex flex-col space-y-2">
                    {workspaces.map(ws => (
                        <div
                            key={ws.id}
                            className={`w-full rounded-md group text-gray-300 transition-colors ${activeWorkspaceId === ws.id ? 'bg-slate-700 text-white' : 'hover:bg-slate-800'}`}
                            onDoubleClick={() => handleRename(ws)}
                        >
                             <div className="flex items-center justify-between">
                                {editingWorkspaceId === ws.id ? (
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={editingName}
                                        onChange={(e) => setEditingName(e.target.value)}
                                        onBlur={handleCommitRename}
                                        onKeyDown={handleKeyDown}
                                        className="w-full p-2 bg-slate-600 text-white rounded-md outline-none"
                                    />
                                ) : (
                                    <>
                                        <button
                                            onClick={() => onSelectWorkspace(ws.id)}
                                            className="flex-grow text-left p-2 truncate"
                                        >
                                            {ws.name}
                                        </button>
                                        <button
                                            onClick={(e) => handleOpenContextMenu(e, ws.id)}
                                            className="p-2 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition-opacity flex-shrink-0"
                                            aria-label="Workspace options"
                                        >
                                            <DotsHorizontalIcon className="w-5 h-5" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
                <button
                    onClick={onAddWorkspace}
                    className="w-full mt-4 flex items-center justify-center p-2 rounded-md bg-slate-800 hover:bg-slate-700 transition-colors text-gray-300 font-medium"
                >
                    <PlusIcon className="w-5 h-5 mr-2" />
                    New Workspace
                </button>
            </aside>
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={handleCloseContextMenu}
                    items={contextMenuItems}
                />
            )}
        </>
    );
};