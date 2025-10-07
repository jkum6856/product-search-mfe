import React, { useState, useEffect } from 'react';
import { Product, Category } from '../types/product';
import { ToastService } from '../services/toastService';
import './ProductSearchPage.css';

declare global {
  interface Window {
    root: any;
  }
}

let eventBus: any;
let EVENT_TYPES: any;

// Initialize eventBus
try {
  const rootModule = window.root;
  if (rootModule) {
    eventBus = rootModule.eventBus;
    EVENT_TYPES = rootModule.EVENT_TYPES;
  }
} catch (error) {
  console.error('Failed to load eventBus:', error);
}

export const ProductSearchPageSimple: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Get category from URL parameters if available
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const categoryFromUrl = urlParams.get('category');
    if (categoryFromUrl) {
      setSelectedCategoryId(categoryFromUrl);
    }
    
    // Load categories on mount
    fetchCategories();
  }, []);

  // Load products when category or search changes
  useEffect(() => {
    if (selectedCategoryId || searchQuery) {
      fetchProducts();
    }
  }, [selectedCategoryId, searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/categories');
      const data = await response.json();
      
      console.log('Categories API response:', data);
      
      // Handle both direct arrays and wrapped responses
      if (Array.isArray(data)) {
        setCategories(data);
      } else if (data && data.data && Array.isArray(data.data)) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = 'http://localhost:3000/api';
      
      if (selectedCategoryId && !searchQuery) {
        url += `/categories/${selectedCategoryId}/products`;
      } else if (searchQuery) {
        const params = new URLSearchParams();
        params.append('search', searchQuery);
        if (selectedCategoryId) {
          params.append('category_id', selectedCategoryId);
        }
        url += `/products?${params.toString()}`;
      } else {
        url += '/products';
      }

      console.log('Fetching products from:', url);
      
      const response = await fetch(url);
      const data = await response.json();
      
      console.log('Products API response:', data);
      
      // Handle both direct arrays and wrapped responses
      if (Array.isArray(data)) {
        setProducts(data);
      } else if (data && data.data && Array.isArray(data.data)) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    if (eventBus && EVENT_TYPES) {
      eventBus.emit(EVENT_TYPES.ADD_TO_CART, { 
        productId: String(product.id), 
        quantity: 1 
      }, 'product-search');
      
      // Show success toast
      ToastService.showSuccess(`${product.name} added to cart!`);
    } else {
      // Fallback when event bus is not available
      ToastService.showError('Unable to add to cart. Please try again.');
    }
  };

  const handleBackHome = () => {
    if (eventBus && eventBus.navigate) {
      eventBus.navigate('/');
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
        <h1>Search Products</h1>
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
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : (
        <div className="products-grid">
          {products.length > 0 ? (
            products.map((product) => (
              <div key={product.id} className="product-card">
                {product.image_url && (
                  <img 
                    src={product.image_url} 
                    alt={product.name}
                    className="product-image"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-price">${Number(product.price).toFixed(2)}</div>
                  <button 
                    className="add-to-cart-btn"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-products">
              {searchQuery || selectedCategoryId 
                ? 'No products found matching your criteria.' 
                : 'Enter a search term or select a category to find products.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};