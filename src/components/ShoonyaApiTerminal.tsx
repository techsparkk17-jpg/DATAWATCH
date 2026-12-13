import React, { useState, useEffect } from 'react';
import { 
  KeyRound, 
  ShieldCheck, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Wallet, 
  ExternalLink, 
  LogOut, 
  HelpCircle, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Search,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

export interface HoldingItem {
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

export interface AccountSummary {
  clientId: string;
  traderName?: string;
  email?: string;
  cashBalance: number;
  totalInvestment: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercentage: number;
  dayPnL: number;
  dayPnLPercentage: number;
  lastSynced: string;
}

const STORAGE_KEY = 'datawatch_shoonya_credentials';

export const ShoonyaApiTerminal: React.FC = () => {
  // Input credentials
  const [userId, setUserId] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');
  const [totpSecret, setTotpSecret] = useState<string>('');
  const [vendorCode, setVendorCode] = useState<string>('');
  const [rememberCredentials, setRememberCredentials] = useState<boolean>(true);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [showHelpGuide, setShowHelpGuide] = useState<boolean>(false);

  // Connection & Data State
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Portfolio Data
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [holdings, setHoldings] = useState<HoldingItem[]>([]);
  const [holdingsSearch, setHoldingsSearch] = useState<string>('');

  // Load saved credentials on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.userId) setUserId(parsed.userId);
        if (parsed.apiKey) setApiKey(parsed.apiKey);
        if (parsed.totpSecret) setTotpSecret(parsed.totpSecret);
        if (parsed.password) setPassword(parsed.password);
        if (parsed.vendorCode) setVendorCode(parsed.vendorCode);
      }
    } catch (e) {
      console.warn('Failed to parse saved Shoonya credentials:', e);
    }
  }, []);

  // Connect & Sync with Shoonya API
  const handleConnect = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userId.trim()) {
      setErrorMsg('Please enter your Shoonya User ID (Client Code).');
      return;
    }
    if (!apiKey.trim()) {
      setErrorMsg('Please enter your Shoonya API Key.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your Shoonya Password.');
      return;
    }
    if (!totpSecret.trim()) {
      setErrorMsg('Please enter your TOTP code or TOTP Secret Key.');
      return;
    }

    setIsConnecting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/broker/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brokerId: 'shoonya',
          shoonyaUserId: userId.trim(),
          shoonyaPassword: password.trim(),
          shoonyaApiKey: apiKey.trim(),
          shoonyaTotpSecret: totpSecret.trim(),
          shoonyaVendorCode: vendorCode.trim() || undefined
        })
      });

      const resText = await response.text();
      let data: any;
      try {
        data = JSON.parse(resText);
      } catch {
        throw new Error(resText.trim() || `Server returned HTTP ${response.status} error.`);
      }

      if (!response.ok || !data.account) {
        throw new Error(data.message || 'Shoonya API connection failed. Please check credentials.');
      }

      setAccount(data.account);
      setHoldings(data.holdings || []);
      setIsConnected(true);
      setSuccessMsg(`Successfully authenticated as ${data.account.traderName || userId}!`);

      // Save credentials if selected
      if (rememberCredentials) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          userId: userId.trim(),
          apiKey: apiKey.trim(),
          totpSecret: totpSecret.trim(),
          password: password.trim(),
          vendorCode: vendorCode.trim()
        }));
      }
    } catch (err: any) {
      console.error('Shoonya API sync failed:', err);
      setErrorMsg(err.message || 'Failed to connect to Shoonya API. Ensure your User ID, Password, API Key, and TOTP are valid.');
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect
  const handleDisconnect = () => {
    setIsConnected(false);
    setAccount(null);
    setHoldings([]);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  // Clear Saved Credentials
  const handleClearCredentials = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUserId('');
    setPassword('');
    setApiKey('');
    setTotpSecret('');
    setVendorCode('');
    handleDisconnect();
  };

  // Filtered Holdings
  const filteredHoldings = holdings.filter((h) => {
    if (!holdingsSearch.trim()) return true;
    const q = holdingsSearch.toLowerCase().trim();
    return h.symbol.toLowerCase().includes(q) || h.name.toLowerCase().includes(q);
  });

  return (
    <div id="shoonya-api-terminal" className="w-full space-y-4">

      {/* TOP STATUS BANNER */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl shrink-0">
            🪙
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Shoonya (Finvasia) Live API Terminal</span>
              </h2>
              {isConnected ? (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-mono font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>CONNECTED ({account?.clientId})</span>
                </span>
              ) : (
                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-mono font-semibold flex items-center gap-1">
                  <KeyRound className="w-3 h-3 text-amber-400" />
                  <span>DIRECT REST API</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Sync your live holdings, cash margin, and profit/loss directly using your Shoonya API Key with zero iframe restrictions.
            </p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isConnected ? (
            <>
              <button
                onClick={() => handleConnect()}
                disabled={isConnecting}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${isConnecting ? 'animate-spin' : ''}`} />
                <span>{isConnecting ? 'Syncing...' : 'Refresh Portfolio'}</span>
              </button>
              <button
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/30 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowHelpGuide(!showHelpGuide)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>{showHelpGuide ? 'Hide Guide' : 'How to get API Key'}</span>
            </button>
          )}
        </div>
      </div>

      {/* QUICK HELP GUIDE ACCORDION */}
      {showHelpGuide && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 text-xs text-slate-300 animate-fadeIn">
          <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-slate-800">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>How to Obtain Your Shoonya API Key from Finvasia Prism</span>
          </div>

          <ol className="list-decimal list-inside space-y-2 text-slate-300 leading-relaxed">
            <li>
              Log in to the <a href="https://prism.finvasia.com/" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline font-semibold">Finvasia Prism Portal (prism.finvasia.com)</a> with your client ID.
            </li>
            <li>
              Navigate to <strong>API Key Generation</strong> / <strong>Noren API Access</strong> in the dashboard sidebar.
            </li>
            <li>
              Click <strong>Generate New API Key</strong>. Copy the alphanumeric key string and paste it into the <strong>API Key</strong> field below.
            </li>
            <li>
              For <strong>TOTP Secret Key</strong>: When enabling TOTP in Google Authenticator or Microsoft Authenticator, copy the Base32 setup key (or simply enter your current 6-digit authenticator code when connecting).
            </li>
          </ol>
        </div>
      )}

      {/* VIEW 1: CONNECT CREDENTIALS FORM (IF NOT CONNECTED) */}
      {!isConnected && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-6 backdrop-blur-md shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Connect Your Shoonya Account</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter your Shoonya credentials below to stream live portfolio holdings directly from Finvasia servers.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold block">Authentication Error</span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleConnect} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Field 1: User ID */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <User className="w-3 h-3 text-sky-400" />
                <span>Shoonya User ID (Client Code) *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. FA12345"
                value={userId}
                onChange={(e) => setUserId(e.target.value.toUpperCase())}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 font-mono"
              />
            </div>

            {/* Field 2: Password */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3 text-sky-400" />
                <span>Shoonya Login Password *</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your Shoonya password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Field 3: API Key */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-amber-400" />
                <span>Finvasia Prism API Key *</span>
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  placeholder="e.g. 5d8f9a2b4c1e..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value.trim())}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                >
                  {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <span className="text-[10px] text-slate-500 block">
                Obtained from Prism Portal &gt; API Key Generation
              </span>
            </div>

            {/* Field 4: TOTP Key / Code */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>TOTP Secret Key or 6-digit Code *</span>
              </label>
              <input
                type="text"
                placeholder="Enter 6-digit TOTP or Base32 Secret Key"
                value={totpSecret}
                onChange={(e) => setTotpSecret(e.target.value.trim())}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
              <span className="text-[10px] text-slate-500 block">
                Use your Base32 authenticator secret for auto-generation, or active 6-digit code.
              </span>
            </div>

            {/* Optional Vendor Code Field */}
            <div className="md:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <span>Vendor Code (Optional)</span>
                </label>
                <span className="text-[10px] text-slate-500">
                  Finvasia standard default: {userId ? `${userId}_U` : '<USER_ID>_U'}
                </span>
              </div>
              <input
                type="text"
                placeholder={userId ? `${userId}_U (Auto-assigned if left blank)` : "Leave blank to auto-use <User_ID>_U"}
                value={vendorCode}
                onChange={(e) => setVendorCode(e.target.value.trim())}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 font-mono"
              />
            </div>

            {/* Checkbox: Remember credentials */}
            <div className="md:col-span-2 flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberCredentials}
                  onChange={(e) => setRememberCredentials(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-sky-600 focus:ring-0"
                />
                <span>Remember credentials securely on this browser</span>
              </label>

              {(userId || apiKey) && (
                <button
                  type="button"
                  onClick={handleClearCredentials}
                  className="text-xs text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Clear Saved
                </button>
              )}
            </div>

            {/* Submit Button */}
            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                disabled={isConnecting}
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isConnecting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Connecting & Authenticating with Shoonya...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Authenticate & Connect Shoonya Live API</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW 2: CONNECTED LIVE PORTFOLIO DASHBOARD */}
      {isConnected && account && (
        <div className="space-y-4 animate-fadeIn">

          {/* Account Metrics Summary Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Metric 1: Current Portfolio Value */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-md space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Total Portfolio Value
              </span>
              <div className="text-base sm:text-lg font-bold text-white font-mono">
                ₹{account.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <span className="text-[10px] text-slate-500">
                Invested: ₹{account.totalInvestment.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Metric 2: Available Cash Margin */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-md space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Available Cash Balance
              </span>
              <div className="text-base sm:text-lg font-bold text-emerald-400 font-mono">
                ₹{account.cashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <span className="text-[10px] text-slate-500">
                Live Margins & Funds
              </span>
            </div>

            {/* Metric 3: Total Overall P&L */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-md space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Overall Return / P&amp;L
              </span>
              <div className={`text-base sm:text-lg font-bold font-mono flex items-center gap-1 ${
                account.totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {account.totalPnL >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                <span>
                  {account.totalPnL >= 0 ? '+' : ''}₹{account.totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <span className={`text-[10px] font-mono font-semibold ${account.totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {account.totalPnLPercentage >= 0 ? '+' : ''}{account.totalPnLPercentage.toFixed(2)}%
              </span>
            </div>

            {/* Metric 4: Day's P&L */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-md space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Day's P&amp;L
              </span>
              <div className={`text-base sm:text-lg font-bold font-mono flex items-center gap-1 ${
                account.dayPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {account.dayPnL >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                <span>
                  {account.dayPnL >= 0 ? '+' : ''}₹{account.dayPnL.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <span className={`text-[10px] font-mono font-semibold ${account.dayPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {account.dayPnLPercentage >= 0 ? '+' : ''}{account.dayPnLPercentage.toFixed(2)}%
              </span>
            </div>
          </div>

          {/* Holdings Table Section */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl space-y-4">
            
            {/* Holdings Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Shoonya Live Holdings</span>
                  <span className="text-[11px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full">
                    {holdings.length} Positions
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Direct portfolio stream from Finvasia Prism terminal.
                </p>
              </div>

              {/* Holdings Search */}
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter holdings..."
                  value={holdingsSearch}
                  onChange={(e) => setHoldingsSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white pl-8 pr-3 py-1.5 rounded-xl focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {/* Holdings Table */}
            {filteredHoldings.length > 0 ? (
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                      <th className="py-2.5 px-3">Stock / Asset</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                      <th className="py-2.5 px-3 text-right">Avg Price</th>
                      <th className="py-2.5 px-3 text-right">LTP</th>
                      <th className="py-2.5 px-3 text-right">Current Value</th>
                      <th className="py-2.5 px-3 text-right">Total P&amp;L</th>
                      <th className="py-2.5 px-3 text-center">Chart</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {filteredHoldings.map((h) => {
                      const isUp = h.totalPnL >= 0;
                      return (
                        <tr key={h.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-3">
                            <div className="font-bold text-white text-xs">{h.symbol}</div>
                            <div className="text-[10px] text-slate-400 font-sans truncate max-w-[140px]">{h.name}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-slate-200">
                            {h.quantity}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-300">
                            ₹{h.avgPrice.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-white">
                            ₹{h.ltp.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-slate-200">
                            ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className={`font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {isUp ? '+' : ''}₹{h.totalPnL.toFixed(2)}
                            </div>
                            <div className={`text-[10px] ${isUp ? 'text-emerald-400/80' : 'text-rose-400/80'}`}>
                              ({isUp ? '+' : ''}{h.totalPnLPercent.toFixed(2)}%)
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <a
                              href={`https://www.google.com/finance/quote/${h.symbol}:NSE`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex p-1 rounded-lg hover:bg-slate-800 text-sky-400 hover:text-white transition-colors cursor-pointer"
                              title={`View ${h.symbol} live chart on Google Finance`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-200">
                  {holdings.length === 0 ? 'Shoonya Account Connected (0 Holdings Found)' : 'No holdings matching your search'}
                </p>
                <p className="text-xs text-slate-400">
                  {holdings.length === 0
                    ? `Your account credentials are valid and active. Available Cash Margin: ₹${account.cashBalance.toFixed(2)}.`
                    : 'Try clearing your search query to see all positions.'}
                </p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
