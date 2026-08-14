import React from 'react';
import { 
  Home, 
  TrendingUp, 
  MessageSquare, 
  Activity, 
  Award, 
  Eye, 
  Star, 
  Briefcase, 
  BookOpen,
  FileText 
} from 'lucide-react';
import { MainMenuItem, UserMenuItem } from '../types';

interface NavigationMenusProps {
  activeMainTab: MainMenuItem | null;
  onSelectMainTab: (tab: MainMenuItem) => void;
  activeUserTab: UserMenuItem | null;
  onSelectUserTab: (tab: UserMenuItem) => void;
}

export const NavigationMenus: React.FC<NavigationMenusProps> = ({
  activeMainTab,
  onSelectMainTab,
  activeUserTab,
  onSelectUserTab
}) => {
  const mainMenuItems: { label: MainMenuItem; icon: React.ReactNode }[] = [
    { label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { label: 'Market Data', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { label: 'Stock Buzz', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { label: 'Sentiment', icon: <Activity className="w-3.5 h-3.5" /> },
    { label: 'Top Picks', icon: <Award className="w-3.5 h-3.5" /> },
  ];

  const userMenuItems: { label: UserMenuItem; icon: React.ReactNode }[] = [
    { label: 'Watchlist', icon: <Eye className="w-3.5 h-3.5" /> },
    { label: 'Favourites', icon: <Star className="w-3.5 h-3.5" /> },
    { label: 'Portfolio', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { label: 'Tradebook', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { label: 'Notes', icon: <FileText className="w-3.5 h-3.5" /> },
  ];

  return (
    <nav className="flex flex-col items-center bg-slate-900 shadow-2xl border border-slate-800 rounded-2xl py-2 px-2.5 sm:px-4 mt-1 mb-2">
      {/* Primary Navigation Row */}
      <div className="w-full max-w-4xl flex items-center justify-start sm:justify-items-center sm:grid sm:grid-cols-5 gap-1.5 sm:gap-6 overflow-x-auto no-scrollbar py-0.5">
        {mainMenuItems.map((item) => {
          const isActive = activeMainTab === item.label;
          return (
            <button
              key={item.label}
              id={`main-nav-${item.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              onClick={() => onSelectMainTab(item.label)}
              className={`flex-shrink-0 sm:w-full flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-0.5 whitespace-nowrap text-[11px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest transition-colors cursor-pointer rounded-lg sm:rounded-none ${
                isActive
                  ? 'text-sky-400 bg-sky-500/10 sm:bg-transparent sm:border-b-2 sm:border-sky-400 sm:pb-0.5'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50 sm:hover:bg-transparent'
              }`}
            >
              <span className={isActive ? 'text-sky-400' : 'text-slate-500'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sleek Minimalist Divider */}
      <div className="w-full max-w-4xl h-[1px] bg-slate-800 my-1.5 sm:my-2" />

      {/* Secondary User Workspace Row */}
      <div className="w-full max-w-4xl flex items-center justify-start sm:justify-items-center sm:grid sm:grid-cols-5 gap-1.5 sm:gap-6 overflow-x-auto no-scrollbar py-0.5">
        {userMenuItems.map((item) => {
          const isActive = activeUserTab === item.label;
          return (
            <button
              key={item.label}
              id={`user-nav-${item.label.toLowerCase()}`}
              onClick={() => onSelectUserTab(item.label)}
              className={`flex-shrink-0 sm:w-full flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-0.5 whitespace-nowrap text-[11px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest transition-colors cursor-pointer rounded-lg sm:rounded-none ${
                isActive
                  ? 'text-sky-400 bg-sky-500/10 sm:bg-transparent sm:border-b-2 sm:border-sky-400 sm:pb-0.5'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50 sm:hover:bg-transparent'
              }`}
            >
              <span className={isActive ? 'text-sky-400' : 'text-slate-500'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
