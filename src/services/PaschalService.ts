// src/services/PaschalService.ts
// Computes Pascha (Easter) dates and dependent feasts

export class PaschalService {
  /**
   * Calculate Pascha (Easter) for Gregorian calendar
   * Using Computus Gregorianus algorithm
   * Valid for years 1583-4099
   */
  static calculatePaschaGregorian(year: number): Date {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(year, month - 1, day);
  }

  /**
   * Calculate Pascha for Julian calendar
   * Using Julian Computus algorithm
   * Always results in a date between March 22 and April 25 (Julian)
   */
  static calculatePaschaJulian(year: number): Date {
    const a = year % 4;
    const b = year % 7;
    const c = year % 19;
    const d = (19 * c + 15) % 30;
    const e = (2 * a + 4 * b - d + 34) % 7;
    const month = Math.floor((d + e + 114) / 31);
    const day = ((d + e + 114) % 31) + 1;

    const julianDate = new Date(year, month - 1, day);
    return this.convertJulianToGregorian(julianDate);
  }

  /**
   * Convert Julian calendar date to Gregorian
   * In our era, Julian is 13 days behind Gregorian
   */
  private static convertJulianToGregorian(julianDate: Date): Date {
    const difference = 13; // 13-day difference in 21st century
    return new Date(julianDate.getTime() + difference * 24 * 60 * 60 * 1000);
  }

  /**
   * Get all dependent feasts based on Pascha date
   * These are moveable feasts calculated from Pascha
   */
  static getDependentFeasts(paschaDate: Date): { [key: string]: { date: Date; name: string } } {
    const dayInMs = 24 * 60 * 60 * 1000;

    return {
      cheesefareSunday: {
        date: new Date(paschaDate.getTime() - 49 * dayInMs),
        name: 'Cheesefare Sunday',
      },
      forgivenessSunday: {
        date: new Date(paschaDate.getTime() - 50 * dayInMs),
        name: 'Forgiveness Sunday',
      },
      meatfareSunday: {
        date: new Date(paschaDate.getTime() - 56 * dayInMs),
        name: 'Meatfare Sunday',
      },
      palmSunday: {
        date: new Date(paschaDate.getTime() - 7 * dayInMs),
        name: 'Palm Sunday',
      },
      greatThursday: {
        date: new Date(paschaDate.getTime() - 3 * dayInMs),
        name: 'Great Thursday (Ascension Eve)',
      },
      greatFriday: {
        date: new Date(paschaDate.getTime() - 2 * dayInMs),
        name: 'Great Friday (Good Friday)',
      },
      greatSaturday: {
        date: new Date(paschaDate.getTime() - 1 * dayInMs),
        name: 'Great Saturday (Holy Saturday)',
      },
      pascha: {
        date: paschaDate,
        name: 'Pascha (Resurrection)',
      },
      ascension: {
        date: new Date(paschaDate.getTime() + 39 * dayInMs),
        name: 'Ascension',
      },
      pentecost: {
        date: new Date(paschaDate.getTime() + 49 * dayInMs),
        name: 'Pentecost (Whitsunday)',
      },
      allSaintsDay: {
        date: new Date(paschaDate.getTime() + 70 * dayInMs),
        name: 'All Saints Day',
      },
    };
  }

  /**
   * Check if a given date falls on a moveable feast
   */
  static isMovableFeast(date: Date, paschaDate: Date): { isMovable: boolean; feastName?: string } {
    const feastMap = this.getDependentFeasts(paschaDate);
    
    for (const [key, feast] of Object.entries(feastMap)) {
      if (this.isSameDay(date, feast.date)) {
        return { isMovable: true, feastName: feast.name };
      }
    }
    
    return { isMovable: false };
  }

  /**
   * Check if two dates are the same day (ignoring time)
   */
  private static isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  /**
   * Get Pascha date for a given year
   * @param year - Calendar year
   * @param calendar - 'gregorian' or 'julian'
   */
  static calculatePascha(year: number, calendar: 'gregorian' | 'julian' = 'gregorian'): Date {
    if (calendar === 'julian') {
      return this.calculatePaschaJulian(year);
    }
    return this.calculatePaschaGregorian(year);
  }

  /**
   * Pre-calculate Pascha dates for a range of years (useful for caching)
   */
  static generatePaschalData(startYear: number, endYear: number, calendar: 'gregorian' | 'julian' = 'gregorian') {
    const data: { [year: number]: { date: Date; dependent: any } } = {};
    
    for (let year = startYear; year <= endYear; year++) {
      const paschaDate = this.calculatePascha(year, calendar);
      data[year] = {
        date: paschaDate,
        dependent: this.getDependentFeasts(paschaDate),
      };
    }
    
    return data;
  }

  /**
   * Get Easter Sunday week (from Sunday to Saturday)
   */
  static getEasterWeek(paschaDate: Date): { start: Date; end: Date; days: Date[] } {
    const dayInMs = 24 * 60 * 60 * 1000;
    
    // Find Sunday before or on Pascha
    const dayOfWeek = paschaDate.getDay();
    const daysBack = dayOfWeek === 0 ? 0 : dayOfWeek;
    const weekStart = new Date(paschaDate.getTime() - daysBack * dayInMs);
    const weekEnd = new Date(weekStart.getTime() + 6 * dayInMs);
    
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(weekStart.getTime() + i * dayInMs));
    }
    
    return { start: weekStart, end: weekEnd, days };
  }

  /**
   * Get Trinity Sunday (Sunday after Pentecost)
   */
  static getTrinitySunday(paschaDate: Date): Date {
    const dayInMs = 24 * 60 * 60 * 1000;
    const pentecost = new Date(paschaDate.getTime() + 49 * dayInMs);
    const dayOfWeek = pentecost.getDay();
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    return new Date(pentecost.getTime() + daysUntilSunday * dayInMs);
  }
}

export default PaschalService;
