// src/store/slices/settingsSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NotificationSettings {
  enableDailyReminder: boolean;
  reminderTime: string; // HH:mm format
  enableFeastAnnouncements: boolean;
  enableHourlyReminders: boolean;
  enableWeeklyDigest: boolean;
}

interface DisplaySettings {
  darkMode: boolean;
  fontSize: 'small' | 'normal' | 'large';
  showGreekText: boolean;
  showPatristicCommentary: boolean;
  showGreekHighlighting: boolean;
}

interface SettingsState {
  calendarPreference: 'julian' | 'gregorian' | 'both';
  notifications: NotificationSettings;
  display: DisplaySettings;
  language: string;
  lastUpdated: number;
}

const initialState: SettingsState = {
  calendarPreference: 'both',
  notifications: {
    enableDailyReminder: true,
    reminderTime: '08:00',
    enableFeastAnnouncements: true,
    enableHourlyReminders: false,
    enableWeeklyDigest: true,
  },
  display: {
    darkMode: false,
    fontSize: 'normal',
    showGreekText: true,
    showPatristicCommentary: true,
    showGreekHighlighting: true,
  },
  language: 'en',
  lastUpdated: new Date().getTime(),
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setCalendarPreference: (state, action: PayloadAction<'julian' | 'gregorian' | 'both'>) => {
      state.calendarPreference = action.payload;
      state.lastUpdated = new Date().getTime();
    },
    updateNotificationSettings: (state, action: PayloadAction<Partial<NotificationSettings>>) => {
      state.notifications = { ...state.notifications, ...action.payload };
      state.lastUpdated = new Date().getTime();
    },
    updateDisplaySettings: (state, action: PayloadAction<Partial<DisplaySettings>>) => {
      state.display = { ...state.display, ...action.payload };
      state.lastUpdated = new Date().getTime();
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.display.darkMode = action.payload;
      state.lastUpdated = new Date().getTime();
    },
    setFontSize: (state, action: PayloadAction<'small' | 'normal' | 'large'>) => {
      state.display.fontSize = action.payload;
      state.lastUpdated = new Date().getTime();
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
      state.lastUpdated = new Date().getTime();
    },
    setReminderTime: (state, action: PayloadAction<string>) => {
      state.notifications.reminderTime = action.payload;
      state.lastUpdated = new Date().getTime();
    },
    resetToDefaults: () => {
      return initialState;
    },
  },
});

export const {
  setCalendarPreference,
  updateNotificationSettings,
  updateDisplaySettings,
  setDarkMode,
  setFontSize,
  setLanguage,
  setReminderTime,
  resetToDefaults,
} = settingsSlice.actions;

// Selectors
export const selectCalendarPreference = (state: any) => state.settings.calendarPreference;
export const selectNotificationSettings = (state: any) => state.settings.notifications;
export const selectDisplaySettings = (state: any) => state.settings.display;
export const selectDarkMode = (state: any) => state.settings.display.darkMode;
export const selectFontSize = (state: any) => state.settings.display.fontSize;
export const selectLanguage = (state: any) => state.settings.language;

export default settingsSlice.reducer;
