import React, { useState } from 'react';
import { Award, Target, ShieldAlert, TrendingUp, Sparkles, CheckCircle2, Bookmark, ExternalLink } from 'lucide-react';

interface ResearchPick {
  id: string;
  symbol: string;
  name: string;
  recommendation: 'STRONG BUY' | 'BUY' | 'ACCUMULATE';
  cmp: string; // Current Market Price
  targetPrice: string;
  stopLoss: string;
  upside: string;
  horizon: string;
  analystHouse: string;
  rationale: string;
  riskRating: 'Low' | 'Medium' | 'High';
}

const TOP_RESEARCH_PICKS: ResearchPick[] = [
  {
    id: '1',
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Limited',
    recommendation: 'STRONG BUY',
    cmp: '₹1,045.00',
    targetPrice: '₹1,250.00',
    stopLoss: '₹960.00',
    upside: '+19.6%',
    horizon: '6-9 Months',
    analystHouse: 'Goldman Sachs & Motilal Oswal',
    rationale: 'JLR free cash flow turnaround, net debt reduction ahead of schedule, and market leadership in passenger EV segment.',
    riskRating: 'Medium'
  },
  {
    id: '2',
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    recommendation: 'BUY',
    cmp: '₹2,980.50',
    targetPrice: '₹3,450.00',
    stopLoss: '₹2,820.00',
    upside: '+15.7%',
    horizon: '12 Months',
    analystHouse: 'Morgan Stanley & Jefferies',
    rationale: 'Value unlocking in Retail & Telecom arms via upcoming IPOs, expanding green hydrogen gigafactories.',
    riskRating: 'Low'
  },
  {
    id: '3',
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd',
    recommendation: 'STRONG BUY',
    cmp: '₹1,240.10',
    targetPrice: '₹1,480.00',
    stopLoss: '₹1,150.00',
    upside: '+19.3%',
    horizon: '6 Months',
    analystHouse: 'ICICI Direct & HDFC Securities',
    rationale: 'Industry-best Net Interest Margins (NIM), robust credit growth in retail loan book, and NPA levels at decade-lows.',
    riskRating: 'Low'
  },
  {
    id: '4',
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Ltd',
    recommendation: 'BUY',
    cmp: '₹1,495.00',
    targetPrice: '₹1,720.00',
    stopLoss: '₹1,380.00',
    upside: '+15.0%',
    horizon: '9-12 Months',
    analystHouse: 'Kotak Institutional Equities',
    rationale: 'Monetization of 5G infrastructure, tariff hike flow-through boosting ARPU, and strong cash generation from Airtel Africa.',
    riskRating: 'Low'
  },
  {
    id: '5',
    symbol: 'LTIM',
    name: 'LTIMindtree Ltd',
    recommendation: 'ACCUMULATE',
    cmp: '₹5,120.00',
    targetPrice: '₹6,100.00',
    stopLoss: '₹4,750.00',
    upside: '+19.1%',
    horizon: '12 Months',
    analystHouse: 'Axis Capital & CLSA',
    rationale: 'Large deal win pipeline recovery in BFSI and cloud migration projects following post-merger integration efficiencies.',
    riskRating: 'Medium'
  }
];

export const TopPicksView: React.FC = () => {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const toggleSave = (id: string) => {
    setSavedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <div id="top-picks-view" className="w-full space-y-4">
      
      {/* Top Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Award className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Curated Analyst Research & Top Stock Recommendations</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Institutional research recommendations, high-conviction target prices, stop-loss levels, and investment thesis.
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-2 shrink-0">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Institutional Research Calls</span>
        </div>
      </div>

      {/* Grid of Stock Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TOP_RESEARCH_PICKS.map((pick) => {
          const isSaved = savedIds.includes(pick.id);
          return (
            <div
              key={pick.id}
              className="bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 backdrop-blur-md transition-all shadow-xl space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-base text-white">{pick.symbol}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {pick.recommendation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{pick.name}</p>
                  </div>

                  <button
                    onClick={() => toggleSave(pick.id)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isSaved 
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                    title={isSaved ? 'Saved to Watchlist' : 'Bookmark Pick'}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                {/* Pricing & Targets Matrix */}
                <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-sans">CMP</span>
                    <div className="font-bold text-white text-sm">{pick.cmp}</div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-sans">Target</span>
                    <div className="font-bold text-emerald-400 text-sm flex items-center gap-1">
                      <span>{pick.targetPrice}</span>
                      <span className="text-[10px] font-sans font-semibold">({pick.upside})</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-sans">Stop Loss</span>
                    <div className="font-bold text-rose-400 text-sm">{pick.stopLoss}</div>
                  </div>
                </div>

                {/* Rationale */}
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-3 rounded-xl border border-slate-800/50">
                  <span className="font-semibold text-slate-200">Thesis: </span>
                  {pick.rationale}
                </p>

              </div>

              {/* Footer Meta */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                <span>By: <strong className="text-slate-200">{pick.analystHouse}</strong></span>
                <span className="font-mono text-slate-300">Horizon: <strong>{pick.horizon}</strong></span>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
