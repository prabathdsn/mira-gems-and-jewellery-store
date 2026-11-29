'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, User, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Authentication failed. Please verify credentials.');
        setLoading(false);
        return;
      }

      // Successful login -> refresh page to load dashboard
      router.refresh();
    } catch {
      setError('Connection error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0d0b] flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-amber-500 selection:text-black">
      {/* Subtle Ambient Gold Glow Background */}
      <div className="fixed inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600 via-stone-900 to-transparent" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        {/* Brand Logo & Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex justify-center p-3 rounded-2xl bg-stone-900/80 border border-amber-500/20 shadow-2xl backdrop-blur-md">
            <Image
              src="/images/logo.png"
              alt="Mira Gems and Jewelry"
              width={160}
              height={44}
              priority
              className="h-10 w-auto object-contain filter drop-shadow-[0_2px_10px_rgba(217,119,6,0.3)]"
            />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-stone-100 font-light tracking-wide">
            Atelier Portal
          </h2>
          <p className="text-xs uppercase tracking-[0.25em] text-amber-500/80 font-sans font-medium">
            Authorized Personnel Access Only
          </p>
        </div>

        {/* Login Card */}
        <div className="mt-8 bg-stone-900/90 border border-stone-800 rounded-2xl shadow-2xl backdrop-blur-xl p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-300 font-semibold mb-2">
                Administrator Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  className="w-full bg-stone-950/80 border border-stone-700/80 rounded-xl pl-10 pr-4 py-3 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-300 font-semibold mb-2">
                Master Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="w-full bg-stone-950/80 border border-stone-700/80 rounded-xl pl-10 pr-4 py-3 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-semibold text-xs uppercase tracking-[0.2em] rounded-xl transition-all duration-300 shadow-lg shadow-amber-900/30 flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Unlock Dashboard</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Credential Hint */}
          <div className="p-3 rounded-xl bg-stone-950/60 border border-stone-800 text-[11px] text-stone-400 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-500/90 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Default Credentials:</span>
            </div>
            <p>
              Username: <code className="text-stone-200 bg-stone-900 px-1.5 py-0.5 rounded">admin</code> | 
              Password: <code className="text-stone-200 bg-stone-900 px-1.5 py-0.5 rounded">mira_admin_2026</code>
            </p>
          </div>
        </div>

        {/* Back to store link */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-xs text-stone-400 hover:text-amber-400 transition-colors uppercase tracking-wider"
          >
            ← Return to Storefront
          </a>
        </div>
      </div>
    </div>
  );
}
