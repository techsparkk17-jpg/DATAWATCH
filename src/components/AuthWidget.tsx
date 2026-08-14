import React, { useState, useEffect } from 'react';
import { 
  User, 
  Lock, 
  Mail, 
  LogIn, 
  UserPlus, 
  LogOut, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  KeyRound,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile } from '../types';

export const AuthWidget: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  
  // Form fields
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // States
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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

    if (!email || !password) {
      setErrorMsg('Please enter email/username and password');
      return;
    }

    // Format email if user entered standard username or email
    const formattedEmail = email.includes('@') ? email : `${email.toLowerCase().trim()}@datawatch.com`;

    setLoading(true);

    try {
      if (isRegisterMode) {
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
        setSuccessMsg('Account created successfully! Welcome to Datawatch.');
        setUsername('');
        setPassword('');
      } else {
        // Sign in existing user
        await signInWithEmailAndPassword(auth, formattedEmail, password);
        setSuccessMsg('Logged in successfully!');
        setPassword('');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      let msg = err.message || 'Authentication failed';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid username/email or password';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'This user ID/email is already registered. Try logging in.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters.';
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
      setSuccessMsg('Logged out successfully');
    } catch (err: any) {
      setErrorMsg('Failed to log out');
    }
  };

  return (
    <div className="relative z-30 w-full max-w-xs sm:max-w-sm md:max-w-[240px]">
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-2.5 text-slate-100 shadow-2xl transition-all">
        {currentUser ? (
          /* LOGGED IN USER PROFILE DISPLAY */
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center font-bold text-white text-xs border border-sky-400/30 shrink-0">
                  {userProfile?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white leading-tight truncate">
                    {userProfile?.username || 'Datawatch User'}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate">
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full font-medium shrink-0">
                <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                Firebase
              </span>
            </div>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-1 py-1 px-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-medium text-[11px] transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Log Out</span>
            </button>
          </div>
        ) : (
          /* LOGIN / CREATE USER ID FORM */
          <form onSubmit={handleAuthSubmit} className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-sky-400" />
                {isRegisterMode ? 'Create User ID' : 'User Login'}
              </h3>
              <span className="text-[9px] text-slate-400 bg-slate-950 px-1 py-0.5 rounded border border-slate-800">
                Firebase
              </span>
            </div>

            {errorMsg && (
              <div className="p-1.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] flex items-start gap-1">
                <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                <span className="leading-tight">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] flex items-start gap-1">
                <CheckCircle2 className="w-3 h-3 shrink-0 mt-0.5" />
                <span className="leading-tight">{successMsg}</span>
              </div>
            )}

            {isRegisterMode && (
              <div>
                <input
                  id="auth-username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full bg-slate-950 border border-slate-800 text-[11px] px-2 py-1 rounded focus:border-sky-500 outline-none placeholder:text-slate-600 text-white"
                />
              </div>
            )}

            <div>
              <input
                id="auth-email-input"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRegisterMode ? "Email address" : "Username / Email"}
                className="w-full bg-slate-950 border border-slate-800 text-[11px] px-2 py-1 rounded focus:border-sky-500 outline-none placeholder:text-slate-600 text-white"
                required
              />
            </div>

            <div className="relative">
              <input
                id="auth-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-slate-950 border border-slate-800 text-[11px] px-2 py-1 rounded pr-6 focus:border-sky-500 outline-none placeholder:text-slate-600 text-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1.5 top-1.5 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </button>
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              <button
                id="auth-login-btn"
                type={!isRegisterMode ? "submit" : "button"}
                onClick={(e) => {
                  if (isRegisterMode) {
                    e.preventDefault();
                    setIsRegisterMode(false);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }
                }}
                disabled={loading}
                className={`flex-1 py-1.5 px-1.5 rounded text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                  !isRegisterMode
                    ? 'bg-sky-600 hover:bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-900/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {loading && !isRegisterMode ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-3 h-3 shrink-0" />
                    <span>Login</span>
                  </>
                )}
              </button>

              <button
                id="auth-create-btn"
                type={isRegisterMode ? "submit" : "button"}
                onClick={(e) => {
                  if (!isRegisterMode) {
                    e.preventDefault();
                    setIsRegisterMode(true);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }
                }}
                disabled={loading}
                className={`flex-1 py-1.5 px-1.5 rounded text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                  isRegisterMode
                    ? 'bg-sky-600 hover:bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-900/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-sky-400 border-slate-700'
                }`}
              >
                {loading && isRegisterMode ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-3 h-3 shrink-0" />
                    <span>Create User ID</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
