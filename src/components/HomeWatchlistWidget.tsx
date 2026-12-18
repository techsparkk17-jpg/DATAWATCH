import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Eye, RefreshCw, Search, ArrowUpRight, ArrowDownRight, ExternalLink } from 'lucide-react';

interface HomeWatchlistStock {
  id: string;
  name: string;
  symbol: string;
  googleSymbol: string;
}

interface HomeWatchlistQuote extends HomeWatchlistStock {
  value: string;
  change: string;
  isUp: boolean;
  priceNum: number | null;
  googleUrl: string;
}

const HOME_WATCHLIST_STOCKS: HomeWatchlistStock[] = [
  { id: 'yesbank', name: 'YES BANK', symbol: 'YESBANK.NS', googleSymbol: 'YESBANK:NSE' },
  { id: 'industower', name: 'INDUS TOWERS', symbol: 'INDUSTOWER.NS', googleSymbol: 'INDUSTOWER:NSE' },
  { id: 'ashokley', name: 'ASHOK LEYLAND', symbol: 'ASHOKLEY.NS', googleSymbol: 'ASHOKLEY:NSE' },
  { id: 'tatasteel', name: 'TATA STEEL', symbol: 'TATASTEEL.NS', googleSymbol: 'TATASTEEL:NSE' },
  { id: 'indhotel', name: 'INDIAN HOTELS', symbol: 'INDHOTEL.NS', googleSymbol: 'INDHOTEL:NSE' },
  { id: 'fortis', name: 'FORTIS HEALTHCARE', symbol: 'FORTIS.NS', googleSymbol: 'FORTIS:NSE' },
  { id: 'policybzr', name: 'PB FINTECH', symbol: 'POLICYBZR.NS', googleSymbol: 'POLICYBZR:NSE' },
  { id: 'tmpv', name: 'TATA MOTORS PV', symbol: 'TMPV.NS', googleSymbol: 'TMPV:NSE' },
  { id: 'lupin', name: 'LUPIN', symbol: 'LUPIN.NS', googleSymbol: 'LUPIN:NSE' },
  { id: 'itc', name: 'ITC', symbol: 'ITC.NS', googleSymbol: 'ITC:NSE' },
  { id: 'itchotels', name: 'ITC HOTELS', symbol: 'ITCHOTELS.NS', googleSymbol: 'ITCHOTELS:NSE' },
  { id: 'kpittech', name: 'KPIT TECH', symbol: 'KPITTECH.NS', googleSymbol: 'KPITTECH:NSE' },
  { id: 'pricol', name: 'PRICOL', symbol: 'PRICOLLTD.NS', googleSymbol: 'PRICOLLTD:NSE' },
  { id: 'eternal', name: 'ETERNAL', symbol: 'ETERNAL.NS', googleSymbol: 'ETERNAL:NSE' },
  { id: 'shadowfax', name: 'SHADOWFAX', symbol: 'SHADOWFAX.NS', googleSymbol: 'SHADOWFAX:NSE' },
  { id: 'nse', name: 'NSE', symbol: 'NSE.BO', googleSymbol: 'NSE:BOM' },
  { id: 'bse', name: 'BSE', symbol: 'BSE.NS', googleSymbol: 'BSE:NSE' },
  { id: 'cams', name: 'CAMS', symbol: 'CAMS.NS', googleSymbol: 'CAMS:NSE' },
  { id: 'kfintech', name: 'KFINTECH', symbol: 'KFINTECH.NS', googleSymbol: 'KFINTECH:NSE' },
  { id: 'ptl', name: 'PTL', symbol: 'PTL.NS', googleSymbol: 'PTL:NSE' },
  { id: 'ceat', name: 'CEAT', symbol: 'CEATLTD.NS', googleSymbol: 'CEATLTD:NSE' },
  { id: 'idfcfirstb', name: 'IDFC FIRST BANK', symbol: 'IDFCFIRSTB.NS', googleSymbol: 'IDFCFIRSTB:NSE' },
  { id: 'federalbnk', name: 'FEDERAL BANK', symbol: 'FEDERALBNK.NS', googleSymbol: 'FEDERALBNK:NSE' },
  { id: 'muthootfin', name: 'MUTHOOT FIN', symbol: 'MUTHOOTFIN.NS', googleSymbol: 'MUTHOOTFIN:NSE' },
  { id: 'hdfcbank', name: 'HDFC BANK', symbol: 'HDFCBANK.NS', googleSymbol: 'HDFCBANK:NSE' },
  { id: 'hdfclife', name: 'HDFC LIFE', symbol: 'HDFCLIFE.NS', googleSymbol: 'HDFCLIFE:NSE' },
  { id: 'cesc', name: 'CESC', symbol: 'CESC.NS', googleSymbol: 'CESC:NSE' },
  { id: 'pginvit', name: 'PGINVIT', symbol: 'PGINVIT.NS', googleSymbol: 'PGINVIT:NSE' },
  { id: 'powergrid', name: 'POWER GRID', symbol: 'POWERGRID.NS', googleSymbol: 'POWERGRID:NSE' },
  { id: 'ntpc', name: 'NTPC', symbol: 'NTPC.NS', googleSymbol: 'NTPC:NSE' },
  { id: 'ioc', name: 'IOC', symbol: 'IOC.NS', googleSymbol: 'IOC:NSE' },
  { id: 'petronet', name: 'PETRONET LNG', symbol: 'PETRONET.NS', googleSymbol: 'PETRONET:NSE' },
  { id: 'amber', name: 'AMBER', symbol: 'AMBER.NS', googleSymbol: 'AMBER:NSE' },
  { id: 'gabriel', name: 'GABRIEL', symbol: 'GABRIEL.NS', googleSymbol: 'GABRIEL:NSE' },
  { id: 'endurance', name: 'ENDURANCE TECH', symbol: 'ENDURANCE.NS', googleSymbol: 'ENDURANCE:NSE' },
];

type MoverFilter = 'all' | 'gainers' | 'losers';

const INITIAL_ITEMS: HomeWatchlistQuote[] = HOME_WATCHLIST_STOCKS.map((stock) => ({
  ...stock,
  value: '--',
  change: '--',
  isUp: true,
  priceNum: null,
  googleUrl: `https://www.google.com/finance/quote/${encodeURIComponent(stock.googleSymbol)}`,
}));

export const HomeWatchlistWidget: React.FC = () => {
  const [items, setItems] = useState<HomeWatchlistQuote[]>(INITIAL_ITEMS);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [moverFilter, setMoverFilter] = useState<MoverFilter>('all');

  const fetchWatchlistQuotes = useCallback(async () => {
    setLoading(true);
    try {
      const batchA = HOME_WATCHLIST_STOCKS.slice(0, 18).map((s) => s.symbol).join(',');
      const batchB = HOME_WATCHLIST_STOCKS.slice(18).map((s) => s.symbol).join(',');

      const [resA, resB] = await Promise.all([
        fetch(`/api/finance/live-quotes?symbols=${encodeURIComponent(batchA)}`),
        fetch(`/api/finance/live-quotes?symbols=${encodeURIComponent(batchB)}`),
      ]);

      const mergedQuotes: Record<string, any> = {};
      if (resA.ok) {
        const dataA = await resA.json();
        if (dataA?.quotes) Object.assign(mergedQuotes, dataA.quotes);
      }
      if (resB.ok) {
        const dataB = await resB.json();
        if (dataB?.quotes) Object.assign(mergedQuotes, dataB.quotes);
      }

      const updated: HomeWatchlistQuote[] = HOME_WATCHLIST_STOCKS.map((stock) => {
        const q = mergedQuotes[stock.symbol];
        const googleUrl = `https://www.google.com/finance/quote/${encodeURIComponent(stock.googleSymbol)}`;
        if (q && typeof q.price === 'number' && Number.isFinite(q.price) && q.price > 0) {
          return {
            ...stock,
            value: q.formattedPrice || `₹${q.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            change: q.formattedChangePercent || '--',
            isUp: Boolean(q.isUp),
            priceNum: q.price,
            googleUrl,
          };
        }
        return {
          ...stock,
          value: 'Data unavailable',
          change: 'N/A',
          isUp: false,
          priceNum: null,
          googleUrl,
        };
      });

      setItems(updated);
      setLastSyncTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch (err) {
      console.warn('Failed to fetch Home Watchlist quotes:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlistQuotes();
    const interval = setInterval(fetchWatchlistQuotes, 30000);
    return () => clearInterval(interval);
  }, [fetchWatchlistQuotes]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (moverFilter === 'gainers') return item.priceNum !== null && item.isUp;
      if (moverFilter === 'losers') return item.priceNum !== null && !item.isUp;
      return true;
    });
  }, [items, searchQuery, moverFilter]);

  return (
    <section
      id="home-watchlist-widget"
      aria-label="Stock Watchlist"
      className="w-full bg-[#131722]/85 backdrop-blur-[2px] rounded-xl border border-[#2A2E39] p-4 sm:p-5 space-y-3.5"
    >
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-[#2A2E39]">
        <div className="flex items-center gap-2 flex-wrap">
          <Eye className="w-5 h-5 text-[#2962FF] shrink-0" />
          <h3 className="text-base sm:text-lg font-bold text-[#F0F3FA] tracking-tight">Watchlist</h3>
          <span className="text-xs font-mono tabular-nums text-[#787B86]">
            · {filteredItems.length} of {HOME_WATCHLIST_STOCKS.length} Stocks
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#787B86] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter stocks..."
              aria-label="Filter watchlist stocks"
              className="pl-8 pr-2.5 py-1 text-xs bg-[#0B0E14] border border-[#2A2E39] rounded-lg text-[#F0F3FA] placeholder:text-[#787B86] focus:outline-none focus:border-[#2962FF] w-36 sm:w-44"
            />
          </div>

          {/* Gainers / Losers Filter */}
          <div
            role="group"
            aria-label="Watchlist mover filter"
            className="flex items-center gap-1 p-1 bg-[#0B0E14] border border-[#2A2E39] rounded-lg"
          >
            {(['all', 'gainers', 'losers'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMoverFilter(mode)}
                className={`px-2 py-0.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap border ${
                  moverFilter === mode
                    ? 'bg-[#2962FF]/15 text-[#F0F3FA] border-[#2962FF]/50'
                    : 'text-[#787B86] hover:text-[#D1D4DC] border-transparent'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {lastSyncTime && (
            <span className="text-[11px] text-[#787B86] font-mono tabular-nums whitespace-nowrap shrink-0">
              Synced <span className="text-[#D1D4DC] font-medium">{lastSyncTime}</span>
            </span>
          )}

          <button
            type="button"
            onClick={fetchWatchlistQuotes}
            disabled={loading}
            className="px-2.5 py-1 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] border border-[#2A2E39] hover:border-[#363C4E] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-50"
            title="Refresh Live Watchlist Quotes"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#2962FF] ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Syncing' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Empty Search / Filter State */}
      {filteredItems.length === 0 ? (
        <div className="py-5 px-4 text-center border border-[#2A2E39] rounded-xl bg-[#0B0E14] text-xs text-[#787B86]">
          No watchlist stocks match your current filter.
        </div>
      ) : (
        /* Compact 5-Column Grid matching Global Overview */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {filteredItems.map((item) => (
            <a
              key={item.id}
              href={item.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-2 sm:p-2.5 bg-[#1A1F2E] hover:bg-[#22283A] rounded-lg border border-[#2A2E39] hover:border-[#2962FF]/60 transition-colors flex flex-col justify-between overflow-hidden cursor-pointer"
              title={`View ${item.name} (${item.symbol}) on Google Finance`}
            >
              <div className="flex items-center justify-between gap-1 mb-1 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-1 h-3 rounded-xs shrink-0 ${
                      item.priceNum === null
                        ? 'bg-[#363C4E]'
                        : item.isUp
                        ? 'bg-[#089981]'
                        : 'bg-[#F23645]'
                    }`}
                  />
                  <span className="font-semibold text-[#B2B5BE] text-[10px] tracking-wider uppercase truncate group-hover:text-[#F0F3FA] transition-colors">
                    {item.name}
                  </span>
                </div>
                <ExternalLink className="w-2.5 h-2.5 text-[#787B86] group-hover:text-[#2962FF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-1 min-w-0">
                <span
                  className={`font-mono tabular-nums text-[11px] sm:text-xs font-bold truncate ${
                    item.value === 'Data unavailable' ? 'text-[#F59E0B] text-[10px]' : 'text-[#F0F3FA]'
                  }`}
                >
                  {item.value}
                </span>
                {item.value !== 'Data unavailable' && item.change !== 'N/A' && item.change !== '--' ? (
                  <span
                    className={`font-mono tabular-nums text-[10px] font-semibold flex items-center gap-0.5 shrink-0 ${
                      item.isUp ? 'text-[#089981]' : 'text-[#F23645]'
                    }`}
                  >
                    {item.isUp ? (
                      <ArrowUpRight className="w-2.5 h-2.5 shrink-0" />
                    ) : (
                      <ArrowDownRight className="w-2.5 h-2.5 shrink-0" />
                    )}
                    {item.change}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-[#787B86]">
                    {item.change === 'N/A' ? 'N/A' : '--'}
                  </span>
                )}
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
};
