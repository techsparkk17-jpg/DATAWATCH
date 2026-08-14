import React, { useState } from 'react';
import { Star, Sparkles, TrendingUp, ShieldCheck, Heart, Trash2 } from 'lucide-react';

interface FavouriteItem {
  id: string;
  symbol: string;
  category: 'Stock' | 'Index' | 'Crypto' | 'Commodity';
  lastPrice: string;
  change: string;
  isUp: boolean;
  notes: string;
}

const DEFAULT_FAVOURITES: FavouriteItem[] = [
  { id: '1', symbol: 'NIFTY 50', category: 'Index', lastPrice: '24,680.50', change: '+1.12%', isUp: true, notes: 'Benchmark Indian market index' },
  { id: '2', symbol: 'BANK NIFTY', category: 'Index', lastPrice: '51,240.30', change: '+1.45%', isUp: true, notes: 'Banking sector index' },
  { id: '3', symbol: 'RELIANCE', category: 'Stock', lastPrice: '₹2,980.50', change: '+2.65%', isUp: true, notes: 'Core long-term portfolio anchor' },
  { id: '4', symbol: 'GOLD (MCX)', category: 'Commodity', lastPrice: '₹72,450 / 10g', change: '+0.42%', isUp: true, notes: 'Hedge against macro volatility' },
  { id: '5', symbol: 'BITCOIN', category: 'Crypto', lastPrice: '$64,280.00', change: '+3.15%', isUp: true, notes: 'Digital asset reserve asset' },
];

export const FavouritesView: React.FC = () => {
  const [favourites, setFavourites] = useState<FavouriteItem[]>(() => {
    const saved = localStorage.getItem('datawatch_favourites');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_FAVOURITES;
  });

  const handleRemove = (id: string) => {
    const updated = favourites.filter(item => item.id !== id);
    setFavourites(updated);
    localStorage.setItem('datawatch_favourites', JSON.stringify(updated));
  };

  return (
    <div id="favourites-view" className="w-full space-y-4">
      
      {/* Top Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Star className="w-5 h-5 fill-amber-400" />
            </span>
            <h2 className="text-lg font-bold text-white">Starred Favourites & Priority Assets</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Quick priority monitoring list for key indices, flagship stocks, commodities, and digital assets.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {favourites.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-3 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-300">
                  {item.category}
                </span>
                <h3 className="text-base font-extrabold font-mono text-white mt-1">{item.symbol}</h3>
              </div>
              <button
                onClick={() => handleRemove(item.id)}
                className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                title="Remove from Favourites"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-baseline justify-between border-y border-slate-800/80 py-2">
              <span className="text-lg font-bold font-mono text-white">{item.lastPrice}</span>
              <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                item.isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {item.change}
              </span>
            </div>

            <p className="text-xs text-slate-400 italic">
              "{item.notes}"
            </p>
          </div>
        ))}
      </div>

    </div>
  );
};
