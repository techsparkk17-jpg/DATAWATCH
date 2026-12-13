import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  MessageSquare, 
  ExternalLink, 
  RefreshCw, 
  Search, 
  Clock, 
  Newspaper, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';

export type NewsSource = 'moneycontrol' | 'google' | 'bloomberg';

export interface NewsArticle {
  id: string;
  symbol: string;
  stockName: string;
  headline: string;
  summary: string;
  link: string;
  category: string;
  pubDate: string;
  timeAgo: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  buzzScore: number;
  mentionVolume: string;
}

export const StockBuzzView: React.FC = () => {
  // Active News Source Menu Tab
  const [activeSource, setActiveSource] = useState<NewsSource>('moneycontrol');

  // Articles & Loading State
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Source options configuration
  const sourceOptions = [
    {
      id: 'moneycontrol' as NewsSource,
      name: 'Moneycontrol',
      badge: 'Live Feed',
      icon: '🪙',
      tagline: 'Top Indian Market Stories, Earnings & Corporate Announcements',
    },
    {
      id: 'google' as NewsSource,
      name: 'Google Finance',
      badge: 'Indian & Global',
      icon: '🌐',
      tagline: 'Broad Financial Headlines & Trending Market News',
    },
    {
      id: 'bloomberg' as NewsSource,
      name: 'Bloomberg',
      badge: 'Macro & Global',
      icon: '📈',
      tagline: 'Global Equities, Central Banks, Commodities & Forex',
    }
  ];

  // Fetch news based on selected source
  const fetchNews = useCallback(async (source: NewsSource) => {
    setIsLoading(true);
    setErrorMessage(null);

    let endpoint = '/api/news/moneycontrol';
    if (source === 'google') endpoint = '/api/news/google-finance';
    if (source === 'bloomberg') endpoint = '/api/news/bloomberg';

    try {
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.items)) {
        setArticles(data.items);
        setLastSyncTime(data.updatedAt || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      } else {
        throw new Error(data.message || 'No articles returned');
      }
    } catch (err: any) {
      console.warn(`Failed to fetch news from ${source}:`, err);
      setErrorMessage(`Unable to load live news feed. Please try refreshing.`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount or source change
  useEffect(() => {
    setSelectedCategory('All');
    setSearchQuery('');
    fetchNews(activeSource);
  }, [activeSource, fetchNews]);

  // Derived available categories for the current feed
  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    cats.add('All');
    articles.forEach((a) => {
      if (a.category) cats.add(a.category);
    });
    return Array.from(cats);
  }, [articles]);

  // Filtered Articles
  const filteredArticles = useMemo(() => {
    return articles.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesHeadline = item.headline.toLowerCase().includes(q);
        const matchesSummary = item.summary.toLowerCase().includes(q);
        const matchesCategory = item.category.toLowerCase().includes(q);
        return matchesHeadline || matchesSummary || matchesCategory;
      }
      return true;
    });
  }, [articles, selectedCategory, searchQuery]);

  return (
    <div id="stock-buzz-container" className="w-full space-y-4">

      {/* TOP HEADER & SOURCE MENU SELECTOR */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl space-y-4">
        
        {/* Banner Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>Stock Buzz & Market News</span>
                </h2>
                <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-indigo-400" />
                  <span>Real-time Financial Desk</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Select your preferred news desk to monitor breaking developments, corporate filings, and market stories.
              </p>
            </div>
          </div>

          {/* Sync Time & Refresh */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            {lastSyncTime && (
              <span className="text-[10px] text-slate-400 font-mono bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>Synced: <strong className="text-sky-300">{lastSyncTime}</strong></span>
              </span>
            )}
            <button
              onClick={() => fetchNews(activeSource)}
              disabled={isLoading}
              className="p-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition-all cursor-pointer flex items-center gap-1.5 text-xs disabled:opacity-50"
              title="Refresh Current News Feed"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="text-[11px] font-medium">{isLoading ? 'Syncing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* SUB-MENU TABS: Moneycontrol | Google Finance | Bloomberg */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Select News Source
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {sourceOptions.map((src) => {
              const isSelected = activeSource === src.id;
              return (
                <button
                  key={src.id}
                  onClick={() => setActiveSource(src.id)}
                  className={`p-3 rounded-xl border transition-all text-left flex items-start justify-between gap-2.5 cursor-pointer shadow-sm ${
                    isSelected
                      ? 'bg-slate-800/90 border-sky-500 ring-1 ring-sky-500/40'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{src.icon}</span>
                      <span className={`text-xs sm:text-sm font-bold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                        {src.name}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1">
                      {src.tagline}
                    </p>
                  </div>

                  <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full shrink-0 border ${
                    isSelected
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {src.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-3.5 backdrop-blur-md shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search ${activeSource === 'moneycontrol' ? 'Moneycontrol' : activeSource === 'google' ? 'Google Finance' : 'Bloomberg'} stories by keyword...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs pl-8 pr-3 py-2 rounded-xl focus:outline-none focus:border-sky-500 placeholder:text-slate-600 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

        </div>

        {/* Category Pills */}
        {availableCategories.length > 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-800/60">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Category:
            </span>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                  selectedCategory === cat
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ERROR NOTICE */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => fetchNews(activeSource)}
            className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 rounded-lg font-semibold text-[11px] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
          <div className="text-center">
            <p className="text-sm font-bold text-white">
              Loading Real-Time {activeSource === 'moneycontrol' ? 'Moneycontrol' : activeSource === 'google' ? 'Google Finance' : 'Bloomberg'} Stories...
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Fetching latest market stories and financial reports
            </p>
          </div>
        </div>
      )}

      {/* EMPTY RESULTS STATE */}
      {!isLoading && filteredArticles.length === 0 && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <Newspaper className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">No matching news stories found</p>
          <p className="text-xs text-slate-500">
            Try adjusting your search query or switching category.
          </p>
        </div>
      )}

      {/* CLEAN ARTICLES LIST FEED */}
      {!isLoading && filteredArticles.length > 0 && (
        <div className="space-y-3">
          {filteredArticles.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 backdrop-blur-md transition-all shadow-lg space-y-3 group"
            >
              {/* Card Header: Category & Time */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[11px] font-semibold text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-md border border-sky-500/20">
                    {item.category}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    • {item.timeAgo}
                  </span>
                </div>

                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white text-slate-400 hover:text-sky-300 text-xs transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>Read on {activeSource === 'moneycontrol' ? 'Moneycontrol' : activeSource === 'google' ? 'Google News' : 'Bloomberg'}</span>
                    <ExternalLink className="w-3 h-3 text-sky-400" />
                  </a>
                )}
              </div>

              {/* Headline */}
              <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-sky-300 transition-colors leading-snug">
                <a
                  href={item.link || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {item.headline}
                </a>
              </h3>

              {/* Summary Snippet */}
              {item.summary && (
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                  {item.summary}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
