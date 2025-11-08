import React, { ReactElement } from 'react';

interface MenuItem {
    label: string;
    action: () => void;
    icon?: ReactElement;
    className?: string;
}

interface ContextMenuProps {
    x: number;
    y: number;
    items: MenuItem[];
    onClose: () => void;
}

export const ContextMenu = ({ x, y, items, onClose }: ContextMenuProps) => {
    
    const menuStyle: React.CSSProperties = {
        top: `${y}px`,
        left: `${x}px`,
    };
    
    return (
        <div className="fixed inset-0 z-50">
            {/* Backdrop to catch clicks */}
            <div className="absolute inset-0" onClick={onClose}></div>
            
            <div
                style={menuStyle}
                className="absolute bg-slate-900 border border-slate-700 rounded-md shadow-2xl w-48 py-1"
                onClick={(e) => e.stopPropagation()} // Prevent clicks inside menu from closing it
            >
                {items.map((item, index) => (
                    <button
                        key={index}
                        onClick={() => {
                            item.action();
                            onClose(); // Assume menu should close after action
                        }}
                        className={`w-full flex items-center px-3 py-2 text-sm text-gray-300 hover:bg-slate-800 transition-colors ${item.className || 'hover:text-white'}`}
                    >
                        {item.icon}
                        {item.label}
                    </button>
                ))}
            </div>
        </div>
    );
};
