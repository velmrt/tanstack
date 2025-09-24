export interface Category {
  id: number;
  name: string;
  image: string;
  creationAt: string;
  updatedAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  image: string;
}

export interface CreateCategoryFormData {
  name: string;
  image: string;
}