import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertCircle, Trophy } from 'lucide-react';

interface CricketMatchSide {
  id: string | null;
  name: string | null;
  short_name: string | null;
  logo_url: string | null;
}

interface CricketInningsState {
  innings_number: number;
  batting_team: { id: string; name: string | null } | null;
  overs_bowled: number;
  runs_scored: number;
  wickets_fallen: number;
  current_run_rate: number | null;
  target: number | null;
  required_run_rate: number | null;
  recorded_at: string;
}

interface CricketMatchItem {
  id: string;
  sport: string;
  league: string | null;
  status: string;
  kickoff_utc: string;
  home: CricketMatchSide;
  away: CricketMatchSide;
  score: {
    home: number | null;
    away: number | null;
  } | null;
  inningsState: CricketInningsState | null;
}

const LEAGUE_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 't20i', label: 'T20I' },
  { id: 'test', label: 'Test' },
  { id: 'odi', label: 'ODI' },
] as const;

const STATUS_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'scheduled', label: 'Upcoming' },
  { id: 'finished', label: 'Finished' },
] as const;

type LeagueFilter = (typeof LEAGUE_OPTIONS)[number]['id'];
type StatusFilter = (typeof STATUS_OPTIONS)[number]['id'];

function formatMatchStatus(status: string): { label: string; toneClass: string } {
  const s = (status || '').toLowerCase();
  if (s === 'in_progress' || s === 'live') {
    return { label: 'Live', toneClass: 'text-[#089981]' };
  }
  if (s === 'finished') {
    return { label: 'Final', toneClass: 'text-[#D1D4DC]' };
  }
  if (s === 'scheduled') {
    return { label: 'Scheduled', toneClass: 'text-[#2962FF]' };
  }
  if (s === 'postponed') {
    return { label: 'Postponed', toneClass: 'text-[#F59E0B]' };
  }
  if (s === 'cancelled') {
    return { label: 'Cancelled', toneClass: 'text-[#F23645]' };
  }
  return { label: status || 'Unknown', toneClass: 'text-[#787B86]' };
}

function formatKickoff(utcString: string): string {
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

function getTeamMonogram(side: CricketMatchSide): string {
  const base = (side.short_name || side.name || '?').trim();
  if (!base) return '?';
  const words = base.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return base.slice(0, 3).toUpperCase();
}

const TeamCrest: React.FC<{ side: CricketMatchSide }> = ({ side }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (side.logo_url && !imgFailed) {
    return (
      <img
        src={side.logo_url}
        alt={`${side.name || 'Team'} logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-7 h-7 rounded-md object-contain bg-[#1A1F2E] border border-[#2A2E39] p-0.5 shrink-0"
      />
    );
  }

  return (
    <span className="w-7 h-7 rounded-md bg-[#1A1F2E] border border-[#2A2E39] text-[#D1D4DC] font-mono text-[10px] font-semibold flex items-center justify-center shrink-0">
      {getTeamMonogram(side)}
    </span>
  );
};

export const CricketMatchesWidget: React.FC = () => {
  const [league, setLeague] = useState<LeagueFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [matches, setMatches] = useState<CricketMatchItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [missingKey, setMissingKey] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  const fetchCricketMatches = useCallback(
    async (selectedLeague: LeagueFilter, selectedStatus: StatusFilter, forceRefresh: boolean = false) => {
      setLoading(true);
      setErrorMsg(null);
      setMissingKey(false);

      try {
        const params = new URLSearchParams({
          league: selectedLeague,
          limit: '8',
        });
        if (selectedStatus !== 'all') {
          params.set('status', selectedStatus);
        }
        if (forceRefresh) {
          params.set('refresh', 'true');
        }

        const res = await fetch(`/api/cricket/matches?${params.toString()}`);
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
          setMatches([]);
          setErrorMsg(data?.message || data?.error || 'Data unavailable');
          return;
        }

        const fetchedMatches: CricketMatchItem[] = Array.isArray(data.matches) ? data.matches : [];
        if (selectedStatus === 'all') {
          const rankStatus = (s: string) => {
            const norm = (s || '').toLowerCase();
            if (norm === 'live' || norm === 'in_progress') return 0;
            if (norm === 'scheduled') return 1;
            return 2;
          };
          fetchedMatches.sort((a, b) => rankStatus(a.status) - rankStatus(b.status));
        }

        setMatches(fetchedMatches);
        if (data.updatedAt) {
          setLastSyncTime(data.updatedAt);
        }
      } catch (err: any) {
        setMatches([]);
        setErrorMsg(err?.message || 'Data unavailable');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchCricketMatches(league, statusFilter, false);
  }, [league, statusFilter, fetchCricketMatches]);

  return (
    <section
      id="cricket-matches-widget"
      aria-label="Live Cricket Matches"
      className="w-full bg-[#131722]/85 backdrop-blur-[2px] rounded-xl border border-[#2A2E39] p-4 sm:p-5 space-y-4"
    >
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#2A2E39]">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#089981] shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-[#F0F3FA] tracking-tight truncate">
              International Cricket Feed
            </h3>
          </div>
          <p className="text-xs text-[#787B86]">
            Matches featuring Test-playing nations (Test, ODI &amp; T20I) · Big Balls Sports Data
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Format / League Filter */}
          <div
            role="group"
            aria-label="Cricket format filter"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0E14] border border-[#2A2E39] rounded-lg"
          >
            {LEAGUE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLeague(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  league === opt.id
                    ? 'bg-[#2962FF]/15 text-[#F0F3FA] border-[#2962FF]/50'
                    : 'text-[#787B86] hover:text-[#D1D4DC] border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Match Status Filter */}
          <div
            role="group"
            aria-label="Match status filter"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0E14] border border-[#2A2E39] rounded-lg"
          >
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  statusFilter === opt.id
                    ? 'bg-[#089981]/15 text-[#089981] border-[#089981]/40'
                    : 'text-[#787B86] hover:text-[#D1D4DC] border-transparent'
                }`}
              >
                {opt.label}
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
            onClick={() => fetchCricketMatches(league, statusFilter, true)}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] border border-[#2A2E39] hover:border-[#363C4E] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#089981] ${loading ? 'animate-spin' : ''}`} />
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
                <div className="h-3 w-40 bg-[#1A1F2E] rounded" />
                <div className="h-4 w-64 bg-[#1A1F2E] rounded" />
              </div>
              <div className="h-5 w-24 bg-[#1A1F2E] rounded" />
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
                  ? 'Add BIGBALLSDATA_API_KEY in AI Studio Settings -> Secrets to stream live cricket matches.'
                  : errorMsg}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchCricketMatches(league, statusFilter, true)}
            className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !errorMsg && matches.length === 0 && (
        <div className="py-6 px-4 text-center space-y-3 border border-[#2A2E39] rounded-xl bg-[#0B0E14]">
          <p className="text-xs text-[#787B86]">
            No {statusFilter !== 'all' ? `${statusFilter === 'scheduled' ? 'upcoming' : statusFilter} ` : ''}
            {league === 'all' ? 'cricket' : league.toUpperCase()} matches featuring Test-playing nations right now.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {statusFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors cursor-pointer"
              >
                Show All Statuses
              </button>
            )}
            {league !== 'all' && (
              <button
                type="button"
                onClick={() => setLeague('all')}
                className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors cursor-pointer"
              >
                Show All Formats
              </button>
            )}
            <button
              type="button"
              onClick={() => fetchCricketMatches(league, statusFilter, true)}
              className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] text-[#D1D4DC] hover:text-[#F0F3FA] text-xs font-medium border border-[#2A2E39] transition-colors cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* Populated Match Rows */}
      {!loading && !errorMsg && matches.length > 0 && (
        <div className="divide-y divide-[#2A2E39]">
          {matches.map((match) => {
            const statusInfo = formatMatchStatus(match.status);
            const homeName = match.home?.name || match.home?.short_name || 'TBD';
            const awayName = match.away?.name || match.away?.short_name || 'TBD';
            const hasNumericScore =
              match.score !== null &&
              match.score !== undefined &&
              (match.score.home !== null || match.score.away !== null);

            return (
              <div
                key={match.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {/* Left: Metadata & Matchup */}
                <div className="space-y-2 min-w-0 flex-1">
                  {/* Unboxed Typographic Metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#787B86]">
                    <span className="font-medium text-[#D1D4DC] uppercase">
                      {match.league || 'Cricket'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${statusInfo.toneClass}`}>
                      {statusInfo.label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#787B86]">
                      {formatKickoff(match.kickoff_utc)}
                    </span>
                  </div>

                  {/* Teams Row */}
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <TeamCrest side={match.home} />
                      <span className="text-sm font-semibold text-[#F0F3FA] truncate max-w-[180px] sm:max-w-[220px]">
                        {homeName}
                      </span>
                    </div>

                    <span className="text-xs text-[#787B86] font-medium">vs</span>

                    <div className="flex items-center gap-2 min-w-0">
                      <TeamCrest side={match.away} />
                      <span className="text-sm font-semibold text-[#F0F3FA] truncate max-w-[180px] sm:max-w-[220px]">
                        {awayName}
                      </span>
                    </div>
                  </div>

                  {/* Live Innings State Telemetry (only when provided by API) */}
                  {match.inningsState && (
                    <div className="text-xs text-[#D1D4DC] font-mono tabular-nums">
                      <span className="text-[#787B86]">Inn {match.inningsState.innings_number} · </span>
                      {match.inningsState.batting_team?.name ? `${match.inningsState.batting_team.name}: ` : ''}
                      <span className="font-bold text-[#089981]">
                        {match.inningsState.runs_scored}/{match.inningsState.wickets_fallen}
                      </span>{' '}
                      <span className="text-[#787B86]">
                        ({match.inningsState.overs_bowled} ov)
                      </span>
                      {match.inningsState.target !== null && (
                        <span className="text-[#787B86]"> · Target {match.inningsState.target}</span>
                      )}
                      {match.inningsState.current_run_rate !== null && (
                        <span className="text-[#787B86]">
                          {' '}
                          · CRR {match.inningsState.current_run_rate.toFixed(2)}
                        </span>
                      )}
                      {match.inningsState.required_run_rate !== null && match.inningsState.target !== null && (
                        <span className="text-[#787B86]">
                          {' '}
                          · RRR {match.inningsState.required_run_rate.toFixed(2)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Match Score Summary */}
                <div className="flex sm:flex-col sm:items-end justify-between gap-1 shrink-0 font-mono tabular-nums">
                  {hasNumericScore ? (
                    <div className="text-sm font-bold text-[#F0F3FA]">
                      <span>{match.score?.home !== null ? match.score?.home : '--'}</span>
                      <span className="text-[#787B86] mx-1.5">-</span>
                      <span>{match.score?.away !== null ? match.score?.away : '--'}</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#787B86]">
                      {statusInfo.label === 'Scheduled' ? 'Upcoming' : '--'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
