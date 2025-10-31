import React from 'react';
import { ChartBarIcon, BookOpenIcon } from './Icons';
import type { View } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

const NavItem: React.FC<{
  viewName: View;
  title: string;
  icon: React.ReactNode;
  currentView: View;
  setView: (view: View) => void;
}> = ({ viewName, title, icon, currentView, setView }) => {
  const isActive = currentView === viewName;
  const baseClasses = "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 group";
  const activeClasses = "bg-primary-600 text-white shadow-sm";
  const inactiveClasses = "text-slate-700 hover:bg-slate-200 hover:text-slate-900";

  return (
    <li>
      <button onClick={() => setView(viewName)} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} w-full text-left`}>
        <span className={`mr-3 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'}`}>{icon}</span>
        {title}
      </button>
    </li>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  return (
    <aside className="w-64 bg-white/80 backdrop-blur-md border-r border-slate-200 p-4 flex-shrink-0 flex flex-col">
        <div className="flex items-center gap-3 px-2 pb-5 border-b border-slate-200">
            <span className="text-white bg-primary-600 p-2 rounded-lg shadow"><BookOpenIcon /></span>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Notary Register</h1>
        </div>
        <nav className="mt-6 flex-1">
            <ul className="space-y-2">
                 <NavItem
                    viewName="dashboard"
                    title="Dashboard"
                    icon={<ChartBarIcon />}
                    currentView={currentView}
                    setView={setView}
                 />
                 <NavItem
                    viewName="register"
                    title="Full Register"
                    icon={<BookOpenIcon />}
                    currentView={currentView}
                    setView={setView}
                 />
            </ul>
        </nav>
        <div className="mt-auto text-center text-xs text-slate-400 p-2">
            <p>&copy; {new Date().getFullYear()} Notary Register System</p>
        </div>
    </aside>
  );
};

export default Sidebar;
