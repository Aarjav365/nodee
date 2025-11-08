import React, { useState, FormEvent } from 'react';
import { GalaxyBackground } from './GalaxyBackground';
import { Logo } from './Logo';

interface AuthProps {
    onSuccess: () => void;
}

export const Auth = ({ onSuccess }: AuthProps) => {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!code.trim() || isLoading) return;

        setIsLoading(true);
        setError('');

        // Simulate a short delay to provide user feedback
        setTimeout(() => {
            // Temporarily using direct string comparison for debugging the flow.
            // Will be reverted to a secure hash comparison.
            if (code.trim() === 'nodeisgreat') {
                onSuccess();
            } else {
                setError('Invalid code.');
                setIsLoading(false);
            }
        }, 300);
    };

    return (
        <div className="fixed inset-0 bg-black flex items-center justify-center font-poppins z-50 animate-fade-in p-4">
            <GalaxyBackground />
            <div className="relative z-10 w-full max-w-md bg-black/50 backdrop-blur-lg border border-slate-800 rounded-xl shadow-2xl overflow-hidden p-8 text-center">
                <div className="flex justify-center mb-6">
                    <Logo className="w-auto h-16" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Enter Access Code</h2>
                <p className="text-gray-400 mb-8">This workspace is private. Please enter the code to continue.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative">
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="Secret Code"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-center text-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all tracking-widest"
                            disabled={isLoading}
                        />
                        {error && (
                            <p className="absolute top-full left-0 right-0 mt-2 text-sm text-red-400 animate-fade-in">{error}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !code.trim()}
                        className="w-full px-8 py-4 bg-blue-600 rounded-lg text-lg font-bold text-white hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:scale-100"
                    >
                        {isLoading ? (
                             <div className="flex justify-center items-center">
                                <div className="w-6 h-6 border-2 border-slate-500 border-t-slate-200 rounded-full animate-spin"></div>
                             </div>
                        ) : 'Unlock Workspace'}
                    </button>
                </form>
            </div>
        </div>
    );
};