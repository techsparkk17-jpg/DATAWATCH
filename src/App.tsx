import React, { useState } from 'react';
import { DigitalClockWeather } from './components/DigitalClockWeather';
import { AuthWidget } from './components/AuthWidget';
import { NavigationMenus } from './components/NavigationMenus';
import { ActiveTabContent } from './components/ActiveTabContent';
import { HeaderTitle } from './components/HeaderTitle';
import { IndianMarketTicker } from './components/IndianMarketTicker';
import { MainMenuItem, UserMenuItem } from './types';
import { TrendingUp, ShieldAlert, Sparkles } from 'lucide-react';

export default function App() {
  const [activeMainTab, setActiveMainTab] = useState<MainMenuItem | null>('Market Data');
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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-blue-500 selection:text-white relative overflow-x-hidden">
      {/* Background ambient lighting effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-blue-600/10 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute top-40 right-10 w-[400px] h-[300px] bg-indigo-600/10 blur-[100px] pointer-events-none rounded-full" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2 pb-6 relative z-10">
        
        {/* Top Header Flex Row */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-3 sm:gap-4 mb-1 relative">
          
          {/* Top Left Corner: Digital Clock + Date + Day + Weather Forecast Widget */}
          <div className="w-full md:w-auto flex justify-center md:justify-start shrink-0">
            <DigitalClockWeather />
          </div>

          {/* Center: Prominent App Name Header + Tagline with Font Customizer */}
          <HeaderTitle />

          {/* Top Right Corner: Firebase Login Box & Create User ID */}
          <div className="w-full md:w-auto flex justify-center md:justify-end shrink-0">
            <AuthWidget />
          </div>

        </div>

        {/* Divider line */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent my-1" />

        {/* Indian Market Indices Ticker Bar */}
        <IndianMarketTicker />

        {/* Navigation Menus Section */}
        <NavigationMenus 
          activeMainTab={activeMainTab}
          onSelectMainTab={handleSelectMainTab}
          activeUserTab={activeUserTab}
          onSelectUserTab={handleSelectUserTab}
        />

        {/* Content Preview for the Selected View */}
        <ActiveTabContent 
          activeMainTab={activeMainTab}
          activeUserTab={activeUserTab}
        />

        {/* Footer info */}
        <footer className="mt-12 pt-6 border-t border-slate-900 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Datawatch Step-by-Step Financial Analytics Architecture</span>
          </div>
          <div>
            Powered by Google Firebase Auth & Firestore
          </div>
        </footer>

      </div>
    </div>
  );
}
