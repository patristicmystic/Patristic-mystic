// src/services/CalendarService.ts
// Handles Julian/Gregorian calendar conversions and operations

import PaschalService from './PaschalService';

export class CalendarService {
  /**
   * Convert Gregorian date to Julian date (or vice versa)
   * The difference varies by century (13 days in 21st century)
   */
  static getJulianDate(gregorianDate: Date): Date {
    // Julian calendar is 13 days behind Gregorian in 21st century
    const difference = this.getCalendarDifference(gregorianDate.getFullYear());
    return new Date(gregorianDate.getTime() - difference * 24 * 60 * 60 * 1000);
  }

  static getGregorianDate(julianDate: Date): Date {
    const difference = this.getCalendarDifference(julianDate.getFullYear());
    return new Date(julianDate.getTime() + difference * 24 * 60 * 60 * 1000);
  }

  /**
   * Get the day difference between Julian and Gregorian calendars
   * Varies by century
   */
  private static getCalendarDifference(year: number): number {
    if (year < 1582) return 0; // Julian calendar only
    if (year < 1600) return 10;
    if (year < 1700) return 11;
    if (year < 1800) return 12;
    if (year < 1900) return 12;
    if (year < 2100) return 13;
    if (year < 2200) return 13;
    if (year < 2300) return 14;
    return 15;
  }

  /**
   * Format date to MM-DD string for calendar lookups
   */
  static formatDateKey(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}-${day}`;
  }

  /**
   * Parse MM-DD string and create date in given year
   */
  static parseDateKey(dateKey: string, year: number): Date {
    const [month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  /**
   * Get all dates in a month
   */
  static getMonthDates(year: number, month: number, calendar: 'gregorian' | 'julian' = 'gregorian'): Date[] {
    const dates: Date[] = [];
    const lastDay = new Date(year, month + 1, 0).getDate();
    
    for (let day = 1; day <= lastDay; day++) {
      let date = new Date(year, month, day);
      
      if (calendar === 'julian') {
        date = this.getJulianDate(date);
      }
      
      dates.push(date);
    }
    
    return dates;
  }

  /**
   * Get dates for calendar grid (includes days from adjacent months for full weeks)
   */
  static getCalendarGridDates(year: number, month: number, calendar: 'gregorian' | 'julian' = 'gregorian'): Date[][] {
    const dates = this.getMonthDates(year, month, calendar);
    let firstDayOfWeek = new Date(year, month, 1).getDay();
    
    // Adjust if Sunday is first day of week in Orthodox tradition
    const rows: Date[][] = [];
    let currentRow: Date[] = [];
    
    // Add days from previous month
    if (firstDayOfWeek > 0) {
      const prevMonth = month === 0 ? 11 : month - 1;
      const prevYear = month === 0 ? year - 1 : year;
      const prevMonthDates = this.getMonthDates(prevYear, prevMonth, calendar);
      
      for (let i = firstDayOfWeek; i > 0; i--) {
        currentRow.unshift(prevMonthDates[prevMonthDates.length - i]);
      }
    }
    
    // Add days of current month
    for (const date of dates) {
      currentRow.push(date);
      
      if (currentRow.length === 7) {
        rows.push([...currentRow]);
        currentRow = [];
      }
    }
    
    // Fill remaining days with next month
    if (currentRow.length > 0) {
      const nextMonth = month === 11 ? 0 : month + 1;
      const nextYear = month === 11 ? year + 1 : year;
      let dayCounter = 1;
      
      while (currentRow.length < 7) {
        const date = new Date(nextYear, nextMonth, dayCounter);
        let dateToAdd = date;
        
        if (calendar === 'julian') {
          dateToAdd = this.getJulianDate(date);
        }
        
        currentRow.push(dateToAdd);
        dayCounter++;
      }
      
      rows.push(currentRow);
    }
    
    return rows;
  }

  /**
   * Get name of month
   */
  static getMonthName(month: number, short: boolean = false): string {
    const fullNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const shortNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const names = short ? shortNames : fullNames;
    return names[month] || '';
  }

  /**
   * Get name of day of week
   */
  static getDayName(dayOfWeek: number, short: boolean = false): string {
    const fullNames = [
      'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
    ];
    const shortNames = [
      'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
    ];
    
    const names = short ? shortNames : fullNames;
    return names[dayOfWeek] || '';
  }

  /**
   * Check if date is a Sunday (important in Orthodox tradition)
   */
  static isSunday(date: Date): boolean {
    return date.getDay() === 0;
  }

  /**
   * Get the Sunday of a given week
   */
  static getSundayOfWeek(date: Date): Date {
    const dayOfWeek = date.getDay();
    const daysBack = dayOfWeek === 0 ? 0 : dayOfWeek;
    const dayInMs = 24 * 60 * 60 * 1000;
    return new Date(date.getTime() - daysBack * dayInMs);
  }

  /**
   * Get week number of year
   */
  static getWeekNumber(date: Date): number {
    const firstDay = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDay.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDay.getDay() + 1) / 7);
  }

  /**
   * Compare two dates (returns -1, 0, or 1)
   */
  static compareDate(date1: Date, date2: Date): number {
    const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    
    if (d1 < d2) return -1;
    if (d1 > d2) return 1;
    return 0;
  }

  /**
   * Check if date is same day (ignoring time)
   */
  static isSameDay(date1: Date, date2: Date): boolean {
    return this.compareDate(date1, date2) === 0;
  }

  /**
   * Get days between two dates
   */
  static daysBetween(date1: Date, date2: Date): number {
    const dayInMs = 24 * 60 * 60 * 1000;
    const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    return Math.round((d2.getTime() - d1.getTime()) / dayInMs);
  }

  /**
   * Check if a year is leap year
   */
  static isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  /**
   * Get Pascha for a given year
   */
  static getPascha(year: number, calendar: 'gregorian' | 'julian' = 'gregorian'): Date {
    return PaschalService.calculatePascha(year, calendar);
  }

  /**
   * Get dependent feasts for a year
   */
  static getDependentFeasts(year: number, calendar: 'gregorian' | 'julian' = 'gregorian') {
    const paschaDate = this.getPascha(year, calendar);
    return PaschalService.getDependentFeasts(paschaDate);
  }
}

export default CalendarService;
