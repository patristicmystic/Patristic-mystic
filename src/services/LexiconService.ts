// src/services/LexiconService.ts
// Handles Greek lexicon search, highlighting, and fuzzy matching

import { greekLexicon, GreekTerm } from '@data/greekLexicon';

export class LexiconService {
  private static searchIndex: Map<string, string[]> = new Map();
  private static initialized = false;

  /**
   * Initialize search index on first use
   */
  static initialize(): void {
    if (this.initialized) return;

    greekLexicon.forEach((term: GreekTerm) => {
      // Index all searchable fields
      this.indexWord(term.greek.toLowerCase(), term.id);
      this.indexWord(term.transliteration.toLowerCase(), term.id);
      this.indexWord(term.englishMeaning.toLowerCase(), term.id);
      this.indexWord(`category:${term.category.toLowerCase()}`, term.id);

      if (term.strongsNumber) {
        this.indexWord(`strong:${term.strongsNumber}`, term.id);
      }
    });

    this.initialized = true;
  }

  private static indexWord(word: string, termId: string): void {
    if (!this.searchIndex.has(word)) {
      this.searchIndex.set(word, []);
    }
    const ids = this.searchIndex.get(word)!;
    if (!ids.includes(termId)) {
      ids.push(termId);
    }
  }

  /**
   * Get term by ID
   */
  static getTermById(id: string): GreekTerm | undefined {
    return greekLexicon.find(t => t.id === id);
  }

  /**
   * Search terms with fuzzy matching
   */
  static searchTerms(query: string, limit: number = 10): GreekTerm[] {
    this.initialize();

    if (!query) return [];

    const normalizedQuery = query.toLowerCase().trim();
    const resultIds = new Set<string>();

    // Exact matches first
    if (this.searchIndex.has(normalizedQuery)) {
      this.searchIndex.get(normalizedQuery)!.forEach(id => resultIds.add(id));
    }

    // Prefix matches
    this.searchIndex.forEach((termIds, key) => {
      if (key.startsWith(normalizedQuery) && !resultIds.has(key)) {
        termIds.forEach(id => resultIds.add(id));
      }
    });

    // Fuzzy matches (Levenshtein distance <= 2)
    if (resultIds.size < limit) {
      this.searchIndex.forEach((termIds, key) => {
        if (this.levenshteinDistance(key, normalizedQuery) <= 2) {
          termIds.forEach(id => resultIds.add(id));
        }
      });
    }

    // Fetch and return term objects
    return Array.from(resultIds)
      .slice(0, limit)
      .map(id => this.getTermById(id))
      .filter((t): t is GreekTerm => t !== undefined);
  }

  /**
   * Get all terms in a category
   */
  static getTermsByCategory(category: string): GreekTerm[] {
    return greekLexicon.filter(t => t.category.toLowerCase() === category.toLowerCase());
  }

  /**
   * Get all unique categories
   */
  static getAllCategories(): string[] {
    const categories = new Set(greekLexicon.map(t => t.category));
    return Array.from(categories).sort();
  }

  /**
   * Get related terms
   */
  static getRelatedTerms(termId: string): GreekTerm[] {
    const term = this.getTermById(termId);
    if (!term || !term.relatedTerms) return [];

    return term.relatedTerms
      .map(id => this.getTermById(id))
      .filter((t): t is GreekTerm => t !== undefined);
  }

  /**
   * Highlight Greek terms in text
   * Returns array of text segments with highlighting info
   */
  static highlightTermsInText(text: string): Array<{
    text: string;
    isHighlighted: boolean;
    termId?: string;
    greek?: string;
  }> {
    this.initialize();

    const highlights: Array<{
      start: number;
      end: number;
      termId: string;
      greek: string;
    }> = [];

    // Find all terms in text
    greekLexicon.forEach((term: GreekTerm) => {
      // Case-insensitive regex word boundary match
      const regex = new RegExp(`\\b${term.greek}\\b`, 'gi');
      let match;

      while ((match = regex.exec(text)) !== null) {
        highlights.push({
          start: match.index,
          end: match.index + match[0].length,
          termId: term.id,
          greek: term.greek,
        });
      }
    });

    // Sort by start position
    highlights.sort((a, b) => a.start - b.start);

    // Create segments
    const segments: Array<{
      text: string;
      isHighlighted: boolean;
      termId?: string;
      greek?: string;
    }> = [];
    let lastIndex = 0;

    for (const highlight of highlights) {
      if (lastIndex < highlight.start) {
        segments.push({
          text: text.slice(lastIndex, highlight.start),
          isHighlighted: false,
        });
      }

      segments.push({
        text: text.slice(highlight.start, highlight.end),
        isHighlighted: true,
        termId: highlight.termId,
        greek: highlight.greek,
      });

      lastIndex = highlight.end;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      segments.push({
        text: text.slice(lastIndex),
        isHighlighted: false,
      });
    }

    return segments;
  }

  /**
   * Levenshtein distance for fuzzy matching
   */
  private static levenshteinDistance(a: string, b: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }

  /**
   * Get all terms
   */
  static getAllTerms(): GreekTerm[] {
    return [...greekLexicon];
  }

  /**
   * Get term count
   */
  static getTermCount(): number {
    return greekLexicon.length;
  }

  /**
   * Search by Strong's number
   */
  static searchByStrong(strongsNumber: string): GreekTerm[] {
    return greekLexicon.filter(t => t.strongsNumber === strongsNumber);
  }

  /**
   * Get patristic sources for a term
   */
  static getPatristicSources(termId: string): string[] {
    const term = this.getTermById(termId);
    return term?.patristicSources || [];
  }
}

export default LexiconService;
