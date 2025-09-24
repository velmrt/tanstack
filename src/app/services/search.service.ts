import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, combineLatest, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { SearchResult, SearchResponse, SearchQuery } from '../models/search.model';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'https://api.escuelajs.co/api/v1';

  /**
   * Search across categories and products
   */
  search(searchQuery: SearchQuery): Observable<SearchResponse> {
    const { query, limit = 10, includeCategories = true, includeProducts = true } = searchQuery;
    
    if (!query || query.trim().length < 2) {
      return of({
        categories: [],
        products: [],
        total: 0
      });
    }

    const requests: Observable<SearchResult[]>[] = [];

    if (includeCategories) {
      requests.push(this.searchCategories(query, Math.ceil(limit / 2)));
    }

    if (includeProducts) {
      requests.push(this.searchProducts(query, limit));
    }

    if (requests.length === 0) {
      return of({
        categories: [],
        products: [],
        total: 0
      });
    }

    return combineLatest(requests).pipe(
      map(results => {
        const categories = includeCategories ? results[0] || [] : [];
        const products = includeProducts ? results[includeCategories ? 1 : 0] || [] : [];
        
        return {
          categories: categories.slice(0, Math.ceil(limit / 2)),
          products: products.slice(0, limit),
          total: categories.length + products.length
        };
      }),
      catchError(() => of({
        categories: [],
        products: [],
        total: 0
      }))
    );
  }

  /**
   * Search categories by name
   */
  private searchCategories(query: string, limit: number): Observable<SearchResult[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`).pipe(
      map(categories => 
        categories
          .filter(category => 
            category.name.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, limit)
          .map(category => ({
            id: category.id,
            title: category.name,
            type: 'category' as const,
            image: category.image,
          }))
      ),
      catchError(() => of([]))
    );
  }

  /**
   * Search products by title
   */
  private searchProducts(query: string, limit: number): Observable<SearchResult[]> {
    // Note: The API doesn't have a native search endpoint, so we fetch all products and filter
    // In a real app, you'd use a proper search API endpoint
    return this.http.get<Product[]>(`${this.baseUrl}/products`).pipe(
      map(products =>
        products
          .filter(product =>
            product.title.toLowerCase().includes(query.toLowerCase()) ||
            product.description.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, limit)
          .map(product => ({
            id: product.id,
            title: product.title,
            type: 'product' as const,
            image: product.images?.[0],
            price: product.price,
            category: {
              id: product.category.id,
              name: product.category.name
            },
            description: product.description
          }))
      ),
      catchError(() => of([]))
    );
  }

}