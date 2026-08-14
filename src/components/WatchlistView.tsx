import React, { useState, useEffect } from 'react';
import { Eye, Plus, Search, Trash2, ArrowUpRight, ArrowDownRight, TrendingUp, Sparkles, Star } from 'lucide-react';

interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  high52: number;
  low52: number;
}

const DEFAULT_WATCHLIST: WatchlistItem[] = [
  { id: '1', symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Energy', price: 2980.50, change: 76.90, changePercent: 2.65, high52: 3020.00, low52: 2220.00 },
  { id: '2', symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT', price: 4210.20, change: -15.80, changePercent: -0.37, high52: 4350.00, low52: 3310.00 },
  { id: '3', symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking', price: 1640.80, change: 14.10, changePercent: 0.86, high52: 1750.00, low52: 1360.00 },
  { id: '4', symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Auto', price: 1045.00, change: 33.00, changePercent: 3.26, high52: 1065.00, low52: 590.00 },
  { id: '5', symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom', price: 1495.00, change: 42.10, changePercent: 2.90, high52: 1510.00, low52: 850.00 }
];

export const WatchlistView: React.FC = () => {
  const [items, setItems] = useState<WatchlistItem[]>(() => {
    const saved = localStorage.getItem('datawatch_user_watchlist');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return DEFAULT_WATCHLIST;
  });

  const [symbolInput, setSymbolInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [sectorInput, setSectorInput] = useState('Equity');
  const [priceInput, setPriceInput] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    localStorage.setItem('datawatch_user_watchlist', JSON.stringify(items));
  }, [items]);

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbolInput.trim()) return;

    const price = parseFloat(priceInput) || Math.floor(Math.random() * 2000) + 200;
    const changePercent = (Math.random() * 4 - 1.5);
    const change = (price * changePercent) / 100;

    const newItem: WatchlistItem = {
      id: Date.now().toString(),
      symbol: symbolInput.trim().toUpperCase(),
      name: nameInput.trim() || `${symbolInput.toUpperCase()} Ltd`,
      sector: sectorInput,
      price: parseFloat(price.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      high52: parseFloat((price * 1.15).toFixed(2)),
      low52: parseFloat((price * 0.85).toFixed(2))
    };

    setItems(prev => [newItem, ...prev]);
    setSymbolInput('');
    setNameInput('');
    setPriceInput('');
    setShowAddModal(false);
  };

  const handleRemove = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const filteredItems = items.filter(item => 
    item.symbol.toLowerCase().includes(searchFilter.toLowerCase()) ||
    item.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div id="watchlist-view" className="w-full space-y-4">
      
      {/* Top Header Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Eye className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Personal Stock Watchlist ({items.length})</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Track your favorite Indian stocks, indices, and real-time prices in custom persistent lists.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs border border-sky-400/30 transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Stock to Watchlist</span>
        </button>
      </div>

      {/* Filter and Table Container */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-4">
        
        {/* Search Filter */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search watchlist symbols..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
          />
        </div>

        {/* Watchlist Table */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[640px] text-left text-xs text-slate-200">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Symbol / Security</th>
                <th className="py-2.5 px-3">Sector</th>
                <th className="py-2.5 px-3 text-right">LTP Price</th>
                <th className="py-2.5 px-3 text-right">Day Change</th>
                <th className="py-2.5 px-3 text-right">52W Range</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex flex-col">
                      <span className="font-bold text-white font-mono text-sm">{item.symbol}</span>
                      <span className="text-[10px] text-slate-400">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-medium">
                      {item.sector}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-white">
                    ₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    <div className="flex flex-col items-end">
                      <span className={`font-bold ${item.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.change >= 0 ? '+' : ''}₹{item.change.toFixed(2)}
                      </span>
                      <span className={`text-[10px] font-semibold ${item.changePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[11px] text-slate-400">
                    <div>High: ₹{item.high52.toLocaleString('en-IN')}</div>
                    <div>Low: ₹{item.low52.toLocaleString('en-IN')}</div>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                      title="Remove from Watchlist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    No stocks found in your watchlist.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Add Stock Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar p-4 sm:p-5 shadow-2xl space-y-4 relative">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Add Symbol to Watchlist</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
            </div>

            <form onSubmit={handleAddStock} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300">Stock Ticker Symbol *</label>
                <input
                  type="text"
                  placeholder="e.g. INFY, SBIN, ZOMATO"
                  required
                  value={symbolInput}
                  onChange={(e) => setSymbolInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1 uppercase font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Company Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. State Bank of India"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Sector</label>
                <input
                  type="text"
                  placeholder="Banking, IT, Auto, etc."
                  value={sectorInput}
                  onChange={(e) => setSectorInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Initial Price Estimate (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 845.50"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1 font-mono"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs py-2 rounded-xl border border-sky-400/30 transition-colors shadow-lg cursor-pointer"
                >
                  Save Stock
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
