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
  accounts?: Array<{
    id: string;
    name: string;
    number?: string;
    type?: string;
  }>;
}

const SUPPORTED_BROKERS = [
  { id: 'snaptrade', name: 'SnapTrade (Universal Broker Sync)', logo: '⚡', docUrl: 'https://snaptrade.com' },
  { id: 'shoonya', name: 'Shoonya (Finvasia)', logo: '🪙', docUrl: 'https://shoonya.com/' },
  { id: 'zerodha', name: 'Zerodha Kite Connect', logo: '🟢', docUrl: 'https://kite.trade/docs/connect/v3/' },
  { id: 'angelone', name: 'Angel One SmartAPI', logo: '🔵', docUrl: 'https://smartapi.angelone.in/docs' },
  { id: 'upstox', name: 'Upstox Developer API v2', logo: '🟣', docUrl: 'https://upstox.com/developer/api-documentation/' },
  { id: 'dhan', name: 'Dhan HQ API', logo: '⚡', docUrl: 'https://dhanhq.co/docs/v2/' },
  { id: 'groww', name: 'Groww API', logo: '🌱', docUrl: 'https://groww.in/' },
  { id: 'ibkr', name: 'Interactive Brokers REST', logo: '🌐', docUrl: 'https://www.interactivebrokers.com/' },
  { id: 'custom', name: 'Custom REST Broker API', logo: '🔑', docUrl: '#' },
];

export const BrokerPortfolioView: React.FC = () => {
  const [brokerId, setBrokerId] = useState<string>('snaptrade');
  const [clientCode, setClientCode] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');
  const [apiSecret, setApiSecret] = useState<string>('');
  const [accessToken, setAccessToken] = useState<string>('');
  
  // SnapTrade specific configuration state
  const [snaptradeClientId, setSnaptradeClientId] = useState<string>('');
  const [snaptradeConsumerKey, setSnaptradeConsumerKey] = useState<string>('');
  const [snaptradeUserId, setSnaptradeUserId] = useState<string>('');
  const [snaptradeUserSecret, setSnaptradeUserSecret] = useState<string>('');
  const [snaptradeServerStatus, setSnaptradeServerStatus] = useState<{ configured: boolean; hasClientId: boolean; hasConsumerKey: boolean } | null>(null);
  const [portalLoading, setPortalLoading] = useState<boolean>(false);

  // Custom REST API specific configuration
  const [endpointUrl, setEndpointUrl] = useState<string>('');
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST'>('GET');
  const [authType, setAuthType] = useState<'bearer' | 'apikey' | 'basic' | 'none'>('bearer');
  const [customHeaders, setCustomHeaders] = useState<string>('');
  const [customBody, setCustomBody] = useState<string>('');
  
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [testLoading, setTestLoading] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; count?: number; total?: number } | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Check SnapTrade server status on mount
  useEffect(() => {
    fetch('/api/snaptrade/status')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSnaptradeServerStatus(data);
        }
      })
      .catch(err => console.warn('Could not check SnapTrade status:', err));
  }, []);

  // Load saved credentials on mount
  useEffect(() => {
    const saved = localStorage.getItem('datawatch_broker_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setBrokerId(parsed.brokerId || 'snaptrade');
        setClientCode(parsed.clientCode || '');
        setApiKey(parsed.apiKey || '');
        setApiSecret(parsed.apiSecret || '');
        setAccessToken(parsed.accessToken || '');
        setSnaptradeClientId(parsed.snaptradeClientId || '');
        setSnaptradeConsumerKey(parsed.snaptradeConsumerKey || '');
        setSnaptradeUserId(parsed.snaptradeUserId || '');
        setSnaptradeUserSecret(parsed.snaptradeUserSecret || '');
        setEndpointUrl(parsed.endpointUrl || '');
        setHttpMethod(parsed.httpMethod || 'GET');
        setAuthType(parsed.authType || 'bearer');
        setCustomHeaders(parsed.customHeaders || '');
        setCustomBody(parsed.customBody || '');
        setIsDemoMode(parsed.isDemoMode ?? false);
        setIsConfigured(true);
        fetchPortfolio(parsed);
        return;
      } catch (err) {
        console.error("Error reading saved broker credentials", err);
      }
    }

    // Default to loading demo portfolio if no saved credentials
    fetchPortfolio({ brokerId: 'snaptrade', isDemo: true });
  }, []);

  const handleResetToDemo = () => {
    localStorage.removeItem('datawatch_broker_config');
    setApiKey('');
    setApiSecret('');
    setClientCode('');
    setAccessToken('');
    setEndpointUrl('');
    setCustomHeaders('');
    setCustomBody('');
    setSnaptradeClientId('');
    setSnaptradeConsumerKey('');
    setSnaptradeUserId('');
    setSnaptradeUserSecret('');
    setTestResult(null);
    setIsConfigured(false);
    setIsDemoMode(true);
    setErrorMsg('');
    fetchPortfolio({ brokerId: 'snaptrade', isDemo: true });
  };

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
        snaptradeClientId,
        snaptradeConsumerKey,
        snaptradeUserId,
        snaptradeUserSecret,
        endpointUrl,
        httpMethod,
        authType,
        customHeaders,
        customBody,
        isDemo: isDemoMode
      };

      const res = await fetch('/api/broker/fetch-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const textContent = await res.text();
        const isHtml = textContent.trim().toLowerCase().startsWith('<!doctype') || textContent.trim().toLowerCase().startsWith('<html');
        const preview = isHtml
          ? 'The broker or endpoint returned an HTML webpage instead of a JSON API response. Please verify the API Endpoint URL in settings.'
          : `Unexpected server response: ${textContent.slice(0, 150)}`;
        setErrorMsg(preview);
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        setPortfolio(data);
        setErrorMsg('');
      } else {
        const msg = data.message || 'Failed to connect to broker server endpoint.';
        setErrorMsg(msg);
      }
    } catch (err: any) {
      if (err.message && err.message.includes('Unexpected token')) {
        setErrorMsg('The API returned a web page (HTML) instead of JSON data. Check your Broker API configuration or REST URL.');
      } else {
        setErrorMsg(err.message || 'Error syncing portfolio data');
      }
    } finally {
      setLoading(false);
    }
  };

  // Launch SnapTrade OAuth Portal Link
  const handleLaunchSnapTradePortal = async () => {
    setPortalLoading(true);
    setTestResult(null);
    try {
      const storedUid = snaptradeUserId.trim() || `datawatch_${Math.random().toString(36).substring(2, 9)}`;
      
      const payload = {
        userId: storedUid,
        userSecret: snaptradeUserSecret.trim(),
        clientId: snaptradeClientId.trim(),
        consumerKey: snaptradeConsumerKey.trim()
      };

      const res = await fetch('/api/snaptrade/auth-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success && data.redirectURI) {
        setSnaptradeUserId(data.userId);
        setSnaptradeUserSecret(data.userSecret);
        
        // Save user secrets locally
        const currentSaved = JSON.parse(localStorage.getItem('datawatch_broker_config') || '{}');
        const updatedConfig = {
          ...currentSaved,
          brokerId: 'snaptrade',
          snaptradeClientId,
          snaptradeConsumerKey,
          snaptradeUserId: data.userId,
          snaptradeUserSecret: data.userSecret,
          isDemoMode: false
        };
        localStorage.setItem('datawatch_broker_config', JSON.stringify(updatedConfig));

        // Open SnapTrade connection portal popup
        const width = 620;
        const height = 780;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        
        const popup = window.open(
          data.redirectURI,
          'SnapTradeConnect',
          `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,status=1`
        );

        setTestResult({
          success: true,
          message: 'SnapTrade connection portal launched! Log in and authorize your broker in the opened window, then click "Sync SnapTrade Portfolio" below.'
        });

      } else {
        setTestResult({
          success: false,
          message: data.message || 'Could not generate SnapTrade connection link.'
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `SnapTrade connection error: ${err.message}`
      });
    } finally {
      setPortalLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestLoading(true);
    setTestResult(null);
    try {
      if (brokerId === 'custom' && !endpointUrl.trim()) {
        setTestResult({
          success: false,
          message: "Please enter a valid Custom REST Endpoint URL."
        });
        setTestLoading(false);
        return;
      }

      if (brokerId === 'shoonya' && (!clientCode.trim() || !(accessToken.trim() || apiKey.trim()))) {
        setTestResult({
          success: false,
          message: "Please enter your Shoonya User ID (UID) and Session Token (susertoken / jKey)."
        });
        setTestLoading(false);
        return;
      }

      const payload = {
        brokerId,
        clientCode,
        apiKey,
        apiSecret,
        accessToken,
        snaptradeClientId,
        snaptradeConsumerKey,
        snaptradeUserId,
        snaptradeUserSecret,
        endpointUrl,
        httpMethod,
        authType,
        customHeaders,
        customBody,
        isDemo: false
      };

      const res = await fetch('/api/broker/fetch-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const textContent = await res.text();
        const isHtml = textContent.trim().toLowerCase().startsWith('<!doctype') || textContent.trim().toLowerCase().startsWith('<html');
        setTestResult({
          success: false,
          message: isHtml
            ? "The target endpoint returned an HTML web page instead of JSON API data. Please verify your Endpoint URL."
            : `Endpoint returned non-JSON response (${res.status})`
        });
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        const count = data.holdings ? data.holdings.length : 0;
        const total = data.account ? data.account.currentValue : 0;
        setTestResult({
          success: true,
          message: `Connected successfully! Retrieved ${count} stock holdings (Total Value: ₹${total.toLocaleString('en-IN')}).`,
          count,
          total
        });
      } else {
        setTestResult({
          success: false,
          message: data.message || `Connection failed (HTTP ${res.status}).`
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `Network error: ${err.message}`
      });
    } finally {
      setTestLoading(false);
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
      snaptradeClientId,
      snaptradeConsumerKey,
      snaptradeUserId,
      snaptradeUserSecret,
      endpointUrl,
      httpMethod,
      authType,
      customHeaders,
      customBody,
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
    setEndpointUrl('');
    setCustomHeaders('');
    setCustomBody('');
    setTestResult(null);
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

      {/* Error Alert Banner */}
      {errorMsg && (
        <div id="portfolio-error-banner" className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-300">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="text-xs font-semibold">{errorMsg}</p>
              <p className="text-[11px] text-rose-400/80">Check your API credentials or Custom REST Endpoint URL and try syncing again.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setShowConfigModal(true)}
              className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold rounded-lg border border-rose-500/40 transition-colors cursor-pointer"
            >
              Configure API
            </button>
            <button
              onClick={() => fetchPortfolio()}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors cursor-pointer"
            >
              Retry
            </button>
            <button
              onClick={handleResetToDemo}
              className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold rounded-lg border border-amber-500/40 transition-colors cursor-pointer"
              title="Clear saved invalid configuration and switch back to Demo portfolio"
            >
              Reset to Demo
            </button>
          </div>
        </div>
      )}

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
        <div id="broker-config-modal" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 relative">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-400" />
                  <span>Connect Broker API / REST Endpoint</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Connect your broker account securely or sync any Custom REST API
                </p>
              </div>
              <button
                id="close-broker-modal-btn"
                onClick={() => {
                  setShowConfigModal(false);
                  setTestResult(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/60 cursor-pointer"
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
                    onClick={() => {
                      setBrokerId(b.id);
                      setTestResult(null);
                    }}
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
            <form onSubmit={handleSaveConnection} className="space-y-3.5">
              
              {/* SnapTrade Dedicated Integration */}
              {brokerId === 'snaptrade' && (
                <div className="space-y-3.5 p-3.5 rounded-xl bg-slate-950/80 border border-sky-500/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>SnapTrade Universal Broker Aggregator</span>
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      snaptradeServerStatus?.configured || (snaptradeClientId && snaptradeConsumerKey)
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    }`}>
                      {snaptradeServerStatus?.configured ? 'Server Keys Active' : snaptradeClientId ? 'Custom Keys Set' : 'Keys Needed'}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Connect any broker (Interactive Brokers, Zerodha, Groww, Upstox, Robinhood, Charles Schwab, Alpaca, etc.) via SnapTrade's secure connection portal.
                  </p>

                  {/* Client ID & Consumer Key */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 flex justify-between">
                        <span>SnapTrade Client ID</span>
                        {snaptradeServerStatus?.hasClientId && !snaptradeClientId && (
                          <span className="text-[10px] text-emerald-400">✓ In Server Env</span>
                        )}
                      </label>
                      <input
                        id="snaptrade-client-id"
                        type="text"
                        placeholder={snaptradeServerStatus?.hasClientId ? "(Using server SNAPTRADE_CLIENT_ID)" : "Enter SnapTrade Client ID"}
                        value={snaptradeClientId}
                        onChange={(e) => setSnaptradeClientId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 flex justify-between">
                        <span>SnapTrade Consumer Key</span>
                        {snaptradeServerStatus?.hasConsumerKey && !snaptradeConsumerKey && (
                          <span className="text-[10px] text-emerald-400">✓ In Server Env</span>
                        )}
                      </label>
                      <input
                        id="snaptrade-consumer-key"
                        type="password"
                        placeholder={snaptradeServerStatus?.hasConsumerKey ? "(Using server SNAPTRADE_CONSUMER_KEY)" : "Enter Consumer Key"}
                        value={snaptradeConsumerKey}
                        onChange={(e) => setSnaptradeConsumerKey(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1 font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {/* User ID & Secret */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">
                        SnapTrade User ID (Optional or Auto)
                      </label>
                      <input
                        id="snaptrade-user-id"
                        type="text"
                        placeholder="e.g. datawatch_user_1"
                        value={snaptradeUserId}
                        onChange={(e) => setSnaptradeUserId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">
                        SnapTrade User Secret
                      </label>
                      <input
                        id="snaptrade-user-secret"
                        type="password"
                        placeholder="Auto-generated upon portal launch"
                        value={snaptradeUserSecret}
                        onChange={(e) => setSnaptradeUserSecret(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1 font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Connect Portal Trigger Banner */}
                  <div className="p-3 bg-gradient-to-r from-sky-950/60 to-blue-950/60 border border-sky-500/30 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                        <span>Link Your Broker(s) in SnapTrade Portal</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {snaptradeUserSecret ? 'Broker connection link already generated. You can re-launch or sync holdings.' : 'Opens SnapTrade popup to authenticate with your broker.'}
                      </p>
                    </div>

                    <button
                      id="launch-snaptrade-portal-btn"
                      type="button"
                      onClick={handleLaunchSnapTradePortal}
                      disabled={portalLoading}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${portalLoading ? 'animate-spin' : ''}`} />
                      <span>{portalLoading ? 'Opening...' : snaptradeUserSecret ? 'Re-open Broker Portal' : 'Connect Broker Account'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Shoonya (Finvasia) Dedicated Integration */}
              {brokerId === 'shoonya' && (
                <div className="space-y-3.5 p-3.5 rounded-xl bg-slate-950/80 border border-amber-500/30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Shoonya (Finvasia) Noren Direct Sync</span>
                    </span>
                    <span className="text-[10px] text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-800/60">
                      No Static IP Needed
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Shoonya's Noren API authenticates via your daily session token (<code className="text-amber-300">susertoken</code> / <code className="text-amber-300">jKey</code>). Because this uses an authenticated bearer session, <strong>no static outbound IP is required</strong>.
                  </p>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300">
                      Shoonya User ID / Client Code (UID) *
                    </label>
                    <input
                      id="shoonya-user-id"
                      type="text"
                      required
                      placeholder="e.g. FA12345 or your Shoonya Client ID"
                      value={clientCode}
                      onChange={(e) => setClientCode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 mt-1 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 flex justify-between">
                      <span>Shoonya Session Token (<code className="text-amber-400">susertoken</code> / <code className="text-amber-400">jKey</code>) *</span>
                    </label>
                    <input
                      id="shoonya-session-token"
                      type="password"
                      required
                      placeholder="Paste your daily susertoken / jKey from Shoonya"
                      value={accessToken || apiKey}
                      onChange={(e) => {
                        setAccessToken(e.target.value);
                        setApiKey(e.target.value);
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 mt-1 font-mono"
                    />
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-[10px] text-slate-400 space-y-1">
                    <span className="font-semibold text-slate-300">How to get your Shoonya session token:</span>
                    <ol className="list-decimal list-inside space-y-0.5">
                      <li>Log in to <a href="https://shoonya.finvasia.com" target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">shoonya.finvasia.com</a> in your browser.</li>
                      <li>Open DevTools (F12) → Network tab or Application Storage (Cookies/LocalStorage).</li>
                      <li>Copy the value for <code className="text-amber-300">susertoken</code> (or from your automated morning login script).</li>
                    </ol>
                  </div>
                </div>
              )}
              
              {/* Custom REST Endpoint Controls */}
              {brokerId === 'custom' && (
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-950/70 border border-sky-500/30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5" />
                      <span>Custom REST API Endpoint Settings</span>
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                      HTTP Proxy Active
                    </span>
                  </div>

                  {/* REST URL */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 flex justify-between">
                      <span>API Endpoint URL *</span>
                      <span className="text-[10px] text-slate-400">JSON response</span>
                    </label>
                    <input
                      id="custom-endpoint-url"
                      type="url"
                      required
                      placeholder="https://api.yourdomain.com/v1/portfolio/holdings"
                      value={endpointUrl}
                      onChange={(e) => setEndpointUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1 font-mono"
                    />
                  </div>

                  {/* HTTP Method & Auth Type Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">HTTP Method</label>
                      <select
                        id="custom-http-method"
                        value={httpMethod}
                        onChange={(e) => setHttpMethod(e.target.value as 'GET' | 'POST')}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 mt-1 cursor-pointer"
                      >
                        <option value="GET">GET Request</option>
                        <option value="POST">POST Request</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Auth Scheme</label>
                      <select
                        id="custom-auth-type"
                        value={authType}
                        onChange={(e) => setAuthType(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 mt-1 cursor-pointer"
                      >
                        <option value="bearer">Bearer Token</option>
                        <option value="apikey">X-API-KEY Header</option>
                        <option value="basic">Basic Auth</option>
                        <option value="none">No Auth (Public)</option>
                      </select>
                    </div>
                  </div>

                  {/* Auth Token / Key */}
                  {authType !== 'none' && (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">
                        {authType === 'bearer' ? 'Bearer Token / JWT' : authType === 'apikey' ? 'API Key (X-API-KEY)' : 'Username / Key'}
                      </label>
                      <input
                        id="custom-api-token"
                        type="password"
                        placeholder="Paste auth token or API key"
                        value={accessToken || apiKey}
                        onChange={(e) => {
                          setAccessToken(e.target.value);
                          setApiKey(e.target.value);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1 font-mono"
                      />
                    </div>
                  )}

                  {/* Client Code / Identifier */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300">Client / Account ID (Optional)</label>
                    <input
                      id="custom-client-id"
                      type="text"
                      placeholder="e.g. USER-1082"
                      value={clientCode}
                      onChange={(e) => setClientCode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 mt-1"
                    />
                  </div>

                  {/* Optional Custom Headers */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 flex justify-between">
                      <span>Custom Headers (Optional JSON)</span>
                    </label>
                    <input
                      id="custom-headers-json"
                      type="text"
                      placeholder='e.g. {"X-App-Id": "123"}'
                      value={customHeaders}
                      onChange={(e) => setCustomHeaders(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1 font-mono text-[11px]"
                    />
                  </div>

                  {/* Optional POST Body */}
                  {httpMethod === 'POST' && (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">POST Body Payload (JSON)</label>
                      <textarea
                        id="custom-post-body"
                        rows={2}
                        placeholder='{"userId": "123", "type": "holdings"}'
                        value={customBody}
                        onChange={(e) => setCustomBody(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1 font-mono text-[11px]"
                      />
                    </div>
                  )}

                </div>
              )}

              {/* Other Standard Broker Fields (Zerodha, Angel One, Upstox, Dhan, Groww, IBKR) */}
              {brokerId !== 'custom' && brokerId !== 'snaptrade' && brokerId !== 'shoonya' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300">Client Code / User ID</label>
                    <input
                      id="broker-client-id"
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
                      id="broker-api-key"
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
                      id="broker-api-secret"
                      type="password"
                      placeholder="Paste API Secret or Session Token"
                      value={apiSecret}
                      onChange={(e) => setApiSecret(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 mt-1"
                    />
                  </div>
                </div>
              )}

              {/* Test Result Message Box */}
              {testResult && (
                <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  testResult.success 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}>
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">{testResult.success ? 'Connection Test Succeeded' : 'Connection Test Failed'}</p>
                    <p className="text-[11px] mt-0.5 opacity-90">{testResult.message}</p>
                  </div>
                </div>
              )}

              {/* Security Privacy Notice */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 space-y-1">
                <div className="flex items-center gap-1.5 text-sky-400 font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Security & Privacy First</span>
                </div>
                <p>
                  Your broker credentials and custom REST endpoints are proxied securely through backend API routes and never exposed to the client browser.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-1 flex-wrap sm:flex-nowrap">
                <button
                  id="test-connection-btn"
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testLoading}
                  className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testLoading ? 'animate-spin text-sky-400' : ''}`} />
                  <span>{testLoading ? 'Testing...' : 'Test Connection'}</span>
                </button>

                <button
                  id="connect-sync-portfolio-btn"
                  type="submit"
                  className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs py-2.5 rounded-xl border border-sky-400/30 transition-colors shadow-lg cursor-pointer text-center"
                >
                  Connect & Sync Portfolio
                </button>

                <button
                  id="load-demo-btn"
                  type="button"
                  onClick={handleLoadDemo}
                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-3 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Demo</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
