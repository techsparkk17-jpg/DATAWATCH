import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, TrendingUp, TrendingDown, Trash2, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Trade {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  entryPrice: number;
  exitPrice?: number;
  status: 'OPEN' | 'CLOSED';
  pnl?: number;
  tradeDate: string;
}

const DEFAULT_TRADES: Trade[] = [
  { id: '1', symbol: 'RELIANCE', type: 'BUY', quantity: 50, entryPrice: 2850.00, exitPrice: 2980.00, status: 'CLOSED', pnl: 6500.00, tradeDate: '2026-08-01' },
  { id: '2', symbol: 'TATAMOTORS', type: 'BUY', quantity: 100, entryPrice: 980.00, exitPrice: 1045.00, status: 'CLOSED', pnl: 6500.00, tradeDate: '2026-08-03' },
  { id: '3', symbol: 'INFY', type: 'BUY', quantity: 80, entryPrice: 1750.00, status: 'OPEN', tradeDate: '2026-08-04' },
];

export const TradebookView: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>(() => {
    const saved = localStorage.getItem('datawatch_tradebook');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_TRADES;
  });

  const [symbol, setSymbol] = useState('');
  const [type, setType] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [status, setStatus] = useState<'OPEN' | 'CLOSED'>('CLOSED');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('datawatch_tradebook', JSON.stringify(trades));
  }, [trades]);

  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim() || !quantity || !entryPrice) return;

    const qty = parseInt(quantity);
    const entry = parseFloat(entryPrice);
    const exit = exitPrice ? parseFloat(exitPrice) : undefined;
    let pnl: number | undefined = undefined;

    if (status === 'CLOSED' && exit) {
      pnl = type === 'BUY' ? (exit - entry) * qty : (entry - exit) * qty;
    }

    const newTrade: Trade = {
      id: Date.now().toString(),
      symbol: symbol.toUpperCase().trim(),
      type,
      quantity: qty,
      entryPrice: entry,
      exitPrice: exit,
      status,
      pnl,
      tradeDate: new Date().toISOString().split('T')[0]
    };

    setTrades(prev => [newTrade, ...prev]);
    setSymbol('');
    setQuantity('');
    setEntryPrice('');
    setExitPrice('');
    setShowModal(false);
  };

  const handleRemove = (id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id));
  };

  const closedTrades = trades.filter(t => t.status === 'CLOSED');
  const totalRealizedPnL = closedTrades.reduce((acc, t) => acc + (t.pnl || 0), 0);

  return (
    <div id="tradebook-view" className="w-full space-y-4">
      
      {/* Top Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <BookOpen className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Tradebook & Execution Journal</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Log completed buy/sell orders, track realized P&L, entry/exit prices, and trading discipline.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs border border-emerald-400/30 transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Trade</span>
        </button>
      </div>

      {/* Summary Stat Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Trades Logged</div>
          <div className="text-xl font-bold font-mono text-white mt-1">{trades.length}</div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Closed Trades</div>
          <div className="text-xl font-bold font-mono text-slate-200 mt-1">{closedTrades.length}</div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 col-span-2">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Realized Profit / Loss</div>
          <div className={`text-xl font-bold font-mono mt-1 ${totalRealizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {totalRealizedPnL >= 0 ? '+' : ''}₹{totalRealizedPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Trades Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[640px] text-left text-xs text-slate-200">
          <thead>
            <tr className="border-b border-slate-800/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">Symbol</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3 text-right">Qty</th>
              <th className="py-2.5 px-3 text-right">Entry (₹)</th>
              <th className="py-2.5 px-3 text-right">Exit (₹)</th>
              <th className="py-2.5 px-3 text-right">Realized P&L</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {trades.map((t) => (
              <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-3 font-mono text-slate-400">{t.tradeDate}</td>
                <td className="py-3 px-3 font-bold text-white font-mono">{t.symbol}</td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    t.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}>
                    {t.type}
                  </span>
                </td>
                <td className="py-3 px-3 text-right font-mono">{t.quantity}</td>
                <td className="py-3 px-3 text-right font-mono">₹{t.entryPrice.toFixed(2)}</td>
                <td className="py-3 px-3 text-right font-mono text-slate-300">
                  {t.exitPrice ? `₹${t.exitPrice.toFixed(2)}` : 'OPEN'}
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold">
                  {t.pnl !== undefined ? (
                    <span className={t.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {t.pnl >= 0 ? '+' : ''}₹{t.pnl.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-slate-500">OPEN</span>
                  )}
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={() => handleRemove(t.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar p-4 sm:p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Log Trade Execution</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
            </div>

            <form onSubmit={handleAddTrade} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300">Stock Ticker Symbol *</label>
                <input
                  type="text"
                  placeholder="e.g. RELIANCE"
                  required
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white uppercase font-mono mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Order Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as 'BUY' | 'SELL')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white mt-1"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'OPEN' | 'CLOSED')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white mt-1"
                  >
                    <option value="CLOSED">CLOSED</option>
                    <option value="OPEN">OPEN</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Quantity *</label>
                  <input
                    type="number"
                    required
                    placeholder="100"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Entry Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="2450.00"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Exit Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="2580.00"
                    value={exitPrice}
                    onChange={(e) => setExitPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono mt-1"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2 rounded-xl shadow cursor-pointer"
                >
                  Save Trade
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 bg-slate-800 text-slate-300 text-xs rounded-xl cursor-pointer"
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
