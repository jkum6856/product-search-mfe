import React from 'react';
import { Product } from '../types/product';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  onProductClick: (productId: string | number) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onProductClick,
  onAddToCart,
}) => {
  const getStockStatus = () => {
    if (product.stockStatus) {
      return product.stockStatus;
    }
    
    if (product.inStock === false) {
      return 'out-of-stock';
    }
    
    if (product.stockQuantity !== undefined) {
      if (product.stockQuantity === 0) return 'out-of-stock';
      if (product.stockQuantity <= 5) return 'low-stock';
      return 'in-stock';
    }
    
    // Default to in-stock if no stock info provided
    return (product.inStock ?? true) ? 'in-stock' : 'out-of-stock';
  };

  const getStockLabel = () => {
    const status = getStockStatus();
    switch (status) {
      case 'out-of-stock':
        return 'Out of Stock';
      case 'low-stock':
        return `Low Stock${product.stockQuantity ? ` (${product.stockQuantity} left)` : ''}`;
      case 'in-stock':
        return product.stockQuantity ? `In Stock (${product.stockQuantity})` : 'In Stock';
      default:
        return 'In Stock';
    }
  };

  const stockStatus = getStockStatus();
  const isAvailable = stockStatus !== 'out-of-stock';

  return (
    <div className={`product-card ${!isAvailable ? 'out-of-stock' : ''}`}>
      <div 
        className="product-clickable-area"
        onClick={() => onProductClick(product.id)}
      >
        {/* Image Container with Placeholder */}
        <div className="product-image-container">
          {(() => {
            // Handle both image_url and imageUrl formats
            const imageUrl = product.image_url || (product as any).imageUrl;
            return imageUrl ? (
              <img 
                src={imageUrl} 
                alt={product.name} 
                className="product-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/api/placeholder/200/200';
                  target.onerror = null; // Prevent infinite loop
                }}
              />
            ) : (
              <div className="product-image-placeholder">
                <span>No Image</span>
              </div>
            );
          })()}
          
          {/* Stock Status Badge */}
          <div className={`stock-badge stock-badge--${stockStatus}`}>
            {getStockLabel()}
          </div>
        </div>

        {/* Product Info */}
        <div className="product-info">
          <h3 className="product-title">{product.name}</h3>
          <p className="product-description">{product.description}</p>
          <div className="product-price">${Number(product.price).toFixed(2)}</div>
        </div>
      </div>

      {/* Add to Cart Button */}
      <button 
        className={`add-to-cart-btn ${!isAvailable ? 'disabled' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          if (isAvailable) {
            onAddToCart(product);
          }
        }}
        disabled={!isAvailable}
      >
        {isAvailable ? 'Add to Cart' : 'Out of Stock'}
      </button>
    </div>
  );
};