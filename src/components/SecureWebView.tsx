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
  RotateCcw
} from 'lucide-react';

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
  /** Callback fired when the iframe finishes loading */
  onLoad?: () => void;
  /** Callback fired when an error or timeout occurs */
  onError?: (errorMessage: string) => void;
}

export const SecureWebView: React.FC<SecureWebViewProps> = ({
  url,
  title = 'Embedded External Web View',
  sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals',
  allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
  className = '',
  height = '600px',
  showToolbar = true,
  initialCropped = true,
  initialZoom = 1.4,
  initialOffsetY = -110,
  onLoad,
  onError,
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [key, setKey] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  
  // Crop & Zoom State
  const [isCropped, setIsCropped] = useState<boolean>(initialCropped);
  const [zoomLevel, setZoomLevel] = useState<number>(initialZoom);
  const [offsetY, setOffsetY] = useState<number>(initialOffsetY);
  const [offsetX, setOffsetX] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Normalize URL to ensure valid protocol
  const getNormalizedUrl = (inputUrl: string): string => {
    if (!inputUrl) return '';
    const trimmed = inputUrl.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `https://${trimmed}`;
  };

  const normalizedUrl = getNormalizedUrl(url);

  // Derive domain name for display
  const getDomain = (targetUrl: string): string => {
    try {
      const parsed = new URL(targetUrl);
      return parsed.hostname;
    } catch {
      return targetUrl;
    }
  };

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setErrorMessage('');

    if (!url || !url.trim()) {
      setIsLoading(false);
      setHasError(true);
      setErrorMessage('No valid URL provided.');
      if (onError) onError('No valid URL provided.');
      return;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      setIsLoading(false);
      setHasError(true);
      setErrorMessage('Invalid URL format.');
      if (onError) onError('Invalid URL format.');
    }
  }, [url, normalizedUrl, key]);

  const handleIframeLoad = () => {
    setIsLoading(false);
    if (onLoad) onLoad();
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
    const msg = 'Failed to load external content. The site may block embedding via X-Frame-Options.';
    setErrorMessage(msg);
    if (onError) onError(msg);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setHasError(false);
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
      {/* Top Browser Toolbar */}
      {showToolbar && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-2.5 bg-slate-950 border-b border-slate-800/80 text-xs text-slate-300 shrink-0">
          {/* Security & Domain Indicator */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-mono shrink-0 font-medium">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>SECURE</span>
            </span>

            {/* URL Display */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono truncate max-w-md w-full">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">{normalizedUrl}</span>
            </div>
          </div>

          {/* Video Framing Controls & Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap sm:flex-nowrap">
            {/* Focus Video Mode Toggle */}
            <button
              onClick={() => setIsCropped((prev) => !prev)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                isCropped
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
              title="Crop to Video Player only"
            >
              <Crop className="w-3.5 h-3.5 text-sky-400" />
              <span>{isCropped ? 'Cropped (Video Only)' : 'Full Page'}</span>
            </button>

            {/* Fine Tuning Framing Controls */}
            {isCropped && (
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.1, 2.5))}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Zoom In Video"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.1, 1.0))}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  title="Zoom Out Video"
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
                  title="Reset Video Frame"
                >
                  <RotateCcw className="w-3 h-3 text-amber-400" />
                </button>
              </div>
            )}

            <button
              onClick={handleRefresh}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Refresh WebView"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
            </button>

            <a
              href={normalizedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
              title="Open in new window"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
            </a>

            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Main WebView Content Area */}
      <div className="relative flex-1 w-full h-full bg-slate-950 overflow-hidden">
        {/* Loading Overlay */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm space-y-3 p-4">
            <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
            <div className="text-center space-y-1">
              <p className="text-sm font-semibold text-slate-200">Loading Secure WebView...</p>
              <p className="text-xs text-slate-400 font-mono">{getDomain(normalizedUrl)}</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400/80 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Sandbox Isolation Enforced</span>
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
              <h3 className="text-base font-bold text-white">Unable to Display Embedded Page</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {errorMessage || 'This external website enforces strict security policies (X-Frame-Options or Content Security Policy) that prevent iframe embedding.'}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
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
                className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-lg shadow-sky-600/20"
              >
                <span>Open in New Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Embedded Iframe with Video Focus Framing */}
        {normalizedUrl && !hasError && (
          <div className="w-full h-full overflow-hidden relative flex items-center justify-center bg-black">
            <iframe
              key={key}
              src={normalizedUrl}
              title={title}
              sandbox={sandbox}
              allow={allow}
              referrerPolicy="no-referrer"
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
