import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import Layout from '../components/Layout';
import api from '../services/api';
import { 
  fetchNotificationsStart, fetchNotificationsSuccess, fetchNotificationsFail,
  markNotificationsRead 
} from '../redux/notificationsSlice';
import { 
  Bell, CheckSquare, ShieldCheck, Mail, CheckCircle2, Clock, Trash2, 
  AlertCircle, Sparkles, BookOpen, Inbox, ArrowLeftRight
} from 'lucide-react';
import Link from 'next/link';

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { notifications, unreadCount, loading, error } = useSelector((state) => state.notifications);
  const [filterMode, setFilterMode] = useState('all'); // 'all' or 'unread'
  const [readLoading, setReadLoading] = useState(false);

  const loadNotifications = async () => {
    try {
      dispatch(fetchNotificationsStart());
      const response = await api.get('/notifications?page_size=100');
      dispatch(fetchNotificationsSuccess(response.data));
    } catch (err) {
      dispatch(fetchNotificationsFail(err.response?.data?.detail || 'Failed to fetch notifications'));
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    try {
      setReadLoading(true);
      await api.patch('/notifications/read');
      dispatch(markNotificationsRead());
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    } finally {
      setReadLoading(false);
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.patch('/notifications/read', { notification_ids: [id] });
      dispatch(markNotificationsRead([id]));
    } catch (err) {
      console.error("Failed to mark single notification as read:", err);
    }
  };

  // Helper to determine icon based on notification type
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'TASK_CREATED':
        return {
          icon: Sparkles,
          color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10'
        };
      case 'TASK_ASSIGNED':
        return {
          icon: CheckSquare,
          color: 'text-purple-400 border-purple-500/20 bg-purple-500/10'
        };
      case 'TASK_COMPLETED':
        return {
          icon: CheckCircle2,
          color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10'
        };
      case 'TASK_UPDATED':
        return {
          icon: Clock,
          color: 'text-amber-400 border-amber-500/20 bg-amber-500/10'
        };
      case 'INVITATION_SENT':
        return {
          icon: Mail,
          color: 'text-rose-400 border-rose-500/20 bg-rose-500/10'
        };
      default:
        return {
          icon: Bell,
          color: 'text-slate-400 border-slate-700/30 bg-slate-800/40'
        };
    }
  };

  const filteredNotifications = filterMode === 'unread' 
    ? notifications.filter(n => !n.is_read)
    : notifications;

  return (
    <Layout>
      <Head>
        <title>Notifications Alert | Taskify</title>
      </Head>

      <div className="space-y-6 max-w-4xl mx-auto select-none">
        
        {/* Page title and top actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Board Notifications</h2>
            <p className="text-xs text-slate-400 mt-0.5">Stay up-to-date with task assignments, invitations, and progress changes.</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter buttons */}
            <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex items-center text-xs shrink-0 font-bold">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1.5 rounded-lg transition ${filterMode === 'all' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterMode('unread')}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${filterMode === 'unread' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <span>Unread</span>
                {unreadCount > 0 && (
                  <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.25 rounded-md">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mark all as read */}
            <button
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || readLoading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10 shrink-0"
            >
              <CheckCircle2 size={13} />
              <span>{readLoading ? 'Processing...' : 'Mark All Read'}</span>
            </button>
          </div>
        </div>

        {/* Global Alert Notification Center */}
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-800/80">
          
          {loading && notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mb-3"></div>
              <p className="text-xs text-slate-400">Syncing alert streams...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle size={28} className="text-rose-500/70 mb-2" />
              <p className="text-xs text-slate-400">{error}</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500">
              <Inbox size={36} className="text-slate-700 mb-3 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Inbox is clean!</span>
              <p className="text-[11px] text-slate-500 max-w-[200px] mt-1">No alerts listed here under "{filterMode}" filters.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {filteredNotifications.map((notif) => {
                const config = getNotificationIcon(notif.type);
                const IconComponent = config.icon;
                
                return (
                  <div 
                    key={notif.id} 
                    onClick={() => !notif.is_read && handleMarkSingleRead(notif.id)}
                    className={`flex items-start gap-4 p-5 hover:bg-slate-900/25 transition cursor-pointer relative ${!notif.is_read ? 'bg-indigo-600/5' : ''}`}
                  >
                    {/* Unread Glowing Dot indicator */}
                    {!notif.is_read && (
                      <span className="absolute left-1.5 top-[26px] w-2 h-2 rounded-full bg-indigo-500 shadow shadow-indigo-400 progress-ring-glow"></span>
                    )}

                    {/* Icon container */}
                    <div className={`p-2.5 rounded-xl border mt-0.5 shrink-0 ${config.color}`}>
                      <IconComponent size={16} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4">
                        <h4 className={`text-xs font-bold truncate ${!notif.is_read ? 'text-white font-extrabold' : 'text-slate-300'}`}>
                          {notif.title}
                        </h4>
                        <span className="text-[9px] text-slate-500 shrink-0 font-medium">
                          {new Date(notif.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{notif.message}</p>
                      
                      {/* Sub-label options (like Task Redirection Links) */}
                      {notif.type === 'TASK_ASSIGNED' && (
                        <div className="mt-3">
                          <Link 
                            href="/tasks"
                            className="inline-flex items-center gap-1 text-[9px] font-bold text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 bg-indigo-500/5 px-2 py-0.75 rounded-md"
                          >
                            <span>Open Tasks Board</span>
                            <CheckSquare size={10} />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};

export default NotificationsPage;
