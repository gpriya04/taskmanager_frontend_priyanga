import { createSlice } from '@reduxjs/toolkit';

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    loading: false,
    error: null,
    totalCount: 0,
    currentPage: 1,
    pageSize: 10,
    filters: {
      search: '',
      status: '',
      priority: '',
      sort_by: '-created_at',
    },
    selectedTask: null,
    comments: [],
    commentsLoading: false,
  },
  reducers: {
    fetchTasksStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchTasksSuccess: (state, action) => {
      state.loading = false;
      state.tasks = action.payload.results;
      state.totalCount = action.payload.count;
      state.error = null;
    },
    fetchTasksFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    setSelectedTask: (state, action) => {
      state.selectedTask = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.currentPage = 1; // Reset to page 1 on filter change
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    resetFilters: (state) => {
      state.filters = {
        search: '',
        status: '',
        priority: '',
        sort_by: '-created_at',
      };
      state.currentPage = 1;
    },
    addTask: (state, action) => {
      state.tasks.unshift(action.payload);
      state.totalCount += 1;
    },
    updateTaskInList: (state, action) => {
      const index = state.tasks.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
      if (state.selectedTask && state.selectedTask.id === action.payload.id) {
        state.selectedTask = action.payload;
      }
    },
    deleteTaskFromList: (state, action) => {
      state.tasks = state.tasks.filter(t => t.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
      if (state.selectedTask && state.selectedTask.id === action.payload) {
        state.selectedTask = null;
      }
    },
    fetchCommentsStart: (state) => {
      state.commentsLoading = true;
    },
    fetchCommentsSuccess: (state, action) => {
      state.commentsLoading = false;
      state.comments = action.payload;
    },
    fetchCommentsFail: (state, action) => {
      state.commentsLoading = false;
      state.error = action.payload;
    },
    addCommentToList: (state, action) => {
      state.comments.push(action.payload);
    }
  }
});

export const {
  fetchTasksStart, fetchTasksSuccess, fetchTasksFail,
  setSelectedTask, setFilters, setCurrentPage, resetFilters,
  addTask, updateTaskInList, deleteTaskFromList,
  fetchCommentsStart, fetchCommentsSuccess, fetchCommentsFail, addCommentToList
} = tasksSlice.actions;

export default tasksSlice.reducer;
