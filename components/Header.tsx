import React from 'react';
import { PlusIcon, DownloadIcon, BookOpenIcon } from './Icons';
import type { View } from '../types';

interface HeaderProps {
    onAddEntry: () => void;
    onDownload: () => void;
    currentView: View;
    setView: (view: View) => void;
}

const NavItem: React.FC<{
    viewName: View;
    title: string;
    currentView: View;
    setView: (view: View) => void;
}> = ({ viewName, title, currentView, setView }) => {
    const isActive = currentView === viewName;
    return (
        <button
            onClick={() => setView(viewName)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                isActive ? 'bg-slate-200 text-slate-900' : 'text-slate-600 hover:bg-slate-100'
            }`}
        >
            {title}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ onAddEntry, onDownload, currentView, setView }) => {
    return (
        <header className="bg-white/80 backdrop-blur-md p-4 sticky top-0 z-10 border-b border-slate-200">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <span className="text-white bg-primary-600 p-2 rounded-lg shadow"><BookOpenIcon /></span>
                        <h1 className="text-xl font-bold text-slate-800 tracking-tight hidden sm:block">Notary Register</h1>
                    </div>
                    <nav className="flex items-center gap-2">
                        <NavItem viewName="dashboard" title="Dashboard" currentView={currentView} setView={setView} />
                        <NavItem viewName="register" title="Full Register" currentView={currentView} setView={setView} />
                    </nav>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                    <button 
                        onClick={onDownload} 
                        className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                    >
                        <DownloadIcon />
                        <span className="hidden sm:inline">Download CSV</span>
                    </button>
                    <button 
                        onClick={onAddEntry} 
                        className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                    >
                        <PlusIcon />
                        <span className="hidden sm:inline">Add New Entry</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;