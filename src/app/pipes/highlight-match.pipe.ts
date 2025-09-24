import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'highlightMatch',
  standalone: true,
  pure: true
})
export class HighlightMatchPipe implements PipeTransform {
  
  constructor(private sanitizer: DomSanitizer) {}

  /**
   * Highlights matching text within a string
   * @param text - The text to search in
   * @param searchTerm - The term to highlight
   * @param options - Configuration options
   * @returns SafeHtml with highlighted matches
   */
  transform(
    text: string, 
    searchTerm: string, 
    options?: {
      caseSensitive?: boolean;
      wholeWords?: boolean;
      highlightClass?: string;
      minLength?: number;
    }
  ): SafeHtml {
    // Default options
    const config = {
      caseSensitive: false,
      wholeWords: false,
      highlightClass: 'highlight-match',
      minLength: 1,
      ...options
    };

    // Validation
    if (!text || !searchTerm || searchTerm.length < config.minLength) {
      return this.sanitizer.bypassSecurityTrustHtml(this.escapeHtml(text));
    }

    // Escape HTML in the original text to prevent XSS
    const escapedText = this.escapeHtml(text);
    const escapedSearchTerm = this.escapeRegExp(searchTerm);

    // Build regex pattern
    const flags = config.caseSensitive ? 'g' : 'gi';
    const pattern = config.wholeWords 
      ? `\\b(${escapedSearchTerm})\\b` 
      : `(${escapedSearchTerm})`;
    
    const regex = new RegExp(pattern, flags);

    // Replace matches with highlighted version
    const highlightedText = escapedText.replace(regex, 
      `<mark class="${config.highlightClass}">$1</mark>`
    );

    // Return sanitized HTML
    return this.sanitizer.bypassSecurityTrustHtml(highlightedText);
  }

  /**
   * Escapes HTML special characters to prevent XSS
   */
  private escapeHtml(text: string): string {
    if (!text) return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Escapes special regex characters
   */
  private escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}