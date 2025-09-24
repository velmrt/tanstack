import { QueryClientConfig } from '@tanstack/angular-query-experimental';

export const queryClientOptions: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes (previously cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
};

// Query Keys Factory
export const queryKeys = {
  all: ['tanstack-demo'] as const,
  categories: () => [...queryKeys.all, 'categories'] as const,
  category: (id: number) => [...queryKeys.categories(), id] as const,
  categoryProducts: (id: number) => [...queryKeys.category(id), 'products'] as const,
  
  products: () => [...queryKeys.all, 'products'] as const,
  productsInfinite: () => [...queryKeys.products(), 'infinite'] as const,
  product: (id: number) => [...queryKeys.products(), id] as const,
  
  
  search: () => [...queryKeys.all, 'search'] as const,
  searchQuery: (query: string) => [...queryKeys.search(), query] as const,
};