import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFail, clearError } from '../redux/authSlice';
import api from '../services/api';
import GoogleAuthButton from '../components/GoogleAuthButton';
import { Eye, EyeOff, ShieldAlert, CheckSquare as LogoIcon } from 'lucide-react';

const Register = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    dispatch(clearError());
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !password) return;

    dispatch(authStart());
    try {
      const response = await api.post('/auth/register', {
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password,
        profile_image: `https://api.dicebear.com/7.x/adventurer/svg?seed=${firstName}`,
      });

      setSuccessMsg("Account successfully created! Authenticating...");
      
      // Delay slightly for visual feedback
      setTimeout(() => {
        dispatch(authSuccess(response.data));
        router.push('/dashboard');
      }, 1000);
      
    } catch (err) {
      console.error(err);
      dispatch(authFail(err.response?.data?.email?.[0] || err.response?.data?.password?.[0] || err.response?.data?.detail || "Registration failed. Try again."));
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950 px-4 py-8 select-none">
      <Head>
        <title>Register | Taskify Task Manager</title>
      </Head>

      <div className="w-full max-w-md glass-card rounded-2xl p-8 animate-fade-in relative z-10">
        {/* Header Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-indigo-600 p-3 rounded-2xl mb-3 shadow-lg shadow-indigo-600/30 progress-ring-glow">
            <LogoIcon size={24} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Create Account</h2>
          <p className="text-xs text-slate-400 mt-1">Get started with your custom dashboard</p>
        </div>

        {/* System Messages */}
        {error && (
          <div className="flex items-start gap-3 p-3 mb-5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-400">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}
        {successMsg && (
          <div className="p-3 mb-5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400">
            <p>{successMsg}</p>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">First Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Alice"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full glass-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Last Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Johnson"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full glass-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. alice@taskmanager.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Min 8 chars, 1 capital, 1 symbol"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass-input text-sm pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-lg text-sm font-bold tracking-wide transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
            ) : (
              <span>Register</span>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-slate-800"></div>
          <span className="px-3 text-xs text-slate-500 font-medium uppercase tracking-wider">or</span>
          <div className="flex-1 border-t border-slate-800"></div>
        </div>

        {/* Social Authentication */}
        <GoogleAuthButton />

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 mt-8">
          Already have an account?{' '}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
