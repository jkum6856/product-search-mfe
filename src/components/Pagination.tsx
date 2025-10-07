import React from 'react';
import './Pagination.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  hasNext: boolean;
  hasPrev: boolean;
  totalItems?: number;
  itemsPerPage?: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  hasNext,
  hasPrev,
  totalItems,
  itemsPerPage,
}) => {
  // Don't render pagination if there are no pages
  if (totalPages < 1) {
    return null;
  }

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  const getVisiblePages = () => {
    const delta = 2; // Number of pages to show on each side of current page
    const pages: (number | string)[] = [];
    
    // Always show first page
    if (currentPage > delta + 1) {
      pages.push(1);
      if (currentPage > delta + 2) {
        pages.push('...');
      }
    }
    
    // Show pages around current page
    for (let i = Math.max(1, currentPage - delta); i <= Math.min(totalPages, currentPage + delta); i++) {
      pages.push(i);
    }
    
    // Always show last page
    if (currentPage < totalPages - delta) {
      if (currentPage < totalPages - delta - 1) {
        pages.push('...');
      }
      pages.push(totalPages);
    }
    
    return pages;
  };

  const visiblePages = getVisiblePages();
  const startItem = ((currentPage - 1) * (itemsPerPage || 12)) + 1;
  const endItem = Math.min(currentPage * (itemsPerPage || 12), totalItems || 0);

  return (
    <div className="pagination-container">
      {totalItems && (
        <div className="pagination-info">
          Showing {startItem}-{endItem} of {totalItems} products
        </div>
      )}
      
      <div className="pagination">
        {/* Previous button */}
        <button
          className={`pagination-btn ${!hasPrev ? 'disabled' : ''}`}
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={!hasPrev}
          aria-label="Previous page"
        >
          ← Previous
        </button>

        {/* Page numbers */}
        <div className="pagination-pages">
          {visiblePages.map((page, index) => (
            <React.Fragment key={index}>
              {typeof page === 'number' ? (
                <button
                  className={`pagination-page ${currentPage === page ? 'active' : ''}`}
                  onClick={() => handlePageClick(page)}
                  aria-label={`Go to page ${page}`}
                >
                  {page}
                </button>
              ) : (
                <span className="pagination-ellipsis">{page}</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Next button */}
        <button
          className={`pagination-btn ${!hasNext ? 'disabled' : ''}`}
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={!hasNext}
          aria-label="Next page"
        >
          Next →
        </button>
      </div>
    </div>
  );
};