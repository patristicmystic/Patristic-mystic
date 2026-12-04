// src/store/slices/notificationSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'reminder' | 'feast' | 'hour' | 'digest' | 'other';
  timestamp: number;
  read: boolean;
  action?: {
    type: string;
    target: string;
  };
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  fcmToken: string | null;
  tokenRegistered: boolean;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  fcmToken: null,
  tokenRegistered: false,
};

export const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.read) {
        state.unreadCount += 1;
      }
      // Keep only last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications.pop();
      }
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAsRead: (state) => {
      state.notifications.forEach(n => n.read = true);
      state.unreadCount = 0;
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearAllNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
    setFcmToken: (state, action: PayloadAction<string>) => {
      state.fcmToken = action.payload;
    },
    setTokenRegistered: (state, action: PayloadAction<boolean>) => {
      state.tokenRegistered = action.payload;
    },
  },
});

export const {
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearAllNotifications,
  setFcmToken,
  setTokenRegistered,
} = notificationSlice.actions;

// Selectors
export const selectNotifications = (state: any) => state.notification.notifications;
export const selectUnreadCount = (state: any) => state.notification.unreadCount;
export const selectFcmToken = (state: any) => state.notification.fcmToken;
export const selectTokenRegistered = (state: any) => state.notification.tokenRegistered;

export default notificationSlice.reducer;
