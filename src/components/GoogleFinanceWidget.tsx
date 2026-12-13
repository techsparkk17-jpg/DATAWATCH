import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, ExternalLink, Globe, TrendingUp, TrendingDown, Sparkles, CheckCircle2 } from 'lucide-react';

interface GoogleQuoteData {
  success: boolean;
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  price: string;
  change: string;
  changePercent: string;
  isUp: boolean;
  googleUrl: string;
  source: string;
  updatedAt: string;
}

const PRESET_TICKERS = [
  { label: 'Nifty 50', symbol: 'NIFTY_50:INDEXNSE' },
  { label: 'Bank Nifty', symbol: 'NIFTY_BANK:INDEXNSE' },
  { label: 'Reliance', symbol: 'RELIANCE:NSE' },
  { label: 'Tata Motors', symbol: 'TATAMOTORS:NSE' },
  { label: 'HDFC Bank', symbol: 'HDFCBANK:NSE' },
  { label: 'TCS', symbol: 'TCS:NSE' },
  { label: 'Infosys', symbol: 'INFY:NSE' },
  { label: 'Apple (US)', symbol: 'AAPL:NASDAQ' },
];

export const GoogleFinanceWidget: React.FC = () => {
  const [selectedTicker, setSelectedTicker] = useState('RELIANCE:NSE');
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState<GoogleQuoteData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGoogleQuote = async (symbol: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/finance/google-quote?symbol=${encodeURIComponent(symbol)}`);
      const json = await res.json();
      if (json.success && !json.error) {
        setData(json);
      } else {
        setData(null);
        setError(json.error === 'Data unavailable' ? '{"error": "Data unavailable"}' : (json.message || '{"error": "Data unavailable"}'));
      }
    } catch (err: any) {
      setError('Connection error syncing with Google Finance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoogleQuote(selectedTicker);
  }, [selectedTicker]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSelectedTicker(searchInput.trim());
      setSearchInput('');
    }
  };

  return (
    <div id="google-finance-widget" className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl space-y-4">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Google Finance Real-Time Sync</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-blue-400" />
                Live Web Sync
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Directly querying Google Finance stock quotes, indices, and market tickers.
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchGoogleQuote(selectedTicker)}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Refresh Quote'}</span>
        </button>
      </div>

      {/* Search Input & Quick Presets */}
      <div className="space-y-2">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Type ticker e.g. TATAMOTORS:NSE, INFY:NSE, AAPL:NASDAQ, NIFTY_50:INDEXNSE..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 font-mono transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl border border-blue-400/30 transition-all shadow-md cursor-pointer shrink-0"
          >
            Fetch Ticker
          </button>
        </form>

        {/* Preset Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 mr-1 shrink-0">Quick Presets:</span>
          {PRESET_TICKERS.map((preset) => (
            <button
              key={preset.symbol}
              onClick={() => setSelectedTicker(preset.symbol)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors shrink-0 cursor-pointer ${
                selectedTicker === preset.symbol
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 font-bold'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Display Card */}
      {data && (
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold font-mono text-white">{data.name}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 font-mono">
                  {data.symbol}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">Exchange: {data.exchange} | Currency: {data.currency}</span>
            </div>

            <a
              href={data.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 hover:underline font-mono"
            >
              <span>View on Google Finance</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Pricing Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Last Traded Price</span>
              <div className="text-2xl font-extrabold font-mono text-white mt-0.5">{data.price}</div>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Day Change</span>
              <div className={`text-lg font-bold font-mono mt-0.5 flex items-center gap-1 ${data.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                {data.isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span>{data.change}</span>
              </div>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Percentage Move</span>
              <div className={`text-lg font-bold font-mono mt-0.5 ${data.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                {data.changePercent}
              </div>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Data Source</span>
              <div className="text-xs font-semibold text-blue-400 mt-1">{data.source}</div>
              <span className="text-[10px] text-slate-500 font-mono">Synced: {data.updatedAt}</span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      )}

    </div>
  );
};
