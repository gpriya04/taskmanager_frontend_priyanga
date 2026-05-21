import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';
import { fetchNotificationsStart, fetchNotificationsSuccess } from '../redux/notificationsSlice';
import api from '../services/api';
import { 
  LayoutDashboard, CheckSquare, Bell, User, ShieldCheck, 
  LogOut, Menu, X, CheckSquare as LogoIcon
} from 'lucide-react';

const Layout = ({ children }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  // Sync authentication state
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated]);

  // Fetch unread notifications count regularly
  useEffect(() => {
    if (isAuthenticated) {
      const getNotifications = async () => {
        try {
          dispatch(fetchNotificationsStart());
          const response = await api.get('/notifications');
          dispatch(fetchNotificationsSuccess(response.data));
        } catch (error) {
          console.error("Failed to load notifications:", error);
        }
      };
      getNotifications();
      // Poll every 30 seconds for new events
      const interval = setInterval(getNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks Board', path: '/tasks', icon: CheckSquare },
    { name: 'Notifications', path: '/notifications', icon: Bell, badge: unreadCount },
    { name: 'My Profile', path: '/profile', icon: User },
  ];

  // Admin Link
  if (user.role === 'ADMIN') {
    navLinks.push({ name: 'Admin Control', path: '/admin/dashboard', icon: ShieldCheck });
  }

  const renderNavLinks = (isMobile = false) => {
    return navLinks.map((link) => {
      const Icon = link.icon;
      const isActive = router.pathname === link.path || router.pathname.startsWith(link.path + '/');
      return (
        <Link 
          href={link.path} 
          key={link.name}
          onClick={() => isMobile && setMobileOpen(false)}
          className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
            isActive 
              ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500' 
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon size={18} className={isActive ? 'text-indigo-400' : 'text-slate-400'} />
            <span>{link.name}</span>
          </div>
          {link.badge > 0 && (
            <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
              {link.badge}
            </span>
          )}
        </Link>
      );
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-card border-y-0 border-l-0 p-5 shrink-0 select-none">
        {/* Logo */}
        <div className="flex items-center gap-3 pb-8 mb-6 border-b border-slate-800">
          <div className="bg-indigo-600 p-2 rounded-lg progress-ring-glow">
            <LogoIcon size={20} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-wider text-white">Taskify <span className="text-xs text-indigo-500 font-normal">v1.0</span></span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-2">
          {renderNavLinks()}
        </nav>

        {/* User Card */}
        <div className="pt-6 mt-6 border-t border-slate-800 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img 
              src={user.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.first_name}`} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full border border-indigo-500/30 object-cover"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user.first_name} {user.last_name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
              <span className={`inline-block text-[9px] font-bold mt-1 px-1.5 py-0.25 rounded-md ${
                user.role === 'ADMIN' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-slate-800 text-slate-400'
              }`}>
                {user.role}
              </span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm text-rose-400 hover:bg-rose-500/10 transition-all font-medium"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Page Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-5 md:px-8 py-4 glass-card border-x-0 border-t-0 select-none">
          <div className="flex items-center gap-4">
            {/* Mobile Hamburger toggle */}
            <button 
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-slate-400 hover:text-slate-200"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg md:text-xl font-bold text-white truncate">
              {router.pathname === '/dashboard' && 'Dashboard Overview'}
              {router.pathname === '/tasks' && 'My Tasks Board'}
              {router.pathname === '/notifications' && 'Notification Alerts'}
              {router.pathname === '/profile' && 'User Settings'}
              {router.pathname.startsWith('/admin') && 'Admin Operations Panel'}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/profile" className="flex items-center gap-3 group">
              <div className="text-right hidden sm:block">
                <p className="text-xs text-slate-400 group-hover:text-slate-200 font-semibold">{user.first_name} {user.last_name}</p>
                <p className="text-[10px] text-indigo-400 group-hover:text-indigo-300 font-bold">{user.role}</p>
              </div>
              <img 
                src={user.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.first_name}`} 
                alt="Profile" 
                className="w-8 h-8 rounded-full border border-slate-700 group-hover:border-indigo-500 transition-all"
              />
            </Link>
          </div>
        </header>

        {/* Main Content Body */}
        <main className="flex-1 p-5 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* 3. Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-950/80 backdrop-blur-sm">
          <div className="w-64 glass-card border-y-0 border-l-0 p-5 flex flex-col animate-fade-in">
            {/* Mobile Drawer Close */}
            <div className="flex items-center justify-between pb-6 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <LogoIcon size={18} className="text-indigo-500" />
                <span className="text-md font-bold text-white">Taskify</span>
              </div>
              <button 
                onClick={() => setMobileOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex-1 space-y-2 mt-6">
              {renderNavLinks(true)}
            </nav>

            {/* Mobile User Section */}
            <div className="pt-6 border-t border-slate-800 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <img 
                  src={user.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.first_name}`} 
                  alt="Avatar" 
                  className="w-9 h-9 rounded-full border border-indigo-500/30"
                />
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-white truncate">{user.first_name} {user.last_name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 transition-all font-semibold"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
