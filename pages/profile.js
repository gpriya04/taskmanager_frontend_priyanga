import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import Layout from '../components/Layout';
import api from '../services/api';
import { updateProfile } from '../redux/authSlice';
import { 
  User, Mail, ShieldAlert, Sparkles, AlertCircle, Save, CheckCircle2,
  Lock, Calendar, Globe, RefreshCcw
} from 'lucide-react';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [profileImage, setProfileImage] = useState('');
  
  // UI States
  const [submitLoading, setSubmitLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Built-in cool avatars to pick from
  const avatarChoices = [
    `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.first_name || 'User'}`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.first_name || 'User'}`,
    `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user?.first_name || 'User'}`,
    `https://api.dicebear.com/7.x/lorelei/svg?seed=${user?.first_name || 'User'}`,
    `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${user?.first_name || 'User'}`,
  ];

  // Sync profile details on mount
  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setProfileImage(user.profile_image || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setErrorMsg('First name and last name are required.');
      return;
    }

    try {
      setSubmitLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const payload = {
        first_name: firstName,
        last_name: lastName,
        profile_image: profileImage,
      };

      const response = await api.put('/auth/profile', payload);
      
      // Update Redux state and localStorage
      dispatch(updateProfile(response.data));
      setSuccessMsg('Your profile has been successfully updated!');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to save profile changes.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const selectPredefinedAvatar = (url) => {
    setProfileImage(url);
  };

  return (
    <Layout>
      <Head>
        <title>User Settings | Taskify</title>
      </Head>

      <div className="max-w-4xl mx-auto space-y-8 select-none animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-white">Profile Settings</h2>
          <p className="text-xs text-slate-400 mt-0.5">Customize your personal identity card, profile images, and explore role scopes.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 1. Left Column: Profile Card Overview */}
          <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative group">
              <img
                src={profileImage || `https://api.dicebear.com/7.x/adventurer/svg?seed=${firstName || 'Guest'}`}
                alt="Avatar"
                className="w-24 h-24 rounded-full border-2 border-indigo-500/40 p-1 object-cover shadow-lg progress-ring-glow transition group-hover:scale-105 duration-200"
              />
              <span className="absolute bottom-1 right-1 bg-indigo-600 text-white p-1 rounded-full text-[9px] font-bold">
                Active
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white truncate max-w-[200px]">{firstName} {lastName}</h3>
              <p className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5">{user?.email}</p>
            </div>

            <div className="flex flex-col gap-2 w-full pt-4 border-t border-slate-800/80">
              {/* Role badge */}
              <div className="flex items-center justify-between text-[10px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-500 font-semibold uppercase">Role</span>
                <span className={`font-bold px-2 py-0.5 rounded-md ${
                  user?.role === 'ADMIN' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-400'
                }`}>
                  {user?.role}
                </span>
              </div>

              {/* Provider Badge */}
              <div className="flex items-center justify-between text-[10px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-500 font-semibold uppercase">Onboarding</span>
                <span className="font-bold text-slate-300">
                  {user?.auth_provider === 'GOOGLE' ? 'Google Social' : 'Email Form'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Right Column: Form Settings */}
          <div className="md:col-span-2 glass-card rounded-2xl p-6 space-y-6">
            <h3 className="text-sm font-bold text-slate-300 pb-3 border-b border-slate-800 flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-400" />
              <span>Personal Details</span>
            </h3>

            {successMsg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 size={14} />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={14} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-6">
              
              {/* Names input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter first name..."
                    className="glass-input text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter last name..."
                    className="glass-input text-xs"
                  />
                </div>
              </div>

              {/* Avatar Selector Gallery */}
              <div className="space-y-3">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Select Profile Avatar</label>
                <div className="flex flex-wrap gap-3">
                  {avatarChoices.map((choice, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => selectPredefinedAvatar(choice)}
                      className={`w-12 h-12 rounded-full p-0.5 border-2 transition hover:scale-105 duration-150 shrink-0 ${
                        profileImage === choice ? 'border-indigo-500 bg-indigo-500/10 shadow shadow-indigo-500/30' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'
                      }`}
                    >
                      <img src={choice} alt="Avatar Selection" className="w-full h-full rounded-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Profile URL */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Custom Image URL</label>
                <input
                  type="url"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="Paste any hosted image URL address..."
                  className="glass-input text-xs"
                />
              </div>

              {/* Footer status / Save button */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold">
                  <Calendar size={12} />
                  <span>Joined: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
                </div>
                
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer transition shadow-md shadow-indigo-600/10"
                >
                  <Save size={13} />
                  <span>{submitLoading ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;
