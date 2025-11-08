import React from 'react';
import { CheckIcon } from './icons';

interface SaveStatusProps {
    state: 'saving' | 'saved';
}

const Spinner = () => (
    <div className="w-4 h-4 border-2 border-slate-500 border-t-slate-200 rounded-full animate-spin"></div>
);

export const SaveStatus = ({ state }: SaveStatusProps) => {
    return (
        <div className="absolute top-4 right-4 z-20">
            <div className="flex items-center space-x-2 bg-slate-900/70 backdrop-blur-md border border-slate-700 rounded-lg px-3 py-2 text-sm text-gray-400">
                {state === 'saving' && (
                    <>
                        <Spinner />
                        <span>Saving...</span>
                    </>
                )}
                {state === 'saved' && (
                    <>
                        <CheckIcon className="w-4 h-4 text-green-400" />
                        <span>All changes saved</span>
                    </>
                )}
            </div>
        </div>
    );
};
