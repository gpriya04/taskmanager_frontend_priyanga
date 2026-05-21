import { createSlice } from '@reduxjs/toolkit';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: {
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    fetchNotificationsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchNotificationsSuccess: (state, action) => {
      state.loading = false;
      state.notifications = action.payload.results || action.payload;
      state.unreadCount = action.payload.unread_count || 0;
      state.error = null;
    },
    fetchNotificationsFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    markNotificationsRead: (state, action) => {
      const ids = action.payload;
      if (ids) {
        state.notifications.forEach(n => {
          if (ids.includes(n.id)) {
            n.is_read = true;
          }
        });
      } else {
        state.notifications.forEach(n => {
          n.is_read = true;
        });
      }
      state.unreadCount = Math.max(0, state.unreadCount - (ids ? ids.length : state.unreadCount));
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.is_read) {
        state.unreadCount += 1;
      }
    }
  }
});

export const {
  fetchNotificationsStart, fetchNotificationsSuccess, fetchNotificationsFail,
  markNotificationsRead, addNotification
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
