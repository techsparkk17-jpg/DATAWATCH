import React from 'react';
import { TrendingUp, TrendingDown, Landmark, DollarSign, Coins, Flame, Activity } from 'lucide-react';

interface TickerItem {
  label: string;
  value: string;
  change: string;
  isUp: boolean;
  category: 'index' | 'currency' | 'commodity' | 'flow';
  subtext?: string;
}

const indianMarketData: TickerItem[] = [
  { label: 'NIFTY 50', value: '24,680.15', change: '+0.85%', isUp: true, category: 'index' },
  { label: 'SENSEX (BSE)', value: '80,920.40', change: '+0.72%', isUp: true, category: 'index' },
  { label: 'BANK NIFTY', value: '51,240.30', change: '+0.94%', isUp: true, category: 'index' },
  { label: 'NIFTY IT', value: '38,150.80', change: '-0.24%', isUp: false, category: 'index' },
  { label: 'USD / INR', value: '₹83.92', change: '-0.05%', isUp: false, category: 'currency', subtext: 'Forex' },
  { label: 'IND GOLD (10g 24K)', value: '₹72,450', change: '+0.40%', isUp: true, category: 'commodity' },
  { label: 'IND SILVER (1kg)', value: '₹84,200', change: '+0.65%', isUp: true, category: 'commodity' },
  { label: 'FII NET FLOW', value: '+₹1,842.5 Cr', change: 'NET BUY', isUp: true, category: 'flow', subtext: 'Daily Cash' },
  { label: 'DII NET FLOW', value: '+₹960.2 Cr', change: 'NET BUY', isUp: true, category: 'flow', subtext: 'Daily Cash' },
];

export const IndianMarketTicker: React.FC = () => {
  // Triplicate array to guarantee continuous loop even on 4K ultra-wide screens
  const tickerItems = [...indianMarketData, ...indianMarketData, ...indianMarketData];

  return (
    <div 
      id="indian-market-ticker" 
      className="w-full bg-slate-900/80 border border-slate-800/90 rounded-2xl my-2 px-1 py-1.5 backdrop-blur-md overflow-hidden relative flex items-center shadow-lg"
    >
      {/* Static Left Badge / Sticky Label */}
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-900/95 border-r border-slate-800 shrink-0 z-20 shadow-md rounded-l-xl">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[11px] font-extrabold tracking-wider text-slate-200 uppercase whitespace-nowrap flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5 text-sky-400" />
          <span>IND MARKETS</span>
        </span>
      </div>

      {/* Scrolling Marquee Container */}
      <div className="flex-1 overflow-hidden relative no-scrollbar py-0.5">
        <div className="flex items-center gap-3 animate-marquee hover:[animation-play-state:paused] whitespace-nowrap min-w-max">
          {tickerItems.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="flex items-center gap-2 px-3 py-1 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/90 rounded-xl transition-all text-xs shrink-0 shadow-sm"
            >
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1">
                  {item.category === 'commodity' && <Coins className="w-3 h-3 text-amber-400 shrink-0" />}
                  {item.category === 'currency' && <DollarSign className="w-3 h-3 text-emerald-400 shrink-0" />}
                  {item.category === 'flow' && <Activity className="w-3 h-3 text-sky-400 shrink-0" />}
                  {item.label}
                </span>
                <span className="font-mono font-bold text-slate-100 text-[11px]">
                  {item.value}
                </span>
              </div>

              <div className={`flex items-center gap-0.5 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-lg ${
                item.isUp 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {item.isUp ? (
                  <TrendingUp className="w-3 h-3 shrink-0" />
                ) : (
                  <TrendingDown className="w-3 h-3 shrink-0" />
                )}
                <span>{item.change}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
