import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query-experimental';
import { queryKeys } from '../../query.config';
import { lastValueFrom } from 'rxjs';
import { CategoriesService } from '../../services/categories.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesComponent {
  private categoriesService = inject(CategoriesService);
  private router = inject(Router);

  // Using TanStack Query with Angular Signals
  categoriesQuery = injectQuery(() => ({
    queryKey: queryKeys.categories(),
    queryFn: () => lastValueFrom(this.categoriesService.getCategories()),
    staleTime: 1000 * 60 * 5, // 5 minutes
  }));

  // Query signals as computed
  data = computed(() => this.categoriesQuery.data());
  isPending = computed(() => this.categoriesQuery.isPending());
  error = computed(() => this.categoriesQuery.error());
  dataUpdatedAt = computed(() => this.categoriesQuery.dataUpdatedAt());

  selectCategory(categoryId: number): void {
    console.log('Selected category:', categoryId);
    this.router.navigate(['/categories', categoryId]);
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      // Fallback to a gradient placeholder
      img.src = 'https://via.placeholder.com/400x300/667eea/ffffff?text=Category';
      img.onerror = null; // Prevent infinite loop if placeholder also fails
    }
  }

  handleRetry(): void {
    console.log('Retrying categories fetch...');
    this.categoriesQuery.refetch();
  }
}
