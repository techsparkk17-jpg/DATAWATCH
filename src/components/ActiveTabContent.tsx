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
import { ThaiLearnView } from './ThaiLearnView';
import { WatchlistView } from './WatchlistView';
import { FavouritesView } from './FavouritesView';
import { BrokerPortfolioView } from './BrokerPortfolioView';
import { TradebookView } from './TradebookView';
import { NotesView } from './NotesView';
import { CricketMatchesWidget } from './CricketMatchesWidget';
import { BettingOddsWidget } from './BettingOddsWidget';
import { HomeWatchlistWidget } from './HomeWatchlistWidget';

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
  { id: 'nifty', name: 'NIFTY 50', symbol: '^NSEI', googleSymbol: 'NIFTY_50:INDEXNSE', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/NIFTY_50:INDEXNSE' },
  { id: 'sensex', name: 'SENSEX', symbol: '^BSESN', googleSymbol: 'SENSEX:INDEXBOM', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/SENSEX:INDEXBOM' },
  { id: 'dow', name: 'DOW JONES', symbol: '^DJI', googleSymbol: '.DJI:INDEXDJX', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/.DJI:INDEXDJX' },
  { id: 'kospi', name: 'KOSPI', symbol: '^KS11', googleSymbol: 'KOSPI:INDEXKRX', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/KOSPI:INDEXKRX' },
  { id: 'taiex', name: 'TAIWAN (TAIEX)', symbol: '^TWII', googleSymbol: 'TAIEX:INDEXTSEC', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/TAIEX:INDEXTSEC' },
  { id: 'nikkei', name: 'NIKKEI 225', symbol: '^N225', googleSymbol: 'NI225:INDEXNIKKEI', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/NI225:INDEXNIKKEI' },
  { id: 'hangseng', name: 'HANG SENG', symbol: '^HSI', googleSymbol: 'HSI:INDEXHANGSENG', value: '--', change: '--', isUp: false, googleUrl: 'https://www.google.com/finance/quote/HSI:INDEXHANGSENG' },
  { id: 'shanghai', name: 'SHANGHAI COMP', symbol: '000001.SS', googleSymbol: '000001:SHA', value: '--', change: '--', isUp: false, googleUrl: 'https://www.google.com/finance/quote/000001:SHA' },
  { id: 'ftse', name: 'FTSE 100', symbol: '^FTSE', googleSymbol: 'UKX:INDEXFTSE', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/UKX:INDEXFTSE' },
  { id: 'cac', name: 'CAC 40', symbol: '^FCHI', googleSymbol: 'PX1:INDEXEURO', value: '--', change: '--', isUp: false, googleUrl: 'https://www.google.com/finance/quote/PX1:INDEXEURO' },
  { id: 'dax', name: 'DAX 40', symbol: '^GDAXI', googleSymbol: 'DAX:INDEXDB', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/DAX:INDEXDB' },
  { id: 'gold', name: 'GOLD PRICE', symbol: 'GC=F', googleSymbol: 'GC00:COMEX', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/GC00:COMEX' },
  { id: 'silver', name: 'SILVER PRICE', symbol: 'SI=F', googleSymbol: 'SI00:COMEX', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/SI00:COMEX' },
  { id: 'crude', name: 'CRUDE OIL PRICE', symbol: 'CL=F', googleSymbol: 'CL00:NYMEX', value: '--', change: '--', isUp: false, googleUrl: 'https://www.google.com/finance/quote/CL00:NYMEX' },
  { id: 'btc', name: 'BITCOIN PRICE', symbol: 'BTC-USD', googleSymbol: 'BTC-USD', value: '--', change: '--', isUp: true, googleUrl: 'https://www.google.com/finance/quote/BTC-USD' },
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
      <div className="w-full mt-2 text-[#F0F3FA]">
        <BrokerPortfolioView />
      </div>
    );
  }

  if (activeUserTab === 'Watchlist') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <WatchlistView />
      </div>
    );
  }

  if (activeUserTab === 'Favourites') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <FavouritesView />
      </div>
    );
  }

  if (activeUserTab === 'Tradebook') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <TradebookView />
      </div>
    );
  }

  if (activeUserTab === 'Notes') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <NotesView />
      </div>
    );
  }

  // Render Main Navigation Tabs
  if (activeMainTab === 'Market Data') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <MarketDataView />
      </div>
    );
  }

  if (activeMainTab === 'Stock Buzz') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <StockBuzzView />
      </div>
    );
  }

  if (activeMainTab === 'Sentiment') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <SentimentView />
      </div>
    );
  }

  if (activeMainTab === 'Top Picks') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <TopPicksView />
      </div>
    );
  }

  if (activeMainTab === 'Thai Learn') {
    return (
      <div className="w-full mt-2 text-[#F0F3FA]">
        <ThaiLearnView />
      </div>
    );
  }

  // Home / Default View (Global Market Indices Dashboard with Live Google Finance Quotes)
  return (
    <div className="w-full mt-2 text-[#F0F3FA] space-y-4">
      {/* Market Overview Card */}
      <div className="w-full bg-[#131722]/85 backdrop-blur-[2px] rounded-xl border border-[#2A2E39] p-4 sm:p-5 space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2.5 pb-3 border-b border-[#2A2E39]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base sm:text-lg font-bold text-[#F0F3FA] flex items-center gap-2 tracking-tight">
              <BarChart3 className="w-5 h-5 text-[#2962FF]" />
              <span>Global Market &amp; Commodity Overview</span>
            </h3>
            <span className="text-[11px] font-mono text-[#787B86] flex items-center gap-1.5">
              <span aria-hidden="true" className="text-[#2A2E39]">|</span>
              <Globe className="w-3.5 h-3.5 text-[#2962FF]" />
              <span className="text-[#D1D4DC]">Google Finance Live</span>
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {lastSyncTime && (
              <span className="text-[11px] text-[#787B86] font-mono tabular-nums">
                Synced <span className="text-[#D1D4DC] font-medium">{lastSyncTime}</span>
              </span>
            )}
            
            <button
              onClick={fetchGlobalOverview}
              disabled={loadingGlobal}
              className="p-1.5 px-2.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] border border-[#2A2E39] hover:border-[#363C4E] transition-colors cursor-pointer flex items-center gap-1.5 text-xs disabled:opacity-50"
              title="Refresh Live Google Finance Quotes"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#2962FF] ${loadingGlobal ? 'animate-spin' : ''}`} />
              <span className="text-[11px] font-medium">{loadingGlobal ? 'Syncing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Live Quotes Grid (5 columns x 3 rows on desktop for all 15 items) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {globalItems.map((item) => (
            <a 
              key={item.id} 
              href={item.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-2 sm:p-2.5 bg-[#1A1F2E] hover:bg-[#22283A] rounded-lg border border-[#2A2E39] hover:border-[#2962FF]/60 transition-colors flex flex-col justify-between overflow-hidden cursor-pointer"
              title={`View ${item.name} live chart on Google Finance`}
            >
              <div className="flex items-center justify-between gap-1 mb-1 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`w-1 h-3 rounded-xs shrink-0 ${item.value === 'Data unavailable' || item.value === '--' ? 'bg-[#363C4E]' : item.isUp ? 'bg-[#089981]' : 'bg-[#F23645]'}`} />
                  <span className="font-semibold text-[#B2B5BE] text-[10px] tracking-wider uppercase truncate group-hover:text-[#F0F3FA] transition-colors">
                    {item.name}
                  </span>
                </div>
                <ExternalLink className="w-2.5 h-2.5 text-[#787B86] group-hover:text-[#2962FF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className={`font-mono tabular-nums text-[11px] sm:text-xs font-bold truncate ${item.value === 'Data unavailable' ? 'text-[#F59E0B] text-[10px]' : 'text-[#F0F3FA]'}`}>
                  {item.value}
                </span>
                {item.value !== 'Data unavailable' && item.change !== 'N/A' && item.change !== '--' ? (
                  <span className={`font-mono tabular-nums text-[10px] font-semibold flex items-center gap-0.5 shrink-0 ${item.isUp ? 'text-[#089981]' : 'text-[#F23645]'}`}>
                    {item.isUp ? (
                      <ArrowUpRight className="w-2.5 h-2.5 shrink-0" />
                    ) : (
                      <ArrowDownRight className="w-2.5 h-2.5 shrink-0" />
                    )}
                    {item.change}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-[#787B86]">
                    {item.change === 'N/A' ? 'N/A' : '--'}
                  </span>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Stock Watchlist Section */}
      <HomeWatchlistWidget />

      {/* Live Cricket Matches Overview (BigBallSports SDK) */}
      <CricketMatchesWidget />

      {/* Live Betting Odds Overview (SharpAPI) */}
      <BettingOddsWidget />
    </div>
  );
};

