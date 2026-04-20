'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { FaEye, FaEyeSlash, FaEnvelope, FaLock } from 'react-icons/fa';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    router.push(profile?.role === 'owner' ? '/dashboard' : '/client');
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-gray-50 md:bg-white">

      {/* LEFT SIDE - Marketing (Visible on Desktop) */}
      <div className="hidden md:flex flex-col justify-center items-center relative overflow-hidden bg-gradient-to-br from-purple-600 to-pink-500 text-white p-10">
        <div className="absolute w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl top-10 left-10 animate-pulse" />
        <div className="absolute w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl bottom-10 right-10" />
        <h1 className="text-5xl font-extrabold mb-4 z-10 tracking-tight">🚀 TechFast</h1>
        <p className="text-xl text-center max-w-sm z-10 opacity-90 font-medium">
          Build, scale and grow your business with powerful IT solutions.
        </p>
        <div className="mt-12 text-sm font-semibold py-2 px-4 bg-white/10 rounded-full border border-white/20 z-10">
          ✨ Trusted by 1200+ clients
        </div>
      </div>

      {/* RIGHT SIDE - Form */}
      <div className="flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-2xl md:shadow-none border md:border-transparent border-gray-100">

          {/* Mobile Logo */}
          <div className="md:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white text-lg shadow-lg shadow-purple-200">
              🚀
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">TechFast</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
              Welcome Back 👋
            </h2>
            <p className="text-gray-500 text-sm">Please enter your details to sign in.</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3.5 rounded-2xl mb-6 text-sm border border-red-100 flex items-center gap-2">
              <span className="shrink-0">⚠️</span> {error}
            </div>
          )}

          <div className="flex flex-col gap-5">

            {/* EMAIL */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  className="w-full border border-gray-200 rounded-2xl pl-12 pr-4 py-3.5 text-gray-900 bg-gray-50/50 outline-none focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all text-base"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors" />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  className="w-full border border-gray-200 rounded-2xl pl-12 pr-12 py-3.5 text-gray-900 bg-gray-50/50 outline-none focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all text-base"
                />
                <button
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-110 active:scale-90 p-1 relative overflow-hidden"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition duration-200"></span>
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* LOGIN BUTTON */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-purple-600 text-white hover:bg-purple-700 py-4 rounded-2xl font-bold relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:hover:scale-105 md:hover:shadow-lg active:scale-95 active:shadow-md disabled:opacity-60 text-base shadow-xl shadow-purple-100 flex items-center justify-center mt-2 group"
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition duration-200"></span>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              )}
            </button>

          </div>

          {/* FOOTER */}
          <div className="flex flex-col gap-6 mt-10">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-gray-400 font-medium">Alternative Actions</span></div>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm font-semibold">
              <span className="text-gray-400 cursor-pointer hover:text-purple-600 transition-colors">
                Forgot password?
              </span>
              <span className="text-gray-400">
                New user?{' '}
                <span className="text-purple-600 cursor-pointer hover:underline">
                  Create Account
                </span>
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}