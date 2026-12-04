// src/store/slices/lexiconSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LexiconState {
  searchQuery: string;
  searchResults: any[];
  selectedTerm: any | null;
  bookmarkedTerms: string[]; // IDs
  personalNotes: { [termId: string]: string };
  isSearching: boolean;
  lastSearchCategory?: string;
}

const initialState: LexiconState = {
  searchQuery: '',
  searchResults: [],
  selectedTerm: null,
  bookmarkedTerms: [],
  personalNotes: {},
  isSearching: false,
};

export const lexiconSlice = createSlice({
  name: 'lexicon',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<any[]>) => {
      state.searchResults = action.payload;
      state.isSearching = false;
    },
    setSelectedTerm: (state, action: PayloadAction<any>) => {
      state.selectedTerm = action.payload;
    },
    clearSelectedTerm: (state) => {
      state.selectedTerm = null;
    },
    setSearching: (state, action: PayloadAction<boolean>) => {
      state.isSearching = action.payload;
    },
    bookmarkTerm: (state, action: PayloadAction<string>) => {
      if (!state.bookmarkedTerms.includes(action.payload)) {
        state.bookmarkedTerms.push(action.payload);
      }
    },
    unbookmarkTerm: (state, action: PayloadAction<string>) => {
      state.bookmarkedTerms = state.bookmarkedTerms.filter(id => id !== action.payload);
    },
    setPersonalNote: (state, action: PayloadAction<{ termId: string; note: string }>) => {
      state.personalNotes[action.payload.termId] = action.payload.note;
    },
    deletePersonalNote: (state, action: PayloadAction<string>) => {
      delete state.personalNotes[action.payload];
    },
    setLastSearchCategory: (state, action: PayloadAction<string>) => {
      state.lastSearchCategory = action.payload;
    },
  },
});

export const {
  setSearchQuery,
  setSearchResults,
  setSelectedTerm,
  clearSelectedTerm,
  setSearching,
  bookmarkTerm,
  unbookmarkTerm,
  setPersonalNote,
  deletePersonalNote,
  setLastSearchCategory,
} = lexiconSlice.actions;

// Selectors
export const selectSearchQuery = (state: any) => state.lexicon.searchQuery;
export const selectSearchResults = (state: any) => state.lexicon.searchResults;
export const selectSelectedTerm = (state: any) => state.lexicon.selectedTerm;
export const selectBookmarkedTerms = (state: any) => state.lexicon.bookmarkedTerms;
export const selectPersonalNotes = (state: any) => state.lexicon.personalNotes;
export const selectIsSearching = (state: any) => state.lexicon.isSearching;

export default lexiconSlice.reducer;
