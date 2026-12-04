// src/services/ScriptureService.ts
// Handles daily scripture assignments and patristic commentary

import CalendarService from './CalendarService';
import PaschalService from './PaschalService';

interface Scripture {
  id: string;
  date: string; // MM-DD
  passage: string;
  book: string;
  chapter: number;
  verses: string;
  text: string;
  theosisTheme: string;
  commentary: string;
  patristicSource?: string;
}

export class ScriptureService {
  // Pre-populated scripture array (to be expanded to 365 entries)
  static scriptures: Scripture[] = [
    {
      id: 'script-001-01-01',
      date: '01-01',
      passage: 'John 1:1-14',
      book: 'John',
      chapter: 1,
      verses: '1-14',
      text: 'In the beginning was the Word, and the Word was with God, and the Word was God...',
      theosisTheme: 'The Word as foundation of theosis - God becoming flesh for our deification',
      commentary: 'John reveals that theosis begins with recognizing the eternal Word who became incarnate. Through communion with the Word-made-flesh, we participate in divine nature.',
      patristicSource: 'Gregory of Nyssa'
    },
    {
      id: 'script-002-01-02',
      date: '01-02',
      passage: 'Matthew 3:13-17',
      book: 'Matthew',
      chapter: 3,
      verses: '13-17',
      text: 'At that time Jesus came from Nazareth in Galilee and was baptized by John in the Jordan...',
      theosisTheme: 'Christ\'s baptism sanctifies water and human nature - opening the path to theosis',
      commentary: 'In the Jordan, Christ receives baptism to sanctify it. The Trinity is revealed, showing that theosis is Trinitarian - union with Father, Son, and Holy Spirit.',
      patristicSource: 'John of Damascus'
    },
    {
      id: 'script-003-01-03',
      date: '01-03',
      passage: '2 Peter 1:3-4',
      book: '2 Peter',
      chapter: 1,
      verses: '3-4',
      text: 'His divine power has given us everything we need for life and godliness... through these he has given us his very great and precious promises...',
      theosisTheme: 'Peter explicitly teaches theosis - becoming sharers in divine nature',
      commentary: 'The foundational text of theosis theology. Through Christ\'s promises, we become "partakers of the divine nature" - the definition of theosis itself.',
      patristicSource: 'Athanasius'
    },
  ];

  /**
   * Get scripture for a specific date
   */
  static getScriptureForDate(date: Date): Scripture | undefined {
    const dateKey = CalendarService.formatDateKey(date);
    return this.scriptures.find(s => s.date === dateKey);
  }

  /**
   * Get scripture for today
   */
  static getScriptureForToday(): Scripture | undefined {
    return this.getScriptureForDate(new Date());
  }

  /**
   * Get all scriptures
   */
  static getAllScriptures(): Scripture[] {
    return [...this.scriptures];
  }

  /**
   * Search scriptures by passage, book, or theme
   */
  static searchScriptures(query: string): Scripture[] {
    const normalizedQuery = query.toLowerCase();
    return this.scriptures.filter(s =>
      s.passage.toLowerCase().includes(normalizedQuery) ||
      s.book.toLowerCase().includes(normalizedQuery) ||
      s.theosisTheme.toLowerCase().includes(normalizedQuery) ||
      s.text.toLowerCase().includes(normalizedQuery)
    );
  }

  /**
   * Get scriptures for a date range
   */
  static getScripturesForDateRange(startDate: Date, endDate: Date): Scripture[] {
    const results: Scripture[] = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const scripture = this.getScriptureForDate(currentDate);
      if (scripture) {
        results.push(scripture);
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return results;
  }

  /**
   * Get scriptures by theosis theme
   */
  static getScripturesByTheosisTheme(theme: string): Scripture[] {
    return this.scriptures.filter(s =>
      s.theosisTheme.toLowerCase().includes(theme.toLowerCase())
    );
  }

  /**
   * Get scriptures by book
   */
  static getScripturesByBook(book: string): Scripture[] {
    return this.scriptures.filter(s =>
      s.book.toLowerCase() === book.toLowerCase()
    );
  }

  /**
   * Get random scripture
   */
  static getRandomScripture(): Scripture {
    const randomIndex = Math.floor(Math.random() * this.scriptures.length);
    return this.scriptures[randomIndex];
  }
}

export default ScriptureService;
