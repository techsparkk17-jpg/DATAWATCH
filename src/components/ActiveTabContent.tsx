import React from 'react';
import { 
  MainMenuItem, 
  UserMenuItem 
} from '../types';
import { 
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { MarketDataView } from './MarketDataView';
import { StockBuzzView } from './StockBuzzView';
import { SentimentView } from './SentimentView';
import { TopPicksView } from './TopPicksView';
import { WatchlistView } from './WatchlistView';
import { FavouritesView } from './FavouritesView';
import { BrokerPortfolioView } from './BrokerPortfolioView';
import { TradebookView } from './TradebookView';
import { NotesView } from './NotesView';

interface ActiveTabContentProps {
  activeMainTab: MainMenuItem | null;
  activeUserTab: UserMenuItem | null;
}

export const ActiveTabContent: React.FC<ActiveTabContentProps> = ({
  activeMainTab,
  activeUserTab,
}) => {
  // Render User Workspace Tabs
  if (activeUserTab === 'Portfolio') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <BrokerPortfolioView />
      </div>
    );
  }

  if (activeUserTab === 'Watchlist') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <WatchlistView />
      </div>
    );
  }

  if (activeUserTab === 'Favourites') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <FavouritesView />
      </div>
    );
  }

  if (activeUserTab === 'Tradebook') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <TradebookView />
      </div>
    );
  }

  if (activeUserTab === 'Notes') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <NotesView />
      </div>
    );
  }

  // Render Main Navigation Tabs
  if (activeMainTab === 'Market Data') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <MarketDataView />
      </div>
    );
  }

  if (activeMainTab === 'Stock Buzz') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <StockBuzzView />
      </div>
    );
  }

  if (activeMainTab === 'Sentiment') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <SentimentView />
      </div>
    );
  }

  if (activeMainTab === 'Top Picks') {
    return (
      <div className="w-full mt-2 text-slate-100">
        <TopPicksView />
      </div>
    );
  }

  // Home / Default View (Global Market Indices Dashboard)
  return (
    <div className="w-full mt-2 text-slate-100">
      {/* Market Overview Card */}
      <div className="w-full bg-slate-900/40 rounded-2xl border border-slate-800 p-5 backdrop-blur-md shadow-xl">
        <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-2.5">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-400" />
              <span>Global Market & Commodity Overview</span>
            </h3>
          </div>
          <div className="text-xs text-slate-500 font-mono flex items-center gap-1.5 bg-slate-800/60 px-3 py-1 rounded-full border border-slate-700/50">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Global Feed
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { name: 'DOW JONES', value: '34,012.23', change: '-0.12%', isUp: false },
            { name: 'KOSPI', value: '2,582.10', change: '+0.65%', isUp: true },
            { name: 'TAIWAN (TAIEX)', value: '16,845.20', change: '+1.05%', isUp: true },
            { name: 'NIKKEI 225', value: '32,160.40', change: '+0.48%', isUp: true },
            { name: 'HANG SENG', value: '18,210.50', change: '-0.72%', isUp: false },
            { name: 'FTSE 100', value: '7,464.30', change: '+0.28%', isUp: true },
            { name: 'CAC 40', value: '7,215.80', change: '-0.35%', isUp: false },
            { name: 'DAX 40', value: '15,780.10', change: '+0.52%', isUp: true },
            { name: 'GOLD PRICE', value: '$1,942.50', change: '+0.38%', isUp: true },
            { name: 'SILVER PRICE', value: '$22.85', change: '+0.75%', isUp: true },
            { name: 'CRUDE OIL PRICE', value: '$88.32', change: '+0.45%', isUp: true },
            { name: 'BITCOIN PRICE', value: '$64,280.00', change: '+2.15%', isUp: true },
          ].map((index) => (
            <div 
              key={index.name} 
              className="p-2.5 sm:p-3 bg-slate-800/30 hover:bg-slate-800/50 rounded-xl border border-slate-800/80 transition-colors flex flex-col justify-between overflow-hidden"
            >
              <div className="flex items-center gap-1.5 mb-1.5 min-w-0">
                <span className={`w-1.5 h-3.5 rounded-full shrink-0 ${index.isUp ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                <span className="font-semibold text-slate-300 text-[10px] sm:text-[11px] tracking-wider uppercase truncate">{index.name}</span>
              </div>
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="font-mono text-xs sm:text-sm font-bold text-slate-100 truncate">
                  {index.value}
                </span>
                <span className={`font-mono text-[10px] sm:text-xs font-semibold flex items-center gap-0.5 shrink-0 ${index.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {index.isUp ? (
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 shrink-0" />
                  )}
                  {index.change}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
