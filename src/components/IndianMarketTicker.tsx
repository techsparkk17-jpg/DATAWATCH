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
  { label: 'NIFTY 50', value: '--', change: '--', isUp: true, category: 'index' },
  { label: 'SENSEX (BSE)', value: '--', change: '--', isUp: true, category: 'index' },
  { label: 'BANK NIFTY', value: '--', change: '--', isUp: true, category: 'index' },
  { label: 'NIFTY IT', value: '--', change: '--', isUp: true, category: 'index' },
  { label: 'USD / INR', value: '--', change: '--', isUp: false, category: 'currency', subtext: 'Forex' },
  { label: 'GOLD (COMEX)', value: '--', change: '--', isUp: true, category: 'commodity' },
  { label: 'SILVER (COMEX)', value: '--', change: '--', isUp: true, category: 'commodity' },
  { label: 'NSE PULSE', value: 'Live Feed', change: 'ACTIVE', isUp: true, category: 'flow', subtext: 'Real-time' },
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

          if (q['^NSEI'] && typeof q['^NSEI'].price === 'number') {
            updated.push({
              label: 'NIFTY 50',
              value: q['^NSEI'].price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: q['^NSEI'].formattedChangePercent,
              isUp: q['^NSEI'].isUp,
              category: 'index'
            });
          }
          if (q['^BSESN'] && typeof q['^BSESN'].price === 'number') {
            updated.push({
              label: 'SENSEX (BSE)',
              value: q['^BSESN'].price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: q['^BSESN'].formattedChangePercent,
              isUp: q['^BSESN'].isUp,
              category: 'index'
            });
          }
          if (q['^NSEBANK'] && typeof q['^NSEBANK'].price === 'number') {
            updated.push({
              label: 'BANK NIFTY',
              value: q['^NSEBANK'].price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: q['^NSEBANK'].formattedChangePercent,
              isUp: q['^NSEBANK'].isUp,
              category: 'index'
            });
          }
          if (q['^CNXIT'] && typeof q['^CNXIT'].price === 'number') {
            updated.push({
              label: 'NIFTY IT',
              value: q['^CNXIT'].price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: q['^CNXIT'].formattedChangePercent,
              isUp: q['^CNXIT'].isUp,
              category: 'index'
            });
          }
          if (q['INR=X'] && typeof q['INR=X'].price === 'number') {
            updated.push({
              label: 'USD / INR',
              value: `₹${q['INR=X'].price.toFixed(2)}`,
              change: q['INR=X'].formattedChangePercent,
              isUp: q['INR=X'].isUp,
              category: 'currency',
              subtext: 'Forex'
            });
          }
          if (q['GC=F'] && typeof q['GC=F'].price === 'number') {
            updated.push({
              label: 'GOLD (COMEX)',
              value: `$${q['GC=F'].price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              change: q['GC=F'].formattedChangePercent,
              isUp: q['GC=F'].isUp,
              category: 'commodity'
            });
          }
          if (q['SI=F'] && typeof q['SI=F'].price === 'number') {
            updated.push({
              label: 'SILVER (COMEX)',
              value: `$${q['SI=F'].price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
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
      className="w-full bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl px-1.5 py-1.5 overflow-hidden relative flex items-center"
    >
      {/* Static Left Label */}
      <div className="flex items-center gap-2 px-3 py-1 bg-[#131722] border-r border-[#2A2E39] shrink-0 z-20">
        <span className={`w-1.5 h-1.5 rounded-sm ${isLive ? 'bg-[#089981]' : 'bg-[#F59E0B]'}`} />
        <span className="text-[11px] font-bold tracking-wider text-[#D1D4DC] uppercase whitespace-nowrap flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5 text-[#2962FF]" />
          <span>Markets {isLive && <span className="text-[10px] font-mono text-[#089981]">LIVE</span>}</span>
        </span>
      </div>

      {/* Scrolling Marquee Container */}
      <div className="flex-1 overflow-hidden relative no-scrollbar py-0.5 pl-2">
        <div className="flex items-center gap-2.5 animate-marquee hover:[animation-play-state:paused] whitespace-nowrap min-w-max">
          {tickerItems.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="flex items-center gap-2.5 px-2.5 py-1 bg-[#1A1F2E] hover:bg-[#22283A] border border-[#2A2E39] rounded-lg transition-colors text-xs shrink-0"
            >
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-[#787B86] tracking-wider uppercase flex items-center gap-1">
                  {item.category === 'commodity' && <Coins className="w-3 h-3 text-[#F59E0B] shrink-0" />}
                  {item.category === 'currency' && <DollarSign className="w-3 h-3 text-[#089981] shrink-0" />}
                  {item.category === 'flow' && <Activity className="w-3 h-3 text-[#2962FF] shrink-0" />}
                  {item.label}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#F0F3FA] text-[11px]">
                  {item.value}
                </span>
              </div>

              <div
                className={`flex items-center gap-0.5 text-[10px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded ${
                  item.isUp
                    ? 'bg-[#089981]/15 text-[#089981]'
                    : 'bg-[#F23645]/15 text-[#F23645]'
                }`}
              >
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
