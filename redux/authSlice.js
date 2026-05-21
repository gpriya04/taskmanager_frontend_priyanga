import { createSlice } from '@reduxjs/toolkit';

const getInitialState = () => {
  if (typeof window !== 'undefined') {
    try {
      const userStr = localStorage.getItem('user');
      const token = localStorage.getItem('access_token');
      return {
        user: userStr ? JSON.parse(userStr) : null,
        token: token || null,
        isAuthenticated: !!token,
        loading: false,
        error: null,
      };
    } catch {
      return { user: null, token: null, isAuthenticated: false, loading: false, error: null };
    }
  }
  return { user: null, token: null, isAuthenticated: false, loading: false, error: null };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialState(),
  reducers: {
    authStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    authSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', action.payload.tokens.access);
        localStorage.setItem('refresh_token', action.payload.tokens.refresh);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      }
    },
    authFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateProfile: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
      }
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const { authStart, authSuccess, authFail, updateProfile, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
