// src/store/slices/dailySlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface DailyContent {
  saintId?: string;
  saintName?: string;
  saintBio?: string;
  scriptureRef?: string;
  scriptureText?: string;
  scriptureCommentary?: string;
  liturgyHour?: string;
  liturgyText?: string;
  prayer?: string;
  theosisTheme?: string;
  psalterReading?: string;
  date: number; // timestamp
}

interface DailyState {
  todayContent: DailyContent | null;
  selectedDateContent: DailyContent | null;
  isLoading: boolean;
  error: string | null;
  favorites: string[]; // IDs of favorited saints/scriptures
  readingHistory: { date: number; saintId: string }[];
}

const initialState: DailyState = {
  todayContent: null,
  selectedDateContent: null,
  isLoading: false,
  error: null,
  favorites: [],
  readingHistory: [],
};

export const dailySlice = createSlice({
  name: 'daily',
  initialState,
  reducers: {
    setTodayContent: (state, action: PayloadAction<DailyContent>) => {
      state.todayContent = action.payload;
      state.error = null;
    },
    setSelectedDateContent: (state, action: PayloadAction<DailyContent>) => {
      state.selectedDateContent = action.payload;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    addFavorite: (state, action: PayloadAction<string>) => {
      if (!state.favorites.includes(action.payload)) {
        state.favorites.push(action.payload);
      }
    },
    removeFavorite: (state, action: PayloadAction<string>) => {
      state.favorites = state.favorites.filter(id => id !== action.payload);
    },
    addReadingHistory: (state, action: PayloadAction<{ date: number; saintId: string }>) => {
      state.readingHistory.push(action.payload);
      // Keep only last 100 entries
      if (state.readingHistory.length > 100) {
        state.readingHistory.shift();
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setTodayContent,
  setSelectedDateContent,
  setLoading,
  setError,
  addFavorite,
  removeFavorite,
  addReadingHistory,
  clearError,
} = dailySlice.actions;

// Selectors
export const selectTodayContent = (state: any) => state.daily.todayContent;
export const selectSelectedDateContent = (state: any) => state.daily.selectedDateContent;
export const selectDailyLoading = (state: any) => state.daily.isLoading;
export const selectDailyError = (state: any) => state.daily.error;
export const selectFavorites = (state: any) => state.daily.favorites;
export const selectReadingHistory = (state: any) => state.daily.readingHistory;

export default dailySlice.reducer;
