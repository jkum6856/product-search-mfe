export interface Product {
  id: string | number;
  name: string;
  description: string;
  price: number;
  category_id: string | number;
  image_url?: string;
  inStock?: boolean;
  stockQuantity?: number;
  stockStatus?: 'in-stock' | 'low-stock' | 'out-of-stock';
}

export interface Category {
  id: string | number;
  name: string;
  description?: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNext: boolean;
  hasPrev: boolean;
}