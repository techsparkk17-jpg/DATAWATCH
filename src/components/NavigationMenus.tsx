import React from 'react';
import {
  Home,
  TrendingUp,
  MessageSquare,
  Activity,
  Award,
  Languages,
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
    { label: 'Thai Learn', icon: <Languages className="w-3.5 h-3.5" /> },
  ];

  const userMenuItems: { label: UserMenuItem; icon: React.ReactNode }[] = [
    { label: 'Watchlist', icon: <Eye className="w-3.5 h-3.5" /> },
    { label: 'Favourites', icon: <Star className="w-3.5 h-3.5" /> },
    { label: 'Portfolio', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { label: 'Tradebook', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { label: 'Notes', icon: <FileText className="w-3.5 h-3.5" /> },
  ];

  return (
    <nav className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl px-3 sm:px-4 py-2">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
        {/* Primary Feeds */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {mainMenuItems.map((item) => {
            const isActive = activeMainTab === item.label;
            return (
              <button
                key={item.label}
                id={`main-nav-${item.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => onSelectMainTab(item.label)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#2962FF]/15 text-[#F0F3FA] border border-[#2962FF]/50'
                    : 'text-[#787B86] hover:text-[#D1D4DC] hover:bg-[#1A1F2E] border border-transparent'
                }`}
              >
                <span className={isActive ? 'text-[#2962FF]' : 'text-[#787B86]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="h-px lg:h-5 lg:w-px bg-[#2A2E39] shrink-0" />

        {/* Personal Desk */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {userMenuItems.map((item) => {
            const isActive = activeUserTab === item.label;
            return (
              <button
                key={item.label}
                id={`user-nav-${item.label.toLowerCase()}`}
                onClick={() => onSelectUserTab(item.label)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#2962FF]/15 text-[#F0F3FA] border border-[#2962FF]/50'
                    : 'text-[#787B86] hover:text-[#D1D4DC] hover:bg-[#1A1F2E] border border-transparent'
                }`}
              >
                <span className={isActive ? 'text-[#2962FF]' : 'text-[#787B86]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
