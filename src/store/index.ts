// src/store/index.ts

import { configureStore, ThunkAction, Action } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import all slices
import calendarReducer from './slices/calendarSlice';
import dailyReducer from './slices/dailySlice';
import lexiconReducer from './slices/lexiconSlice';
import settingsReducer from './slices/settingsSlice';
import offlineReducer from './slices/offlineSlice';
import notificationReducer from './slices/notificationSlice';
import chatReducer from './slices/chatSlice';

const persistedSettingsConfig = {
  key: 'settings',
  storage: AsyncStorage,
};

// Create persisted reducers
const persistedSettingsReducer = persistReducer(persistedSettingsConfig, settingsReducer);

// Configure store
export const store = configureStore({
  reducer: {
    calendar: calendarReducer,
    daily: dailyReducer,
    lexicon: lexiconReducer,
    settings: persistedSettingsReducer,
    offline: offlineReducer,
    notification: notificationReducer,
    chat: chatReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        ignoredPaths: ['settings.persist'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;

// Re-export all selectors for convenience
export * from './slices/calendarSlice';
export * from './slices/dailySlice';
export * from './slices/lexiconSlice';
export * from './slices/settingsSlice';
export * from './slices/offlineSlice';
export * from './slices/notificationSlice';
