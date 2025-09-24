import { 
  Component, 
  ChangeDetectionStrategy, 
  computed, 
  inject, 
  ViewChild, 
  ElementRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { injectInfiniteQuery } from '@tanstack/angular-query-experimental';
import { queryKeys } from '../../query.config';
import { lastValueFrom } from 'rxjs';
import { ProductsService } from '../../services/products.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private productsService = inject(ProductsService);
  private router = inject(Router);

  @ViewChild('loadMoreTrigger', { static: false }) loadMoreTrigger!: ElementRef;

  private readonly PAGE_SIZE = 20;
  private intersectionObserver?: IntersectionObserver;

  // Infinite query for products
  productsInfiniteQuery = injectInfiniteQuery(() => ({
    queryKey: queryKeys.productsInfinite(),
    queryFn: ({ pageParam = 0 }) =>
      lastValueFrom(this.productsService.getProductsPaginated(pageParam, this.PAGE_SIZE)),
    initialPageParam: 0,
    getNextPageParam: (lastPage: Product[], allPages: Product[][], lastPageParam: number) => {
      // If the last page has fewer items than PAGE_SIZE, we've reached the end
      if (lastPage.length < this.PAGE_SIZE) {
        return undefined;
      }
      // Calculate next offset
      return lastPageParam + this.PAGE_SIZE;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  }));

  // Computed properties
  products = computed(() => {
    const pages = this.productsInfiniteQuery.data()?.pages || [];
    return pages.flat();
  });

  isLoading = computed(() => this.productsInfiniteQuery.isPending());
  isLoadingMore = computed(() => this.productsInfiniteQuery.isFetchingNextPage());
  hasNextPage = computed(() => this.productsInfiniteQuery.hasNextPage());
  error = computed(() => this.productsInfiniteQuery.error());
  totalProducts = computed(() => this.products().length);

  ngOnInit(): void {
    // Set up intersection observer for automatic infinite scroll
    this.setupIntersectionObserver();
  }

  ngOnDestroy(): void {
    this.intersectionObserver?.disconnect();
  }

  private setupIntersectionObserver(): void {
    // Wait for the view to initialize
    setTimeout(() => {
      if (this.loadMoreTrigger?.nativeElement) {
        this.intersectionObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting && this.hasNextPage() && !this.isLoadingMore()) {
                this.loadMore();
              }
            });
          },
          {
            rootMargin: '100px', // Trigger 100px before reaching the element
            threshold: 0.1
          }
        );

        this.intersectionObserver.observe(this.loadMoreTrigger.nativeElement);
      }
    }, 100);
  }

  loadMore(): void {
    if (this.hasNextPage() && !this.isLoadingMore()) {
      this.productsInfiniteQuery.fetchNextPage();
    }
  }

  selectProduct(productId: number): void {
    this.router.navigate(['/products', productId]);
  }

  goToCategory(categoryId: number): void {
    this.router.navigate(['/categories', categoryId]);
  }

  goToCategories(): void {
    this.router.navigate(['/categories']);
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=Product';
      img.onerror = null;
    }
  }

  handleRetry(): void {
    console.log('Retrying products fetch...');
    this.productsInfiniteQuery.refetch();
  }

  getMainImage(images: string[]): string {
    return images && images.length > 0
      ? images[0]
      : 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=Product';
  }

}
