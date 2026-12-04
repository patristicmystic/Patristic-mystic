// src/services/SaintService.ts
// Handles saint data retrieval and queries

import { saints, Saint } from '@data/saints';
import CalendarService from './CalendarService';

export class SaintService {
  /**
   * Get saint by ID
   */
  static getSaintById(id: string): Saint | undefined {
    return saints.find(s => s.id === id);
  }

  /**
   * Get saints for a specific date
   * @param date - The date to query
   * @param calendar - 'gregorian' or 'julian'
   */
  static getSaintsForDate(date: Date, calendar: 'gregorian' | 'julian' = 'gregorian'): Saint[] {
    const dateKey = CalendarService.formatDateKey(date);
    
    return saints.filter(s => {
      const saintDate = calendar === 'gregorian' ? s.gregorianDate : s.julianDate;
      return saintDate === dateKey;
    });
  }

  /**
   * Get primary saint for a date (first/main saint)
   */
  static getPrimarySaintForDate(date: Date, calendar: 'gregorian' | 'julian' = 'gregorian'): Saint | undefined {
    const saintsOnDate = this.getSaintsForDate(date, calendar);
    if (saintsOnDate.length === 0) return undefined;
    
    // Prefer major feasts
    const major = saintsOnDate.find(s => s.feastType === 'major');
    return major || saintsOnDate[0];
  }

  /**
   * Get all saints by era
   */
  static getSaintsByEra(era: Saint['era']): Saint[] {
    return saints.filter(s => s.era === era);
  }

  /**
   * Get all saints by feast type
   */
  static getSaintsByFeastType(feastType: Saint['feastType']): Saint[] {
    return saints.filter(s => s.feastType === feastType);
  }

  /**
   * Search saints by name
   */
  static searchSaintsByName(query: string): Saint[] {
    const normalizedQuery = query.toLowerCase().trim();
    
    return saints.filter(s =>
      s.name.toLowerCase().includes(normalizedQuery) ||
      s.biography.toLowerCase().includes(normalizedQuery)
    );
  }

  /**
   * Get random saint (for daily inspiration)
   */
  static getRandomSaint(): Saint {
    const randomIndex = Math.floor(Math.random() * saints.length);
    return saints[randomIndex];
  }

  /**
   * Get all saints in a month
   */
  static getSaintsInMonth(month: number, calendar: 'gregorian' | 'julian' = 'gregorian'): Saint[] {
    const monthStr = String(month + 1).padStart(2, '0');
    const dateKey = calendar === 'gregorian' ? 'gregorianDate' : 'julianDate';
    
    return saints.filter(s => {
      const saintDate = s[dateKey as keyof Saint] as string;
      return saintDate.startsWith(monthStr);
    });
  }

  /**
   * Get saint feast day in both calendars
   */
  static getSaintInBothCalendars(saintId: string): { gregorian: Date | null; julian: Date | null } {
    const saint = this.getSaintById(saintId);
    
    if (!saint) {
      return { gregorian: null, julian: null };
    }

    const year = new Date().getFullYear();
    const gregorian = CalendarService.parseDateKey(saint.gregorianDate, year);
    const julian = CalendarService.parseDateKey(saint.julianDate, year);

    return { gregorian, julian };
  }

  /**
   * Get all unique eras
   */
  static getAllEras(): Saint['era'][] {
    const eras = new Set(saints.map(s => s.era));
    return Array.from(eras);
  }

  /**
   * Get all unique feast types
   */
  static getAllFeastTypes(): Saint['feastType'][] {
    const types = new Set(saints.map(s => s.feastType));
    return Array.from(types);
  }

  /**
   * Get saints count
   */
  static getSaintCount(): number {
    return saints.length;
  }

  /**
   * Get all saints
   */
  static getAllSaints(): Saint[] {
    return [...saints];
  }

  /**
   * Get saints with theosis connection
   */
  static getSaintsWithTheosis(): Saint[] {
    return saints.filter(s => s.theosisConnection && s.theosisConnection.length > 0);
  }

  /**
   * Get patristic sources cited for a saint
   */
  static getPatristicSources(saintId: string): string[] {
    const saint = this.getSaintById(saintId);
    return saint?.patristicSources || [];
  }

  /**
   * Get scripture assigned to a saint
   */
  static getAssignedScripture(saintId: string): string | undefined {
    const saint = this.getSaintById(saintId);
    return saint?.scriptureReference;
  }
}

export default SaintService;
