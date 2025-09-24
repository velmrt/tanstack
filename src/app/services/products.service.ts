import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'https://api.escuelajs.co/api/v1';

  /**
   * Get products with pagination
   * @param offset - Starting position
   * @param limit - Number of products to fetch
   */
  getProductsPaginated(offset: number = 0, limit: number = 20): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products`, {
      params: {
        offset: offset.toString(),
        limit: limit.toString()
      }
    });
  }

  /**
   * Get product by ID
   */
  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  /**
   * Get products by category ID
   */
  getProductsByCategory(categoryId: number): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/categories/${categoryId}/products`);
  }

  /**
   * Create new product
   */
  createProduct(product: Omit<Product, 'id' | 'creationAt' | 'updatedAt' | 'category'> & { categoryId: number }): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, product);
  }

  /**
   * Update product
   */
  updateProduct(id: number, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, product);
  }

  /**
   * Delete product
   */
  deleteProduct(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.baseUrl}/products/${id}`);
  }
}