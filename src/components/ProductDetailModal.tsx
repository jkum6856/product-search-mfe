import React from 'react';
import { useGetProductByIdQuery } from '../services/api';
import { Product } from '../types/product';
import './ProductDetailModal.css';

interface ProductDetailModalProps {
  productId: string | number;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  productId,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const [imageLoading, setImageLoading] = React.useState(true);
  const [imageError, setImageError] = React.useState(false);
  
  const { data: product, isLoading, error } = useGetProductByIdQuery(productId, {
    skip: !isOpen || !productId,
  });

  // Reset image states when product changes
  React.useEffect(() => {
    if (product) {
      setImageLoading(true);
      setImageError(false);
      // Debug: Log the product image URL (handle both formats)
      const imageUrl = (product as any).image_url || (product as any).imageUrl;
      console.log('ProductDetailModal - Loading product:', product.name);
      console.log('ProductDetailModal - Raw product data:', product);
      console.log('ProductDetailModal - Image URL (image_url):', (product as any).image_url);
      console.log('ProductDetailModal - Image URL (imageUrl):', (product as any).imageUrl);
      console.log('ProductDetailModal - Final Image URL:', imageUrl);
    }
  }, [product]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleAddToCart = () => {
    if (product) {
      onAddToCart(product);
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Product Details</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {isLoading ? (
            <div className="loading">Loading product details...</div>
          ) : error ? (
            <div className="error">Error loading product details. Please try again.</div>
          ) : product ? (
            <div className="product-detail">
              <div className="product-image-container">
                {(() => {
                  // Handle both image_url and imageUrl formats
                  const imageUrl = (product as any).image_url || (product as any).imageUrl;
                  
                  if (imageUrl) {
                    return (
                      <>
                        {imageLoading && !imageError && (
                          <div className="image-loading">
                            <div className="loading-spinner"></div>
                            <p>Loading image...</p>
                          </div>
                        )}
                        <img 
                          src={imageUrl} 
                          alt={product.name}
                          className={`product-detail-image ${imageLoading ? 'image-hidden' : 'image-visible'}`}
                          onError={(e) => {
                            console.error('Image failed to load:', imageUrl);
                            console.error('Error event:', e);
                            setImageError(true);
                            setImageLoading(false);
                          }}
                          onLoad={(e) => {
                            console.log('✅ Product image loaded successfully:', imageUrl);
                            setImageLoading(false);
                            setImageError(false);
                          }}
                        />
                        {imageError && (
                          <div className="product-image-placeholder">
                            <svg 
                              width="120" 
                              height="120" 
                              viewBox="0 0 200 200" 
                              fill="none" 
                              xmlns="http://www.w3.org/2000/svg"
                              style={{ opacity: 0.5 }}
                            >
                              <rect width="200" height="200" fill="#F5F5F5"/>
                              <path d="M100 75L125 100H112V125H88V100H75L100 75Z" fill="#CCC"/>
                            </svg>
                            <p>Image not available</p>
                            <small style={{ marginTop: '8px', opacity: 0.7 }}>
                              URL: {imageUrl}
                            </small>
                          </div>
                        )}
                      </>
                    );
                  } else {
                    return (
                      <div className="product-image-placeholder">
                        <svg 
                          width="120" 
                          height="120" 
                          viewBox="0 0 200 200" 
                          fill="none" 
                          xmlns="http://www.w3.org/2000/svg"
                          style={{ opacity: 0.5 }}
                        >
                          <rect width="200" height="200" fill="#F5F5F5"/>
                          <path d="M100 75L125 100H112V125H88V100H75L100 75Z" fill="#CCC"/>
                        </svg>
                        <p>No image available</p>
                      </div>
                    );
                  }
                })()}
              </div>
              
              <div className="product-info-detail">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description-detail">{product.description}</p>
                
                <div className="product-meta">
                  <div className="product-price-detail">
                    ${Number(product.price).toFixed(2)}
                  </div>
                  <div className="product-id">
                    Product ID: {product.id}
                  </div>
                  {/* Stock Status */}
                  <div className={`product-stock ${
                    product.stockStatus === 'out-of-stock' || product.inStock === false
                      ? 'out-of-stock'
                      : product.stockStatus === 'low-stock' || (product.stockQuantity && product.stockQuantity <= 5)
                      ? 'low-stock'
                      : 'in-stock'
                  }`}>
                    {product.stockStatus === 'out-of-stock' || product.inStock === false
                      ? '🚫 Out of Stock'
                      : product.stockStatus === 'low-stock' || (product.stockQuantity && product.stockQuantity <= 5)
                      ? `⚠️ Low Stock${product.stockQuantity ? ` (${product.stockQuantity} left)` : ''}`
                      : `✅ In Stock${product.stockQuantity ? ` (${product.stockQuantity} available)` : ''}`
                    }
                  </div>
                </div>

                <div className="product-actions">
                  {(() => {
                    const isOutOfStock = product.stockStatus === 'out-of-stock' || product.inStock === false || product.stockQuantity === 0;
                    return (
                      <button 
                        className={`add-to-cart-detail-btn ${isOutOfStock ? 'disabled' : ''}`}
                        onClick={handleAddToCart}
                        disabled={isOutOfStock}
                      >
                        {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                    );
                  })()}
                  <button 
                    className="continue-shopping-btn"
                    onClick={onClose}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="error">Product not found.</div>
          )}
        </div>
      </div>
    </div>
  );
};