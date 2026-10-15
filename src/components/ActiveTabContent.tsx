import React, { useState, useEffect, useCallback } from 'react';
import { 
  MainMenuItem, 
  UserMenuItem 
} from '../types';
import { 
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ExternalLink,
  Globe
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

interface GlobalOverviewItem {
  id: string;
  name: string;
  symbol: string;
  googleSymbol: string;
  value: string;
  change: string;
  changeValue?: string;
  priceNum?: number;
  isUp: boolean;
  googleUrl: string;
}

const DEFAULT_GLOBAL_ITEMS: GlobalOverviewItem[] = [
  { id: 'dow', name: 'DOW JONES', symbol: '^DJI', googleSymbol: '.DJI:INDEXDJX', value: '43,910.20', change: '+0.42%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/.DJI:INDEXDJX' },
  { id: 'kospi', name: 'KOSPI', symbol: '^KS11', googleSymbol: 'KOSPI:INDEXKRX', value: '2,596.40', change: '+0.55%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/KOSPI:INDEXKRX' },
  { id: 'taiex', name: 'TAIWAN (TAIEX)', symbol: '^TWII', googleSymbol: 'TAIEX:INDEXTSEC', value: '23,120.50', change: '+1.10%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/TAIEX:INDEXTSEC' },
  { id: 'nikkei', name: 'NIKKEI 225', symbol: '^N225', googleSymbol: 'NI225:INDEXNIKKEI', value: '39,600.80', change: '+0.35%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/NI225:INDEXNIKKEI' },
  { id: 'hangseng', name: 'HANG SENG', symbol: '^HSI', googleSymbol: 'HSI:INDEXHANGSENG', value: '20,680.10', change: '-0.45%', isUp: false, googleUrl: 'https://www.google.com/finance/quote/HSI:INDEXHANGSENG' },
  { id: 'ftse', name: 'FTSE 100', symbol: '^FTSE', googleSymbol: 'UKX:INDEXFTSE', value: '8,240.60', change: '+0.22%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/UKX:INDEXFTSE' },
  { id: 'cac', name: 'CAC 40', symbol: '^FCHI', googleSymbol: 'PX1:INDEXEURO', value: '7,520.30', change: '-0.15%', isUp: false, googleUrl: 'https://www.google.com/finance/quote/PX1:INDEXEURO' },
  { id: 'dax', name: 'DAX 40', symbol: '^GDAXI', googleSymbol: 'DAX:INDEXDB', value: '19,450.40', change: '+0.60%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/DAX:INDEXDB' },
  { id: 'gold', name: 'GOLD PRICE', symbol: 'GC=F', googleSymbol: 'GC00:COMEX', value: '$2,735.50', change: '+0.45%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/GC00:COMEX' },
  { id: 'silver', name: 'SILVER PRICE', symbol: 'SI=F', googleSymbol: 'SI00:COMEX', value: '$33.80', change: '+0.85%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/SI00:COMEX' },
  { id: 'crude', name: 'CRUDE OIL PRICE', symbol: 'CL=F', googleSymbol: 'CL00:NYMEX', value: '$71.60', change: '-0.30%', isUp: false, googleUrl: 'https://www.google.com/finance/quote/CL00:NYMEX' },
  { id: 'btc', name: 'BITCOIN PRICE', symbol: 'BTC-USD', googleSymbol: 'BTC-USD', value: '$68,450.00', change: '+2.10%', isUp: true, googleUrl: 'https://www.google.com/finance/quote/BTC-USD' },
];

interface ActiveTabContentProps {
  activeMainTab: MainMenuItem | null;
  activeUserTab: UserMenuItem | null;
}

export const ActiveTabContent: React.FC<ActiveTabContentProps> = ({
  activeMainTab,
  activeUserTab,
}) => {
  const [globalItems, setGlobalItems] = useState<GlobalOverviewItem[]>(DEFAULT_GLOBAL_ITEMS);
  const [loadingGlobal, setLoadingGlobal] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  const fetchGlobalOverview = useCallback(async () => {
    setLoadingGlobal(true);
    try {
      const res = await fetch('/api/finance/global-overview');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.items) && data.items.length > 0) {
          setGlobalItems(data.items);
          setLastSyncTime(data.updatedAt || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        }
      }
    } catch (err) {
      console.warn('Failed to fetch live global overview quotes:', err);
    } finally {
      setLoadingGlobal(false);
    }
  }, []);

  // Poll live global overview quotes every 30 seconds on Home tab
  useEffect(() => {
    if (!activeUserTab && (!activeMainTab || activeMainTab === 'Home')) {
      fetchGlobalOverview();
      const interval = setInterval(fetchGlobalOverview, 30000);
      return () => clearInterval(interval);
    }
  }, [activeMainTab, activeUserTab, fetchGlobalOverview]);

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

  // Home / Default View (Global Market Indices Dashboard with Live Google Finance Quotes)
  return (
    <div className="w-full mt-2 text-slate-100">
      {/* Market Overview Card */}
      <div className="w-full bg-slate-900/60 rounded-2xl border border-slate-800 p-4 sm:p-5 backdrop-blur-md shadow-xl space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2.5 pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-400" />
              <span>Global Market & Commodity Overview</span>
            </h3>
            <span className="text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Globe className="w-3 h-3 text-sky-400" />
              Google Finance Live
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {lastSyncTime && (
              <span className="text-[10px] text-slate-400 font-mono bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700/50">
                Synced: <span className="text-sky-300 font-semibold">{lastSyncTime}</span>
              </span>
            )}
            
            <button
              onClick={fetchGlobalOverview}
              disabled={loadingGlobal}
              className="p-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition-all cursor-pointer flex items-center gap-1.5 text-xs disabled:opacity-50"
              title="Refresh Live Google Finance Quotes"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${loadingGlobal ? 'animate-spin' : ''}`} />
              <span className="text-[11px] font-medium">{loadingGlobal ? 'Syncing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Live Quotes Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
          {globalItems.map((item) => (
            <a 
              key={item.id} 
              href={item.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-2.5 sm:p-3 bg-slate-800/30 hover:bg-slate-800/60 rounded-xl border border-slate-800 hover:border-sky-500/40 transition-all flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md cursor-pointer"
              title={`View ${item.name} live chart on Google Finance`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`w-1.5 h-3.5 rounded-full shrink-0 ${item.isUp ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                  <span className="font-semibold text-slate-300 text-[10px] sm:text-[11px] tracking-wider uppercase truncate group-hover:text-white transition-colors">
                    {item.name}
                  </span>
                </div>
                <ExternalLink className="w-2.5 h-2.5 text-slate-600 group-hover:text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="font-mono text-xs sm:text-sm font-bold text-white truncate">
                  {item.value}
                </span>
                <span className={`font-mono text-[10px] sm:text-xs font-semibold flex items-center gap-0.5 shrink-0 ${item.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {item.isUp ? (
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 shrink-0" />
                  )}
                  {item.change}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

