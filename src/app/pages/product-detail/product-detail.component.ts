import { Component, ChangeDetectionStrategy, computed, inject, input, numberAttribute } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query-experimental';
import { queryKeys } from '../../query.config';
import { lastValueFrom } from 'rxjs';
import { ProductsService } from '../../services/products.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailComponent {
  private productsService = inject(ProductsService);
  private router = inject(Router);

  // Get productId from route parameter via input signal
  productId = input.required<number>();

  // Product query to get product details
  productQuery = injectQuery(() => ({
    queryKey: queryKeys.product(this.productId()),
    queryFn: () => lastValueFrom(this.productsService.getProduct(this.productId())),
    enabled: this.productId() > 0,
    staleTime: 1000 * 60 * 10, // 10 minutes
  }));

  // Query signals as computed
  product = computed(() => this.productQuery.data());
  isLoading = computed(() => this.productQuery.isPending());
  error = computed(() => this.productQuery.error());
  dataUpdatedAt = computed(() => this.productQuery.dataUpdatedAt());

  // Image gallery state
  selectedImageIndex = 0;

  goBack(): void {
    window.history.back();
  }

  goToCategory(categoryId: number): void {
    this.router.navigate(['/categories', categoryId]);
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  nextImage(): void {
    if (this.product()?.images) {
      this.selectedImageIndex = (this.selectedImageIndex + 1) % this.product()!.images.length;
    }
  }

  previousImage(): void {
    if (this.product()?.images) {
      this.selectedImageIndex = this.selectedImageIndex === 0
        ? this.product()!.images.length - 1
        : this.selectedImageIndex - 1;
    }
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'https://via.placeholder.com/600x400/3b82f6/ffffff?text=Product+Image';
      img.onerror = null;
    }
  }

  handleRetry(): void {
    console.log('Retrying product fetch...');
    this.productQuery.refetch();
  }

  getSelectedImage(): string {
    const images = this.product()?.images;
    if (!images || images.length === 0) {
      return 'https://via.placeholder.com/600x400/3b82f6/ffffff?text=No+Image';
    }
    return images[this.selectedImageIndex] || images[0];
  }

  shareProduct(): void {
    if (navigator.share && this.product()) {
      navigator.share({
        title: this.product()!.title,
        text: this.product()!.description,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href).then(() => {
        console.log('Product link copied to clipboard!');
        // Here you could show a toast notification
      });
    }
  }
}
