import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import Layout from '../../components/Layout';
import api from '../../services/api';
import {
  fetchTasksStart, fetchTasksSuccess, fetchTasksFail,
  addTask, updateTaskInList, deleteTaskFromList
} from '../../redux/tasksSlice';
import {
  Plus, Search, Filter, Calendar, MessageSquare,
  UserPlus, Edit2, Trash2, Kanban, List, ChevronLeft,
  ChevronRight, Send, X, Clock, User, AlertCircle, ArrowRight
} from 'lucide-react';

const TasksBoard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { tasks, totalCount, currentPage, pageSize, loading } = useSelector((state) => state.tasks);

  // local states for views, filters and pagination
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('-created_at');
  const [page, setPage] = useState(1);

  // Dialog/Panel states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);

  // Target task states
  const [activeTask, setActiveTask] = useState(null);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPriority, setFormPriority] = useState('MEDIUM');
  const [formStatus, setFormStatus] = useState('PENDING');
  const [formDueDate, setFormDueDate] = useState('');
  
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  const [commentText, setCommentText] = useState('');
  const [commentsList, setCommentsList] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentError, setCommentError] = useState('');

  const [apiError, setApiError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Fetch tasks helper
  const loadTasks = async () => {
    try {
      dispatch(fetchTasksStart());
      // In Kanban view, fetch large batch so we can categorize columns cleanly.
      // In List view, leverage standard page pagination parameter
      const sizeParam = viewMode === 'kanban' ? 100 : 8;
      const response = await api.get('/tasks', {
        params: {
          page: viewMode === 'kanban' ? 1 : page,
          page_size: sizeParam,
          search: search,
          status: viewMode === 'kanban' ? '' : statusFilter, // Kanban categorizes them by column, ignore status filter
          priority: priorityFilter,
          sort_by: sortBy,
        }
      });
      dispatch(fetchTasksSuccess(response.data));
    } catch (err) {
      dispatch(fetchTasksFail(err.response?.data?.detail || 'Failed to fetch tasks'));
    }
  };

  // Sync data fetch on changes
  useEffect(() => {
    loadTasks();
  }, [viewMode, page, statusFilter, priorityFilter, sortBy]);

  // Handle Search Input Submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadTasks();
  };

  // Quick reset filters
  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortBy('-created_at');
    setPage(1);
  };

  // Quick status update on board
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      dispatch(updateTaskInList(res.data));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to change task status');
    }
  };

  // Create Task Submission
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setApiError('Task title is required');
      return;
    }
    try {
      setSubmitLoading(true);
      setApiError('');
      const payload = {
        title: formTitle,
        description: formDescription,
        priority: formPriority,
        status: formStatus,
        due_date: formDueDate ? new Date(formDueDate).toISOString() : null,
      };
      const res = await api.post('/tasks/create', payload);
      dispatch(addTask(res.data));
      
      // Reset Form & Close
      setFormTitle('');
      setFormDescription('');
      setFormPriority('MEDIUM');
      setFormStatus('PENDING');
      setFormDueDate('');
      setIsCreateOpen(false);
      
      // Reload list to align sorting
      loadTasks();
    } catch (err) {
      setApiError(err.response?.data?.detail || 'Failed to create task');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Open Edit Dialog
  const openEditModal = (task) => {
    setActiveTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description || '');
    setFormPriority(task.priority);
    setFormStatus(task.status);
    setFormDueDate(task.due_date ? task.due_date.substring(0, 10) : '');
    setIsEditOpen(true);
  };

  // Edit Task Submission
  const handleEditTask = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setApiError('Task title is required');
      return;
    }
    try {
      setSubmitLoading(true);
      setApiError('');
      const payload = {
        title: formTitle,
        description: formDescription,
        priority: formPriority,
        status: formStatus,
        due_date: formDueDate ? new Date(formDueDate).toISOString() : null,
      };
      const res = await api.put(`/tasks/${activeTask.id}`, payload);
      dispatch(updateTaskInList(res.data));
      setIsEditOpen(false);
      setActiveTask(null);
    } catch (err) {
      setApiError(err.response?.data?.detail || 'Failed to update task');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Delete Task Handler
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      dispatch(deleteTaskFromList(taskId));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete task');
    }
  };

  // Teammate Invitation Handler
  const openInviteModal = (task) => {
    setActiveTask(task);
    setInviteEmail('');
    setInviteError('');
    setInviteSuccess('');
    setIsInviteOpen(true);
  };

  const handleInviteTeammate = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      setInviteError('Email is required');
      return;
    }
    try {
      setInviteLoading(true);
      setInviteError('');
      setInviteSuccess('');
      const res = await api.post(`/tasks/${activeTask.id}/invite`, { email: inviteEmail });
      
      // Update local task member list
      const updatedMembers = [...(activeTask.members || []), res.data];
      const updatedTask = { ...activeTask, members: updatedMembers };
      dispatch(updateTaskInList(updatedTask));

      setInviteSuccess(`Successfully invited '${inviteEmail}'!`);
      setInviteEmail('');
    } catch (err) {
      setInviteError(err.response?.data?.detail || 'Failed to send invitation');
    } finally {
      setInviteLoading(false);
    }
  };

  // Comments Section Handlers
  const openCommentsDrawer = async (task) => {
    setActiveTask(task);
    setCommentText('');
    setCommentError('');
    setIsCommentsOpen(true);
    setCommentsLoading(true);
    try {
      const res = await api.get(`/tasks/${task.id}/comments`);
      setCommentsList(res.data);
    } catch (err) {
      setCommentError('Failed to load comments');
    } finally {
      setCommentsLoading(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      setCommentError('');
      const res = await api.post(`/tasks/${activeTask.id}/comments`, { comment: commentText });
      setCommentsList([...commentsList, res.data]);
      setCommentText('');
    } catch (err) {
      setCommentError('Failed to post comment');
    }
  };

  // Render priority class helpers
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'HIGH': return 'badge-high';
      case 'MEDIUM': return 'badge-medium';
      case 'LOW': return 'badge-low';
      default: return 'badge-pending';
    }
  };

  // Split tasks by column for Kanban
  const kanbanColumns = {
    PENDING: tasks.filter(t => t.status === 'PENDING'),
    IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS'),
    COMPLETED: tasks.filter(t => t.status === 'COMPLETED'),
    CANCELLED: tasks.filter(t => t.status === 'CANCELLED'),
  };

  const isOwnerOrAdmin = (task) => {
    return user.role === 'ADMIN' || task.created_by === user.id || task.created_by_details?.id === user.id;
  };

  return (
    <Layout>
      <Head>
        <title>Tasks Board | Taskify</title>
      </Head>

      <div className="space-y-6">
        {/* Page title and top actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Collaborative Board</h2>
            <p className="text-xs text-slate-400 mt-0.5">Manage tasks, assign teammates, and share discussions in real-time.</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex items-center">
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-2 rounded-lg transition ${viewMode === 'kanban' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                title="Kanban Board View"
              >
                <Kanban size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition ${viewMode === 'list' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                title="List View"
              >
                <List size={16} />
              </button>
            </div>

            <button
              onClick={() => {
                setFormTitle('');
                setFormDescription('');
                setFormPriority('MEDIUM');
                setFormStatus('PENDING');
                setFormDueDate('');
                setApiError('');
                setIsCreateOpen(true);
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20 shrink-0"
            >
              <Plus size={14} />
              <span>Create Task</span>
            </button>
          </div>
        </div>

        {/* Global Filters bar */}
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-4">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            
            {/* Search Input */}
            <div className="relative md:col-span-4">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or description..."
                className="w-full pl-10 pr-4 py-2.5 text-xs glass-input"
              />
              <Search className="absolute left-3.5 top-3.5 text-slate-500" size={14} />
            </div>

            {/* Filters dropdowns */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:col-span-8">
              
              {/* Status (Only available in List view since Kanban breaks them by columns) */}
              <select
                disabled={viewMode === 'kanban'}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 text-xs glass-input font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              {/* Priority */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2.5 text-xs glass-input font-medium"
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
              </select>

              {/* Sorting */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2.5 text-xs glass-input font-medium"
              >
                <option value="-created_at">Newest First</option>
                <option value="created_at">Oldest First</option>
                <option value="due_date">Due Date (Asc)</option>
                <option value="-due_date">Due Date (Desc)</option>
                <option value="-priority">Priority (High-Low)</option>
              </select>

              {/* Clear filters Button */}
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2.5 border border-slate-800 hover:border-slate-700 bg-slate-900/40 text-slate-300 rounded-lg text-xs font-semibold transition"
              >
                Reset Filters
              </button>

            </div>
          </form>
        </div>

        {/* LOADING INDICATOR */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500 mb-3"></div>
            <p className="text-xs text-slate-400">Syncing board items...</p>
          </div>
        )}

        {/* 1. KANBAN BOARD VIEW */}
        {!loading && viewMode === 'kanban' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 select-none overflow-x-auto pb-4">
            
            {/* Columns Mapping */}
            {Object.keys(kanbanColumns).map((col) => {
              const colTasks = kanbanColumns[col];
              let title = '';
              let borderClass = '';
              let badgeColor = '';
              
              if (col === 'PENDING') {
                title = 'Pending';
                borderClass = 'border-t-4 border-t-slate-500';
                badgeColor = 'badge-pending';
              } else if (col === 'IN_PROGRESS') {
                title = 'In Progress';
                borderClass = 'border-t-4 border-t-indigo-500';
                badgeColor = 'badge-progress';
              } else if (col === 'COMPLETED') {
                title = 'Completed';
                borderClass = 'border-t-4 border-t-emerald-500';
                badgeColor = 'badge-completed';
              } else if (col === 'CANCELLED') {
                title = 'Cancelled';
                borderClass = 'border-t-4 border-t-rose-500';
                badgeColor = 'badge-cancelled';
              }

              return (
                <div key={col} className={`glass-card bg-slate-900/10 min-h-[500px] flex flex-col p-4 rounded-2xl ${borderClass}`}>
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4 shrink-0">
                    <span className="text-xs font-extrabold tracking-wider uppercase text-slate-200">{title}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Task Card Stack */}
                  <div className="flex-1 space-y-4 overflow-y-auto">
                    {colTasks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-slate-600 border border-dashed border-slate-800 rounded-xl">
                        <Clock size={20} className="opacity-30 mb-2" />
                        <span className="text-[10px]">No tasks</span>
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <div key={task.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 hover:border-slate-700/80 transition space-y-4">
                          
                          {/* Card Top: priority and actions */}
                          <div className="flex items-center justify-between">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadge(task.priority)}`}>
                              {task.priority}
                            </span>
                            
                            <div className="flex items-center gap-1.5 text-slate-400">
                              {/* Quick Change Status Dropdown */}
                              <select
                                value={task.status}
                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-bold px-1.5 py-0.5 rounded"
                              >
                                <option value="PENDING">Pending</option>
                                <option value="IN_PROGRESS">Active</option>
                                <option value="COMPLETED">Done</option>
                                <option value="CANCELLED">Cancel</option>
                              </select>

                              {isOwnerOrAdmin(task) && (
                                <>
                                  <button onClick={() => openEditModal(task)} className="p-1 hover:text-indigo-400 transition" title="Edit Task">
                                    <Edit2 size={12} />
                                  </button>
                                  <button onClick={() => handleDeleteTask(task.id)} className="p-1 hover:text-rose-400 transition" title="Delete Task">
                                    <Trash2 size={12} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Card Core Info */}
                          <div>
                            <h4 className="text-xs font-bold text-white line-clamp-1">{task.title}</h4>
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{task.description || 'No description provided.'}</p>
                          </div>

                          {/* Due Date Indicator */}
                          {task.due_date && (
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                              <Calendar size={12} className="text-slate-400" />
                              <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                            </div>
                          )}

                          {/* Members / Team Avatars Stack */}
                          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                            <div className="flex items-center">
                              {/* Creator avatar */}
                              {task.created_by_details && (
                                <img
                                  src={task.created_by_details.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${task.created_by_details.first_name}`}
                                  title={`Creator: ${task.created_by_details.first_name} ${task.created_by_details.last_name}`}
                                  alt="Creator"
                                  className="w-5 w-5 rounded-full border border-indigo-500/50 object-cover mr-1"
                                />
                              )}
                              
                              {/* Members loop */}
                              <div className="flex -space-x-1.5 overflow-hidden ml-1">
                                {task.members?.map((m) => {
                                  const name = m.user_details ? `${m.user_details.first_name} ${m.user_details.last_name}` : m.invited_email;
                                  const avatar = m.user_details?.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${m.invited_email}`;
                                  const isPending = m.invitation_status === 'PENDING';
                                  const ringColor = isPending ? 'border-amber-500/40 opacity-60' : 'border-indigo-400/50';
                                  
                                  return (
                                    <img
                                      key={m.id}
                                      src={avatar}
                                      title={`${name} (${m.invitation_status})`}
                                      alt="Teammate"
                                      className={`w-5 h-5 rounded-full border ${ringColor} object-cover`}
                                    />
                                  );
                                })}
                              </div>
                            </div>

                            {/* Interaction buttons */}
                            <div className="flex items-center gap-2">
                              {/* Comments count */}
                              <button
                                onClick={() => openCommentsDrawer(task)}
                                className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-indigo-400 transition"
                                title="Task Comments"
                              >
                                <MessageSquare size={12} />
                              </button>

                              {/* Invite teammate button */}
                              {isOwnerOrAdmin(task) && (
                                <button
                                  onClick={() => openInviteModal(task)}
                                  className="p-1 text-slate-500 hover:text-indigo-400 transition border border-dashed border-slate-800 rounded bg-slate-900/20"
                                  title="Invite Teammate"
                                >
                                  <UserPlus size={12} />
                                </button>
                              )}
                            </div>
                          </div>

                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. LIST VIEW */}
        {!loading && viewMode === 'list' && (
          <div className="space-y-4">
            
            {/* List Table Card */}
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800/80">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse select-none">
                  <thead>
                    <tr className="bg-slate-900/60 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider border-b border-slate-800">
                      <th className="px-6 py-4">Task Info</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Priority</th>
                      <th className="px-6 py-4">Due Date</th>
                      <th className="px-6 py-4">Collaborators</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs">
                    {tasks.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                          <AlertCircle size={28} className="mx-auto mb-2 text-slate-600" />
                          <p>No tasks matching the selected filters found.</p>
                        </td>
                      </tr>
                    ) : (
                      tasks.map((task) => (
                        <tr key={task.id} className="hover:bg-slate-900/35 transition-colors">
                          
                          {/* Title & description */}
                          <td className="px-6 py-4 max-w-sm">
                            <h4 className="font-bold text-white">{task.title}</h4>
                            <p className="text-[10px] text-slate-500 mt-1 truncate">{task.description || 'No description.'}</p>
                          </td>

                          {/* Status option */}
                          <td className="px-6 py-4">
                            <select
                              value={task.status}
                              onChange={(e) => handleStatusChange(task.id, e.target.value)}
                              className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-bold px-2 py-1 rounded-lg"
                            >
                              <option value="PENDING">Pending</option>
                              <option value="IN_PROGRESS">Active</option>
                              <option value="COMPLETED">Done</option>
                              <option value="CANCELLED">Cancel</option>
                            </select>
                          </td>

                          {/* Priority badge */}
                          <td className="px-6 py-4">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block ${getPriorityBadge(task.priority)}`}>
                              {task.priority}
                            </span>
                          </td>

                          {/* Due date */}
                          <td className="px-6 py-4 text-slate-400 text-[11px]">
                            {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                          </td>

                          {/* Team avatars stack */}
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              {task.created_by_details && (
                                <img
                                  src={task.created_by_details.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${task.created_by_details.first_name}`}
                                  title={`Owner: ${task.created_by_details.first_name}`}
                                  className="w-5 h-5 rounded-full border border-indigo-500/50 object-cover mr-1.5"
                                  alt="Owner"
                                />
                              )}
                              <div className="flex -space-x-1.5 overflow-hidden">
                                {task.members?.map((m) => (
                                  <img
                                    key={m.id}
                                    src={m.user_details?.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${m.invited_email}`}
                                    title={`${m.user_details ? m.user_details.first_name : m.invited_email} (${m.invitation_status})`}
                                    className={`w-5 h-5 rounded-full border ${m.invitation_status === 'PENDING' ? 'border-amber-500/30' : 'border-slate-700'} object-cover`}
                                    alt="Teammate"
                                  />
                                ))}
                              </div>
                            </div>
                          </td>

                          {/* Quick Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2 text-slate-400">
                              
                              {/* Open Comments */}
                              <button
                                onClick={() => openCommentsDrawer(task)}
                                className="p-1.5 hover:text-indigo-400 transition"
                                title="Task Comments"
                              >
                                <MessageSquare size={13} />
                              </button>

                              {/* Invite teammate */}
                              {isOwnerOrAdmin(task) && (
                                <button
                                  onClick={() => openInviteModal(task)}
                                  className="p-1.5 hover:text-indigo-400 transition"
                                  title="Invite Teammate"
                                >
                                  <UserPlus size={13} />
                                </button>
                              )}

                              {/* Edit & Delete */}
                              {isOwnerOrAdmin(task) && (
                                <>
                                  <button
                                    onClick={() => openEditModal(task)}
                                    className="p-1.5 hover:text-indigo-400 transition"
                                    title="Edit Details"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-1.5 hover:text-rose-400 transition"
                                    title="Delete Task"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* List Pagination controls */}
            {totalCount > pageSize && (
              <div className="flex items-center justify-between bg-slate-900/20 border border-slate-800 p-4 rounded-xl select-none">
                <span className="text-[10px] text-slate-500 font-semibold">
                  Showing Page {page} of {Math.ceil(totalCount / pageSize)} ({totalCount} total tasks)
                </span>
                
                <div className="flex items-center gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-900 rounded-lg text-slate-400 hover:text-slate-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    disabled={page * pageSize >= totalCount}
                    onClick={() => setPage(page + 1)}
                    className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-900 rounded-lg text-slate-400 hover:text-slate-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* 3. CREATE TASK MODAL */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-lg p-6 rounded-2xl space-y-6">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <Plus size={16} className="text-indigo-400" />
                  <span>Create New Task</span>
                </h3>
                <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-200">
                  <X size={18} />
                </button>
              </div>

              {apiError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{apiError}</span>
                </div>
              )}

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Title</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Enter task title..."
                    className="glass-input text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Description</label>
                  <textarea
                    rows="3"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Detail the work required..."
                    className="glass-input text-xs resize-none"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Priority</label>
                    <select
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value)}
                      className="glass-input text-xs font-semibold"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="glass-input text-xs font-semibold"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="IN_PROGRESS">In Progress</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Due Date</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="glass-input text-xs"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer transition shadow-md shadow-indigo-600/10"
                  >
                    {submitLoading ? 'Creating...' : 'Create Task'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* 4. EDIT TASK MODAL */}
        {isEditOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-lg p-6 rounded-2xl space-y-6">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <Edit2 size={16} className="text-indigo-400" />
                  <span>Edit Task Details</span>
                </h3>
                <button onClick={() => { setIsEditOpen(false); setActiveTask(null); }} className="text-slate-400 hover:text-slate-200">
                  <X size={18} />
                </button>
              </div>

              {apiError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{apiError}</span>
                </div>
              )}

              <form onSubmit={handleEditTask} className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Title</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Enter task title..."
                    className="glass-input text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Description</label>
                  <textarea
                    rows="3"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Detail the work required..."
                    className="glass-input text-xs resize-none"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Priority</label>
                    <select
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value)}
                      className="glass-input text-xs font-semibold"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="glass-input text-xs font-semibold"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Due Date</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="glass-input text-xs"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => { setIsEditOpen(false); setActiveTask(null); }}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer transition shadow-md shadow-indigo-600/10"
                  >
                    {submitLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* 5. INVITE TEAMMATE MODAL */}
        {isInviteOpen && activeTask && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 rounded-2xl space-y-6">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <UserPlus size={16} className="text-indigo-400" />
                  <span>Invite Teammate</span>
                </h3>
                <button onClick={() => { setIsInviteOpen(false); setActiveTask(null); }} className="text-slate-400 hover:text-slate-200">
                  <X size={18} />
                </button>
              </div>

              <div className="text-xs text-slate-400 leading-relaxed">
                Invite a colleague by email to collaborate on <strong className="text-white">"{activeTask.title}"</strong>. If they are registered, they will receive a dashboard invitation. If not, they will be sent an onboarding email.
              </div>

              {inviteError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{inviteError}</span>
                </div>
              )}

              {inviteSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2 animate-pulse">
                  <AlertCircle size={14} />
                  <span>{inviteSuccess}</span>
                </div>
              )}

              <form onSubmit={handleInviteTeammate} className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Enter teammate's email..."
                    className="glass-input text-xs"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => { setIsInviteOpen(false); setActiveTask(null); }}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={inviteLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer transition shadow-md shadow-indigo-600/10"
                  >
                    {inviteLoading ? 'Inviting...' : 'Send Invitation'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* 6. COMMENTS MODAL/DRAWER */}
        {isCommentsOpen && activeTask && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-end select-none">
            <div className="w-full max-w-lg h-full glass-card border-y-0 border-r-0 flex flex-col p-6 animate-fade-in">
              
              {/* Comment Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
                <div>
                  <h3 className="text-sm font-bold text-white truncate max-w-xs">{activeTask.title}</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Task Collaboration Thread</p>
                </div>
                <button onClick={() => { setIsCommentsOpen(false); setActiveTask(null); }} className="text-slate-400 hover:text-slate-200">
                  <X size={20} />
                </button>
              </div>

              {/* Comments Scrollable Area */}
              <div className="flex-1 overflow-y-auto py-5 space-y-4 scroll-smooth">
                {commentsLoading ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                  </div>
                ) : commentsList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-600 text-center py-20 border border-dashed border-slate-800/80 rounded-xl">
                    <MessageSquare size={24} className="opacity-30 mb-2" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">No comments yet</span>
                    <p className="text-[10px] text-slate-500 max-w-[200px] mt-1">Start the conversation below to notify collaborators.</p>
                  </div>
                ) : (
                  commentsList.map((comm) => {
                    const isSelf = comm.user_details?.email === user.email || comm.user === user.id;
                    const avatar = comm.user_details?.profile_image || `https://api.dicebear.com/7.x/adventurer/svg?seed=${comm.user_details?.first_name || 'Guest'}`;
                    const time = new Date(comm.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    const date = new Date(comm.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' });

                    return (
                      <div key={comm.id} className={`flex gap-3 max-w-[85%] ${isSelf ? 'ml-auto flex-row-reverse' : ''}`}>
                        <img
                          src={avatar}
                          alt="Avatar"
                          className="w-7 h-7 rounded-full border border-indigo-500/25 shrink-0 object-cover"
                        />
                        <div>
                          <div className={`flex items-baseline gap-2 ${isSelf ? 'justify-end' : ''}`}>
                            <span className="text-[10px] font-bold text-slate-300">
                              {comm.user_details ? `${comm.user_details.first_name} ${comm.user_details.last_name}` : 'Teammate'}
                            </span>
                            <span className="text-[8px] text-slate-600">{date} {time}</span>
                          </div>
                          
                          <div className={`mt-1.5 p-3 rounded-2xl text-[11px] leading-relaxed text-slate-200 ${
                            isSelf 
                              ? 'bg-indigo-600/20 border border-indigo-500/35 rounded-tr-none' 
                              : 'bg-slate-900/60 border border-slate-800 rounded-tl-none'
                          }`}>
                            {comm.comment}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                
                {commentError && (
                  <p className="text-[10px] text-rose-400 text-center font-bold">{commentError}</p>
                )}
              </div>

              {/* Comments Textarea Box */}
              <form onSubmit={handlePostComment} className="pt-4 border-t border-slate-800 flex gap-2 shrink-0">
                <input
                  type="text"
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share a progress update..."
                  className="flex-1 px-4 py-2.5 text-xs glass-input focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center shrink-0 cursor-pointer shadow shadow-indigo-600/20"
                >
                  <Send size={14} />
                </button>
              </form>

            </div>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default TasksBoard;
