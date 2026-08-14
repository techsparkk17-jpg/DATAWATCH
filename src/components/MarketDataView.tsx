import React, { useState } from 'react';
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
  Filter
} from 'lucide-react';
import { GoogleFinanceWidget } from './GoogleFinanceWidget';

interface Sector {
  name: string;
  value: string;
  change: string;
  isUp: boolean;
  marketCap: string;
}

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

const SECTORS: Sector[] = [
  { name: 'NIFTY REALTY', value: '1,045.20', change: '+2.85%', isUp: true, marketCap: '₹2.8L Cr' },
  { name: 'NIFTY METAL', value: '9,120.40', change: '+2.15%', isUp: true, marketCap: '₹8.4L Cr' },
  { name: 'NIFTY AUTO', value: '22,450.80', change: '+1.82%', isUp: true, marketCap: '₹14.2L Cr' },
  { name: 'NIFTY ENERGY', value: '39,810.00', change: '+1.45%', isUp: true, marketCap: '₹28.5L Cr' },
  { name: 'NIFTY BANK', value: '51,240.30', change: '+1.12%', isUp: true, marketCap: '₹38.1L Cr' },
  { name: 'NIFTY PHARMA', value: '21,350.60', change: '+0.65%', isUp: true, marketCap: '₹11.8L Cr' },
  { name: 'NIFTY FMCG', value: '56,120.10', change: '+0.32%', isUp: true, marketCap: '₹12.9L Cr' },
  { name: 'NIFTY IT', value: '38,150.80', change: '-0.42%', isUp: false, marketCap: '₹25.6L Cr' },
];

const TOP_GAINERS: StockItem[] = [
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', price: '₹1,045.00', change: '+4.85%', changeValue: '+₹48.35', isUp: true, volume: '14.2M', sector: 'Auto' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports & SEZ', price: '₹1,480.20', change: '+3.92%', changeValue: '+₹55.80', isUp: true, volume: '8.6M', sector: 'Infrastructure' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries', price: '₹685.50', change: '+3.45%', changeValue: '+₹22.85', isUp: true, volume: '11.1M', sector: 'Metals' },
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: '₹2,980.50', change: '+2.65%', changeValue: '+₹76.90', isUp: true, volume: '9.8M', sector: 'Energy' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', price: '₹1,240.10', change: '+2.18%', changeValue: '+₹26.45', isUp: true, volume: '12.4M', sector: 'Banking' },
];

const TOP_LOSERS: StockItem[] = [
  { symbol: 'WIPRO', name: 'Wipro Limited', price: '₹485.20', change: '-2.85%', changeValue: '-₹14.20', isUp: false, volume: '6.5M', sector: 'IT' },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', price: '₹1,320.00', change: '-2.15%', changeValue: '-₹29.00', isUp: false, volume: '4.2M', sector: 'IT' },
  { symbol: 'INFY', name: 'Infosys Limited', price: '₹1,785.00', change: '-1.65%', changeValue: '-₹29.90', isUp: false, volume: '8.1M', sector: 'IT' },
  { symbol: 'DIVISLAB', name: 'Divis Laboratories', price: '₹4,520.40', change: '-1.22%', changeValue: '-₹55.80', isUp: false, volume: '1.8M', sector: 'Pharma' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', price: '₹5,140.00', change: '-0.95%', changeValue: '-₹49.20', isUp: false, volume: '2.1M', sector: 'Auto' },
];

const HIGH_LOW_STOCKS: StockItem[] = [
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', price: '₹1,495.00', change: '+2.90%', changeValue: '+₹42.10', isUp: true, volume: '10.5M', sector: 'Telecom' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma Ltd', price: '₹1,720.00', change: '+1.95%', changeValue: '+₹32.90', isUp: true, volume: '5.2M', sector: 'Pharma' },
  { symbol: 'TRENT', name: 'Trent Limited', price: '₹6,890.00', change: '+3.80%', changeValue: '+₹252.00', isUp: true, volume: '3.4M', sector: 'Retail' },
  { symbol: 'COALINDIA', name: 'Coal India Ltd', price: '₹512.40', change: '+2.45%', changeValue: '+₹12.25', isUp: true, volume: '18.9M', sector: 'Mining' },
];

export const MarketDataView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'gainers' | 'losers' | '52whigh'>('gainers');

  const activeStockList = 
    activeSubTab === 'gainers' ? TOP_GAINERS :
    activeSubTab === 'losers' ? TOP_LOSERS : HIGH_LOW_STOCKS;

  return (
    <div id="market-data-view" className="w-full space-y-5">
      
      {/* Top Header Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <TrendingUp className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Live Market Data & Sector Pulse</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time market breadth, sector heatmaps, top gainers, losers, and 52-week breakout metrics.
          </p>
        </div>

        {/* Market Breadth Summary */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 sm:p-3 text-xs flex items-center justify-between sm:justify-start gap-2 sm:gap-4 shrink-0">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Advances</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-emerald-400">1,482 (62%)</div>
          </div>
          <div className="w-px h-7 sm:h-8 bg-slate-800" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Declines</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-rose-400">840 (35%)</div>
          </div>
          <div className="w-px h-7 sm:h-8 bg-slate-800" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Unchanged</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-slate-300">78 (3%)</div>
          </div>
        </div>
      </div>

      {/* Sector Performance Grid */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Sectoral Heatmap & Indices</span>
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">NSE & BSE Sectoral Indices</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SECTORS.map((sector) => (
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
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Market Movers & Activity</span>
          </h3>

          {/* Tab Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar">
            <button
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
              {activeStockList.map((stock) => (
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
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Google Finance Live Sync Widget */}
      <GoogleFinanceWidget />

    </div>
  );
};
