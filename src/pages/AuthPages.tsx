import React, { useState } from 'react';
import { Crown, Mail, Lock, User, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthPagesProps {
  mode: 'login' | 'register';
  onNavigate: (path: string) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({ mode, onNavigate }) => {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, setDemoAdmin } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, name);
      }
      onNavigate('/account');
    } catch (err: any) {
      console.warn('Auth error:', err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password. You can also sign in with Google or use the Demo Quick Login.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Please sign in instead.');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      onNavigate('/account');
    } catch (err: any) {
      console.warn('Google sign-in error:', err);
      setError('Google Sign-In was cancelled or not allowed in this preview. You can use Email login or Demo Access below.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCustomer = async () => {
    try {
      setLoading(true);
      await loginWithEmail('patron@royalthreads.in', 'RoyalPatron2026!');
      onNavigate('/account');
    } catch (e) {
      // If demo account doesn't exist yet, register it automatically
      try {
        await registerWithEmail('patron@royalthreads.in', 'RoyalPatron2026!', 'Maharaja Vikramaditya');
        onNavigate('/account');
      } catch (err) {
        console.warn('Demo login note:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAdmin = () => {
    setDemoAdmin();
    onNavigate('/admin');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/40 shadow-2xl space-y-6 foam-card">
        
        {/* Emblem */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#5E0619] via-[#8B112B] to-[#A81B3A] flex items-center justify-center mx-auto shadow-xl border-2 border-[#D4AF70]">
            <Crown className="w-8 h-8 text-[#D4AF70]" />
          </div>
          <h2 className="font-royal text-2xl font-black text-[#171414] dark:text-[#FFF9F0]">
            {mode === 'login' ? 'Patron Royal Sign In' : 'Join The Royal Dynasty'}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {mode === 'login' ? 'Access your orders, saved sizes, and private lookbooks' : 'Create your ceremonial couture patron profile'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Google One-Click Button */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          type="button"
          className="w-full py-3 px-4 rounded-xl border border-gray-300 dark:border-zinc-700 hover:border-[#8B112B] dark:hover:border-[#E84A6A] bg-white dark:bg-[#1C0F15] text-gray-800 dark:text-gray-100 font-bold text-xs flex items-center justify-center gap-3 transition shadow-sm hover:shadow"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 dark:border-zinc-800 w-full"></div>
          <span className="bg-white dark:bg-[#160C10] px-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider relative">
            Or with Email
          </span>
        </div>

        {/* Email Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Your Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikramaditya Rathore"
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patron@royalthreads.in"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : mode === 'login' ? 'Sign In to Royal Threads' : 'Create Royal Account'}</span>
            <ArrowRight className="w-4 h-4 text-[#D4AF70]" />
          </button>
        </form>

        {/* Quick Demo Access Bar */}
        <div className="p-4 rounded-2xl bg-[#EDE1D0]/60 dark:bg-[#200D15] border border-[#D4AF70]/40 space-y-2 text-center">
          <p className="text-[11px] font-bold text-[#8B112B] dark:text-[#E84A6A] uppercase tracking-wider flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF70]" /> Instant Evaluation & Testing
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleDemoCustomer}
              type="button"
              className="flex-1 py-1.5 px-2 rounded-lg bg-white dark:bg-[#160C10] border border-[#D4AF70]/50 text-[11px] font-bold text-gray-800 dark:text-gray-200 hover:bg-[#FFF9F0] dark:hover:bg-[#2A1520]"
            >
              Demo Patron
            </button>
            <button
              onClick={handleDemoAdmin}
              type="button"
              className="flex-1 py-1.5 px-2 rounded-lg bg-[#8B112B] text-[#D4AF70] text-[11px] font-bold hover:bg-[#A81B3A] flex items-center justify-center gap-1"
            >
              <Crown className="w-3 h-3" /> Admin Portal
            </button>
          </div>
        </div>

        {/* Toggle between Login and Register */}
        <div className="text-center text-xs text-gray-600 dark:text-gray-400">
          {mode === 'login' ? (
            <p>
              New to Royal Threads?{' '}
              <button
                onClick={() => onNavigate('/register')}
                className="font-bold text-[#8B112B] dark:text-[#E84A6A] hover:underline"
              >
                Register Patron Profile
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                onClick={() => onNavigate('/login')}
                className="font-bold text-[#8B112B] dark:text-[#E84A6A] hover:underline"
              >
                Sign In Here
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
