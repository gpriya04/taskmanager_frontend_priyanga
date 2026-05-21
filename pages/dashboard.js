import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../components/Layout';
import api from '../services/api';
import { 
  FolderTask, CheckCircle2, PlayCircle, Clock, 
  AlertTriangle, Calendar, ArrowRight, ClipboardList
} from 'lucide-react';
import Link from 'next/link';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    pending: 0,
    highPriority: 0,
  });
  const [loading, setLoading] = useState(true);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch tasks for stats (fetch high page size to get all data)
        const tasksRes = await api.get('/tasks?page_size=100');
        const tasksList = tasksRes.data.results || [];
        
        const computed = {
          total: tasksList.length,
          completed: tasksList.filter(t => t.status === 'COMPLETED').length,
          inProgress: tasksList.filter(t => t.status === 'IN_PROGRESS').length,
          pending: tasksList.filter(t => t.status === 'PENDING').length,
          highPriority: tasksList.filter(t => t.priority === 'HIGH' && t.status !== 'COMPLETED').length,
        };
        setStats(computed);

        // Sort by due date to get the 3 most urgent incomplete tasks
        const incomplete = tasksList.filter(t => t.status !== 'COMPLETED' && t.status !== 'CANCELLED');
        const sortedUpcoming = incomplete
          .filter(t => t.due_date)
          .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
          .slice(0, 3);
        setUpcomingTasks(sortedUpcoming);

        // 2. Fetch notifications to serve as "Recent Activity"
        const notificationsRes = await api.get('/notifications?page_size=4');
        setActivities(notificationsRes.data.results || []);
        
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Completion Rate percentage
  const completionPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  
  // Custom SVG Progress Ring parameters
  const radius = 50;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  return (
    <Layout>
      <Head>
        <title>Dashboard | Taskify Task Manager</title>
      </Head>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
          <p className="text-sm text-slate-400">Loading your workspace metrics...</p>
        </div>
      ) : (
        <div className="space-y-8 animate-fade-in select-none">
          {/* Welcome section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900/10 via-slate-900/40 to-slate-900/20 p-6 rounded-2xl border border-slate-800/80">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">Interactive Workspace</h2>
              <p className="text-xs text-slate-400 mt-1">Here is a summary of your team's current velocity and task progress.</p>
            </div>
            <Link 
              href="/tasks"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              <span>Launch Tasks Board</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Metric widgets grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="glass-card rounded-xl p-5 flex items-center gap-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
                <ClipboardList size={22} className="progress-ring-glow" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Total Tasks</p>
                <p className="text-xl md:text-2xl font-bold text-white mt-0.5">{stats.total}</p>
              </div>
            </div>

            <div className="glass-card rounded-xl p-5 flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Completed</p>
                <p className="text-xl md:text-2xl font-bold text-white mt-0.5">{stats.completed}</p>
              </div>
            </div>

            <div className="glass-card rounded-xl p-5 flex items-center gap-4">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                <PlayCircle size={22} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">In Progress</p>
                <p className="text-xl md:text-2xl font-bold text-white mt-0.5">{stats.inProgress}</p>
              </div>
            </div>

            <div className="glass-card rounded-xl p-5 flex items-center gap-4">
              <div className="p-3 bg-slate-500/10 rounded-xl text-slate-400 border border-slate-700/30">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Pending</p>
                <p className="text-xl md:text-2xl font-bold text-white mt-0.5">{stats.pending}</p>
              </div>
            </div>
          </div>

          {/* Graphical Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Completion rate SVG card */}
            <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-bold text-slate-300 w-full text-left mb-6">Completion Rate</h3>
              
              <div className="relative flex items-center justify-center">
                {/* SVG Progress Ring */}
                <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
                  <circle
                    stroke="rgba(255,255,255,0.05)"
                    fill="transparent"
                    strokeWidth={stroke}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                  />
                  <circle
                    stroke="url(#indigoGradient)"
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset }}
                    strokeLinecap="round"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                    className="progress-ring-glow"
                  />
                  <defs>
                    <linearGradient id="indigoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </svg>
                {/* Embedded Percentage */}
                <div className="absolute text-center">
                  <span className="text-2xl font-extrabold text-white">{completionPercentage}%</span>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">Ratio</p>
                </div>
              </div>
              
              <p className="text-xs text-slate-400 mt-6 max-w-[200px]">
                {completionPercentage === 100 
                  ? "Flawless! All workspace items completed." 
                  : `You have completed ${stats.completed} of ${stats.total} total items. Keep it up!`}
              </p>
            </div>

            {/* Urgent Upcoming Tasks Panel */}
            <div className="glass-card rounded-2xl p-6 lg:col-span-2 flex flex-col">
              <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                <span>Urgent Upcoming Tasks</span>
              </h3>
              
              <div className="flex-1 space-y-3">
                {upcomingTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full min-h-[160px] text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                    <CheckCircle2 size={32} className="text-emerald-500/40 mb-2" />
                    <p className="text-xs">No urgent deadlines approaching!</p>
                  </div>
                ) : (
                  upcomingTasks.map((task) => (
                    <Link 
                      href={`/tasks?id=${task.id}`}
                      key={task.id} 
                      className="block p-4 rounded-xl border border-slate-800 bg-slate-900/30 hover:bg-slate-900/60 hover:border-slate-700 transition flex items-center justify-between"
                    >
                      <div className="overflow-hidden pr-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          task.priority === 'HIGH' ? 'badge-high' : 'badge-medium'
                        }`}>
                          {task.priority} Priority
                        </span>
                        <h4 className="text-sm font-bold text-white mt-2 truncate">{task.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                          <Calendar size={12} />
                          <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                        </p>
                      </div>
                      
                      <div className={`text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                        task.status === 'IN_PROGRESS' ? 'badge-progress' : 'badge-pending'
                      }`}>
                        {task.status === 'IN_PROGRESS' ? 'In Progress' : 'Pending'}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Recent Activity / Notifications list */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-300 mb-5">Recent Board Notifications</h3>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No recent workspace alerts.</p>
              ) : (
                activities.map((act) => (
                  <div key={act.id} className="flex items-start gap-4 pb-4 border-b border-slate-800 last:border-b-0 last:pb-0">
                    <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20 mt-0.5">
                      <Clock size={14} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-300">{act.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{act.message}</p>
                      <span className="text-[9px] text-slate-600 block mt-1.5">{new Date(act.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;
