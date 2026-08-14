import React from 'react';
import { Activity, Gauge, TrendingUp, TrendingDown, DollarSign, Zap, BarChart2, ShieldCheck, Flame } from 'lucide-react';

export const SentimentView: React.FC = () => {
  return (
    <div id="sentiment-view" className="w-full space-y-5">
      
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Gauge className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Market Sentiment & Risk Gauge</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Fear & Greed Index, FII/DII institutional cash flow analytics, India VIX, and Put-Call Ratio (PCR).
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono flex items-center gap-2 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Overall Market Mode: Bullish / Risk-On</span>
        </div>
      </div>

      {/* Top 3 Core Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Fear & Greed Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Gauge className="w-4 h-4 text-amber-400" />
              <span>Fear & Greed Index</span>
            </span>
            <span className="text-xs font-mono font-extrabold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
              74 / 100
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-2xl font-extrabold font-mono text-emerald-400">Greed Zone</span>
              <span className="text-xs text-slate-400 font-mono">Previous: 68 (Greed)</span>
            </div>

            {/* Gauge Progress Bar */}
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5 relative">
              <div className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 rounded-full" style={{ width: '74%' }} />
            </div>

            <p className="text-[11px] text-slate-400 leading-normal pt-1">
              Market momentum and buying breadth indicate strong risk appetite across large-cap banking & auto stocks.
            </p>
          </div>
        </div>

        {/* India VIX (Volatility) */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-400" />
              <span>India VIX (Volatility Index)</span>
            </span>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
              Low Volatility
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold font-mono text-white">12.85</span>
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5" />
                -2.40%
              </span>
            </div>

            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>52-Week Range:</span>
                <span className="font-mono text-slate-200">10.20 - 23.40</span>
              </div>
              <div className="flex justify-between">
                <span>Implied Volatility:</span>
                <span className="font-mono text-emerald-400">Calm / Steady Trend</span>
              </div>
            </div>
          </div>
        </div>

        {/* Put-Call Ratio (PCR) */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-indigo-400" />
              <span>Put-Call Ratio (PCR)</span>
            </span>
            <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/30">
              Derivatives
            </span>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">NIFTY PCR</div>
                <div className="text-xl font-bold font-mono text-emerald-400">1.22</div>
                <div className="text-[9px] text-emerald-400/80 font-semibold">Bullish Support</div>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">BANK NIFTY PCR</div>
                <div className="text-xl font-bold font-mono text-sky-400">0.98</div>
                <div className="text-[9px] text-sky-400/80 font-semibold">Neutral-Bullish</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Institutional Flow Matrix (FII vs DII) */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Institutional Cash Market Flows (FII & DII)</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">Daily & Monthly Net Accumulation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* FII Flow Card */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-200 text-xs">Foreign Institutional Investors (FII / FPI)</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                NET BUYERS
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">+₹1,842.50 Cr</div>
            <p className="text-[11px] text-slate-400">
              Aggressive foreign buying seen in Large-cap Financials and Automotive sectors.
            </p>
          </div>

          {/* DII Flow Card */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-200 text-xs">Domestic Institutional Investors (DII)</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                NET BUYERS
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">+₹960.20 Cr</div>
            <p className="text-[11px] text-slate-400">
              Steady domestic mutual fund SIP inflows absorbing selling in IT and Pharma stocks.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};
