import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogIn, Mail, Lock, AlertCircle, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login, authConfig } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const showDemoQuickFill = Boolean(authConfig?.exposeDemoLogin);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.message || 'Login failed. Please check your credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#1D4ED8] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo & Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/15 backdrop-blur-md rounded-2xl border border-sky-200/30 mb-4 shadow-lg">
            <ShieldCheck className="w-8 h-8 text-sky-100" />
          </div>
          <h1 className="text-3xl font-display font-black text-white tracking-tight">Soliexlifesciences</h1>
          <p className="text-sm text-sky-100/90 mt-1 font-medium">Enterprise Resource Planning System</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-sky-100">
          <div className="text-center mb-6">
            <h2 className="text-lg font-bold text-slate-900">Sign In to Workspace</h2>
            <p className="text-xs text-slate-500 mt-1">Enter your corporate credentials to access ERP modules</p>
          </div>

          {error && (
            <div className="mb-4 flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="text-xs text-red-700 font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-100 transition-all"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-100 transition-all"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] disabled:opacity-50 text-white text-sm font-bold rounded-lg shadow-md hover:shadow-lg transition-all uppercase tracking-wider"
            >
              {loading ? (
                <span className="animate-pulse">Authenticating...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Development / Staging Demo Accounts (hidden automatically in ENV=production) */}
          {showDemoQuickFill && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center mb-3">
                Development Demo Accounts
              </p>
              <div className="space-y-2">
                {[
                  { email: 'admin@soilexlifescience.com', password: 'admin123', role: 'Executive Admin' },
                  { email: 'priya.n@soilexlifescience.com', password: 'hr123', role: 'HR Manager' },
                  { email: 'hoan.vu@soilexlifescience.com', password: 'emp123', role: 'Sales & Export Emp' },
                  { email: 'rajesh.s@soilexlifescience.com', password: 'qa123', role: 'QA Lab Director' },
                ].map((cred, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setEmail(cred.email);
                      setPassword(cred.password);
                      setError('');
                    }}
                    className="w-full text-left p-2.5 bg-slate-50 hover:bg-sky-50 rounded-lg border border-slate-200 hover:border-sky-200 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-600 group-hover:text-[#0284C7]">{cred.email}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{cred.role}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-sky-100/75 mt-6">
          © 2026 Soliexlifesciences • Enterprise Resource Planning
        </p>
      </div>
    </div>
  );
}
