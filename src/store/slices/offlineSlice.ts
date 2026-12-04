// src/store/slices/offlineSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OfflineState {
  isOnline: boolean;
  lastSyncTime: number | null;
  isSyncing: boolean;
  syncProgress: number; // 0-100
  pendingUpdates: string[]; // IDs of items to sync
  offlineMode: boolean;
  dataVersion: string;
}

const initialState: OfflineState = {
  isOnline: true,
  lastSyncTime: null,
  isSyncing: false,
  syncProgress: 0,
  pendingUpdates: [],
  offlineMode: false,
  dataVersion: '1.0.0',
};

export const offlineSlice = createSlice({
  name: 'offline',
  initialState,
  reducers: {
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
      if (!action.payload) {
        state.offlineMode = true;
      }
    },
    setOfflineMode: (state, action: PayloadAction<boolean>) => {
      state.offlineMode = action.payload;
    },
    setSyncing: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
    },
    setSyncProgress: (state, action: PayloadAction<number>) => {
      state.syncProgress = Math.min(100, Math.max(0, action.payload));
    },
    setLastSyncTime: (state, action: PayloadAction<number>) => {
      state.lastSyncTime = action.payload;
      state.syncProgress = 0;
      state.isSyncing = false;
      state.pendingUpdates = [];
    },
    addPendingUpdate: (state, action: PayloadAction<string>) => {
      if (!state.pendingUpdates.includes(action.payload)) {
        state.pendingUpdates.push(action.payload);
      }
    },
    removePendingUpdate: (state, action: PayloadAction<string>) => {
      state.pendingUpdates = state.pendingUpdates.filter(id => id !== action.payload);
    },
    clearPendingUpdates: (state) => {
      state.pendingUpdates = [];
    },
    setDataVersion: (state, action: PayloadAction<string>) => {
      state.dataVersion = action.payload;
    },
  },
});

export const {
  setOnlineStatus,
  setOfflineMode,
  setSyncing,
  setSyncProgress,
  setLastSyncTime,
  addPendingUpdate,
  removePendingUpdate,
  clearPendingUpdates,
  setDataVersion,
} = offlineSlice.actions;

// Selectors
export const selectIsOnline = (state: any) => state.offline.isOnline;
export const selectOfflineMode = (state: any) => state.offline.offlineMode;
export const selectIsSyncing = (state: any) => state.offline.isSyncing;
export const selectSyncProgress = (state: any) => state.offline.syncProgress;
export const selectLastSyncTime = (state: any) => state.offline.lastSyncTime;
export const selectPendingUpdates = (state: any) => state.offline.pendingUpdates;
export const selectDataVersion = (state: any) => state.offline.dataVersion;

export default offlineSlice.reducer;
