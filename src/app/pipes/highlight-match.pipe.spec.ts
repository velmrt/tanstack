import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { HighlightMatchPipe } from './highlight-match.pipe';

describe('HighlightMatchPipe', () => {
  let pipe: HighlightMatchPipe;
  let sanitizer: DomSanitizer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HighlightMatchPipe]
    });
    
    sanitizer = TestBed.inject(DomSanitizer);
    pipe = new HighlightMatchPipe(sanitizer);
  });

  it('should create', () => {
    expect(pipe).toBeTruthy();
  });

  it('should highlight matching text case-insensitive by default', () => {
    const result = pipe.transform('Hello World', 'hello');
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toContain('<mark class="highlight-match">Hello</mark> World');
  });

  it('should highlight multiple matches', () => {
    const result = pipe.transform('Hello hello HELLO', 'hello');
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toContain('<mark class="highlight-match">Hello</mark>');
    expect(htmlString).toContain('<mark class="highlight-match">hello</mark>');
    expect(htmlString).toContain('<mark class="highlight-match">HELLO</mark>');
  });

  it('should be case-sensitive when configured', () => {
    const result = pipe.transform('Hello hello', 'hello', { caseSensitive: true });
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toContain('Hello <mark class="highlight-match">hello</mark>');
    expect(htmlString).not.toContain('<mark class="highlight-match">Hello</mark>');
  });

  it('should match whole words only when configured', () => {
    const result = pipe.transform('hello helicopter', 'hel', { wholeWords: true });
    const htmlString = getHtmlString(result);
    
    // Should not match partial words
    expect(htmlString).not.toContain('<mark class="highlight-match">hel</mark>');
    expect(htmlString).toBe('hello helicopter');
  });

  it('should use custom highlight class', () => {
    const result = pipe.transform('Hello World', 'Hello', { highlightClass: 'custom-highlight' });
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toContain('<mark class="custom-highlight">Hello</mark>');
  });

  it('should respect minimum length', () => {
    const result = pipe.transform('Hello World', 'h', { minLength: 2 });
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toBe('Hello World');
  });

  it('should escape HTML in input text', () => {
    const result = pipe.transform('<script>alert("xss")</script>', 'script');
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toContain('&lt;');
    expect(htmlString).toContain('&gt;');
    expect(htmlString).not.toContain('<script>');
  });

  it('should handle special regex characters', () => {
    const result = pipe.transform('Price: $100.50 (USD)', '$100');
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toContain('<mark class="highlight-match">$100</mark>');
  });

  it('should return escaped text when search term is empty', () => {
    const result = pipe.transform('Hello World', '');
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toBe('Hello World');
  });

  it('should return escaped text when text is empty', () => {
    const result = pipe.transform('', 'hello');
    const htmlString = getHtmlString(result);
    
    expect(htmlString).toBe('');
  });

  it('should handle null and undefined inputs gracefully', () => {
    expect(() => pipe.transform(null as any, 'test')).not.toThrow();
    expect(() => pipe.transform('test', null as any)).not.toThrow();
  });

  // Helper function to extract HTML string from SafeHtml
  function getHtmlString(safeHtml: any): string {
    // In a real test environment, you might need to use a different approach
    // This is a simplified version for demonstration
    if (safeHtml && typeof safeHtml.changingThisBreaksApplicationSecurity === 'string') {
      return safeHtml.changingThisBreaksApplicationSecurity;
    }
    return safeHtml.toString();
  }
});