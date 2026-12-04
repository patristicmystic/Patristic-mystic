// src/utils/dateUtils.ts

import CalendarService from '@services/CalendarService';

export const dateUtils = {
  /**
   * Format date to readable string
   */
  formatDate(date: Date, format: 'short' | 'long' | 'full' = 'long'): string {
    const dayName = CalendarService.getDayName(date.getDay());
    const monthName = CalendarService.getMonthName(date.getMonth());
    const day = date.getDate();
    const year = date.getFullYear();

    switch (format) {
      case 'short':
        return `${monthName.slice(0, 3)} ${day}`;
      case 'long':
        return `${dayName}, ${monthName} ${day}`;
      case 'full':
        return `${dayName}, ${monthName} ${day}, ${year}`;
      default:
        return `${monthName} ${day}, ${year}`;
    }
  },

  /**
   * Get today's date
   */
  today(): Date {
    return new Date();
  },

  /**
   * Get tomorrow's date
   */
  tomorrow(): Date {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  },

  /**
   * Get yesterday's date
   */
  yesterday(): Date {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday;
  },

  /**
   * Add days to date
   */
  addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  /**
   * Add months to date
   */
  addMonths(date: Date, months: number): Date {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  },

  /**
   * Get start of day
   */
  startOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  },

  /**
   * Get end of day
   */
  endOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
  },

  /**
   * Check if date is today
   */
  isToday(date: Date): boolean {
    return CalendarService.isSameDay(date, this.today());
  },

  /**
   * Check if date is in the past
   */
  isPast(date: Date): boolean {
    return date < this.today();
  },

  /**
   * Check if date is in the future
   */
  isFuture(date: Date): boolean {
    return date > this.today();
  },

  /**
   * Get ISO string without time
   */
  toDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  },

  /**
   * Get current canonical hour
   */
  getCurrentCanonicalHour(): string {
    const hour = new Date().getHours();
    
    if (hour >= 18 || hour < 6) return 'Vespers'; // After 6 PM or before 6 AM
    if (hour < 9) return 'First Hour'; // 6 AM - 9 AM
    if (hour < 12) return 'Third Hour'; // 9 AM - Noon
    if (hour < 15) return 'Sixth Hour'; // Noon - 3 PM
    if (hour < 18) return 'Ninth Hour'; // 3 PM - 6 PM
    
    return 'Compline';
  },
};

export default dateUtils;
