import React, { useState, useEffect } from 'react';
import { 
  LogIn, 
  UserPlus, 
  LogOut, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  Mail
} from 'lucide-react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile } from '../types';

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthWidget: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  
  // Form fields
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // States
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Switch mode helper with state reset
  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  // Listen for auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Fetch custom user profile from Firestore
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          } else {
            setUserProfile({
              uid: user.uid,
              email: user.email || '',
              username: user.displayName || user.email?.split('@')[0] || 'User',
            });
          }
        } catch (err) {
          console.error('Error fetching user profile from Firestore:', err);
          setUserProfile({
            uid: user.uid,
            email: user.email || '',
            username: user.displayName || user.email?.split('@')[0] || 'User',
          });
        }
      } else {
        setUserProfile(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email) {
      setErrorMsg('Please enter your email');
      return;
    }

    // Format email if user entered standard username or email
    const formattedEmail = email.includes('@') ? email.trim() : `${email.toLowerCase().trim()}@datawatch.com`;

    setLoading(true);

    try {
      if (authMode === 'forgot') {
        // Send official Firebase password reset email
        await sendPasswordResetEmail(auth, formattedEmail);
        setSuccessMsg('Reset link sent! Check your inbox.');
      } else if (authMode === 'register') {
        if (!password) {
          setErrorMsg('Please choose a password');
          setLoading(false);
          return;
        }

        // Create user ID in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, formattedEmail, password);
        const user = userCredential.user;

        const profileData: UserProfile = {
          uid: user.uid,
          email: user.email || formattedEmail,
          username: username.trim() || email.split('@')[0] || 'User',
          createdAt: new Date().toISOString(),
        };

        // Save profile data to Firestore
        try {
          await setDoc(doc(db, 'users', user.uid), profileData);
        } catch (dbErr) {
          console.warn('Firestore doc write warning:', dbErr);
        }

        setUserProfile(profileData);
        setSuccessMsg('Account created!');
        setUsername('');
        setPassword('');
      } else {
        if (!password) {
          setErrorMsg('Please enter password');
          setLoading(false);
          return;
        }

        // Sign in existing user
        await signInWithEmailAndPassword(auth, formattedEmail, password);
        setSuccessMsg('Logged in!');
        setPassword('');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      let msg = err.message || 'Auth failed';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid username/email or password';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'User ID/email in use. Try login.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password min 6 chars.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await signOut(auth);
      setSuccessMsg('Logged out');
    } catch (err: any) {
      setErrorMsg('Failed to log out');
    }
  };

  return (
    <div className="relative z-30 w-full max-w-xs sm:max-w-sm md:max-w-[260px]">
      <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-2.5 text-[#D1D4DC] hover:border-[#363C4E] transition-colors">
        {currentUser ? (
          /* LOGGED IN USER PROFILE DISPLAY */
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[#2A2E39] pb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#2962FF] flex items-center justify-center font-bold text-white text-xs shrink-0">
                  {userProfile?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F0F3FA] leading-tight truncate">
                    {userProfile?.username || 'Datawatch User'}
                  </div>
                  <div className="text-[9px] text-[#787B86] truncate max-w-[130px]">
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-0.5 text-[9px] bg-[#089981]/15 text-[#089981] border border-[#089981]/30 px-1.5 py-0.5 rounded font-medium shrink-0">
                <ShieldCheck className="w-2.5 h-2.5 text-[#089981]" />
                Verified
              </span>
            </div>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-1 py-1 px-2 rounded-lg bg-[#F23645]/10 hover:bg-[#F23645]/20 text-[#F23645] border border-[#F23645]/30 font-medium text-[10px] transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Log Out</span>
            </button>
          </div>
        ) : (
          /* COMPACT LOGIN / CREATE USER ID / FORGOT PASSWORD FORM */
          <form onSubmit={handleAuthSubmit} className="space-y-1.5">
            {/* Top Bar matching clock header */}
            <div className="flex items-center justify-between border-b border-[#2A2E39] pb-1.5">
              <div className="flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-[#2962FF]" />
                <span className="text-[11px] font-semibold text-[#F0F3FA] leading-tight">
                  {authMode === 'forgot' ? 'Reset Password' : authMode === 'register' ? 'Create User ID' : 'User Login'}
                </span>
              </div>
              
              {/* Quick toggle mode buttons */}
              <div className="flex items-center gap-1">
                {authMode === 'login' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[9px] text-[#787B86] hover:text-[#D1D4DC] transition-colors cursor-pointer mr-0.5"
                      title="Forgot your password?"
                    >
                      Forgot?
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="text-[9px] font-semibold text-[#F0F3FA] bg-[#1A1F2E] hover:bg-[#22283A] px-1.5 py-0.5 rounded border border-[#2A2E39] transition-colors cursor-pointer"
                    >
                      + New ID
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-[9px] font-semibold text-[#F0F3FA] bg-[#1A1F2E] hover:bg-[#22283A] px-1.5 py-0.5 rounded border border-[#2A2E39] transition-colors cursor-pointer"
                  >
                    ← Sign In
                  </button>
                )}
              </div>
            </div>

            {/* Input Row 1 */}
            {authMode === 'register' ? (
              <div className="grid grid-cols-2 gap-1">
                <input
                  id="auth-username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full bg-[#0B0E14] border border-[#2A2E39] text-[10px] px-1.5 py-1 rounded focus:border-[#2962FF] outline-none placeholder:text-[#787B86] text-[#F0F3FA] leading-none"
                />
                <input
                  id="auth-email-input"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email / ID"
                  className="w-full bg-[#0B0E14] border border-[#2A2E39] text-[10px] px-1.5 py-1 rounded focus:border-[#2962FF] outline-none placeholder:text-[#787B86] text-[#F0F3FA] leading-none"
                  required
                />
              </div>
            ) : authMode === 'forgot' ? (
              <div>
                <input
                  id="auth-forgot-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Registered email address"
                  className="w-full bg-[#0B0E14] border border-[#2A2E39] text-[10px] px-2 py-1 rounded focus:border-[#2962FF] outline-none placeholder:text-[#787B86] text-[#F0F3FA] leading-none"
                  required
                />
              </div>
            ) : (
              <div>
                <input
                  id="auth-email-input"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Username or Email"
                  className="w-full bg-[#0B0E14] border border-[#2A2E39] text-[10px] px-2 py-1 rounded focus:border-[#2962FF] outline-none placeholder:text-[#787B86] text-[#F0F3FA] leading-none"
                  required
                />
              </div>
            )}

            {/* Input Row 2 */}
            {authMode === 'forgot' ? (
              <div>
                <button
                  id="auth-reset-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full py-1 px-2.5 rounded text-[10px] font-bold bg-[#F59E0B] hover:bg-[#D97706] text-[#0B0E14] transition-colors cursor-pointer flex items-center justify-center gap-1 shrink-0 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <>
                      <Mail className="w-3 h-3 shrink-0" />
                      <span>Send Password Reset Email</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <div className="relative flex-1 min-w-0">
                  <input
                    id="auth-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-[#0B0E14] border border-[#2A2E39] text-[10px] px-2 py-1 rounded pr-5 focus:border-[#2962FF] outline-none placeholder:text-[#787B86] text-[#F0F3FA] leading-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1 top-1.5 text-[#787B86] hover:text-[#D1D4DC] cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                  </button>
                </div>

                <button
                  id="auth-submit-btn"
                  type="submit"
                  disabled={loading}
                  className="py-1 px-2.5 rounded text-[10px] font-bold bg-[#2962FF] hover:bg-[#1E53E5] text-white transition-colors cursor-pointer flex items-center justify-center gap-1 shrink-0 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : authMode === 'register' ? (
                    <>
                      <UserPlus className="w-3 h-3 shrink-0" />
                      <span>Create</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-3 h-3 shrink-0" />
                      <span>Login</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Inline Micro Notification (Error or Success) */}
            {errorMsg && (
              <div className="text-[9px] text-[#F23645] flex items-center gap-1 truncate pt-0.5" title={errorMsg}>
                <AlertCircle className="w-2.5 h-2.5 shrink-0 text-[#F23645]" />
                <span className="truncate">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="text-[9px] text-[#089981] flex items-center gap-1 truncate pt-0.5" title={successMsg}>
                <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-[#089981]" />
                <span className="truncate">{successMsg}</span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
