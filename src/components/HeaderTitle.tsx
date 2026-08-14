import React, { useState } from 'react';
import { Palette, Sparkles, Check } from 'lucide-react';

export type FontStyleId = 
  | 'metallic-italic'
  | 'cyber-glow'
  | 'wallst-serif'
  | 'terminal-code'
  | 'futurist-grotesk'
  | 'dual-tone';

interface FontOption {
  id: FontStyleId;
  name: string;
  className: string;
  customStyle?: React.CSSProperties;
  renderText?: () => React.ReactNode;
}

export const HeaderTitle: React.FC = () => {
  const [selectedStyle, setSelectedStyle] = useState<FontStyleId>('metallic-italic');
  const [showPicker, setShowPicker] = useState<boolean>(false);

  const fontOptions: FontOption[] = [
    {
      id: 'metallic-italic',
      name: '1. Metallic Italic (Default)',
      className: 'text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent italic leading-tight sm:leading-none',
      customStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" }
    },
    {
      id: 'cyber-glow',
      name: '2. Cyber Sky Glow',
      className: 'text-3xl sm:text-5xl md:text-6xl font-semibold tracking-wider bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(56,189,248,0.3)] leading-tight sm:leading-none',
      customStyle: { fontFamily: "'Syne', sans-serif" }
    },
    {
      id: 'wallst-serif',
      name: '3. Wall St. Editorial Serif',
      className: 'text-3xl sm:text-5xl md:text-6xl font-semibold italic tracking-normal bg-gradient-to-r from-amber-100 via-slate-100 to-amber-300 bg-clip-text text-transparent leading-tight sm:leading-none',
      customStyle: { fontFamily: "'Playfair Display', serif" }
    },
    {
      id: 'terminal-code',
      name: '4. Tech Terminal Code',
      className: 'text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight text-sky-400 leading-tight sm:leading-none',
      customStyle: { fontFamily: "'JetBrains Mono', monospace" },
      renderText: () => (
        <span>
          <span className="text-slate-600 font-light mr-1">[</span>
          <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent font-medium">Datawatch</span>
          <span className="text-slate-600 font-light ml-1">]</span>
        </span>
      )
    },
    {
      id: 'futurist-grotesk',
      name: '5. Futurist Space Grotesk',
      className: 'text-2xl sm:text-4xl md:text-5xl font-medium uppercase tracking-[0.15em] sm:tracking-[0.2em] bg-gradient-to-b from-white via-slate-200 to-sky-400 bg-clip-text text-transparent leading-tight sm:leading-none',
      customStyle: { fontFamily: "'Space Grotesk', sans-serif" }
    },
    {
      id: 'dual-tone',
      name: '6. Minimal Dual-Tone',
      className: 'text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-tight sm:leading-none',
      customStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
      renderText: () => (
        <span>
          <span className="text-white font-semibold">Data</span>
          <span className="text-sky-400 font-semibold">watch</span>
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 ml-1.5 animate-pulse" />
        </span>
      )
    }
  ];

  const currentOption = fontOptions.find(o => o.id === selectedStyle) || fontOptions[0];

  return (
    <div className="w-full md:flex-1 text-center flex flex-col items-center justify-start md:-mt-4 sm:-mt-2 px-2 relative">
      {/* Title Display */}
      <h1 
        id="main-header-title" 
        className={currentOption.className}
        style={currentOption.customStyle}
      >
        {currentOption.renderText ? currentOption.renderText() : 'Datawatch'}
      </h1>

      {/* Tagline */}
      <p id="main-tagline" className="mt-1 text-xs sm:text-sm text-slate-400 max-w-md mx-auto font-medium leading-snug px-1">
        Welcome to datawatch, a one stop destination for all the financial data, information and analytics
      </p>

      {/* Font & Style Customizer Toggle Button */}
      <div className="mt-2 relative">
        <button
          id="toggle-font-picker-btn"
          type="button"
          onClick={() => setShowPicker(!showPicker)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-semibold text-sky-400 hover:text-sky-300 transition-all cursor-pointer shadow-md"
        >
          <Palette className="w-3 h-3 text-sky-400" />
          <span>Style: {currentOption.name.split('.')[1]}</span>
          <Sparkles className="w-2.5 h-2.5 text-amber-400" />
        </button>

        {/* Style Selector Dropdown */}
        {showPicker && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-slate-900/95 border border-slate-700 rounded-xl p-2 shadow-2xl z-50 backdrop-blur-lg animate-fadeIn text-left">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 border-b border-slate-800 mb-1 flex items-center justify-between">
              <span>Select Brand Font & Style</span>
              <span className="text-sky-400">6 Options</span>
            </div>
            
            <div className="space-y-1 max-h-60 overflow-y-auto custom-scrollbar">
              {fontOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setSelectedStyle(opt.id);
                    setShowPicker(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    selectedStyle === opt.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="truncate">{opt.name}</span>
                  {selectedStyle === opt.id && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0 ml-1" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
