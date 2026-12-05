// src/store/slices/chatSlice.ts
// Holds the Chat with the Fathers conversation for the current session.

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {StudyLink} from '../../services/local-study';

export interface ChatMessage {
  id: string;
  role: 'user' | 'father';
  content: string;
  timestamp: string; // ISO string so the value stays serializable
  source?: string;
  links?: StudyLink[];
}

interface ChatState {
  threads: Record<string, ChatMessage[]>;
  error: string | null;
}

const initialState: ChatState = {
  threads: {},
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<{thread: string; message: ChatMessage}>) => {
      const {thread,message}=action.payload;
      (state.threads[thread] ??= []).push(message);
    },
    clearChat: (state) => {
      state.threads = {};
      state.error = null;
    },
    clearThread: (state, action: PayloadAction<string>) => { delete state.threads[action.payload]; },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { addMessage, clearChat, clearThread, setError } = chatSlice.actions;
export default chatSlice.reducer;
