import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertCircle, Scale } from 'lucide-react';

interface OddsOutcome {
  id: string;
  selection: string;
  playerName: string | null;
  line: number | null;
  oddsDecimal: number | null;
  oddsAmerican: number | null;
  oddsProbability: number | null;
}

interface OddsEventItem {
  id: string;
  sport: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  isLive: boolean;
  sportsbook: string;
  marketType: string;
  marketLabel: string;
  outcomes: OddsOutcome[];
}

const SPORT_OPTIONS = [
  { id: 'cricket', label: 'Cricket' },
  { id: 'all', label: 'All Sports' },
  { id: 'basketball', label: 'Basketball' },
  { id: 'soccer', label: 'Soccer' },
] as const;

type SportFilter = (typeof SPORT_OPTIONS)[number]['id'];
type OddsFormat = 'decimal' | 'american';

function formatStartTime(utcString: string): string {
  if (!utcString) return '--';
  const date = new Date(utcString);
  if (Number.isNaN(date.getTime())) return '--';
  return date.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatAmericanOdds(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '--';
  return val > 0 ? `+${val}` : `${val}`;
}

function formatDecimalOdds(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '--';
  return val.toFixed(2);
}

function formatProbability(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '--';
  return `${(val * 100).toFixed(1)}%`;
}

export const BettingOddsWidget: React.FC = () => {
  const [sport, setSport] = useState<SportFilter>('cricket');
  const [oddsFormat, setOddsFormat] = useState<OddsFormat>('decimal');
  const [events, setEvents] = useState<OddsEventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [missingKey, setMissingKey] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  // Step 4: Call our own backend proxy (/api/odds) — never sharpapi.io directly
  const fetchOdds = useCallback(
    async (selectedSport: SportFilter, forceRefresh: boolean = false) => {
      setLoading(true);
      setErrorMsg(null);
      setMissingKey(false);

      try {
        const params = new URLSearchParams({
          sport: selectedSport,
          limit: '6',
        });
        if (forceRefresh) {
          params.set('refresh', 'true');
        }

        const res = await fetch(`/api/odds?${params.toString()}`);
        const text = await res.text();
        let data: any;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error('Data unavailable');
        }

        if (!res.ok || !data.success) {
          if (data?.missingKey) {
            setMissingKey(true);
          }
          setEvents([]);
          setErrorMsg(data?.message || data?.error || 'Data unavailable');
          return;
        }

        setEvents(Array.isArray(data.events) ? data.events : []);
        if (data.updatedAt) {
          setLastSyncTime(data.updatedAt);
        }
      } catch (err: any) {
        setEvents([]);
        setErrorMsg(err?.message || 'Data unavailable');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchOdds(sport, false);
  }, [sport, fetchOdds]);

  return (
    <section
      id="sharpapi-betting-odds-widget"
      aria-label="Live Betting Odds"
      className="w-full bg-[#131722]/85 backdrop-blur-[2px] rounded-xl border border-[#2A2E39] p-4 sm:p-5 space-y-4"
    >
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#2A2E39]">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#2962FF] shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-[#F0F3FA] tracking-tight truncate">
              Sports Betting Odds
            </h3>
          </div>
          <p className="text-xs text-[#787B86]">
            Live &amp; upcoming sportsbook lines (Cricket: Test-playing nations) · SharpAPI Data
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Sport Filter */}
          <div
            role="group"
            aria-label="Odds sport filter"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0E14] border border-[#2A2E39] rounded-lg"
          >
            {SPORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSport(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  sport === opt.id
                    ? 'bg-[#2962FF]/15 text-[#F0F3FA] border-[#2962FF]/50'
                    : 'text-[#787B86] hover:text-[#D1D4DC] border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Decimal vs American Odds Format Toggle */}
          <div
            role="group"
            aria-label="Odds display format"
            className="flex items-center gap-1 p-1 bg-[#0B0E14] border border-[#2A2E39] rounded-lg"
          >
            <button
              type="button"
              onClick={() => setOddsFormat('decimal')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                oddsFormat === 'decimal'
                  ? 'bg-[#2962FF]/15 text-[#F0F3FA] border-[#2962FF]/50'
                  : 'text-[#787B86] hover:text-[#D1D4DC] border-transparent'
              }`}
            >
              Decimal
            </button>
            <button
              type="button"
              onClick={() => setOddsFormat('american')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                oddsFormat === 'american'
                  ? 'bg-[#2962FF]/15 text-[#F0F3FA] border-[#2962FF]/50'
                  : 'text-[#787B86] hover:text-[#D1D4DC] border-transparent'
              }`}
            >
              American
            </button>
          </div>

          {lastSyncTime && (
            <span className="text-[11px] text-[#787B86] font-mono tabular-nums whitespace-nowrap shrink-0">
              Synced <span className="text-[#D1D4DC] font-medium">{lastSyncTime}</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => fetchOdds(sport, true)}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] border border-[#2A2E39] hover:border-[#363C4E] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#2962FF] ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Syncing' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="divide-y divide-[#2A2E39]" aria-busy="true">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
              <div className="space-y-2 flex-1">
                <div className="h-3 w-44 bg-[#1A1F2E] rounded" />
                <div className="h-4 w-60 bg-[#1A1F2E] rounded" />
              </div>
              <div className="flex gap-2">
                <div className="h-10 w-28 bg-[#1A1F2E] rounded-lg" />
                <div className="h-10 w-28 bg-[#1A1F2E] rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error / Missing Key State */}
      {!loading && errorMsg && (
        <div className="py-5 px-4 rounded-xl bg-[#0B0E14] border border-[#2A2E39] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-[#F0F3FA]">
                {missingKey ? 'API Key Required' : 'Data unavailable'}
              </div>
              <p className="text-[#787B86]">
                {missingKey
                  ? 'Add SHARPAPI_API_KEY in AI Studio Settings -> Secrets to stream live betting odds.'
                  : errorMsg}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchOdds(sport, true)}
            className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !errorMsg && events.length === 0 && (
        <div className="py-6 px-4 text-center space-y-3 border border-[#2A2E39] rounded-xl bg-[#0B0E14]">
          <p className="text-xs text-[#787B86]">
            No active {sport === 'all' ? 'sports' : sport === 'cricket' ? 'Test-playing nation cricket' : sport} odds returned right now.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {sport !== 'all' && (
              <button
                type="button"
                onClick={() => setSport('all')}
                className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors cursor-pointer"
              >
                Show All Sports
              </button>
            )}
            <button
              type="button"
              onClick={() => fetchOdds(sport, true)}
              className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* Populated Odds Rows */}
      {!loading && !errorMsg && events.length > 0 && (
        <div className="divide-y divide-[#2A2E39]">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="py-3.5 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              {/* Left: Event Info */}
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#787B86]">
                  <span className="font-medium text-[#D1D4DC] uppercase">
                    {ev.league || ev.sport}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2962FF] font-medium">{ev.sportsbook}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D1D4DC]">{ev.marketLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className={ev.isLive ? 'font-semibold text-[#089981]' : 'font-mono tabular-nums text-[#787B86]'}>
                    {ev.isLive ? 'Live' : formatStartTime(ev.startTime)}
                  </span>
                </div>

                <div className="text-sm font-semibold text-[#F0F3FA] truncate">
                  {ev.homeTeam} <span className="text-[#787B86] font-normal mx-1">vs</span> {ev.awayTeam}
                </div>
              </div>

              {/* Right: Outcomes & Prices */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {ev.outcomes.map((outcome) => {
                  const labelText = outcome.playerName
                    ? `${outcome.playerName} (${outcome.selection}${outcome.line !== null ? ` ${outcome.line}` : ''})`
                    : `${outcome.selection}${outcome.line !== null ? ` (${outcome.line > 0 ? `+${outcome.line}` : outcome.line})` : ''}`;

                  const displayOdds =
                    oddsFormat === 'decimal'
                      ? formatDecimalOdds(outcome.oddsDecimal)
                      : formatAmericanOdds(outcome.oddsAmerican);

                  return (
                    <div
                      key={outcome.id}
                      className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] border border-[#2A2E39] flex items-center gap-3 min-w-[130px] justify-between"
                    >
                      <span className="text-xs text-[#D1D4DC] truncate max-w-[140px]" title={labelText}>
                        {labelText}
                      </span>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-xs font-bold text-[#F0F3FA]">{displayOdds}</div>
                        <div className="text-[10px] text-[#787B86]">
                          {formatProbability(outcome.oddsProbability)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
