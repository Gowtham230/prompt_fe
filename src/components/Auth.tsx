import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useStore } from '../store/useStore';
import type { User } from '../types/api';

export function Auth() {
  const queryClient = useQueryClient();
  const setUser = useStore((state) => state.setUser);
  const setCurrentConversationId = useStore((state) => state.setCurrentConversationId);
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        // Sign Up Flow
        const response = await apiClient.post<User>('/api/auth/signup', {
          email,
          password,
          name,
        });
        queryClient.clear();
        setCurrentConversationId(null);
        setUser(response.data);
      } else {
        // Sign In Flow
        const response = await apiClient.post<User>('/api/auth/signin', {
          email,
          password,
        });
        queryClient.clear();
        setCurrentConversationId(null);
        setUser(response.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail || 
        'An error occurred. Please verify your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_100%_200px,rgba(16,185,129,0.08),rgba(15,23,42,0))]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_0%_800px,rgba(16,185,129,0.05),rgba(15,23,42,0))]" />
      
      <div className="w-full max-w-md z-10 space-y-6">
        {/* Logo/Icon */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400 text-xl shadow-lg shadow-emerald-500/10">
            R
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-4">
            Recovery & Prevention Hub
          </h1>
          <p className="text-sm text-slate-400 max-w-xs">
            Multimodal GenAI recovery companion and caregiver safety portal.
          </p>
        </div>

        {/* Card Body */}
        <div className="bg-[#0b101c]/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-8 shadow-2xl shadow-black/40">
          
          {/* Slider tab headers */}
          <div className="grid grid-cols-2 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800/50 mb-8">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(false);
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-all ${
                !isSignUp 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(true);
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-all ${
                isSignUp 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-medium leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Gowtham"
                  className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-lg px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="gowthamd2305@gmail.com"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-lg px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-lg px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] mt-6 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition shadow-lg shadow-emerald-700/20 disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : isSignUp ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        {/* Seed helper tooltip */}
        {!isSignUp && (
          <div className="p-4 bg-slate-900/40 border border-slate-800/60 rounded-xl text-center text-xs text-slate-500 leading-relaxed">
            💡 <strong>Seeded Account</strong>: Log in with <code className="text-emerald-400 font-mono">gowthamd2305@gmail.com</code> and password <code className="text-emerald-400 font-mono">gowtham123</code>.
          </div>
        )}
      </div>
    </div>
  );
}
