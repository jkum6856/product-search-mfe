import React, { useState, useEffect } from 'react';
import { useGetCategoriesQuery, useSearchProductsQuery, useGetProductsByCategoryQuery, useGetAllProductsQuery } from '../services/api';
import { Product } from '../types/product';
import { ProductDetailModal } from './ProductDetailModal';
import { ProductCard } from './ProductCard';
import { Pagination } from './Pagination';
import { ToastService } from '../services/toastService';
import './ProductSearchPage.css';

declare global {
  interface Window {
    root: any;
  }
}

// Function to get event bus when needed
const getEventBus = () => {
  try {
    const rootModule = (window as any).root;
    if (rootModule && rootModule.eventBus && rootModule.EVENT_TYPES) {
      console.log('Product-search-mfe: EventBus found successfully');
      return {
        eventBus: rootModule.eventBus,
        EVENT_TYPES: rootModule.EVENT_TYPES
      };
    }
    console.warn('Product-search-mfe: window.root or eventBus not available yet');
    return null;
  } catch (error) {
    console.error('Product-search-mfe: Failed to load eventBus:', error);
    return null;
  }
};

export const ProductSearchPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string | number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  
  // Get category from URL parameters if available
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam) {
      setSelectedCategoryId(categoryParam);
    }
  }, []);

  // Reset page when search criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategoryId]);

  // Scroll to top when page changes
  useEffect(() => {
    if (currentPage > 1) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPage]);

  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery();
  
  // Use different endpoints based on search criteria
  const shouldUseSearchAPI = searchQuery.trim().length > 0;
  const shouldUseCategoryAPI = selectedCategoryId && !shouldUseSearchAPI;
  const shouldUseAllProductsAPI = !shouldUseSearchAPI && !shouldUseCategoryAPI;
  
  const { data: searchResults, isLoading: searchLoading, error: searchError } = useSearchProductsQuery({
    query: searchQuery,
    categoryId: selectedCategoryId || undefined,
    page: currentPage,
    limit: itemsPerPage,
  }, {
    skip: !shouldUseSearchAPI
  });
  
  const { data: categoryResults, isLoading: categoryLoading, error: categoryError } = useGetProductsByCategoryQuery(
    selectedCategoryId, 
    {
      skip: !shouldUseCategoryAPI
    }
  );

  const { data: allProductsResult, isLoading: allProductsLoading, error: allProductsError } = useGetAllProductsQuery({
    page: currentPage,
    limit: itemsPerPage,
  }, {
    skip: !shouldUseAllProductsAPI
  });
  
  // Determine which data to use
  let products: Product[] | undefined;
  let productsLoading: boolean;
  let productsError: any;
  let paginationData: any = null;

  if (shouldUseSearchAPI) {
    products = searchResults;
    productsLoading = searchLoading;
    productsError = searchError;
  } else if (shouldUseCategoryAPI) {
    products = categoryResults;
    productsLoading = categoryLoading;
    productsError = categoryError;
  } else {
    products = allProductsResult?.data;
    productsLoading = allProductsLoading;
    productsError = allProductsError;
    // Ensure pagination data uses the correct current page from our state
    paginationData = allProductsResult?.pagination ? {
      ...allProductsResult.pagination,
      currentPage: currentPage,
      hasNext: currentPage < (allProductsResult.pagination.totalPages || 1),
      hasPrev: currentPage > 1,
    } : null;
  }

  const handleProductClick = (productId: string | number) => {
    setSelectedProductId(productId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProductId(null);
  };

  const handleAddToCart = (product: Product) => {
    console.log('Product-search-mfe: ADD_TO_CART clicked for product:', product.id);
    const eventBusConfig = getEventBus();
    if (eventBusConfig && eventBusConfig.eventBus && eventBusConfig.EVENT_TYPES) {
      console.log('Product-search-mfe: Emitting ADD_TO_CART event', { 
        productId: String(product.id), 
        quantity: 1,
        eventBus: !!eventBusConfig.eventBus,
        EVENT_TYPES: !!eventBusConfig.EVENT_TYPES
      });
      eventBusConfig.eventBus.emit(eventBusConfig.EVENT_TYPES.ADD_TO_CART, { 
        productId: String(product.id), 
        quantity: 1,
        product: product
      }, 'product-search');
      
      // Show success toast
      ToastService.showSuccess(`${product.name} added to cart!`);
    } else {
      console.error('Product-search-mfe: EventBus or EVENT_TYPES not available');
      // Fallback toast when event bus is not available
      ToastService.showError('Unable to add to cart. Please try again.');
    }
    
    // Close modal if it's open - GlobalCartService will handle authentication and success messages
    if (isModalOpen) {
      handleCloseModal();
    }
  };

  const handleBackHome = () => {
    const eventBusConfig = getEventBus();
    if (eventBusConfig && eventBusConfig.eventBus && eventBusConfig.eventBus.navigate) {
      eventBusConfig.eventBus.navigate('/');
    } else {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate', { state: {} }));
    }
  };

  return (
    <div className="product-search-page">
      <div className="search-header">
        <button className="back-button" onClick={handleBackHome}>
          ← Back to Home
        </button>
        <h1>Product Search</h1>
      </div>

      <div className="search-controls">
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />

        <select 
          value={selectedCategoryId} 
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          className="category-select"
          disabled={categoriesLoading}
        >
          <option value="">All Categories</option>
          {categories?.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {productsLoading ? (
        <div className="loading">Loading products...</div>
      ) : productsError ? (
        <div className="error">Error loading products. Please try again.</div>
      ) : (
        <div className="products-grid">
          {products && products.length > 0 ? (
            products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onProductClick={handleProductClick}
                onAddToCart={handleAddToCart}
              />
            ))
          ) : (
            <div className="no-products">
              {selectedCategoryId || searchQuery 
                ? 'No products found matching your criteria.' 
                : 'No products available.'}
            </div>
          )}
        </div>
      )}

      {/* Pagination - show when using all products API, even for single page */}
      {shouldUseAllProductsAPI && paginationData && (
        <Pagination
          currentPage={paginationData.currentPage}
          totalPages={paginationData.totalPages}
          onPageChange={setCurrentPage}
          hasNext={paginationData.hasNext}
          hasPrev={paginationData.hasPrev}
          totalItems={paginationData.totalItems}
          itemsPerPage={paginationData.itemsPerPage}
        />
      )}
      
      {/* Product Detail Modal */}
      {selectedProductId && (
        <ProductDetailModal
          productId={selectedProductId}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
};