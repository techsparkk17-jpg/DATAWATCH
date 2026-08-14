import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Key, 
  RefreshCw, 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Settings, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  PieChart, 
  Search,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Sparkles,
  Lock,
  Trash2
} from 'lucide-react';

interface Holding {
  id: string;
  symbol: string;
  name: string;
  assetClass: string;
  quantity: number;
  avgPrice: number;
  ltp: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercent: number;
  dayPnL: number;
  dayPnLPercent: number;
}

interface PortfolioData {
  success: boolean;
  broker: string;
  isDemo?: boolean;
  account: {
    clientId: string;
    cashBalance: number;
    totalInvestment: number;
    currentValue: number;
    totalPnL: number;
    totalPnLPercentage: number;
    dayPnL: number;
    dayPnLPercentage: number;
    lastSynced: string;
  };
  holdings: Holding[];
}

const SUPPORTED_BROKERS = [
  { id: 'zerodha', name: 'Zerodha Kite Connect', logo: '🟢', docUrl: 'https://kite.trade/docs/connect/v3/' },
  { id: 'angelone', name: 'Angel One SmartAPI', logo: '🔵', docUrl: 'https://smartapi.angelone.in/docs' },
  { id: 'upstox', name: 'Upstox Developer API v2', logo: '🟣', docUrl: 'https://upstox.com/developer/api-documentation/' },
  { id: 'dhan', name: 'Dhan HQ API', logo: '⚡', docUrl: 'https://dhanhq.co/docs/v2/' },
  { id: 'groww', name: 'Groww API', logo: '🌱', docUrl: 'https://groww.in/' },
  { id: 'ibkr', name: 'Interactive Brokers REST', logo: '🌐', docUrl: 'https://www.interactivebrokers.com/' },
  { id: 'custom', name: 'Custom REST Broker API', logo: '🔑', docUrl: '#' },
];

export const BrokerPortfolioView: React.FC = () => {
  const [brokerId, setBrokerId] = useState<string>('zerodha');
  const [clientCode, setClientCode] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');
  const [apiSecret, setApiSecret] = useState<string>('');
  const [accessToken, setAccessToken] = useState<string>('');
  
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Load saved credentials on mount
  useEffect(() => {
    const saved = localStorage.getItem('datawatch_broker_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setBrokerId(parsed.brokerId || 'zerodha');
        setClientCode(parsed.clientCode || '');
        setApiKey(parsed.apiKey || '');
        setApiSecret(parsed.apiSecret || '');
        setAccessToken(parsed.accessToken || '');
        setIsDemoMode(parsed.isDemoMode ?? false);
        setIsConfigured(true);
        fetchPortfolio(parsed);
        return;
      } catch (err) {
        console.error("Error reading saved broker credentials", err);
      }
    }

    // Default to loading demo portfolio if no saved credentials
    fetchPortfolio({ brokerId: 'zerodha', isDemo: true });
  }, []);

  const fetchPortfolio = async (configOverride?: any) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const payload = configOverride || {
        brokerId,
        clientCode,
        apiKey,
        apiSecret,
        accessToken,
        isDemo: isDemoMode
      };

      const res = await fetch('/api/broker/fetch-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data: PortfolioData = await res.json();
        setPortfolio(data);
      } else {
        setErrorMsg('Failed to connect to broker server endpoint.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error syncing portfolio data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    const config = {
      brokerId,
      clientCode,
      apiKey,
      apiSecret,
      accessToken,
      isDemoMode: false
    };
    localStorage.setItem('datawatch_broker_config', JSON.stringify(config));
    setIsDemoMode(false);
    setIsConfigured(true);
    setShowConfigModal(false);
    fetchPortfolio(config);
  };

  const handleLoadDemo = () => {
    const config = {
      brokerId: 'zerodha',
      clientCode: 'DEMO-CLIENT-888',
      apiKey: 'demo_api_key_sample',
      isDemoMode: true
    };
    localStorage.setItem('datawatch_broker_config', JSON.stringify(config));
    setIsDemoMode(true);
    setIsConfigured(true);
    setShowConfigModal(false);
    fetchPortfolio(config);
  };

  const handleDisconnect = () => {
    localStorage.removeItem('datawatch_broker_config');
    setApiKey('');
    setApiSecret('');
    setClientCode('');
    setAccessToken('');
    setIsConfigured(false);
    setIsDemoMode(true);
    fetchPortfolio({ brokerId: 'zerodha', isDemo: true });
  };

  const filteredHoldings = portfolio?.holdings?.filter(h => 
    h.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div id="broker-portfolio-container" className="w-full space-y-4">
      
      {/* Top Header & Connection Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-white">Live Broker Portfolio</h2>
              {portfolio?.isDemo ? (
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Demo Mode</span>
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Live API Synced</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Broker Account: <span className="text-slate-200 font-semibold">{portfolio?.broker || 'Not Connected'}</span>
              {portfolio?.account?.clientId && ` (${portfolio.account.clientId})`}
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => fetchPortfolio()}
            disabled={loading}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-400' : ''}`} />
            <span>Sync Now</span>
          </button>

          <button
            onClick={() => setShowConfigModal(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold border border-sky-400/30 transition-all shadow-md cursor-pointer whitespace-nowrap"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{isConfigured && !isDemoMode ? 'Manage API Key' : 'Connect Broker API'}</span>
          </button>

          {isConfigured && !isDemoMode && (
            <button
              onClick={handleDisconnect}
              title="Disconnect Broker Account"
              className="p-2 sm:p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

      {/* Main Portfolio Stat Cards */}
      {portfolio?.account && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Total Portfolio Value */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center text-slate-400 text-xs font-medium mb-1">
              <span>Current Portfolio Value</span>
              <Wallet className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-white">
                ₹{portfolio.account.currentValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Inv: <span className="font-mono text-slate-300">₹{portfolio.account.totalInvestment.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Total P&L */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center text-slate-400 text-xs font-medium mb-1">
              <span>Overall Returns (P&L)</span>
              {portfolio.account.totalPnL >= 0 ? (
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-rose-400" />
              )}
            </div>
            <div>
              <div className={`text-xl sm:text-2xl font-bold font-mono ${portfolio.account.totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {portfolio.account.totalPnL >= 0 ? '+' : ''}₹{portfolio.account.totalPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </div>
              <div className={`text-[11px] font-mono font-semibold mt-1 ${portfolio.account.totalPnLPercentage >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {portfolio.account.totalPnLPercentage >= 0 ? '+' : ''}{portfolio.account.totalPnLPercentage.toFixed(2)}% Overall
              </div>
            </div>
          </div>

          {/* Today's P&L */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center text-slate-400 text-xs font-medium mb-1">
              <span>Today's Change</span>
              <TrendingUp className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <div className={`text-xl sm:text-2xl font-bold font-mono ${portfolio.account.dayPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {portfolio.account.dayPnL >= 0 ? '+' : ''}₹{portfolio.account.dayPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </div>
              <div className={`text-[11px] font-mono font-semibold mt-1 ${portfolio.account.dayPnLPercentage >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {portfolio.account.dayPnLPercentage >= 0 ? '+' : ''}{portfolio.account.dayPnLPercentage.toFixed(2)}% Today
              </div>
            </div>
          </div>

          {/* Cash / Margin Available */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center text-slate-400 text-xs font-medium mb-1">
              <span>Available Cash / Margin</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
                ₹{portfolio.account.cashBalance.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Ready to deploy
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Holdings List Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl">
        
        {/* Table Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>Stock Holdings ({filteredHoldings.length})</span>
            </h3>
            <p className="text-xs text-slate-400">Live positions & execution prices from connected broker</p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter holdings by symbol..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>
        </div>

        {/* Holdings Table */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[640px] text-left text-xs text-slate-200">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Instrument</th>
                <th className="py-2.5 px-3 text-right">Qty</th>
                <th className="py-2.5 px-3 text-right">Avg. Price</th>
                <th className="py-2.5 px-3 text-right">LTP</th>
                <th className="py-2.5 px-3 text-right">Current Value</th>
                <th className="py-2.5 px-3 text-right">Total P&L</th>
                <th className="py-2.5 px-3 text-right">Day P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredHoldings.map((h) => (
                <tr key={h.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex flex-col">
                      <span className="font-bold text-white font-mono text-sm">{h.symbol}</span>
                      <span className="text-[10px] text-slate-400">{h.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-medium">{h.quantity}</td>
                  <td className="py-3 px-3 text-right font-mono">₹{h.avgPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-white">₹{h.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-slate-100">
                    ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    <div className="flex flex-col items-end">
                      <span className={`font-bold ${h.totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {h.totalPnL >= 0 ? '+' : ''}₹{h.totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                      <span className={`text-[10px] font-semibold ${h.totalPnLPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {h.totalPnLPercent >= 0 ? '+' : ''}{h.totalPnLPercent.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    <div className="flex flex-col items-end">
                      <span className={`font-bold ${h.dayPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {h.dayPnL >= 0 ? '+' : ''}₹{h.dayPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                      <span className={`text-[10px] ${h.dayPnLPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {h.dayPnLPercent >= 0 ? '+' : ''}{h.dayPnLPercent.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredHoldings.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    No holdings match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* API Key Configuration Modal / Drawer */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 relative">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-400" />
                  <span>Connect Broker API Key</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Connect your broker account securely to sync live portfolio holdings
                </p>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/60"
              >
                ✕
              </button>
            </div>

            {/* Select Broker */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Select Broker Platform</label>
              <div className="grid grid-cols-2 gap-2">
                {SUPPORTED_BROKERS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBrokerId(b.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-left ${
                      brokerId === b.id 
                        ? 'bg-sky-500/10 border-sky-400 text-sky-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{b.logo}</span>
                    <span className="truncate">{b.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSaveConnection} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300">Client Code / User ID</label>
                <input
                  type="text"
                  placeholder="e.g. ZD10294 or Client ID"
                  value={clientCode}
                  onChange={(e) => setClientCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Broker API Key</label>
                <input
                  type="password"
                  placeholder="Paste your API key generated from broker developer portal"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">API Secret / Access Token (Optional)</label>
                <input
                  type="password"
                  placeholder="Paste API Secret or Session Token"
                  value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1"
                />
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 space-y-1">
                <div className="flex items-center gap-1.5 text-sky-400 font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Security & Privacy First</span>
                </div>
                <p>
                  Your broker keys are proxied securely through backend API routes and never saved in readable plain text.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs py-2.5 rounded-xl border border-sky-400/30 transition-colors shadow-lg cursor-pointer"
                >
                  Connect & Sync Portfolio
                </button>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-3 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Test Demo</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
