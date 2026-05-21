import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { 
  Users, ShieldAlert, ShieldCheck, UserMinus, UserCheck, Search,
  AlertTriangle, AlertCircle, RefreshCcw, Eye, Calendar, Sparkles
} from 'lucide-react';

const AdminDashboard = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // States
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Security redirect: Ensure only ADMIN can access
  useEffect(() => {
    if (isAuthenticated && user && user.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const response = await api.get('/auth/admin/users');
      setUsersList(response.data || []);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to load user directories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadUsers();
    }
  }, [user]);

  // Toggle user active status
  const handleToggleActive = async (targetUser) => {
    if (targetUser.id === user.id) {
      alert("Security Block: You cannot disable your own admin account.");
      return;
    }

    try {
      setActionLoadingId(targetUser.id);
      const newStatus = !targetUser.is_active;
      const res = await api.patch(`/auth/admin/users/${targetUser.id}`, { is_active: newStatus });
      
      // Update local state list
      setUsersList(usersList.map(u => u.id === targetUser.id ? res.data : u));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to change user status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Change user role
  const handleRoleChange = async (targetUser, newRole) => {
    if (targetUser.id === user.id) {
      alert("Security Block: You cannot change your own administrative privilege level.");
      return;
    }

    try {
      setActionLoadingId(targetUser.id);
      const res = await api.patch(`/auth/admin/users/${targetUser.id}`, { role: newRole });
      
      // Update local state list
      setUsersList(usersList.map(u => u.id === targetUser.id ? res.data : u));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update user privilege.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Filter users by search
  const filteredUsers = usersList.filter(u => 
    `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  // Quick stats
  const totalUsers = usersList.length;
  const activeUsersCount = usersList.filter(u => u.is_active).length;
  const disabledUsersCount = totalUsers - activeUsersCount;

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <Layout>
      <Head>
        <title>Admin Control | Taskify</title>
      </Head>

      <div className="space-y-6 select-none animate-fade-in">
        
        {/* Title and stats bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ShieldAlert className="text-indigo-400" size={20} />
              <span>Administrative Operations</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Toggle platform credentials, control accessibility tokens, and manage global scopes.</p>
          </div>

          <button
            onClick={loadUsers}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0"
          >
            <RefreshCcw size={12} />
            <span>Reload Accounts</span>
          </button>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
              <Users size={20} />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Collaborators</p>
              <p className="text-xl font-bold text-white mt-0.5">{totalUsers}</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
              <UserCheck size={20} />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Credentials</p>
              <p className="text-xl font-bold text-white mt-0.5">{activeUsersCount}</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400 border border-rose-500/20">
              <UserMinus size={20} />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Disabled Accounts</p>
              <p className="text-xl font-bold text-white mt-0.5">{disabledUsersCount}</p>
            </div>
          </div>
        </div>

        {/* System Error Warnings */}
        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* User Directory Table Card */}
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-800/80">
          
          {/* Header search bar */}
          <div className="p-5 border-b border-slate-800/80 bg-slate-900/20 flex items-center justify-between gap-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} className="text-indigo-400 animate-pulse" />
              <span>Registered Accounts List</span>
            </h3>

            {/* Quick Search */}
            <div className="relative w-64 max-w-full">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search user email or name..."
                className="w-full pl-8 pr-3 py-1.5 text-[11px] glass-input rounded-lg"
              />
              <Search className="absolute left-2.5 top-2.5 text-slate-500" size={12} />
            </div>
          </div>

          {/* User Rows */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mb-3"></div>
              <p className="text-xs text-slate-400">Loading user catalog...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <Users size={32} className="mx-auto mb-2 text-slate-600 opacity-40" />
              <p className="text-xs">No accounts found matching search string.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/40 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider border-b border-slate-800">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Auth Provider</th>
                    <th className="px-6 py-4">Role Privileges</th>
                    <th className="px-6 py-4">Account Access</th>
                    <th className="px-6 py-4">Onboarding Date</th>
                    <th className="px-6 py-4 text-right">Security Toggles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredUsers.map((u) => {
                    const isSelf = u.id === user.id;
                    const avatar = u.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${u.first_name || 'Guest'}`;
                    const joinDate = u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A';
                    
                    return (
                      <tr key={u.id} className="hover:bg-slate-900/30 transition-colors">
                        
                        {/* Profile User Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={avatar}
                              alt="Avatar"
                              className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                            />
                            <div>
                              <h4 className="font-bold text-white">{u.first_name} {u.last_name}</h4>
                              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Onboarding Method */}
                        <td className="px-6 py-4 text-slate-400 font-medium">
                          {u.auth_provider === 'GOOGLE' ? (
                            <span className="text-[10px] text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-full font-bold">
                              Google OAuth
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-full font-bold">
                              Standard Form
                            </span>
                          )}
                        </td>

                        {/* Role Selector */}
                        <td className="px-6 py-4">
                          {isSelf ? (
                            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full font-extrabold shadow shadow-indigo-600/5">
                              ADMIN (You)
                            </span>
                          ) : (
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u, e.target.value)}
                              disabled={actionLoadingId === u.id}
                              className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-bold px-2 py-1 rounded-lg outline-none cursor-pointer"
                            >
                              <option value="USER">User (Standard)</option>
                              <option value="ADMIN">Admin (Operator)</option>
                            </select>
                          )}
                        </td>

                        {/* Access Status Indicator */}
                        <td className="px-6 py-4">
                          {u.is_active ? (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                              <span>Active</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] text-rose-400 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                              <span>Disabled</span>
                            </span>
                          )}
                        </td>

                        {/* Created At */}
                        <td className="px-6 py-4 text-slate-500 font-semibold text-[10px]">
                          {joinDate}
                        </td>

                        {/* Operations Control Toggles */}
                        <td className="px-6 py-4 text-right">
                          {isSelf ? (
                            <span className="text-[9px] text-slate-600 font-bold">Protected Scope</span>
                          ) : (
                            <button
                              onClick={() => handleToggleActive(u)}
                              disabled={actionLoadingId === u.id}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold transition cursor-pointer shrink-0 ${
                                u.is_active
                                  ? 'bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400'
                              }`}
                            >
                              {actionLoadingId === u.id ? 'Saving...' : u.is_active ? 'Disable Account' : 'Enable Account'}
                            </button>
                          )}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>
    </Layout>
  );
};

export default AdminDashboard;
