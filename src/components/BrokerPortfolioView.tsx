import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Globe, 
  ExternalLink, 
  Star, 
  CheckCircle2, 
  Lock, 
  ArrowLeft, 
  RefreshCw, 
  KeyRound, 
  Sparkles, 
  ChevronRight, 
  AlertCircle, 
  Loader2, 
  ShieldCheck, 
  Check,
  Maximize2,
  LogIn,
  UserPlus
} from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { SecureWebView } from './SecureWebView';
import { ShoonyaApiTerminal } from './ShoonyaApiTerminal';
import { UserProfile } from '../types';

export interface BrokerOption {
  id: string;
  name: string;
  shortName: string;
  url: string;
  logo: string;
  color: string;
  tagline: string;
  badge?: string;
}

export const BROKER_OPTIONS: BrokerOption[] = [
  {
    id: 'shoonya',
    name: 'Shoonya (Finvasia)',
    shortName: 'Shoonya',
    url: 'https://trade.shoonya.com/',
    logo: '🪙',
    color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300',
    tagline: 'Zero Brokerage Trading Platform',
    badge: 'Header Controls'
  },
  {
    id: 'navia',
    name: 'Navia (Rocket)',
    shortName: 'Navia',
    url: 'https://rocket.navia.co.in/',
    logo: '🚀',
    color: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-300',
    tagline: 'Rocket Web High-Speed Terminal',
    badge: 'Popular'
  },
  {
    id: 'zerodha',
    name: 'Zerodha Kite',
    shortName: 'Zerodha',
    url: 'https://kite.zerodha.com/',
    logo: '🪁',
    color: 'from-orange-500/20 to-amber-500/10 border-orange-500/30 text-orange-300',
    tagline: "India's Benchmark Trading Platform",
    badge: 'Top Retail'
  },
  {
    id: 'angelone',
    name: 'Angel One',
    shortName: 'Angel One',
    url: 'https://trade.angelone.in/',
    logo: '👼',
    color: 'from-indigo-500/20 to-purple-500/10 border-indigo-500/30 text-indigo-300',
    tagline: 'SmartAPI & Web Trading Suite',
    badge: 'Full Service'
  },
  {
    id: 'groww',
    name: 'Groww',
    shortName: 'Groww',
    url: 'https://groww.in/',
    logo: '🌱',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300',
    tagline: 'Direct Equity & Mutual Funds Portal',
    badge: 'Clean UI'
  },
  {
    id: 'dhan',
    name: 'Dhan (Web)',
    shortName: 'Dhan',
    url: 'https://web.dhan.co/',
    logo: '⚡',
    color: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-300',
    tagline: 'Lightning-Fast Trading for Traders',
    badge: 'Pro Trader'
  },
  {
    id: 'upstox',
    name: 'Upstox Pro',
    shortName: 'Upstox',
    url: 'https://pro.upstox.com/',
    logo: '🟣',
    color: 'from-fuchsia-500/20 to-purple-500/10 border-fuchsia-500/30 text-fuchsia-300',
    tagline: 'Pro Web Trading Experience',
    badge: 'Fast Execution'
  }
];

export const BrokerPortfolioView: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);

  // Active Portfolio Mode: Shoonya API Terminal vs Embedded Webviews
  const [portfolioMode, setPortfolioMode] = useState<'shoonya-api' | 'web-portals'>('shoonya-api');

  // Active broker currently loaded in the WebView
  const [activeBroker, setActiveBroker] = useState<BrokerOption | null>(null);
  const [customUrl, setCustomUrl] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  // Modal workflows
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [showDefaultConfirmModal, setShowDefaultConfirmModal] = useState<boolean>(false);
  const [selectedPendingBroker, setSelectedPendingBroker] = useState<BrokerOption | null>(null);
  const [savingDefault, setSavingDefault] = useState<boolean>(false);

  // Inline modal login credentials
  const [modalEmail, setModalEmail] = useState<string>('');
  const [modalPassword, setModalPassword] = useState<string>('');
  const [modalIsRegister, setModalIsRegister] = useState<boolean>(false);
  const [modalAuthLoading, setModalAuthLoading] = useState<boolean>(false);
  const [modalAuthError, setModalAuthError] = useState<string | null>(null);

  // Listen for user auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            setUserProfile(data);
            
            // If user has a saved default broker and no active broker is open, prepare default
            if (data.defaultBrokerId && !activeBroker) {
              const matched = BROKER_OPTIONS.find(b => b.id === data.defaultBrokerId);
              if (matched) {
                setActiveBroker(matched);
              } else if (data.defaultBrokerUrl) {
                setActiveBroker({
                  id: 'custom',
                  name: data.defaultBrokerName || 'Custom Broker',
                  shortName: 'Custom',
                  url: data.defaultBrokerUrl,
                  logo: '🌐',
                  color: 'from-sky-500/20 to-blue-500/10 border-sky-500/30 text-sky-300',
                  tagline: 'Custom Broker Portal'
                });
              }
            }
          }
        } catch (err) {
          console.warn('Error reading user profile from Firestore:', err);
        }
      } else {
        setUserProfile(null);
        setActiveBroker(null);
      }
      setLoadingProfile(false);
    });

    return () => unsubscribe();
  }, []);

  // Action: User clicked a broker option
  const handleBrokerClick = (broker: BrokerOption) => {
    setSelectedPendingBroker(broker);

    // Check if user is logged in
    if (!currentUser) {
      // Step: Ask user to log in first
      setModalAuthError(null);
      setShowLoginModal(true);
      return;
    }

    // Step 1: User is logged in. Check if they want to make this broker their default
    if (userProfile?.defaultBrokerId === broker.id) {
      // Already default, directly launch
      setActiveBroker(broker);
    } else {
      // Ask user if they want to make it default
      setShowDefaultConfirmModal(true);
    }
  };

  // Confirm default selection (User chose Yes)
  const handleConfirmDefault = async () => {
    if (!selectedPendingBroker || !currentUser) return;

    setSavingDefault(true);
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      const updateData = {
        defaultBrokerId: selectedPendingBroker.id,
        defaultBrokerName: selectedPendingBroker.name,
        defaultBrokerUrl: selectedPendingBroker.url,
      };

      await setDoc(docRef, updateData, { merge: true });

      setUserProfile(prev => prev ? { ...prev, ...updateData } : {
        uid: currentUser.uid,
        email: currentUser.email || '',
        username: currentUser.displayName || 'User',
        ...updateData
      });

      setActiveBroker(selectedPendingBroker);
      setShowDefaultConfirmModal(false);
    } catch (err) {
      console.error('Failed to save default broker preference in Firestore:', err);
      // Still proceed with loading
      setActiveBroker(selectedPendingBroker);
      setShowDefaultConfirmModal(false);
    } finally {
      setSavingDefault(false);
    }
  };

  // Decline default selection (User chose "Just this session / No")
  const handleProceedWithoutDefault = () => {
    if (selectedPendingBroker) {
      setActiveBroker(selectedPendingBroker);
    }
    setShowDefaultConfirmModal(false);
  };

  // Handle inline modal login/register
  const handleModalAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalEmail || !modalPassword) {
      setModalAuthError('Please enter email/username and password');
      return;
    }

    const formattedEmail = modalEmail.includes('@') ? modalEmail : `${modalEmail.toLowerCase().trim()}@datawatch.com`;
    setModalAuthLoading(true);
    setModalAuthError(null);

    try {
      let user: FirebaseUser;
      if (modalIsRegister) {
        const cred = await createUserWithEmailAndPassword(auth, formattedEmail, modalPassword);
        user = cred.user;
        const profileData: UserProfile = {
          uid: user.uid,
          email: user.email || formattedEmail,
          username: modalEmail.split('@')[0] || 'User',
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, 'users', user.uid), profileData);
        setUserProfile(profileData);
      } else {
        const cred = await signInWithEmailAndPassword(auth, formattedEmail, modalPassword);
        user = cred.user;
      }

      setCurrentUser(user);
      setShowLoginModal(false);

      // Successfully logged in! Now proceed to Step 1 for the pending broker
      if (selectedPendingBroker) {
        setShowDefaultConfirmModal(true);
      }
    } catch (err: any) {
      console.error('Modal auth error:', err);
      let msg = err.message || 'Authentication failed';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        msg = 'Invalid credentials. Please verify your username/email and password.';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'This user already exists. Switch to Sign In.';
      }
      setModalAuthError(msg);
    } finally {
      setModalAuthLoading(false);
    }
  };

  // Custom URL Submit
  const handleCustomUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;

    let target = customUrl.trim();
    if (!/^https?:\/\//i.test(target)) {
      target = `https://${target}`;
    }

    const customBroker: BrokerOption = {
      id: 'custom',
      name: 'Custom Broker Portal',
      shortName: 'Custom',
      url: target,
      logo: '🌐',
      color: 'from-sky-500/20 to-blue-500/10 border-sky-500/30 text-sky-300',
      tagline: target
    };

    handleBrokerClick(customBroker);
  };

  // Remove default broker
  const handleRemoveDefault = async () => {
    if (!currentUser) return;
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      await setDoc(docRef, { defaultBrokerId: null, defaultBrokerName: null, defaultBrokerUrl: null }, { merge: true });
      setUserProfile(prev => prev ? { ...prev, defaultBrokerId: undefined, defaultBrokerName: undefined, defaultBrokerUrl: undefined } : null);
    } catch (err) {
      console.error('Failed to clear default broker:', err);
    }
  };

  return (
    <div id="broker-portfolio-container" className="w-full space-y-4">

      {/* Top Header Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Broker Portfolio Portal</span>
              </h2>
              {currentUser ? (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Logged in as {userProfile?.username || currentUser.email?.split('@')[0]}</span>
                </span>
              ) : (
                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                  <Lock className="w-3 h-3 text-amber-400" />
                  <span>Sign in required for default save</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Access your live broker account via secure webview. Select your preferred broker portal below.
            </p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {activeBroker ? (
            <button
              onClick={() => setActiveBroker(null)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-sky-400" />
              <span>Switch Broker</span>
            </button>
          ) : userProfile?.defaultBrokerId && (
            <button
              onClick={() => {
                const def = BROKER_OPTIONS.find(b => b.id === userProfile.defaultBrokerId);
                if (def) setActiveBroker(def);
              }}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold border border-sky-400/40 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Open Default ({userProfile.defaultBrokerName || 'Broker'})</span>
            </button>
          )}
        </div>
      </div>

      {/* Portfolio Access Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          onClick={() => setPortfolioMode('shoonya-api')}
          className={`p-3.5 rounded-2xl border transition-all text-left flex items-center justify-between gap-3 cursor-pointer ${
            portfolioMode === 'shoonya-api'
              ? 'bg-slate-800/90 border-amber-500/80 ring-1 ring-amber-500/30 shadow-md'
              : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/40 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 shrink-0">🪙</span>
            <div>
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <span>Shoonya Live API Terminal</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Direct portfolio, cash & P&L sync using your Finvasia API Key
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 border ${
            portfolioMode === 'shoonya-api'
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}>
            Your Broker
          </span>
        </button>

        <button
          onClick={() => setPortfolioMode('web-portals')}
          className={`p-3.5 rounded-2xl border transition-all text-left flex items-center justify-between gap-3 cursor-pointer ${
            portfolioMode === 'web-portals'
              ? 'bg-slate-800/90 border-sky-500/80 ring-1 ring-sky-500/30 shadow-md'
              : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/40 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 shrink-0">🌐</span>
            <div>
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <span>Broker Web Portals & WebViews</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Embedded browser component for 7 Indian broker portals
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 border ${
            portfolioMode === 'web-portals'
              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}>
            Web Portals
          </span>
        </button>
      </div>

      {/* RENDER SHOONYA API TERMINAL OR WEB PORTALS */}
      {portfolioMode === 'shoonya-api' ? (
        <ShoonyaApiTerminal />
      ) : activeBroker ? (
        <div className="space-y-3">
          {/* Active Broker Navigation Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 backdrop-blur-md shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">{activeBroker.logo}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-white">{activeBroker.name}</h3>
                  {userProfile?.defaultBrokerId === activeBroker.id ? (
                    <span className="inline-flex items-center gap-1 text-[9px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold">
                      <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                      <span>Default Broker</span>
                    </span>
                  ) : currentUser && (
                    <button
                      onClick={() => {
                        setSelectedPendingBroker(activeBroker);
                        setShowDefaultConfirmModal(true);
                      }}
                      className="text-[9px] text-sky-400 hover:text-sky-300 underline font-medium cursor-pointer"
                    >
                      Set as Default
                    </button>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 truncate font-mono">
                  {activeBroker.url}
                </div>
              </div>
            </div>

            {/* Quick Actions in Active WebView */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveBroker(null)}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>All Brokers</span>
              </button>

              <a
                href={activeBroker.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 text-xs rounded-lg bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                title="Launch directly in a dedicated secure tab/window if iframe is restricted"
              >
                <ExternalLink className="w-3 h-3 text-sky-400" />
                <span>Open in Window</span>
              </a>
            </div>
          </div>

          {/* Secure Webview Container with Header Controls */}
          <div className="w-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
            <SecureWebView
              url={activeBroker.url}
              title={`${activeBroker.name} Web Portal`}
              height="750px"
              showToolbar={true}
              initialCropped={false}
              initialHeaderProxy={activeBroker.id === 'shoonya' || activeBroker.id === 'zerodha'}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
            />
          </div>

          {/* Helper Security Notice for Bank & Broker Portals */}
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Tip: If your broker requires biometric or SMS hardware keys that block frame embedding, click <strong>Open in Window</strong> above.
              </span>
            </div>
            {userProfile?.defaultBrokerId === activeBroker.id && (
              <button
                onClick={handleRemoveDefault}
                className="text-[10px] text-slate-400 hover:text-rose-400 transition-colors cursor-pointer self-start sm:self-auto"
              >
                Clear Default Preference
              </button>
            )}
          </div>
        </div>
      ) : (
        /* VIEW MODE 2: BROKER SELECTION GRID */
        <div className="space-y-5">
          {/* Default Broker Banner (if configured for this user) */}
          {userProfile?.defaultBrokerId && (
            <div className="bg-gradient-to-r from-sky-950/40 via-blue-950/30 to-slate-900/40 border border-sky-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0">
                  <Star className="w-4 h-4 fill-amber-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Your Default Broker</span>
                    <span className="text-sm font-bold text-white">{userProfile.defaultBrokerName}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Saved to your account profile in Firestore. Click to open directly.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const match = BROKER_OPTIONS.find(b => b.id === userProfile.defaultBrokerId);
                    if (match) setActiveBroker(match);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Launch Default Portal</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleRemoveDefault}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 text-xs transition-colors cursor-pointer"
                  title="Remove Default Broker Setting"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Selection Instruction */}
          <div className="flex items-center justify-between pb-1 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Select Your Broker Web Portal
              </h3>
              <p className="text-xs text-slate-400">
                Choose a broker below to launch in the embedded WebView. You will be asked if you want to set it as your default.
              </p>
            </div>
            <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
              7 Integrated Portals
            </span>
          </div>

          {/* Broker Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {BROKER_OPTIONS.map((broker) => {
              const isUserDefault = userProfile?.defaultBrokerId === broker.id;

              return (
                <div
                  key={broker.id}
                  onClick={() => handleBrokerClick(broker)}
                  className={`group relative bg-slate-900/60 hover:bg-slate-800/80 rounded-2xl p-4 border transition-all cursor-pointer shadow-md hover:shadow-xl flex flex-col justify-between overflow-hidden ${
                    isUserDefault 
                      ? 'border-amber-500/50 ring-1 ring-amber-500/30' 
                      : 'border-slate-800 hover:border-sky-500/40'
                  }`}
                >
                  {/* Top Row: Logo & Badges */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-xl shadow-inner group-hover:scale-105 transition-transform">
                        {broker.logo}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isUserDefault ? (
                          <span className="inline-flex items-center gap-1 text-[9px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                            <Star className="w-2.5 h-2.5 fill-amber-300" />
                            Default
                          </span>
                        ) : broker.badge ? (
                          <span className="text-[9px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full font-medium">
                            {broker.badge}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Broker Title & Description */}
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors flex items-center gap-1.5">
                        <span>{broker.name}</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {broker.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-slate-400 font-mono truncate max-w-[150px]">
                      {broker.url.replace(/^https?:\/\//, '')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 group-hover:translate-x-0.5 transition-transform">
                      <span>Launch</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom URL Input Box */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Or Enter Any Other Custom Broker / Bank URL
              </h4>
            </div>

            <form onSubmit={handleCustomUrlSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="e.g. https://neo.kotaksecurities.com or https://trade.icicidirect.com..."
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl border border-sky-400/30 transition-all shadow-md cursor-pointer shrink-0"
              >
                Launch URL
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: LOGIN REQUIRED MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Login Required</h3>
                  <p className="text-[11px] text-slate-400">Authenticate to select your default broker</p>
                </div>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-slate-500 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Notice */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  You selected {selectedPendingBroker?.name}.
                </p>
                <p className="text-[11px] text-amber-300/80">
                  Please log in to your Datawatch account first. Once logged in, you can set this broker as your default portal in the webview.
                </p>
              </div>
            </div>

            {/* Inline Quick Login Form */}
            <form onSubmit={handleModalAuthSubmit} className="space-y-2.5">
              {modalAuthError && (
                <div className="p-2 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{modalAuthError}</span>
                </div>
              )}

              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Username or Email
                </label>
                <input
                  type="text"
                  value={modalEmail}
                  onChange={(e) => setModalEmail(e.target.value)}
                  placeholder="Enter email or username"
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl focus:border-sky-500 outline-none text-white"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={modalPassword}
                  onChange={(e) => setModalPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl focus:border-sky-500 outline-none text-white"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setModalIsRegister(!modalIsRegister)}
                  className="text-xs text-sky-400 hover:text-sky-300 underline cursor-pointer"
                >
                  {modalIsRegister ? 'Already have account? Sign In' : 'Need an ID? Create Account'}
                </button>

                <button
                  type="submit"
                  disabled={modalAuthLoading}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  {modalAuthLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : modalIsRegister ? (
                    <UserPlus className="w-3.5 h-3.5" />
                  ) : (
                    <LogIn className="w-3.5 h-3.5" />
                  )}
                  <span>{modalIsRegister ? 'Create & Proceed' : 'Sign In & Proceed'}</span>
                </button>
              </div>
            </form>

            <div className="pt-2 border-t border-slate-800/80 text-center">
              <span className="text-[10px] text-slate-500">
                You can also use the User Login box in the top right header at any time.
              </span>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: STEP 1 DEFAULT BROKER CONFIRMATION MODAL */}
      {showDefaultConfirmModal && selectedPendingBroker && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            
            {/* Modal Header */}
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-2xl shrink-0">
                {selectedPendingBroker.logo}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Set {selectedPendingBroker.name} as Default?
                </h3>
                <p className="text-[11px] text-slate-400">
                  Step 1: Default Broker Portal Configuration
                </p>
              </div>
            </div>

            {/* Question Body */}
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                Would you like <strong className="text-white">{selectedPendingBroker.name}</strong> to be selected and used as your <strong className="text-amber-300">default broker site</strong> in the WebView?
              </p>

              <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-[11px] space-y-1">
                <div className="text-slate-400 font-semibold">Broker Site URL:</div>
                <div className="text-sky-300 font-mono truncate">{selectedPendingBroker.url}</div>
                <div className="text-slate-500 text-[10px] pt-1">
                  ✓ If you select <strong>Yes</strong>, this portal will automatically load by default for your account whenever you visit the Portfolio section.
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
              <button
                onClick={handleConfirmDefault}
                disabled={savingDefault}
                className="w-full sm:flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {savingDefault ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Yes, Set as Default</span>
              </button>

              <button
                onClick={handleProceedWithoutDefault}
                disabled={savingDefault}
                className="w-full sm:flex-1 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <span>Just This Once (No)</span>
              </button>

              <button
                onClick={() => setShowDefaultConfirmModal(false)}
                disabled={savingDefault}
                className="w-full sm:w-auto py-2 px-3 text-slate-500 hover:text-slate-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
