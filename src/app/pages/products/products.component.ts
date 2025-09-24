import {Component, ChangeDetectionStrategy, computed, inject, input, numberAttribute} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query-experimental';
import { queryKeys } from '../../query.config';
import { lastValueFrom } from 'rxjs';
import { ProductsService } from '../../services/products.service';
import { CategoriesService } from '../../services/categories.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsComponent {
  private productsService = inject(ProductsService);
  private categoriesService = inject(CategoriesService);
  private router = inject(Router);

  // Get categoryId from route parameter via input signal
  categoryId = input.required<number>();

  // Category query to get category info
  categoryQuery = injectQuery(() => ({
    queryKey: queryKeys.category(this.categoryId()),
    queryFn: () => lastValueFrom(this.categoriesService.getCategory(this.categoryId())),
    enabled: this.categoryId() > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  }));

  // Products query for the category
  productsQuery = injectQuery(() => ({
    queryKey: queryKeys.categoryProducts(this.categoryId()),
    queryFn: () => lastValueFrom(this.productsService.getProductsByCategory(this.categoryId())),
    enabled: this.categoryId() > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
  }));

  // Query signals as computed
  category = computed(() => this.categoryQuery.data());
  products = computed(() => this.productsQuery.data());
  isLoading = computed(() => this.productsQuery.isPending() || this.categoryQuery.isPending());
  error = computed(() => this.productsQuery.error() || this.categoryQuery.error());
  dataUpdatedAt = computed(() => this.productsQuery.dataUpdatedAt());

  selectProduct(productId: number): void {
    console.log('Selected product:', productId);
    this.router.navigate(['/products', productId]);
  }

  goBackToCategories(): void {
    this.router.navigate(['/categories']);
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'https://via.placeholder.com/400x300/667eea/ffffff?text=Product';
      img.onerror = null; // Prevent infinite loop if placeholder also fails
    }
  }

  handleRetry(): void {
    this.productsQuery.refetch();
    this.categoryQuery.refetch();
  }

  getMainImage(images: string[]): string {
    return images && images.length > 0 ? images[0] : 'https://via.placeholder.com/400x300/667eea/ffffff?text=Product';
  }
}
