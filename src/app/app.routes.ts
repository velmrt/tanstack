import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then(m => m.HomeComponent),
    title: 'All Products - TanStack Query Demo',
  },
  {
    path: 'categories',
    loadComponent: () =>
      import('./pages/categories/categories.component').then(m => m.CategoriesComponent),
    title: 'Product Categories',
  },
  {
    path: 'categories/:categoryId',
    loadComponent: () =>
      import('./pages/products/products.component').then(m => m.ProductsComponent),
    title: 'Category Products',
  },
  {
    path: 'products/:productId',
    loadComponent: () =>
      import('./pages/product-detail/product-detail.component').then(m => m.ProductDetailComponent),
    title: 'Product Details',
  },
  {
    path: 'add-category',
    loadComponent: () =>
      import('./pages/add-category/add-category.component').then(m => m.AddCategoryComponent),
    title: 'Add New Category',
  },
];
