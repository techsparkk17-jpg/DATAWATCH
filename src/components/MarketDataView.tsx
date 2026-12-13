import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Flame, 
  BarChart2, 
  Layers, 
  Activity, 
  Zap, 
  Globe, 
  Coins, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  RefreshCw
} from 'lucide-react';
import { GoogleFinanceWidget } from './GoogleFinanceWidget';
import { SecureWebView } from './SecureWebView';

interface Sector {
  name: string;
  value: string;
  change: string;
  isUp: boolean;
  marketCap: string;
}

const DEFAULT_SECTORS: Sector[] = [
  { name: 'NIFTY BANK', value: '--', change: '--', isUp: true, marketCap: '₹38.5L Cr' },
  { name: 'NIFTY IT', value: '--', change: '--', isUp: true, marketCap: '₹26.1L Cr' },
  { name: 'NIFTY AUTO', value: '--', change: '--', isUp: true, marketCap: '₹14.8L Cr' },
  { name: 'NIFTY METAL', value: '--', change: '--', isUp: true, marketCap: '₹8.7L Cr' },
  { name: 'NIFTY ENERGY', value: '--', change: '--', isUp: true, marketCap: '₹29.2L Cr' },
  { name: 'NIFTY PHARMA', value: '--', change: '--', isUp: true, marketCap: '₹12.1L Cr' },
  { name: 'NIFTY FMCG', value: '--', change: '--', isUp: true, marketCap: '₹13.2L Cr' },
  { name: 'NIFTY REALTY', value: '--', change: '--', isUp: true, marketCap: '₹2.9L Cr' },
];

interface StockItem {
  symbol: string;
  name: string;
  price: string;
  change: string;
  changeValue: string;
  isUp: boolean;
  volume: string;
  sector: string;
}

type MarketUniverse = 'nifty50' | 'nifty100' | 'nifty500' | 'bse30' | 'allbse';

const UNIVERSE_OPTIONS: { id: MarketUniverse; label: string; badge: string }[] = [
  { id: 'nifty50', label: 'NIFTY 50', badge: 'Large Cap' },
  { id: 'nifty100', label: 'NIFTY 100', badge: 'Top 100' },
  { id: 'nifty500', label: 'NIFTY 500', badge: 'Broad Market' },
  { id: 'bse30', label: 'BSE 30 (Sensex)', badge: 'Sensex' },
  { id: 'allbse', label: 'ALL BSE', badge: 'BSE All' },
];

// Clean initial universe state with zero fabricated dummy quotes
const UNIVERSE_DATA: Record<MarketUniverse, { gainers: StockItem[]; losers: StockItem[]; breakouts: StockItem[] }> = {
  nifty50: { gainers: [], losers: [], breakouts: [] },
  nifty100: { gainers: [], losers: [], breakouts: [] },
  nifty500: { gainers: [], losers: [], breakouts: [] },
  bse30: { gainers: [], losers: [], breakouts: [] },
  allbse: { gainers: [], losers: [], breakouts: [] },
};

export const MarketDataView: React.FC = () => {
  const [selectedUniverse, setSelectedUniverse] = useState<MarketUniverse>('nifty50');
  const [activeSubTab, setActiveSubTab] = useState<'gainers' | 'losers' | '52whigh'>('gainers');
  const [dataSource, setDataSource] = useState<'live_exchange' | 'moneycontrol'>('live_exchange');
  const [sectors, setSectors] = useState<Sector[]>(DEFAULT_SECTORS);
  const [universeData, setUniverseData] = useState(UNIVERSE_DATA);
  const [marketBreadth, setMarketBreadth] = useState({ advances: 0, declines: 0, unchanged: 0, advPct: 0, decPct: 0 });
  const [isLiveSyncing, setIsLiveSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [sourceLabel, setSourceLabel] = useState<string>('Live Exchange (Yahoo & Google Finance)');
  const [liveTvUrl, setLiveTvUrl] = useState<string>('https://www.cnbctv18.com/live-tv/');
  const [showLiveTv, setShowLiveTv] = useState<boolean>(true);

  const fetchLiveMarketData = async () => {
    setIsLiveSyncing(true);
    try {
      const res = await fetch(`/api/finance/market-movers?universe=${selectedUniverse}&source=${dataSource}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (data.gainers && data.losers) {
            setUniverseData(prev => ({
              ...prev,
              [selectedUniverse]: {
                gainers: data.gainers,
                losers: data.losers,
                breakouts: data.breakouts || prev[selectedUniverse].breakouts,
              }
            }));
          }

          if (data.sectors && data.sectors.length > 0) {
            setSectors(data.sectors);
          }

          if (data.advances !== undefined && data.declines !== undefined) {
            const tot = data.advances + data.declines + (data.unchanged || 0);
            const advPct = tot > 0 ? Math.round((data.advances / tot) * 100) : 60;
            const decPct = tot > 0 ? Math.round((data.declines / tot) * 100) : 35;
            setMarketBreadth({
              advances: data.advances,
              declines: data.declines,
              unchanged: data.unchanged || 0,
              advPct,
              decPct
            });
          }

          if (data.timestamp) {
            setLastSyncTime(data.timestamp);
          }
          if (data.source) {
            setSourceLabel(data.source);
          }
        }
      }
    } catch (err) {
      console.warn('Live market movers fetch failed:', err);
    } finally {
      setIsLiveSyncing(false);
    }
  };

  // Poll live quotes for active universe stocks
  useEffect(() => {
    fetchLiveMarketData();
    const timer = setInterval(fetchLiveMarketData, 25000);
    return () => clearInterval(timer);
  }, [selectedUniverse, dataSource]);

  const currentUniverseData = universeData[selectedUniverse] || UNIVERSE_DATA[selectedUniverse];
  const activeStockList = 
    activeSubTab === 'gainers' ? currentUniverseData.gainers :
    activeSubTab === 'losers' ? currentUniverseData.losers : currentUniverseData.breakouts;

  return (
    <div id="market-data-view" className="w-full space-y-5">
      
      {/* Top Header Card - Ultra-Compact Height */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-xs sm:text-sm font-bold text-white leading-none">
            Live Market Data & Sector Pulse
          </h2>
          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Feed
          </span>
          {lastSyncTime && (
            <span className="text-slate-400 font-mono text-[9px] bg-slate-800/80 px-1.5 py-0.5 rounded border border-slate-700/50">
              Synced: <span className="text-sky-300 font-semibold">{lastSyncTime}</span>
            </span>
          )}
        </div>

        {/* Market Breadth Summary & Source Selector */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Data Source Selector */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-1 flex items-center gap-0.5 text-[10px]">
            <span className="text-slate-400 text-[9px] uppercase font-semibold px-1">Feed:</span>
            <button
              onClick={() => setDataSource('live_exchange')}
              className={`px-1.5 py-0.5 rounded font-semibold transition-all cursor-pointer ${
                dataSource === 'live_exchange'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Yahoo / Google
            </button>
            <button
              onClick={() => setDataSource('moneycontrol')}
              className={`px-1.5 py-0.5 rounded font-semibold transition-all cursor-pointer ${
                dataSource === 'moneycontrol'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Moneycontrol / NSE
            </button>
          </div>

          {/* Breadth Numbers */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] flex items-center gap-2.5 shrink-0">
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-semibold mr-1">Adv:</span>
              <span className="font-bold font-mono text-emerald-400 text-xs">
                {marketBreadth.advances} ({marketBreadth.advPct}%)
              </span>
            </div>
            <div className="w-px h-4 bg-slate-800" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-semibold mr-1">Dec:</span>
              <span className="font-bold font-mono text-rose-400 text-xs">
                {marketBreadth.declines} ({marketBreadth.decPct}%)
              </span>
            </div>
            <div className="w-px h-4 bg-slate-800" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-semibold mr-1">Unch:</span>
              <span className="font-bold font-mono text-slate-300 text-xs">
                {marketBreadth.unchanged}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CNBC TV18 Live TV Embed Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block mr-1" />
              <Globe className="w-4 h-4 inline" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>CNBC TV18 Live Stream</span>
                <span className="text-[10px] bg-red-500/20 text-red-400 font-mono font-bold px-2 py-0.5 rounded border border-red-500/30">
                  LIVE TV
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Watch live financial market coverage & news directly from CNBC TV18</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Presets */}
            <button
              onClick={() => setLiveTvUrl('https://www.cnbctv18.com/live-tv/')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                liveTvUrl.includes('cnbctv18.com')
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              CNBC TV18
            </button>
            <button
              onClick={() => setLiveTvUrl('https://www.moneycontrol.com/tv/')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                liveTvUrl.includes('moneycontrol.com')
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              Moneycontrol TV
            </button>

            {/* Toggle Visibility */}
            <button
              onClick={() => setShowLiveTv(prev => !prev)}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            >
              {showLiveTv ? 'Collapse TV' : 'Expand TV'}
            </button>
          </div>
        </div>

        {/* Embedded Secure WebView */}
        {showLiveTv && (
          <SecureWebView
            url={liveTvUrl}
            title="CNBC TV18 Live Stream"
            height="500px"
            showToolbar={true}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-autoplay allow-presentation"
          />
        )}
      </div>

      {/* Sector Performance Grid */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Sectoral Heatmap & Indices (Live Rates)</span>
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">NSE & BSE Sectoral Indices</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {sectors.map((sector) => (
            <div
              key={sector.name}
              className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                sector.isUp 
                  ? 'bg-emerald-950/15 border-emerald-500/20 hover:border-emerald-500/40' 
                  : 'bg-rose-950/15 border-rose-500/20 hover:border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-extrabold text-slate-200 tracking-wider uppercase truncate">{sector.name}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  sector.isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {sector.change}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-sm font-bold font-mono text-white">{sector.value}</span>
                <span className="text-[10px] text-slate-500">{sector.marketCap}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stock Movers: Gainers / Losers / 52W Highs */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-4">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Real-Time Market Movers</span>
            </h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
              {UNIVERSE_OPTIONS.find(u => u.id === selectedUniverse)?.label}
            </span>
            <button
              onClick={fetchLiveMarketData}
              disabled={isLiveSyncing}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1 text-xs"
              title="Refresh Live Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${isLiveSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline text-[10px]">Refresh</span>
            </button>
          </div>

          {/* Controls: Universe Dropdown Selector + Gainers/Losers Sub-tabs */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            {/* Universe Selection Dropdown (placed just before Top Gainers) */}
            <div className="relative flex items-center">
              <label htmlFor="market-universe-select" className="sr-only">Select Market Universe</label>
              <div className="relative">
                <select
                  id="market-universe-select"
                  value={selectedUniverse}
                  onChange={(e) => setSelectedUniverse(e.target.value as MarketUniverse)}
                  className="appearance-none bg-slate-950 hover:bg-slate-900 border border-sky-500/40 hover:border-sky-400 text-sky-300 font-semibold text-xs rounded-xl py-1.5 pl-3 pr-8 shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-sky-400"
                >
                  {UNIVERSE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-slate-900 text-slate-100 py-1">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-sky-400">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Tab Filter: Gainers / Losers / 52W High */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar">
              <button
                id="tab-top-gainers"
                onClick={() => setActiveSubTab('gainers')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === 'gainers' 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Top Gainers
              </button>
              <button
                id="tab-top-losers"
                onClick={() => setActiveSubTab('losers')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === 'losers' 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Top Losers
              </button>
              <button
                id="tab-52w-high"
                onClick={() => setActiveSubTab('52whigh')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === '52whigh' 
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                52W High Breakouts
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[600px] text-left text-xs text-slate-200">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Stock Symbol</th>
                <th className="py-2.5 px-3">Sector</th>
                <th className="py-2.5 px-3 text-right">LTP Price</th>
                <th className="py-2.5 px-3 text-right">Change (₹)</th>
                <th className="py-2.5 px-3 text-right">Change (%)</th>
                <th className="py-2.5 px-3 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {activeStockList.length > 0 ? (
                activeStockList.map((stock) => (
                  <tr key={stock.symbol} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-white font-mono text-sm">{stock.symbol}</span>
                        <span className="text-[10px] text-slate-400">{stock.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-medium">
                        {stock.sector}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">{stock.price}</td>
                    <td className={`py-3 px-3 text-right font-mono font-semibold ${stock.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {stock.changeValue}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-bold text-[11px] ${
                        stock.isUp ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {stock.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {stock.change}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-400">{stock.volume}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-mono text-xs">
                    {isLiveSyncing ? 'Connecting to live market exchange feeds...' : 'Data unavailable from live market feeds'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Google Finance Live Sync Widget */}
      <GoogleFinanceWidget />

    </div>
  );
};

