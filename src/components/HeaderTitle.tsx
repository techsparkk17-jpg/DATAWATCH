import React from 'react';
import { Snowflake, Volume2, VolumeX } from 'lucide-react';

export const DatawatchLogoMark: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="1"
      y="1"
      width="38"
      height="38"
      rx="9"
      fill="#131722"
      stroke="#2A2E39"
      strokeWidth="1.5"
    />
    {/* Subtle grid baseline */}
    <path d="M7 29.5H33" stroke="#2A2E39" strokeWidth="1" strokeLinecap="round" />
    {/* Rising market bars */}
    <rect x="8.5" y="21" width="3.5" height="6" rx="1" fill="#2A2E39" />
    <rect x="14.5" y="17" width="3.5" height="10" rx="1" fill="#2962FF" fillOpacity="0.45" />
    <rect x="20.5" y="19" width="3.5" height="8" rx="1" fill="#2962FF" fillOpacity="0.7" />
    {/* Precision signal pulse line */}
    <path
      d="M8 23.5L14.5 16L21 19.5L30.5 10.5"
      stroke="#2962FF"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Live apex node */}
    <circle cx="30.5" cy="10.5" r="3" fill="#089981" stroke="#131722" strokeWidth="1.25" />
  </svg>
);

interface HeaderTitleProps {
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
}

export const HeaderTitle: React.FC<HeaderTitleProps> = ({
  snowEnabled = true,
  onToggleSnow,
  musicPlaying = false,
  onToggleMusic,
}) => {
  return (
    <div className="w-full md:flex-1 flex flex-col items-center justify-center text-center px-3 py-1">
      <div className="inline-flex items-center gap-3">
        <DatawatchLogoMark className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
        <div className="text-left">
          <div className="flex items-center gap-2">
            <h1
              id="main-header-title"
              className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F0F3FA] leading-none"
            >
              Data<span className="text-[#2962FF]">watch</span>
            </h1>
            <span className="text-[10px] font-mono font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#1A1F2E] border border-[#2A2E39] text-[#089981]">
              PRO
            </span>
          </div>
          <p
            id="main-tagline"
            className="mt-1 text-[11px] sm:text-xs text-[#787B86] font-medium tracking-wide"
          >
            Market Intelligence · Multi-Asset Watchlist · Live Feeds
          </p>
        </div>
      </div>

      {/* Holiday Ambience Controls */}
      {(onToggleSnow || onToggleMusic) && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          {onToggleSnow && (
            <button
              type="button"
              onClick={onToggleSnow}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                snowEnabled
                  ? 'bg-[#1A1F2E] border-[#2962FF]/50 text-[#F0F3FA]'
                  : 'bg-[#131722] border-[#2A2E39] text-[#787B86] hover:text-[#D1D4DC]'
              }`}
              title="Toggle Christmas snowfall background"
            >
              <Snowflake className={`w-3.5 h-3.5 ${snowEnabled ? 'text-sky-300' : 'text-[#787B86]'}`} />
              <span>Snow: {snowEnabled ? 'On' : 'Off'}</span>
            </button>
          )}

          {onToggleMusic && (
            <button
              type="button"
              data-music-toggle="true"
              onClick={onToggleMusic}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                musicPlaying
                  ? 'bg-[#089981]/15 border-[#089981]/50 text-[#089981]'
                  : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:text-[#F0F3FA] hover:border-[#363C4E]'
              }`}
              title={musicPlaying ? 'Pause Jingle Bells instrumental' : 'Play Jingle Bells instrumental'}
            >
              {musicPlaying ? (
                <Volume2 className="w-3.5 h-3.5 text-[#089981]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#787B86]" />
              )}
              <span>{musicPlaying ? 'Jingle Bells: Playing' : 'Play Jingle Bells'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
