import React, { useState } from 'react';
import { DigitalClockWeather } from './components/DigitalClockWeather';
import { AuthWidget } from './components/AuthWidget';
import { NavigationMenus } from './components/NavigationMenus';
import { ActiveTabContent } from './components/ActiveTabContent';
import { HeaderTitle } from './components/HeaderTitle';
import { IndianMarketTicker } from './components/IndianMarketTicker';
import { MainMenuItem, UserMenuItem } from './types';

export default function App() {
  const [activeMainTab, setActiveMainTab] = useState<MainMenuItem | null>('Home');
  const [activeUserTab, setActiveUserTab] = useState<UserMenuItem | null>(null);

  const handleSelectMainTab = (tab: MainMenuItem) => {
    setActiveMainTab(tab);
    setActiveUserTab(null);
  };

  const handleSelectUserTab = (tab: UserMenuItem) => {
    setActiveUserTab(tab);
    setActiveMainTab(null);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#D1D4DC] font-sans antialiased selection:bg-[#2962FF] selection:text-white overflow-x-hidden">
      {/* Top Portal Shell */}
      <header className="border-b border-[#2A2E39] bg-[#0E121A]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
            {/* Left: Clock + Weather */}
            <div className="w-full md:w-auto flex justify-center md:justify-start shrink-0">
              <DigitalClockWeather />
            </div>

            {/* Center: Custom SVG Brand Lockup */}
            <HeaderTitle />

            {/* Right: Firebase Auth */}
            <div className="w-full md:w-auto flex justify-center md:justify-end shrink-0">
              <AuthWidget />
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-8 space-y-3">
        {/* Live Indices Ribbon */}
        <IndianMarketTicker />

        {/* Navigation Command Bar */}
        <NavigationMenus
          activeMainTab={activeMainTab}
          onSelectMainTab={handleSelectMainTab}
          activeUserTab={activeUserTab}
          onSelectUserTab={handleSelectUserTab}
        />

        {/* Active View */}
        <ActiveTabContent
          activeMainTab={activeMainTab}
          activeUserTab={activeUserTab}
        />

        {/* Minimal Footer */}
        <footer className="mt-10 pt-4 border-t border-[#2A2E39] text-xs text-[#787B86] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-sm bg-[#089981]" />
            <span>Datawatch Market Terminal</span>
          </div>
          <div className="font-mono text-[11px] text-[#787B86]">
            Graphite Desk · Real-Time Feeds
          </div>
        </footer>
      </main>
    </div>
  );
}
