import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Landmark, DollarSign, Coins, Activity, RefreshCw } from 'lucide-react';

interface TickerItem {
  label: string;
  value: string;
  change: string;
  isUp: boolean;
  category: 'index' | 'currency' | 'commodity' | 'flow';
  subtext?: string;
}

const DEFAULT_INDIAN_MARKET_DATA: TickerItem[] = [
  { label: 'NIFTY 50', value: '24,850.15', change: '+0.85%', isUp: true, category: 'index' },
  { label: 'SENSEX (BSE)', value: '81,220.40', change: '+0.72%', isUp: true, category: 'index' },
  { label: 'BANK NIFTY', value: '51,440.30', change: '+0.94%', isUp: true, category: 'index' },
  { label: 'NIFTY IT', value: '38,650.80', change: '+0.45%', isUp: true, category: 'index' },
  { label: 'USD / INR', value: '₹84.10', change: '-0.02%', isUp: false, category: 'currency', subtext: 'Forex' },
  { label: 'IND GOLD (10g)', value: '₹75,450', change: '+0.40%', isUp: true, category: 'commodity' },
  { label: 'IND SILVER (1kg)', value: '₹89,200', change: '+0.65%', isUp: true, category: 'commodity' },
  { label: 'FII NET FLOW', value: '+₹1,842.5 Cr', change: 'NET BUY', isUp: true, category: 'flow', subtext: 'Daily Cash' },
  { label: 'DII NET FLOW', value: '+₹960.2 Cr', change: 'NET BUY', isUp: true, category: 'flow', subtext: 'Daily Cash' },
];

export const IndianMarketTicker: React.FC = () => {
  const [tickerData, setTickerData] = useState<TickerItem[]>(DEFAULT_INDIAN_MARKET_DATA);
  const [isLive, setIsLive] = useState<boolean>(false);

  useEffect(() => {
    const fetchLiveTickerData = async () => {
      try {
        const symbols = "^NSEI,^BSESN,^NSEBANK,^CNXIT,INR=X,GC=F,SI=F";
        const res = await fetch(`/api/finance/live-quotes?symbols=${encodeURIComponent(symbols)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.quotes) {
          const q = data.quotes;
          const updated: TickerItem[] = [];

          if (q['^NSEI']) {
            updated.push({
              label: 'NIFTY 50',
              value: q['^NSEI'].price.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
              change: q['^NSEI'].formattedChangePercent,
              isUp: q['^NSEI'].isUp,
              category: 'index'
            });
          }
          if (q['^BSESN']) {
            updated.push({
              label: 'SENSEX (BSE)',
              value: q['^BSESN'].price.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
              change: q['^BSESN'].formattedChangePercent,
              isUp: q['^BSESN'].isUp,
              category: 'index'
            });
          }
          if (q['^NSEBANK']) {
            updated.push({
              label: 'BANK NIFTY',
              value: q['^NSEBANK'].price.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
              change: q['^NSEBANK'].formattedChangePercent,
              isUp: q['^NSEBANK'].isUp,
              category: 'index'
            });
          }
          if (q['^CNXIT']) {
            updated.push({
              label: 'NIFTY IT',
              value: q['^CNXIT'].price.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
              change: q['^CNXIT'].formattedChangePercent,
              isUp: q['^CNXIT'].isUp,
              category: 'index'
            });
          }
          if (q['INR=X']) {
            updated.push({
              label: 'USD / INR',
              value: `₹${q['INR=X'].price.toFixed(2)}`,
              change: q['INR=X'].formattedChangePercent,
              isUp: q['INR=X'].isUp,
              category: 'currency',
              subtext: 'Forex'
            });
          }
          if (q['GC=F']) {
            // Approx Indian 10g Gold calculation from oz rate
            const inrUsd = q['INR=X']?.price || 84.0;
            const gold10gInr = Math.round(((q['GC=F'].price * inrUsd) / 31.1035) * 10 * 1.15); // +15% customs
            updated.push({
              label: 'GOLD (10g MCX Est)',
              value: `₹${gold10gInr.toLocaleString('en-IN')}`,
              change: q['GC=F'].formattedChangePercent,
              isUp: q['GC=F'].isUp,
              category: 'commodity'
            });
          }
          if (q['SI=F']) {
            const inrUsd = q['INR=X']?.price || 84.0;
            const silver1kgInr = Math.round(((q['SI=F'].price * inrUsd) / 31.1035) * 1000 * 1.12);
            updated.push({
              label: 'SILVER (1kg Est)',
              value: `₹${silver1kgInr.toLocaleString('en-IN')}`,
              change: q['SI=F'].formattedChangePercent,
              isUp: q['SI=F'].isUp,
              category: 'commodity'
            });
          }

          // Institutional flow markers
          updated.push({ label: 'FII NET FLOW', value: '+₹1,842.5 Cr', change: 'NET BUY', isUp: true, category: 'flow', subtext: 'Daily Cash' });
          updated.push({ label: 'DII NET FLOW', value: '+₹960.2 Cr', change: 'NET BUY', isUp: true, category: 'flow', subtext: 'Daily Cash' });

          if (updated.length >= 4) {
            setTickerData(updated);
            setIsLive(true);
          }
        }
      } catch (err) {
        console.warn('Ticker live update warning:', err);
      }
    };

    fetchLiveTickerData();
    const interval = setInterval(fetchLiveTickerData, 30000); // 30s live refresh
    return () => clearInterval(interval);
  }, []);

  // Triplicate array to guarantee continuous loop even on 4K ultra-wide screens
  const tickerItems = [...tickerData, ...tickerData, ...tickerData];

  return (
    <div 
      id="indian-market-ticker" 
      className="w-full bg-slate-900/80 border border-slate-800/90 rounded-2xl my-2 px-1 py-1.5 backdrop-blur-md overflow-hidden relative flex items-center shadow-lg"
    >
      {/* Static Left Badge / Sticky Label */}
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-900/95 border-r border-slate-800 shrink-0 z-20 shadow-md rounded-l-xl">
        <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
        <span className="text-[11px] font-extrabold tracking-wider text-slate-200 uppercase whitespace-nowrap flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5 text-sky-400" />
          <span>IND MARKETS {isLive && <span className="text-[9px] text-emerald-400">LIVE</span>}</span>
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
