import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { authStart, authSuccess, authFail } from '../redux/authSlice';
import api from '../services/api';
import { ShieldAlert, UserCheck } from 'lucide-react';

const GoogleAuthButton = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [showModal, setShowModal] = useState(false);
  const [mockEmail, setMockEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleMockLogin = async (e) => {
    e.preventDefault();
    if (!mockEmail) return;

    setLoading(true);
    dispatch(authStart());
    try {
      const payload = {
        credential: `mock_${mockEmail.toLowerCase().trim()}`,
      };

      const response = await api.post('/auth/google-login', payload);
      dispatch(authSuccess(response.data));
      setShowModal(false);
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      dispatch(authFail(err.response?.data?.detail || "Google Login failed"));
    } finally {
      setLoading(false);
    }
  };

  const selectPreset = (email) => {
    setMockEmail(email);
  };

  return (
    <div className="w-full">
      {/* Sign in with Google Button */}
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 transition-all duration-200 cursor-pointer font-medium text-sm"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="#EA4335"
            d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.642 1.09 14.974 0 12 0 7.354 0 3.307 2.69 1.268 6.609l3.998 3.156z"
          />
          <path
            fill="#4285F4"
            d="M16.04 15.345c1.16-.982 1.87-2.427 1.87-4.227 0-.418-.036-.827-.109-1.227H12v4.618h5.618c-.242 1.227-.927 2.273-1.964 2.964l3.528 2.727c2.063-1.9 3.255-4.7 3.255-7.982 0-.29-.027-.582-.073-.873H12V0H0v24h12c5.618 0 10.4-3.564 12.382-8.655l-3.998-3.156z"
          />
          <path
            fill="#FBBC05"
            d="M1.268 17.391A11.954 11.954 0 0 1 0 12c0-1.9.436-3.709 1.268-5.327l3.998 3.156A6.982 6.982 0 0 0 4.909 12c0 1.282.346 2.482.955 3.527l-3.998 3.156c1.027 1.9 2.509 3.482 4.29 4.545l3.998-3.156a7.072 7.072 0 0 1-5.884-4.873z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.273 0 6.018-1.082 8.018-2.927l-3.527-2.727c-1.245.836-2.836 1.345-4.491 1.345-3.482 0-6.436-2.355-7.491-5.527L.51 17.309C2.636 21.31 6.973 24 12 24z"
          />
        </svg>
        <span>Sign in with Google</span>
      </button>

      {/* Simulator Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md px-4 select-none">
          <div className="w-full max-w-md glass-card-glow rounded-xl p-6 border border-slate-700/60 animate-fade-in">
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-800 text-indigo-400">
              <UserCheck size={24} />
              <h3 className="text-lg font-bold text-white">Google OAuth Simulator</h3>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-5">
              Since we are running in local development mode, this simulator replicates the Google OAuth payload verification. 
              The backend will automatically find or register the user and return valid JWT sessions.
            </p>

            {/* Presets */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-slate-300 mb-2.5">Simulate as seeded users:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => selectPreset('alice@taskmanager.com')}
                  className="px-3 py-2 text-left bg-slate-900/60 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 transition truncate"
                >
                  Alice (Standard User)
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset('diana@taskmanager.com')}
                  className="px-3 py-2 text-left bg-slate-900/60 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 transition truncate"
                >
                  Diana (Standard User)
                </button>
              </div>
            </div>

            <form onSubmit={handleMockLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">
                  Or enter any Google Email:
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. yourname@gmail.com"
                  value={mockEmail}
                  onChange={(e) => setMockEmail(e.target.value)}
                  className="w-full glass-input text-sm"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                  ) : (
                    <span>Verify & Login</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleAuthButton;
