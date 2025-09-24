export interface SearchResult {
  id: number;
  title: string;
  type: 'category' | 'product';
  image?: string;
  price?: number;
  category?: {
    id: number;
    name: string;
  };
  description?: string;
}

export interface SearchResponse {
  categories: SearchResult[];
  products: SearchResult[];
  total: number;
}

export interface SearchQuery {
  query: string;
  limit?: number;
  includeCategories?: boolean;
  includeProducts?: boolean;
}