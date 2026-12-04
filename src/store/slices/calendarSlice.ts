// src/store/slices/calendarSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CalendarState {
  calendarMode: 'julian' | 'gregorian' | 'both';
  currentDate: number; // timestamp
  selectedDate: number | null;
  viewMode: 'month' | 'year' | 'day';
  paschaYear: number | null;
}

const initialState: CalendarState = {
  calendarMode: 'both',
  currentDate: new Date().getTime(),
  selectedDate: null,
  viewMode: 'month',
  paschaYear: null,
};

export const calendarSlice = createSlice({
  name: 'calendar',
  initialState,
  reducers: {
    setCalendarMode: (state, action: PayloadAction<'julian' | 'gregorian' | 'both'>) => {
      state.calendarMode = action.payload;
    },
    setCurrentDate: (state, action: PayloadAction<Date | number>) => {
      state.currentDate = typeof action.payload === 'number' 
        ? action.payload 
        : action.payload.getTime();
    },
    setSelectedDate: (state, action: PayloadAction<Date | number | null>) => {
      if (action.payload === null) {
        state.selectedDate = null;
      } else {
        state.selectedDate = typeof action.payload === 'number' 
          ? action.payload 
          : action.payload.getTime();
      }
    },
    setViewMode: (state, action: PayloadAction<'month' | 'year' | 'day'>) => {
      state.viewMode = action.payload;
    },
    goToToday: (state) => {
      state.currentDate = new Date().getTime();
      state.selectedDate = null;
    },
  },
});

export const {
  setCalendarMode,
  setCurrentDate,
  setSelectedDate,
  setViewMode,
  goToToday,
} = calendarSlice.actions;

// Selectors
export const selectCalendarMode = (state: any) => state.calendar.calendarMode;
export const selectCurrentDate = (state: any) => new Date(state.calendar.currentDate);
export const selectSelectedDate = (state: any) => 
  state.calendar.selectedDate ? new Date(state.calendar.selectedDate) : null;
export const selectViewMode = (state: any) => state.calendar.viewMode;

export default calendarSlice.reducer;
