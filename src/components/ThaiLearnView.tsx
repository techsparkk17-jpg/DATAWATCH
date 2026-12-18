import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Languages,
  Volume2,
  Turtle,
  CheckCircle2,
  Circle,
  ChevronRight,
  ChevronLeft,
  Flame,
  BookOpen,
  Award,
  Sparkles,
  Search,
  Lock,
  Cloud,
  CloudOff,
  Loader2,
  RotateCcw,
  HelpCircle,
  Play,
  AlertTriangle,
} from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  THAI_CURRICULUM,
  ALL_THAI_WORDS,
  THAI_TONE_GUIDE,
  ThaiWord,
} from '../data/thaiCurriculum';

type LearnTabMode = 'step' | 'list' | 'quiz' | 'bank';
type PoliteMode = 'male' | 'female';

interface ThaiProgressState {
  currentDay: number;
  learnedWordIds: string[];
  dailyCount: number;
  lastStudyDate: string;
  lastCompletedDate: string;
  completedDays: number[];
  streakDays: number;
  politeMode: PoliteMode;
  lastQuizScore: number;
  lastQuizDay: number;
}

const MAX_DAY = THAI_CURRICULUM.length;

function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousDateString(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateString(dt);
}

const DEFAULT_PROGRESS: ThaiProgressState = {
  currentDay: 1,
  learnedWordIds: [],
  dailyCount: 0,
  lastStudyDate: '',
  lastCompletedDate: '',
  completedDays: [],
  streakDays: 0,
  politeMode: 'male',
  lastQuizScore: 0,
  lastQuizDay: 0,
};

function sanitizeProgressFromDoc(raw: Record<string, unknown>): ThaiProgressState {
  const currentDayNum = typeof raw.currentDay === 'number' && Number.isInteger(raw.currentDay)
    ? Math.min(Math.max(raw.currentDay, 1), MAX_DAY)
    : 1;

  const learnedWordIds = Array.isArray(raw.learnedWordIds)
    ? raw.learnedWordIds.filter((id): id is string => typeof id === 'string' && id.length <= 32).slice(0, 200)
    : [];

  const completedDays = Array.isArray(raw.completedDays)
    ? raw.completedDays.filter((d): d is number => typeof d === 'number' && Number.isInteger(d) && d >= 1 && d <= MAX_DAY).slice(0, 30)
    : [];

  const dailyCount = typeof raw.dailyCount === 'number' && Number.isInteger(raw.dailyCount)
    ? Math.min(Math.max(raw.dailyCount, 0), 50)
    : 0;

  const streakDays = typeof raw.streakDays === 'number' && Number.isInteger(raw.streakDays)
    ? Math.min(Math.max(raw.streakDays, 0), 3650)
    : 0;

  const lastStudyDate = typeof raw.lastStudyDate === 'string' ? raw.lastStudyDate.slice(0, 32) : '';
  const lastCompletedDate = typeof raw.lastCompletedDate === 'string' ? raw.lastCompletedDate.slice(0, 32) : '';
  const politeMode: PoliteMode = raw.politeMode === 'female' ? 'female' : 'male';
  const lastQuizScore = typeof raw.lastQuizScore === 'number' && Number.isInteger(raw.lastQuizScore)
    ? Math.min(Math.max(raw.lastQuizScore, 0), 10)
    : 0;
  const lastQuizDay = typeof raw.lastQuizDay === 'number' && Number.isInteger(raw.lastQuizDay)
    ? Math.min(Math.max(raw.lastQuizDay, 0), MAX_DAY)
    : 0;

  return {
    currentDay: currentDayNum,
    learnedWordIds,
    dailyCount,
    lastStudyDate,
    lastCompletedDate,
    completedDays,
    streakDays,
    politeMode,
    lastQuizScore,
    lastQuizDay,
  };
}

function getToneBadgeColor(tone: string): string {
  const lower = tone.toLowerCase();
  if (lower.startsWith('high')) return 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/30';
  if (lower.startsWith('falling')) return 'text-[#F23645] bg-[#F23645]/10 border-[#F23645]/30';
  if (lower.startsWith('rising')) return 'text-[#089981] bg-[#089981]/10 border-[#089981]/30';
  if (lower.startsWith('low')) return 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/30';
  return 'text-[#D1D4DC] bg-[#2A2E39]/50 border-[#363C4E]';
}

export const ThaiLearnView: React.FC = () => {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [progress, setProgress] = useState<ThaiProgressState>(DEFAULT_PROGRESS);
  const [loadingDb, setLoadingDb] = useState(false);
  const [savingDb, setSavingDb] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [autoAdvanceNotice, setAutoAdvanceNotice] = useState<string | null>(null);

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [mode, setMode] = useState<LearnTabMode>('step');
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [bankSearch, setBankSearch] = useState('');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const todayStr = getLocalDateString();

  // Persist progress to Firestore when signed in
  const saveProgressToFirestore = useCallback(
    async (user: FirebaseUser, nextState: ThaiProgressState) => {
      const path = `users/${user.uid}/thaiProgress/state`;
      setSavingDb(true);
      setSyncError(null);
      try {
        const sanitized = sanitizeProgressFromDoc(nextState as unknown as Record<string, unknown>);
        await setDoc(doc(db, 'users', user.uid, 'thaiProgress', 'state'), {
          userId: user.uid,
          currentDay: sanitized.currentDay,
          learnedWordIds: sanitized.learnedWordIds,
          dailyCount: sanitized.dailyCount,
          lastStudyDate: sanitized.lastStudyDate,
          lastCompletedDate: sanitized.lastCompletedDate,
          completedDays: sanitized.completedDays,
          streakDays: sanitized.streakDays,
          politeMode: sanitized.politeMode,
          lastQuizScore: sanitized.lastQuizScore,
          lastQuizDay: sanitized.lastQuizDay,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, path);
        } catch (wrapped) {
          const msg = wrapped instanceof Error ? wrapped.message : 'Unable to save progress to database.';
          setSyncError(msg);
        }
      } finally {
        setSavingDb(false);
      }
    },
    []
  );

  // Auth readiness & one-time Firestore progress fetch on sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);

      if (!user) {
        setSyncError(null);
        setAutoAdvanceNotice(null);
        // Load lightweight local preview if signed out
        try {
          const cached = localStorage.getItem('datawatch_thai_preview_v1');
          if (cached) {
            const parsed = sanitizeProgressFromDoc(JSON.parse(cached));
            setProgress(parsed);
            setSelectedDay(parsed.currentDay);
            return;
          }
        } catch {
          // ignore localStorage errors
        }
        setProgress(DEFAULT_PROGRESS);
        setSelectedDay(1);
        setStepIndex(0);
        return;
      }

      const path = `users/${user.uid}/thaiProgress/state`;
      setLoadingDb(true);
      setSyncError(null);
      try {
        const ref = doc(db, 'users', user.uid, 'thaiProgress', 'state');
        const snap = await getDoc(ref);
        let loaded: ThaiProgressState;

        if (snap.exists()) {
          loaded = sanitizeProgressFromDoc(snap.data() as Record<string, unknown>);

          // Check if user completed their previous day on an earlier calendar date -> unlock next day's 10 words!
          const activePlan = THAI_CURRICULUM.find((d) => d.day === loaded.currentDay);
          const activeDayDone = activePlan
            ? activePlan.words.every((w) => loaded.learnedWordIds.includes(w.id))
            : false;

          if (
            activeDayDone &&
            loaded.lastCompletedDate &&
            loaded.lastCompletedDate < todayStr &&
            loaded.currentDay < MAX_DAY
          ) {
            const nextDay = loaded.currentDay + 1;
            loaded = {
              ...loaded,
              currentDay: nextDay,
              dailyCount: 0,
            };
            setAutoAdvanceNotice(`New day unlocked: Day ${nextDay} — 10 fresh Thai words ready!`);
            await saveProgressToFirestore(user, loaded);
          } else if (loaded.lastStudyDate && loaded.lastStudyDate < todayStr && loaded.dailyCount > 0) {
            loaded = {
              ...loaded,
              dailyCount: 0,
            };
          }
        } else {
          loaded = { ...DEFAULT_PROGRESS };
        }

        setProgress(loaded);
        setSelectedDay(loaded.currentDay);

        // Jump directly to first unlearned word of the active day
        const plan = THAI_CURRICULUM.find((d) => d.day === loaded.currentDay) || THAI_CURRICULUM[0];
        const firstUnlearned = plan.words.findIndex((w) => !loaded.learnedWordIds.includes(w.id));
        setStepIndex(firstUnlearned >= 0 ? firstUnlearned : 0);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch (wrapped) {
          const msg = wrapped instanceof Error ? wrapped.message : 'Unable to load Thai progress.';
          setSyncError(msg);
        }
      } finally {
        setLoadingDb(false);
      }
    });

    return () => unsubscribe();
  }, [todayStr, saveProgressToFirestore]);

  // Save preview locally when signed out
  useEffect(() => {
    if (authReady && !currentUser) {
      try {
        localStorage.setItem('datawatch_thai_preview_v1', JSON.stringify(progress));
      } catch {
        // ignore storage failures
      }
    }
  }, [authReady, currentUser, progress]);

  const currentDayPlan = useMemo(
    () => THAI_CURRICULUM.find((d) => d.day === selectedDay) || THAI_CURRICULUM[0],
    [selectedDay]
  );

  const learnedSet = useMemo(() => new Set(progress.learnedWordIds), [progress.learnedWordIds]);
  const dayWords = currentDayPlan.words;
  const currentWord: ThaiWord = dayWords[stepIndex] || dayWords[0];
  const dayLearnedCount = dayWords.filter((w) => learnedSet.has(w.id)).length;
  const isDayComplete = dayLearnedCount === dayWords.length;

  const politeSuffixThai = progress.politeMode === 'male' ? 'ครับ' : 'ค่ะ';
  const politeSuffixPhonetic = progress.politeMode === 'male' ? 'khráp' : 'khâ';

  const formatWithPolite = useCallback(
    (word: ThaiWord) => {
      if (!word.politeSuffix) {
        return { thai: word.thai, phonetic: word.phonetic };
      }
      return {
        thai: `${word.thai}${politeSuffixThai}`,
        phonetic: `${word.phonetic} ${politeSuffixPhonetic}`,
      };
    },
    [politeSuffixThai, politeSuffixPhonetic]
  );

  const formatExampleForSpeaker = useCallback(
    (word: ThaiWord) => {
      if (progress.politeMode === 'male') {
        return { thai: word.exampleThai, phonetic: word.examplePhonetic };
      }
      return {
        thai: word.exampleThai.replace(/ครับ/g, 'ค่ะ').replace(/ผม/g, 'ฉัน'),
        phonetic: word.examplePhonetic.replace(/khráp/g, 'khâ').replace(/phǒm/g, 'chǎn'),
      };
    },
    [progress.politeMode]
  );

  // Thai speech synthesis
  const speakThai = useCallback((text: string, slow: boolean, id: string) => {
    setSpeechNotice(null);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('Speech audio is not supported in this browser; follow the phonetic guide below.');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'th-TH';
      utterance.rate = slow ? 0.62 : 0.94;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const thaiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('th'));
      if (thaiVoice) {
        utterance.voice = thaiVoice;
      }

      setSpeakingId(id);
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => {
        setSpeakingId(null);
        setSpeechNotice('No Thai voice installed on this device—use the phonetic syllable & tone guide to pronounce aloud.');
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
      setSpeechNotice('Unable to play speech audio on this device.');
    }
  }, []);

  const commitProgressUpdate = useCallback(
    (updater: (prev: ThaiProgressState) => ThaiProgressState) => {
      setProgress((prev) => {
        const next = updater(prev);
        if (currentUser) {
          void saveProgressToFirestore(currentUser, next);
        }
        return next;
      });
    },
    [currentUser, saveProgressToFirestore]
  );

  const handleMarkWordLearned = useCallback(
    (word: ThaiWord, advanceAfter: boolean) => {
      commitProgressUpdate((prev) => {
        const alreadyLearned = prev.learnedWordIds.includes(word.id);
        const nextLearned = alreadyLearned
          ? prev.learnedWordIds
          : [...prev.learnedWordIds, word.id];

        const plan = THAI_CURRICULUM.find((d) => d.day === word.day);
        const dayDoneNow = plan ? plan.words.every((w) => nextLearned.includes(w.id)) : false;

        const nextCompletedDays =
          dayDoneNow && !prev.completedDays.includes(word.day)
            ? [...prev.completedDays, word.day].sort((a, b) => a - b)
            : prev.completedDays;

        // Update streak when first studying today
        let nextStreak = prev.streakDays;
        let nextDailyCount = prev.lastStudyDate === todayStr ? prev.dailyCount : 0;

        if (!alreadyLearned) {
          nextDailyCount += 1;
        }

        if (prev.lastStudyDate !== todayStr) {
          const yesterdayStr = getPreviousDateString(todayStr);
          if (prev.lastStudyDate === yesterdayStr) {
            nextStreak = prev.streakDays + 1;
          } else {
            nextStreak = 1;
          }
        } else if (nextStreak === 0) {
          nextStreak = 1;
        }

        return {
          ...prev,
          learnedWordIds: nextLearned,
          dailyCount: nextDailyCount,
          lastStudyDate: todayStr,
          lastCompletedDate: dayDoneNow ? todayStr : prev.lastCompletedDate,
          completedDays: nextCompletedDays,
          streakDays: nextStreak,
        };
      });

      if (advanceAfter && stepIndex < dayWords.length - 1) {
        setStepIndex((i) => Math.min(i + 1, dayWords.length - 1));
      }
    },
    [commitProgressUpdate, todayStr, stepIndex, dayWords.length]
  );

  const handleToggleWordLearned = useCallback(
    (word: ThaiWord) => {
      const isLearned = learnedSet.has(word.id);
      if (!isLearned) {
        handleMarkWordLearned(word, false);
        return;
      }

      commitProgressUpdate((prev) => {
        const nextLearned = prev.learnedWordIds.filter((id) => id !== word.id);
        const nextCompletedDays = prev.completedDays.filter((d) => {
          const plan = THAI_CURRICULUM.find((p) => p.day === d);
          return plan ? plan.words.every((w) => nextLearned.includes(w.id)) : false;
        });
        return {
          ...prev,
          learnedWordIds: nextLearned,
          completedDays: nextCompletedDays,
          dailyCount: Math.max(0, prev.dailyCount - 1),
        };
      });
    },
    [learnedSet, handleMarkWordLearned, commitProgressUpdate]
  );

  const handleSelectDay = useCallback(
    (dayNum: number) => {
      setSelectedDay(dayNum);
      const plan = THAI_CURRICULUM.find((d) => d.day === dayNum) || THAI_CURRICULUM[0];
      const firstUnlearned = plan.words.findIndex((w) => !learnedSet.has(w.id));
      setStepIndex(firstUnlearned >= 0 ? firstUnlearned : 0);
      setQuizIndex(0);
      setQuizAnswers({});
      setQuizFinished(false);

      if (dayNum !== progress.currentDay) {
        commitProgressUpdate((prev) => ({
          ...prev,
          currentDay: dayNum,
        }));
      }
    },
    [learnedSet, progress.currentDay, commitProgressUpdate]
  );

  const handlePoliteModeChange = useCallback(
    (politeMode: PoliteMode) => {
      commitProgressUpdate((prev) => ({
        ...prev,
        politeMode,
      }));
    },
    [commitProgressUpdate]
  );

  // Build deterministic 4-option choices per word for the Daily Quiz
  const quizQuestions = useMemo(() => {
    return dayWords.map((word, idx) => {
      const distractors: string[] = [];
      for (let offset = 1; distractors.length < 3 && offset < ALL_THAI_WORDS.length; offset++) {
        const candidate = ALL_THAI_WORDS[(idx * 7 + offset * 3 + selectedDay * 5) % ALL_THAI_WORDS.length];
        if (candidate.id !== word.id && !distractors.includes(candidate.english)) {
          distractors.push(candidate.english);
        }
      }
      const options = [word.english, ...distractors];
      // Deterministic shuffle per question index
      const shift = (idx + selectedDay) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      return {
        word,
        options: rotated,
      };
    });
  }, [dayWords, selectedDay]);

  const handleSelectQuizAnswer = (qIdx: number, option: string) => {
    if (quizAnswers[qIdx] !== undefined) return;
    const nextAnswers = { ...quizAnswers, [qIdx]: option };
    setQuizAnswers(nextAnswers);

    if (Object.keys(nextAnswers).length === quizQuestions.length) {
      const score = quizQuestions.reduce(
        (acc, q, i) => (nextAnswers[i] === q.word.english ? acc + 1 : acc),
        0
      );
      setQuizFinished(true);
      commitProgressUpdate((prev) => ({
        ...prev,
        lastQuizScore: score,
        lastQuizDay: selectedDay,
      }));
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  // Filtered words for Word Bank
  const filteredBankWords = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    const base = ALL_THAI_WORDS.filter((w) => learnedSet.has(w.id));
    if (!q) return base;
    return base.filter(
      (w) =>
        w.thai.toLowerCase().includes(q) ||
        w.phonetic.toLowerCase().includes(q) ||
        w.english.toLowerCase().includes(q)
    );
  }, [bankSearch, learnedSet]);

  const displayedCurrentWord = formatWithPolite(currentWord);
  const displayedExample = formatExampleForSpeaker(currentWord);
  const currentQuestion = quizQuestions[quizIndex] || quizQuestions[0];
  const quizScore = quizQuestions.reduce(
    (acc, q, i) => (quizAnswers[i] === q.word.english ? acc + 1 : acc),
    0
  );

  return (
    <div className="w-full space-y-4 text-[#F0F3FA]">
      {/* Top Status & KPI Header Card */}
      <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#2A2E39]">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-[#F0F3FA] flex items-center gap-2 tracking-tight">
                <Languages className="w-5 h-5 text-[#2962FF]" />
                <span>Thai Learn — Step-by-Step Daily Academy</span>
              </h2>
              <span className="text-[11px] font-mono text-[#089981] border border-[#089981]/30 bg-[#089981]/10 px-2 py-0.5 rounded">
                10 Words / Day
              </span>
            </div>
            <p className="text-xs text-[#9BA3B4]">
              Day {currentDayPlan.day} of {MAX_DAY}: <span className="text-[#D1D4DC] font-medium">{currentDayPlan.title}</span> — {currentDayPlan.subtitle}
            </p>
          </div>

          {/* Sync status + Polite Speaker Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center bg-[#0B0E14] border border-[#2A2E39] rounded-lg p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => handlePoliteModeChange('male')}
                className={`px-2 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  progress.politeMode === 'male'
                    ? 'bg-[#2962FF] text-white'
                    : 'text-[#787B86] hover:text-[#D1D4DC]'
                }`}
                title="Use male polite ending ครับ (khráp)"
              >
                ครับ (Male)
              </button>
              <button
                type="button"
                onClick={() => handlePoliteModeChange('female')}
                className={`px-2 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  progress.politeMode === 'female'
                    ? 'bg-[#2962FF] text-white'
                    : 'text-[#787B86] hover:text-[#D1D4DC]'
                }`}
                title="Use female polite ending ค่ะ (khâ)"
              >
                ค่ะ (Female)
              </button>
            </div>

            {loadingDb || savingDb ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#9BA3B4] bg-[#1A1F2E] border border-[#2A2E39] px-2.5 py-1 rounded-lg">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2962FF]" />
                {loadingDb ? 'Loading Progress...' : 'Saving...'}
              </span>
            ) : currentUser ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#089981] bg-[#089981]/10 border border-[#089981]/30 px-2.5 py-1 rounded-lg">
                <Cloud className="w-3.5 h-3.5" />
                DB Synced
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/30 px-2.5 py-1 rounded-lg">
                <CloudOff className="w-3.5 h-3.5" />
                Local Preview
              </span>
            )}
          </div>
        </div>

        {/* Notices */}
        {!currentUser && authReady && (
          <div className="bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-lg px-3 py-2 text-xs text-[#F59E0B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Sign in or create a free User ID in the top-right <strong>User Login</strong> panel so your 10-word daily progress, streak, and mastered Thai vocabulary save permanently to the database.
            </span>
          </div>
        )}

        {autoAdvanceNotice && (
          <div className="bg-[#089981]/10 border border-[#089981]/30 rounded-lg px-3 py-2 text-xs text-[#089981] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{autoAdvanceNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setAutoAdvanceNotice(null)}
              className="text-[11px] underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {syncError && (
          <div className="bg-[#F23645]/10 border border-[#F23645]/30 rounded-lg px-3 py-2 text-xs text-[#F23645] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{syncError}</span>
          </div>
        )}

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-[#1A1F2E] border border-[#2A2E39] rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-wider text-[#787B86] font-semibold">Today&apos;s Lesson</div>
            <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-lg font-bold text-[#F0F3FA]">Day {currentDayPlan.day}</span>
              <span className="text-xs text-[#787B86]">/ {MAX_DAY}</span>
            </div>
          </div>

          <div className="bg-[#1A1F2E] border border-[#2A2E39] rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-wider text-[#787B86] font-semibold">Today&apos;s Words</div>
            <div className="mt-1 flex items-baseline justify-between font-mono tabular-nums">
              <span>
                <span className={`text-lg font-bold ${isDayComplete ? 'text-[#089981]' : 'text-[#F0F3FA]'}`}>
                  {dayLearnedCount}
                </span>
                <span className="text-xs text-[#787B86]"> / 10</span>
              </span>
              {isDayComplete && <CheckCircle2 className="w-4 h-4 text-[#089981]" />}
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-[#0B0E14] rounded-xs overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${isDayComplete ? 'bg-[#089981]' : 'bg-[#2962FF]'}`}
                style={{ width: `${(dayLearnedCount / 10) * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-[#1A1F2E] border border-[#2A2E39] rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-wider text-[#787B86] font-semibold">Total Mastered</div>
            <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-lg font-bold text-[#F0F3FA]">{progress.learnedWordIds.length}</span>
              <span className="text-xs text-[#787B86]">/ {ALL_THAI_WORDS.length} words</span>
            </div>
          </div>

          <div className="bg-[#1A1F2E] border border-[#2A2E39] rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-wider text-[#787B86] font-semibold">Daily Streak</div>
            <div className="mt-1 flex items-center gap-1.5 font-mono tabular-nums">
              <Flame className={`w-4 h-4 ${progress.streakDays > 0 ? 'text-[#F59E0B]' : 'text-[#787B86]'}`} />
              <span className="text-lg font-bold text-[#F0F3FA]">{progress.streakDays}</span>
              <span className="text-xs text-[#787B86]">{progress.streakDays === 1 ? 'day' : 'days'}</span>
            </div>
          </div>
        </div>

        {/* 10-Day Progression Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[#787B86]">
            <span>10-Day Roadmap (10 new Thai words each day)</span>
            <span className="font-mono tabular-nums">
              {progress.completedDays.length}/{MAX_DAY} Days Completed
            </span>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
            {THAI_CURRICULUM.map((plan) => {
              const isSelected = plan.day === selectedDay;
              const isDone = plan.words.every((w) => learnedSet.has(w.id));
              const unlockedUpTo = Math.max(progress.currentDay, ...progress.completedDays, 1);
              const isFuture = plan.day > unlockedUpTo + (isDayComplete ? 1 : 0);

              return (
                <button
                  key={plan.day}
                  type="button"
                  onClick={() => handleSelectDay(plan.day)}
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-mono tabular-nums flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#2962FF] border-[#2962FF] text-white font-bold'
                      : isDone
                      ? 'bg-[#089981]/15 border-[#089981]/40 text-[#089981] hover:bg-[#089981]/25'
                      : isFuture
                      ? 'bg-[#0B0E14] border-[#2A2E39] text-[#787B86] hover:border-[#363C4E] hover:text-[#D1D4DC]'
                      : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:border-[#363C4E]'
                  }`}
                  title={`Day ${plan.day}: ${plan.title}`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                  ) : isFuture ? (
                    <Lock className="w-2.5 h-2.5 shrink-0 opacity-60" />
                  ) : null}
                  <span>D{plan.day}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setMode('step')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'step'
                ? 'bg-[#2962FF] border-[#2962FF] text-white'
                : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:bg-[#22283A]'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Step-by-Step Guide</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'list'
                ? 'bg-[#2962FF] border-[#2962FF] text-white'
                : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:bg-[#22283A]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Today&apos;s 10 Words</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('quiz')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'quiz'
                ? 'bg-[#2962FF] border-[#2962FF] text-white'
                : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:bg-[#22283A]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Daily Quiz (10 Qs)</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('bank')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'bank'
                ? 'bg-[#2962FF] border-[#2962FF] text-white'
                : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:bg-[#22283A]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Word Bank &amp; 5-Tone Guide</span>
          </button>
        </div>
      </div>

      {/* MODE 1: STEP-BY-STEP GUIDED CARD */}
      {mode === 'step' && (
        <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-4 sm:p-6 space-y-5">
          {/* Step Progress Strip 1..10 */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#2A2E39]">
            <div className="flex items-center gap-1.5 flex-wrap">
              {dayWords.map((w, idx) => {
                const learned = learnedSet.has(w.id);
                const active = idx === stepIndex;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`w-7 h-7 rounded-md font-mono text-xs tabular-nums flex items-center justify-center border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2962FF] border-[#2962FF] text-white font-bold'
                        : learned
                        ? 'bg-[#089981]/15 border-[#089981]/40 text-[#089981]'
                        : 'bg-[#1A1F2E] border-[#2A2E39] text-[#787B86] hover:text-[#D1D4DC]'
                    }`}
                    title={`Word ${idx + 1}: ${w.english}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-mono text-[#9BA3B4] tabular-nums">
              Step {stepIndex + 1} of {dayWords.length}
            </div>
          </div>

          {speechNotice && (
            <div className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-lg px-3 py-2">
              {speechNotice}
            </div>
          )}

          {/* Main Word Flashcard */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Thai Word + Sound + Meaning */}
            <div className="lg:col-span-7 bg-[#0B0E14] border border-[#2A2E39] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#9BA3B4] bg-[#1A1F2E] border border-[#2A2E39] px-2 py-0.5 rounded">
                    {currentWord.partOfSpeech}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${getToneBadgeColor(currentWord.tone)}`}>
                    Tone: {currentWord.tone}
                  </span>
                </div>

                {learnedSet.has(currentWord.id) && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#089981]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Learned
                  </span>
                )}
              </div>

              <div className="space-y-2 py-2">
                <div className="text-4xl sm:text-5xl font-bold text-[#F0F3FA] tracking-wide leading-tight">
                  {displayedCurrentWord.thai}
                </div>
                <div className="text-lg sm:text-xl font-mono text-[#38BDF8] font-medium">
                  /{displayedCurrentWord.phonetic}/
                </div>
                <div className="text-xl sm:text-2xl font-semibold text-[#D1D4DC] pt-1">
                  {currentWord.english}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#2A2E39]">
                <button
                  type="button"
                  onClick={() => speakThai(displayedCurrentWord.thai, false, `${currentWord.id}-normal`)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                    speakingId === `${currentWord.id}-normal`
                      ? 'bg-[#2962FF] border-[#2962FF] text-white'
                      : 'bg-[#1A1F2E] border-[#2A2E39] text-[#F0F3FA] hover:bg-[#22283A]'
                  }`}
                >
                  <Volume2 className="w-4 h-4 text-[#2962FF]" />
                  <span>Listen Thai</span>
                </button>

                <button
                  type="button"
                  onClick={() => speakThai(displayedCurrentWord.thai, true, `${currentWord.id}-slow`)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                    speakingId === `${currentWord.id}-slow`
                      ? 'bg-[#2962FF] border-[#2962FF] text-white'
                      : 'bg-[#1A1F2E] border-[#2A2E39] text-[#D1D4DC] hover:bg-[#22283A]'
                  }`}
                >
                  <Turtle className="w-4 h-4 text-[#089981]" />
                  <span>Slow (0.6×)</span>
                </button>
              </div>
            </div>

            {/* Right: Real-Life Example & Memory Tip */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="bg-[#1A1F2E] border border-[#2A2E39] rounded-xl p-4 space-y-2.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#787B86]">
                    Real-Life Example
                  </span>
                  <button
                    type="button"
                    onClick={() => speakThai(displayedExample.thai, false, `${currentWord.id}-ex`)}
                    className="text-[11px] font-medium text-[#38BDF8] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Phrase</span>
                  </button>
                </div>
                <div className="text-lg font-bold text-[#F0F3FA] leading-snug">
                  {displayedExample.thai}
                </div>
                <div className="text-xs font-mono text-[#38BDF8]">
                  /{displayedExample.phonetic}/
                </div>
                <div className="text-sm text-[#D1D4DC]">
                  &ldquo;{currentWord.exampleEnglish}&rdquo;
                </div>
              </div>

              <div className="bg-[#1A1F2E] border border-[#2A2E39] rounded-xl p-4 space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Easy Memory Tip</span>
                </div>
                <p className="text-xs sm:text-sm text-[#D1D4DC] leading-relaxed">
                  {currentWord.memoryTip}
                </p>
              </div>
            </div>
          </div>

          {/* Step Action Footer */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2.5 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] border border-[#2A2E39] text-xs font-semibold text-[#D1D4DC] flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Word</span>
            </button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                type="button"
                onClick={() => handleMarkWordLearned(currentWord, true)}
                className={`px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  learnedSet.has(currentWord.id)
                    ? 'bg-[#089981]/20 hover:bg-[#089981]/30 border border-[#089981]/40 text-[#089981]'
                    : 'bg-[#2962FF] hover:bg-[#1E53E5] text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {learnedSet.has(currentWord.id)
                    ? stepIndex < dayWords.length - 1
                      ? 'Mastered · Next Word'
                      : 'Mastered · Day Complete'
                    : stepIndex < dayWords.length - 1
                    ? 'Mark Learned & Next'
                    : 'Finish Word 10 / 10'}
                </span>
                {stepIndex < dayWords.length - 1 && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Completion Banner */}
          {isDayComplete && (
            <div className="bg-[#089981]/10 border border-[#089981]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#089981] flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>Day {currentDayPlan.day} Goal Complete — 10/10 Thai Words Mastered!</span>
                </div>
                <p className="text-xs text-[#D1D4DC]">
                  {selectedDay < MAX_DAY
                    ? `Come back tomorrow and Day ${selectedDay + 1} will unlock automatically, or test yourself now with today's quiz.`
                    : 'You completed all 100 core Thai words! Review any day or retake quizzes anytime.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMode('quiz')}
                  className="px-3 py-2 rounded-lg bg-[#089981] hover:bg-[#07846F] text-[#0B0E14] text-xs font-bold cursor-pointer"
                >
                  Take Day {selectedDay} Quiz
                </button>
                {selectedDay < MAX_DAY && (
                  <button
                    type="button"
                    onClick={() => handleSelectDay(selectedDay + 1)}
                    className="px-3 py-2 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] border border-[#2A2E39] text-[#F0F3FA] text-xs font-semibold cursor-pointer"
                  >
                    Preview Day {selectedDay + 1} →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: TODAY'S 10 WORDS LIST VIEW */}
      {mode === 'list' && (
        <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#2A2E39] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#F0F3FA]">
                Day {currentDayPlan.day}: {currentDayPlan.title}
              </h3>
              <p className="text-xs text-[#787B86]">Click Listen to practice pronunciation or toggle learned status.</p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#089981]">
              {dayLearnedCount} / 10 Learned
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {dayWords.map((w, idx) => {
              const learned = learnedSet.has(w.id);
              const formatted = formatWithPolite(w);
              return (
                <div
                  key={w.id}
                  className={`p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                    learned
                      ? 'bg-[#089981]/5 border-[#089981]/30'
                      : 'bg-[#1A1F2E] border-[#2A2E39]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-[#787B86] tabular-nums">#{idx + 1}</span>
                      <span className="text-lg font-bold text-[#F0F3FA]">{formatted.thai}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${getToneBadgeColor(w.tone)}`}>
                        {w.tone}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#38BDF8]">/{formatted.phonetic}/</div>
                    <div className="text-sm font-medium text-[#D1D4DC]">{w.english}</div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakThai(formatted.thai, false, `${w.id}-list`)}
                      className="p-2 rounded-lg bg-[#0B0E14] hover:bg-[#22283A] border border-[#2A2E39] text-[#D1D4DC] cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#2962FF]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleWordLearned(w)}
                      className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                        learned
                          ? 'bg-[#089981]/15 border-[#089981]/40 text-[#089981]'
                          : 'bg-[#0B0E14] border-[#2A2E39] text-[#787B86] hover:text-[#F0F3FA]'
                      }`}
                      title={learned ? 'Mark as unlearned' : 'Mark as learned'}
                    >
                      {learned ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: DAILY QUIZ */}
      {mode === 'quiz' && (
        <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#2A2E39] pb-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#F0F3FA]">
                Day {selectedDay} Quick Check Quiz
              </h3>
              <p className="text-xs text-[#787B86]">Match the Thai word to its English meaning.</p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-[#9BA3B4]">
                Q {quizIndex + 1}/{quizQuestions.length}
              </span>
              <span className="text-[#089981] font-bold">
                Score: {quizScore}/{quizQuestions.length}
              </span>
            </div>
          </div>

          {!quizFinished ? (
            <div className="space-y-4">
              <div className="bg-[#0B0E14] border border-[#2A2E39] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#787B86]">
                    What does this Thai word mean?
                  </div>
                  <div className="text-3xl sm:text-4xl font-bold text-[#F0F3FA] mt-1">
                    {formatWithPolite(currentQuestion.word).thai}
                  </div>
                  <div className="text-sm font-mono text-[#38BDF8] mt-1">
                    /{formatWithPolite(currentQuestion.word).phonetic}/
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakThai(formatWithPolite(currentQuestion.word).thai, false, `quiz-${quizIndex}`)}
                  className="self-start sm:self-center px-3 py-2 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] border border-[#2A2E39] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#2962FF]" />
                  <span>Listen</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.options.map((opt) => {
                  const chosen = quizAnswers[quizIndex];
                  const isAnswered = chosen !== undefined;
                  const isCorrectOpt = opt === currentQuestion.word.english;
                  const isUserPick = opt === chosen;

                  let styleClass = 'bg-[#1A1F2E] hover:bg-[#22283A] border-[#2A2E39] text-[#F0F3FA]';
                  if (isAnswered) {
                    if (isCorrectOpt) {
                      styleClass = 'bg-[#089981]/20 border-[#089981] text-[#089981] font-semibold';
                    } else if (isUserPick) {
                      styleClass = 'bg-[#F23645]/20 border-[#F23645] text-[#F23645]';
                    } else {
                      styleClass = 'bg-[#0B0E14] border-[#2A2E39] text-[#787B86] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectQuizAnswer(quizIndex, opt)}
                      className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={quizIndex === 0}
                  onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                  className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] border border-[#2A2E39] text-xs text-[#D1D4DC] disabled:opacity-40 cursor-pointer"
                >
                  ← Previous
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetQuiz}
                    className="px-3 py-1.5 rounded-lg bg-[#1A1F2E] border border-[#2A2E39] text-xs text-[#9BA3B4] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                  {quizIndex < quizQuestions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setQuizIndex((i) => Math.min(quizQuestions.length - 1, i + 1))}
                      className="px-4 py-1.5 rounded-lg bg-[#2962FF] hover:bg-[#1E53E5] text-xs font-bold text-white cursor-pointer"
                    >
                      Next Question →
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#0B0E14] border border-[#2A2E39] rounded-xl p-6 text-center space-y-3">
              <Award className="w-10 h-10 text-[#089981] mx-auto" />
              <div className="text-xl font-bold text-[#F0F3FA] font-mono tabular-nums">
                Quiz Complete: {quizScore} / {quizQuestions.length}
              </div>
              <p className="text-xs text-[#9BA3B4]">
                {currentUser
                  ? 'Your quiz score has been recorded in your profile.'
                  : 'Sign in with the top-right User Login panel to save quiz scores to the database.'}
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="px-4 py-2 rounded-lg bg-[#1A1F2E] hover:bg-[#22283A] border border-[#2A2E39] text-xs font-semibold text-[#F0F3FA] cursor-pointer"
                >
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={() => setMode('step')}
                  className="px-4 py-2 rounded-lg bg-[#2962FF] hover:bg-[#1E53E5] text-xs font-bold text-white cursor-pointer"
                >
                  Back to Lesson
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: LEARNED WORD BANK & 5-TONE GUIDE */}
      {mode === 'bank' && (
        <div className="space-y-4">
          {/* 5 Thai Tones Quick Reference */}
          <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#F0F3FA]">
              Quick Guide: The 5 Thai Tones
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {THAI_TONE_GUIDE.map((t) => (
                <div key={t.tone} className="bg-[#1A1F2E] border border-[#2A2E39] rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${getToneBadgeColor(t.tone)}`}>
                      {t.tone}
                    </span>
                    <span className="text-[11px] font-mono text-[#9BA3B4]">{t.contour}</span>
                  </div>
                  <div className="text-xs font-medium text-[#F0F3FA]">{t.example}</div>
                  <p className="text-[11px] text-[#9BA3B4] leading-snug">{t.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Learned Vocabulary Search */}
          <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#2A2E39] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#F0F3FA]">
                  Your Mastered Thai Words ({progress.learnedWordIds.length})
                </h3>
                <p className="text-xs text-[#787B86]">Words you have learned across all days appear here for fast revision.</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#787B86] absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Search Thai, phonetic, English..."
                  className="w-full bg-[#0B0E14] border border-[#2A2E39] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#F0F3FA] placeholder:text-[#787B86] focus:border-[#2962FF] outline-none"
                />
              </div>
            </div>

            {filteredBankWords.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#787B86]">
                {progress.learnedWordIds.length === 0
                  ? 'No mastered words yet—complete Step 1 in the Step-by-Step Guide to start building your Thai vocabulary!'
                  : 'No learned words match your search.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredBankWords.map((w) => {
                  const formatted = formatWithPolite(w);
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1A1F2E] border border-[#2A2E39] rounded-lg p-3 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono text-[#787B86]">D{w.day}</span>
                          <span className="text-base font-bold text-[#F0F3FA]">{formatted.thai}</span>
                        </div>
                        <div className="text-xs font-mono text-[#38BDF8]">/{formatted.phonetic}/</div>
                        <div className="text-xs text-[#D1D4DC] truncate">{w.english}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakThai(formatted.thai, false, `${w.id}-bank`)}
                        className="p-1.5 rounded-lg bg-[#0B0E14] hover:bg-[#22283A] border border-[#2A2E39] cursor-pointer shrink-0"
                        title="Listen"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#2962FF]" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
