import React, { useState } from 'react';
import { MessageSquare, Flame, TrendingUp, Sparkles, AlertCircle, Share2, ExternalLink } from 'lucide-react';

interface BuzzItem {
  id: string;
  symbol: string;
  stockName: string;
  headline: string;
  buzzScore: number; // 0-100
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  mentionVolume: string;
  category: string;
  timeAgo: string;
  summary: string;
}

const BUZZ_ITEMS: BuzzItem[] = [
  {
    id: '1',
    symbol: 'TATAMOTORS',
    stockName: 'Tata Motors Ltd',
    headline: 'JLR Q1 Sales Surge 21% YoY in UK & US Markets; Electric Vehicle Orders Up',
    buzzScore: 94,
    sentiment: 'Bullish',
    mentionVolume: '+340% social surge',
    category: 'Earnings & Orders',
    timeAgo: '12m ago',
    summary: 'Jaguar Land Rover reported robust retail sales driven by Defender & Range Rover Sport models. Analysts project double-digit EBITDA margin expansion.'
  },
  {
    id: '2',
    symbol: 'RELIANCE',
    stockName: 'Reliance Industries Ltd',
    headline: 'Jio Financial & BlackRock JV Receives Final Regulatory Approval for Asset Management',
    buzzScore: 89,
    sentiment: 'Bullish',
    mentionVolume: '+210% news chatter',
    category: 'Corporate Action',
    timeAgo: '35m ago',
    summary: 'SEBI grants final approval for Jio BlackRock Mutual Fund. Expected to launch flagship index & retail equity funds next quarter.'
  },
  {
    id: '3',
    symbol: 'WIPRO',
    stockName: 'Wipro Limited',
    headline: 'Q1 Net Profit Misses Street Estimates by 4.2%; Revenue Guidance Revised Lower',
    buzzScore: 82,
    sentiment: 'Bearish',
    mentionVolume: '+180% chatter',
    category: 'Earnings Report',
    timeAgo: '1h ago',
    summary: 'Wipro reported soft constant-currency revenue growth in Banking & Healthcare verticals. Management retains cautious outlook on discretionary IT spend.'
  },
  {
    id: '4',
    symbol: 'BHARTIARTL',
    stockName: 'Bharti Airtel Ltd',
    headline: 'Mobile ARPU Surges Past ₹220 Following Recent Tariff Hikes across Prepaid Plans',
    buzzScore: 87,
    sentiment: 'Bullish',
    mentionVolume: '+150% analyst buzz',
    category: 'Industry Dynamics',
    timeAgo: '2h ago',
    summary: 'Average Revenue Per User (ARPU) touched multi-year highs as 4G/5G subscriber upgrades accelerate in tier-2 and tier-3 cities.'
  },
  {
    id: '5',
    symbol: 'ADANIPORTS',
    stockName: 'Adani Ports & SEZ',
    headline: 'Cargo Handling Volume Reaches Record 38 MMT in July; Signs New Colombo Terminal Agreement',
    buzzScore: 78,
    sentiment: 'Bullish',
    mentionVolume: '+95% news volume',
    category: 'Operational Update',
    timeAgo: '3h ago',
    summary: 'Mundra and Hazira ports recorded 14% volume growth driven by containerized trade and dry bulk shipments.'
  }
];

export const StockBuzzView: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Bullish' | 'Bearish'>('All');

  const filteredBuzz = filter === 'All' 
    ? BUZZ_ITEMS 
    : BUZZ_ITEMS.filter(item => item.sentiment === filter);

  return (
    <div id="stock-buzz-view" className="w-full space-y-4">
      
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <MessageSquare className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Stock Buzz & Trending News Feed</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time social chatter, corporate announcements, volume shockers, and market catalyst feed.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
          {(['All', 'Bullish', 'Bearish'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filter === type 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Feed List */}
      <div className="space-y-3">
        {filteredBuzz.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-4 sm:p-5 backdrop-blur-md transition-all shadow-lg space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono font-bold text-sm text-sky-400 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20">
                  {item.symbol}
                </span>
                <span className="text-xs font-semibold text-slate-300">{item.stockName}</span>
                <span className="text-[10px] text-slate-500 font-mono">• {item.category}</span>
                <span className="text-[10px] text-slate-500 font-mono">• {item.timeAgo}</span>
              </div>

              {/* Sentiment Badge */}
              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  item.sentiment === 'Bullish'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                }`}>
                  {item.sentiment}
                </span>
                <span className="text-xs font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  <span>{item.buzzScore}</span>
                </span>
              </div>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
              {item.headline}
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              {item.summary}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span className="font-mono text-sky-400 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>{item.mentionVolume}</span>
              </span>
              <span className="hover:text-white cursor-pointer transition-colors flex items-center gap-1">
                <span>View Full Analysis</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
