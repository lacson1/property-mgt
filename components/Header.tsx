import React from 'react';
import { MenuIcon } from './Icons';

interface HeaderProps {
  onMenuClick: () => void;
  user: { name: string } | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, user, onLogout }) => {
  return (
    <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-4 bg-white/75 dark:bg-slate-900/75 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hidden"
          aria-label="Open menu"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
        <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 lg:hidden">PropManage UK</h1>
      </div>
      
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:block">
            Welcome, {user.name}
          </span>
        )}
        <button 
          onClick={onLogout}
          className="text-sm text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;