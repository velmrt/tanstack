import { Component, ChangeDetectionStrategy, computed, inject, signal, ElementRef, ViewChild, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query-experimental';
import { queryKeys } from '../../query.config';
import { lastValueFrom } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from '../../services/search.service';
import { SearchResult } from '../../models/search.model';
import { HighlightMatchPipe } from '../../pipes';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HighlightMatchPipe],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent {
  private searchService = inject(SearchService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  @ViewChild('searchInput', { static: false }) searchInput!: ElementRef<HTMLInputElement>;

  // Reactive Form Control
  searchControl = new FormControl('', { nonNullable: true });

  // Search state signals
  searchQuery = signal('');
  isDropdownOpen = signal(false);
  selectedIndex = signal(-1);

  // Search query using TanStack Query with reactive approach
  searchResults = injectQuery(() => ({
    queryKey: queryKeys.searchQuery(this.searchQuery()),
    queryFn: () => lastValueFrom(this.searchService.search({
      query: this.searchQuery(),
      limit: 8,
      includeCategories: true,
      includeProducts: true
    })),
    enabled: this.searchQuery().length >= 2,
    staleTime: 1000 * 60, // 1 minute for better caching
    gcTime: 1000 * 60 * 5, // 5 minutes garbage collection
  }));

  constructor() {
    // Setup reactive search with debounce and proper RxJS patterns
    this.setupReactiveSearch();
  }

  // Computed properties
  results = computed(() => this.searchResults.data());
  isLoading = computed(() => {
    // Only show loading when we actually have a search query and query is pending
    // Also check that we don't have stale data to avoid showing spinner when data is already available
    const hasQuery = this.searchQuery().length >= 2;
    const isPending = this.searchResults.isPending();
    const hasData = !!this.searchResults.data();
    
    return hasQuery && isPending && !hasData;
  });
  hasResults = computed(() => {
    const data = this.results();
    return data && (data.categories.length > 0 || data.products.length > 0);
  });

  // Combined results for dropdown navigation
  allResults = computed(() => {
    const data = this.results();
    if (!data) return [];

    const combined: (SearchResult & { section: string })[] = [];

    // Add categories
    data.categories.forEach(category => {
      combined.push({ ...category, section: 'Categories' });
    });

    // Add products
    data.products.forEach(product => {
      combined.push({ ...product, section: 'Products' });
    });

    return combined;
  });

  private setupReactiveSearch(): void {
    // Setup reactive search stream with debounce and proper error handling
    this.searchControl.valueChanges
      .pipe(
        startWith(''), // Start with initial value
        debounceTime(300), // Wait 300ms after user stops typing
        distinctUntilChanged(), // Only emit when value actually changes
        filter(query => typeof query === 'string'), // Type guard
        takeUntilDestroyed(this.destroyRef) // Auto-cleanup subscription
      )
      .subscribe(query => {
        const trimmedQuery = query.trim();
        this.searchQuery.set(trimmedQuery);
        this.selectedIndex.set(-1);

        if (trimmedQuery.length >= 2) {
          this.isDropdownOpen.set(true);
        } else {
          this.isDropdownOpen.set(false);
        }
      });

  }

  onKeyDown(event: KeyboardEvent): void {
    const results = this.allResults();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        const nextIndex = this.selectedIndex() < results.length - 1 ? this.selectedIndex() + 1 : 0;
        this.selectedIndex.set(nextIndex);
        break;

      case 'ArrowUp':
        event.preventDefault();
        const prevIndex = this.selectedIndex() > 0 ? this.selectedIndex() - 1 : results.length - 1;
        this.selectedIndex.set(prevIndex);
        break;

      case 'Enter':
        event.preventDefault();
        if (this.selectedIndex() >= 0 && results[this.selectedIndex()]) {
          this.selectResult(results[this.selectedIndex()]);
        } else if (this.searchControl.value.length >= 2) {
          this.performSearch();
        }
        break;

      case 'Escape':
        this.closeDropdown();
        this.searchInput.nativeElement.blur();
        break;
    }
  }

  selectResult(result: SearchResult): void {
    if (result.type === 'category') {
      this.router.navigate(['/categories', result.id]);
    } else {
      this.router.navigate(['/products', result.id]);
    }

    this.closeDropdown();
    this.searchInput.nativeElement.blur();
  }

  performSearch(): void {
    // Navigate to search results page (we'll create this later)
    this.router.navigate(['/search'], { queryParams: { q: this.searchControl.value } });
    this.closeDropdown();
    this.searchInput.nativeElement.blur();
  }

  onFocus(): void {
    if (this.searchControl.value.length >= 2) {
      this.isDropdownOpen.set(true);
    }
  }

  onBlur(): void {
    // Delay closing to allow click events on dropdown items
    setTimeout(() => {
      this.closeDropdown();
    }, 150);
  }

  closeDropdown(): void {
    this.isDropdownOpen.set(false);
    this.selectedIndex.set(-1);
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.closeDropdown();
    this.searchInput.nativeElement.focus();
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=' +
                (img.alt.charAt(0) || '?');
      img.onerror = null;
    }
  }

}
