import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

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

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000/api',
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Product', 'Category'],
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      transformResponse: (response: any) => {
        console.log('Categories API response:', response);
        // Handle both direct arrays and wrapped responses
        if (Array.isArray(response)) {
          return response;
        }
        if (response && response.data && Array.isArray(response.data)) {
          return response.data;
        }
        return [];
      },
      providesTags: ['Category'],
    }),
    searchProducts: builder.query<Product[], { query?: string; categoryId?: string | number; page?: number; limit?: number }>({
      query: ({ query = '', categoryId, page, limit}) => {
        const params = new URLSearchParams();
        // if (page) params.append('page', page.toString());
        // if (limit) params.append('limit', limit.toString());
        
        if (categoryId && query) {
          console.log('Searching products with query:', query, 'in category:', categoryId);
          // Search within a specific category
          params.append('q', query);
          return `/categories/${categoryId}/products/search?${params.toString()}`;
        } else if (categoryId && !query) {
          // Get all products from a category
          return `/categories/${categoryId}/products?${params.toString()}`;
        } else if (query && !categoryId) {
          // Search across all products
          params.append('q', query);
          return `/products/search?${params.toString()}`;
        } else {
          // Get all products
          return `/products?${params.toString()}`;
        }
      },
      transformResponse: (response: any) => {
        // Handle the new API response format: { data: [...], status: "success", totalCount: X, totalPages: Y }
        if (response && response.data && Array.isArray(response.data)) {
          return response.data;
        }
        
        // Handle direct arrays (fallback for older format)
        if (Array.isArray(response)) {
          return response;
        }
        
        return [];
      },
      providesTags: ['Product'],
    }),
      getAllProducts: builder.query<PaginatedResponse<Product>, { page?: number; limit?: number }>({
      query: () => `/products`,
      transformResponse: (response: any): PaginatedResponse<Product> => {
        console.log('All products API response:', response);
        
        // Handle the response format: { data: { products: [...] }, status: "success", totalCount: 13, totalPages: 1 }
        if (response && response.data && response.data.products && Array.isArray(response.data.products)) {
          // Filter only approved products
          const approvedProducts = response.data.products.filter((product: any) => 
            product.status === 'APPROVED'
          );
          
          const totalPages = response.totalPages || 1;
          const totalItems = approvedProducts.length;
          const itemsPerPage = totalItems > 0 ? Math.ceil(totalItems / totalPages) : 12;
          
          return {
            data: approvedProducts,
            pagination: {
              currentPage: 1,
              totalPages: Math.ceil(totalItems / 12), // Recalculate pages based on approved products
              totalItems: totalItems,
              itemsPerPage: itemsPerPage,
              hasNext: Math.ceil(totalItems / 12) > 1,
              hasPrev: false,
            }
          };
        }
        
        // If response has explicit pagination structure (fallback for other formats)
        if (response && response.data && response.pagination) {
          return response as PaginatedResponse<Product>;
        }
        
        // If response is just an array, create pagination structure
        if (Array.isArray(response)) {
          return {
            data: response,
            pagination: {
              currentPage: 1,
              totalPages: 1,
              totalItems: response.length,
              itemsPerPage: response.length,
              hasNext: false,
              hasPrev: false,
            }
          };
        }
        
        // Fallback
        return {
          data: [],
          pagination: {
            currentPage: 1,
            totalPages: 0,
            totalItems: 0,
            itemsPerPage: 12,
            hasNext: false,
            hasPrev: false,
          }
        };
      },
      providesTags: ['Product'],
    }),
    getProductsByCategory: builder.query<Product[], string | number>({
      query: (categoryId) => `/categories/${categoryId}/products`,
      transformResponse: (response: any) => {
        console.log('Products by category API response:', response);
        
        // Handle the new API response format: { data: [...], status: "success", totalCount: X, totalPages: Y }
        if (response && response.data && Array.isArray(response.data)) {
          return response.data;
        }
        
        // Handle direct arrays (fallback for older format)
        if (Array.isArray(response)) {
          return response;
        }
        
        return [];
      },
      providesTags: ['Product'],
    }),
    getProductById: builder.query<Product, string | number>({
      query: (productId) => `/products/${productId}`,
      transformResponse: (response: any) => {
        console.log('Product detail API response:', response);
        // Handle both direct objects and wrapped responses
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useSearchProductsQuery,
  useGetProductsByCategoryQuery,
  useGetProductByIdQuery,
  useGetAllProductsQuery,
} = api;