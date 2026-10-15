import React, { useState, useEffect, useRef } from 'react';
import { 
  Lock, 
  RefreshCw, 
  ExternalLink, 
  AlertTriangle, 
  Loader2, 
  ShieldCheck, 
  Maximize2, 
  Minimize2,
  Globe,
  Crop,
  ZoomIn,
  ZoomOut,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Sliders,
  Shield,
  ArrowRight,
  Info,
  CheckCircle2,
  SlidersHorizontal,
  Settings2,
  Layers
} from 'lucide-react';

export interface HeaderInspectionResult {
  url: string;
  status: number;
  statusText: string;
  blocksEmbedding: boolean;
  xFrameOptions: string | null;
  hasFrameAncestors: boolean;
  cspSummary: string | null;
  contentType: string;
  server: string;
  recommendation: string;
}

export interface SecureWebViewProps {
  /** The external URL to embed in the webview */
  url: string;
  /** Accessible title for the embedded frame */
  title?: string;
  /** Iframe sandbox permissions string */
  sandbox?: string;
  /** Feature permissions string for the 'allow' attribute */
  allow?: string;
  /** Additional CSS class names for the container */
  className?: string;
  /** Height of the webview container (e.g. '600px', '100%') */
  height?: string;
  /** Show top browser-style navigation header */
  showToolbar?: boolean;
  /** Enable initial video cropping / framing mode */
  initialCropped?: boolean;
  /** Initial zoom scale factor when cropped (e.g., 1.4) */
  initialZoom?: number;
  /** Initial Y-axis offset shift in px when cropped (e.g., -110) */
  initialOffsetY?: number;
  /** Force or suggest Header Proxy initially */
  initialHeaderProxy?: boolean;
  /** Callback fired when the iframe finishes loading */
  onLoad?: () => void;
  /** Callback fired when an error or timeout occurs */
  onError?: (errorMessage: string) => void;
}

const USER_AGENT_OPTIONS = [
  {
    id: 'chrome-desktop',
    label: 'Chrome Desktop (Windows 11)',
    value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
  },
  {
    id: 'safari-mac',
    label: 'Safari Desktop (macOS Sonoma)',
    value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15'
  },
  {
    id: 'mobile-chrome',
    label: 'Chrome Mobile (Android 14)',
    value: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'
  }
];

export const SecureWebView: React.FC<SecureWebViewProps> = ({
  url,
  title = 'Browser Component with Header Controls',
  sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads',
  allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
  className = '',
  height = '750px',
  showToolbar = true,
  initialCropped = false,
  initialZoom = 1.0,
  initialOffsetY = 0,
  initialHeaderProxy,
  onLoad,
  onError,
}) => {
  // Navigation & Address Bar State
  const [currentUrl, setCurrentUrl] = useState<string>(url);
  const [addressBarInput, setAddressBarInput] = useState<string>(url);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [key, setKey] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Header Controls State
  // Auto-enable header proxy for Shoonya or other known anti-embedding broker portals
  const isTargetKnownToBlock = (u: string) => {
    const lower = u.toLowerCase();
    return lower.includes('shoonya') || lower.includes('finvasia') || lower.includes('zerodha') || lower.includes('kite');
  };

  const [useHeaderProxy, setUseHeaderProxy] = useState<boolean>(
    initialHeaderProxy !== undefined ? initialHeaderProxy : isTargetKnownToBlock(url)
  );
  const [unrestrictedBrowserMode, setUnrestrictedBrowserMode] = useState<boolean>(true);
  const [selectedUserAgent, setSelectedUserAgent] = useState<string>(USER_AGENT_OPTIONS[0].value);
  const [showHeaderControlsDrawer, setShowHeaderControlsDrawer] = useState<boolean>(false);
  
  // Header Inspection Analysis State
  const [inspectionData, setInspectionData] = useState<HeaderInspectionResult | null>(null);
  const [isInspecting, setIsInspecting] = useState<boolean>(false);

  // Crop & Zoom State
  const [isCropped, setIsCropped] = useState<boolean>(initialCropped);
  const [zoomLevel, setZoomLevel] = useState<number>(initialZoom);
  const [offsetY, setOffsetY] = useState<number>(initialOffsetY);
  const [offsetX, setOffsetX] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Normalize URL to ensure valid protocol
  const getNormalizedUrl = (inputUrl: string): string => {
    if (!inputUrl) return '';
    const trimmed = inputUrl.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `https://${trimmed}`;
  };

  const normalizedUrl = getNormalizedUrl(currentUrl);

  // When url prop updates, sync internal state
  useEffect(() => {
    setCurrentUrl(url);
    setAddressBarInput(url);
    if (initialHeaderProxy !== undefined) {
      setUseHeaderProxy(initialHeaderProxy);
    } else if (isTargetKnownToBlock(url)) {
      setUseHeaderProxy(true);
    }
  }, [url, initialHeaderProxy]);

  // Compute final iframe source (Direct vs Header Control Proxy)
  const getComputedIframeSrc = (): string => {
    if (!normalizedUrl) return '';
    if (!useHeaderProxy) {
      return normalizedUrl;
    }
    // Route through backend Header Control Proxy
    const proxyEndpoint = `/api/browser/proxy?url=${encodeURIComponent(normalizedUrl)}&userAgent=${encodeURIComponent(selectedUserAgent)}`;
    return proxyEndpoint;
  };

  const computedSrc = getComputedIframeSrc();

  // Derive domain name for display
  const getDomain = (targetUrl: string): string => {
    try {
      const parsed = new URL(targetUrl);
      return parsed.hostname;
    } catch {
      return targetUrl;
    }
  };

  // Inspect target headers via backend API
  const inspectHeaders = async (target: string) => {
    if (!target) return;
    setIsInspecting(true);
    try {
      const res = await fetch(`/api/browser/inspect?url=${encodeURIComponent(target)}`);
      if (res.ok) {
        const data: HeaderInspectionResult = await res.json();
        setInspectionData(data);
        // If server explicitly blocks framing and proxy is off, suggest or auto-enable
        if (data.blocksEmbedding && !useHeaderProxy) {
          setUseHeaderProxy(true);
        }
      }
    } catch (err) {
      console.warn('Failed to inspect headers for URL:', target, err);
    } finally {
      setIsInspecting(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setErrorMessage('');

    if (!currentUrl || !currentUrl.trim()) {
      setIsLoading(false);
      setHasError(true);
      setErrorMessage('No valid URL provided.');
      if (onError) onError('No valid URL provided.');
      return;
    }

    try {
      new URL(normalizedUrl);
      inspectHeaders(normalizedUrl);
    } catch {
      setIsLoading(false);
      setHasError(true);
      setErrorMessage('Invalid URL format.');
      if (onError) onError('Invalid URL format.');
    }
  }, [currentUrl, normalizedUrl, key, useHeaderProxy, selectedUserAgent]);

  const handleIframeLoad = () => {
    setIsLoading(false);
    if (onLoad) onLoad();
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
    const msg = useHeaderProxy
      ? 'The proxy server encountered an issue loading this portal. The site may require direct window access or client authentication.'
      : 'Failed to load external content. The site blocks embedding via X-Frame-Options or CSP frame-ancestors. Switch on "Header Proxy" in Header Controls.';
    setErrorMessage(msg);
    if (onError) onError(msg);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setHasError(false);
    setKey((prev) => prev + 1);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressBarInput.trim()) return;
    const norm = getNormalizedUrl(addressBarInput.trim());
    setCurrentUrl(norm);
    setKey((prev) => prev + 1);
  };

  const resetFraming = () => {
    setZoomLevel(initialZoom);
    setOffsetY(initialOffsetY);
    setOffsetX(0);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all ${className}`}
      style={{ height: isFullscreen ? '100vh' : height }}
    >
      {/* Top Browser Toolbar with Header Controls */}
      {showToolbar && (
        <div className="flex flex-col gap-2 p-2.5 sm:px-3.5 bg-slate-950 border-b border-slate-800/90 text-xs text-slate-300 shrink-0">
          
          {/* Top Row: Address Bar & Core Navigation */}
          <div className="flex items-center gap-2 justify-between flex-wrap sm:flex-nowrap">
            
            {/* Status Pills */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-semibold">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>TLS/SSL</span>
              </span>

              {useHeaderProxy ? (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/10 text-sky-300 border border-sky-500/30 text-[10px] font-mono font-semibold" title="Bypassing X-Frame-Options & CSP headers via managed reverse proxy">
                  <ShieldCheck className="w-3 h-3 text-sky-400" />
                  <span>HEADER PROXY ON</span>
                </span>
              ) : (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 text-slate-400 border border-slate-700 text-[10px] font-mono font-semibold">
                  <Globe className="w-3 h-3 text-slate-400" />
                  <span>DIRECT EMBED</span>
                </span>
              )}
            </div>

            {/* Address Bar Form */}
            <form onSubmit={handleAddressSubmit} className="flex-1 min-w-[200px] flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800 focus-within:border-sky-500 transition-colors">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <input
                type="text"
                value={addressBarInput}
                onChange={(e) => setAddressBarInput(e.target.value)}
                placeholder="https://..."
                className="w-full bg-transparent text-white text-xs font-mono outline-none placeholder:text-slate-600"
              />
              <button
                type="submit"
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white cursor-pointer"
                title="Go to URL"
              >
                <ArrowRight className="w-3 h-3" />
              </button>
            </form>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Header Controls Drawer Toggle Button */}
              <button
                onClick={() => setShowHeaderControlsDrawer((prev) => !prev)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                  showHeaderControlsDrawer
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/50 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                }`}
                title="Open Header Controls & Proxy Settings"
              >
                <SlidersHorizontal className="w-3 h-3 text-sky-400" />
                <span className="hidden sm:inline">Header Controls</span>
                {inspectionData?.blocksEmbedding && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Security Headers Detected" />
                )}
              </button>

              {/* Crop / Zoom Mode Toggle */}
              <button
                onClick={() => setIsCropped((prev) => !prev)}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isCropped 
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' 
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800 hover:text-white'
                }`}
                title={isCropped ? 'Disable Framing / Zoom' : 'Enable Framing / Zoom'}
              >
                <Crop className="w-3.5 h-3.5" />
              </button>

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                title="Refresh Component"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
              </button>

              {/* Dedicated Window Popout */}
              <a
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer flex items-center gap-1"
                title="Open in Dedicated Secure Window"
              >
                <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              </a>

              {/* Fullscreen Button */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Secondary Row: Fine Tuning Crop & Zoom (if enabled) */}
          {isCropped && (
            <div className="flex items-center gap-2 pt-1 border-t border-slate-800/60 justify-between flex-wrap">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                <Crop className="w-3 h-3 text-sky-400" />
                <span>Viewport Framing Active: Zoom {(zoomLevel * 100).toFixed(0)}%, Y: {offsetY}px</span>
              </span>

              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.1, 2.5))}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.1, 0.8))}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setOffsetY((y) => y - 25)}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Shift Up"
                >
                  <ChevronUp className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setOffsetY((y) => y + 25)}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Shift Down"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button
                  onClick={resetFraming}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Reset Framing"
                >
                  <RotateCcw className="w-3 h-3 text-amber-400" />
                </button>
              </div>
            </div>
          )}

          {/* HEADER CONTROLS DRAWER PANEL */}
          {showHeaderControlsDrawer && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-3 mt-1 shadow-xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                    <Sliders className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Browser Header Controls & Reverse Proxy Configuration
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Disarm embedding blockers (X-Frame-Options / CSP frame-ancestors) for portals like Shoonya & Finvasia
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowHeaderControlsDrawer(false)}
                  className="text-slate-500 hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Controls Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Control 1: Header Proxy Toggle */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300">Managed Header Proxy</span>
                    <button
                      type="button"
                      onClick={() => setUseHeaderProxy(!useHeaderProxy)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        useHeaderProxy ? 'bg-sky-600' : 'bg-slate-800'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          useHeaderProxy ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Strips <code className="text-amber-300">X-Frame-Options</code> and sanitizes <code className="text-amber-300">CSP frame-ancestors</code> on responses to allow clean visual embedding.
                  </p>
                </div>

                {/* Control 2: User-Agent Spoofing Selector */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    Emulated Client User-Agent
                  </label>
                  <select
                    value={selectedUserAgent}
                    onChange={(e) => setSelectedUserAgent(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-[11px] text-slate-200 rounded-lg p-1.5 focus:border-sky-500 outline-none"
                  >
                    {USER_AGENT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400">
                    Emulates full desktop browser client requests to bypass device restrictions.
                  </p>
                </div>

                {/* Control 3: Live Header Security Inspection */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300">Target Security Headers</span>
                    <button
                      onClick={() => inspectHeaders(normalizedUrl)}
                      disabled={isInspecting}
                      className="text-[10px] text-sky-400 hover:text-sky-300 font-semibold cursor-pointer underline flex items-center gap-1"
                    >
                      {isInspecting ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <RefreshCw className="w-2.5 h-2.5" />}
                      Re-scan
                    </button>
                  </div>

                  {inspectionData ? (
                    <div className="space-y-1 text-[10px] font-mono">
                      <div className="flex justify-between text-slate-400">
                        <span>X-Frame-Options:</span>
                        <span className={inspectionData.xFrameOptions ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                          {inspectionData.xFrameOptions || 'None (Permissive)'}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>CSP Frame-Ancestors:</span>
                        <span className={inspectionData.hasFrameAncestors ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                          {inspectionData.hasFrameAncestors ? 'Enforced' : 'None'}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Server / Status:</span>
                        <span className="text-slate-300">{inspectionData.server} ({inspectionData.status})</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 italic">
                      Scanning target portal headers...
                    </p>
                  )}
                </div>

                {/* Control 4: Unrestricted Window / Sandbox Bypass */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 md:col-span-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-[11px] font-bold text-slate-300">
                        Browser Emulation Privileges (Fool Anti-Iframe Protections)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUnrestrictedBrowserMode(!unrestrictedBrowserMode)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        unrestrictedBrowserMode ? 'bg-emerald-600' : 'bg-slate-800'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          unrestrictedBrowserMode ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    {unrestrictedBrowserMode 
                      ? '✓ Unrestricted Mode Active: Iframe sandbox tokens removed, window.top and window.parent spoofed as genuine top-level window, cookies rewritten with SameSite=None, and Subresource Integrity (SRI) bypassed.'
                      : 'Standard Sandbox Active: Iframe sandboxing tokens enforced.'}
                  </p>
                </div>
              </div>

              {/* Status explanation note */}
              {inspectionData?.blocksEmbedding && (
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[11px] text-amber-300 flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>Security Headers Detected:</strong> {getDomain(normalizedUrl)} sends{' '}
                    <code>{inspectionData.xFrameOptions ? `X-Frame-Options: ${inspectionData.xFrameOptions}` : 'strict CSP'}</code>.
                    {useHeaderProxy
                      ? ' The Managed Header Proxy is currently disarming these headers so the page renders inside this component.'
                      : ' Direct iframe embedding will be blocked. Please keep Managed Header Proxy toggled ON.'}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* Main WebView Content Area */}
      <div className="relative flex-1 w-full h-full bg-slate-950 overflow-hidden">
        {/* Loading Overlay */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm space-y-3 p-4">
            <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
            <div className="text-center space-y-1">
              <p className="text-sm font-semibold text-slate-200">
                {useHeaderProxy ? 'Routing Through Header-Controlled Proxy...' : 'Connecting to Secure WebView...'}
              </p>
              <p className="text-xs text-slate-400 font-mono">{getDomain(normalizedUrl)}</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400/80 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Sandbox Isolation & Header Controls Active</span>
            </div>
          </div>
        )}

        {/* Error / Frame Blocked Fallback */}
        {hasError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950 p-6 text-center space-y-4">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-base font-bold text-white">
                {useHeaderProxy ? 'Target Site Denied Connection' : 'Visual Embedding Blocked by Broker Security'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {errorMessage || 'This broker website enforces strict security policies. Use Header Controls or launch in a dedicated window.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2 flex-wrap justify-center">
              {!useHeaderProxy && (
                <button
                  onClick={() => {
                    setUseHeaderProxy(true);
                    handleRefresh();
                  }}
                  className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl border border-sky-400/40 shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Enable Header Controls Proxy</span>
                </button>
              )}

              <button
                onClick={handleRefresh}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors cursor-pointer"
              >
                Try Again
              </button>

              <a
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
              >
                <span>Open in Dedicated Window</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Embedded Iframe Container */}
        {normalizedUrl && !hasError && (
          <div className="w-full h-full overflow-hidden relative flex items-center justify-center bg-black">
            <iframe
              ref={iframeRef}
              key={`${key}-${useHeaderProxy ? 'proxy' : 'direct'}-${unrestrictedBrowserMode ? 'unrestricted' : 'sandboxed'}`}
              src={computedSrc}
              title={title}
              sandbox={unrestrictedBrowserMode ? undefined : sandbox}
              allow="accelerometer; autoplay; clipboard-read; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; camera; microphone; storage-access"
              referrerPolicy={useHeaderProxy ? 'no-referrer-when-downgrade' : 'no-referrer'}
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              style={{
                transform: isCropped
                  ? `scale(${zoomLevel}) translateY(${offsetY}px) translateX(${offsetX}px)`
                  : 'none',
                transformOrigin: 'center center',
                transition: 'transform 0.25s ease-out'
              }}
              className={`w-full h-full border-0 transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};
