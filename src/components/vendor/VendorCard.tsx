import { useState, type MouseEvent } from "react";
import type { Vendor } from "../../types/vendor";
import "./VendorCard.css";

export interface VendorCardProps {
  vendor: Vendor;
  onView?: (vendor: Vendor) => void;
  onToggleFavorite?: (vendorId: string, isFav: boolean) => void;
  isInitiallyFavorited?: boolean;
}

export default function VendorCard({
  vendor,
  onView,
  onToggleFavorite,
  isInitiallyFavorited = false,
}: VendorCardProps) {
  const [isFavorited, setIsFavorited] = useState(isInitiallyFavorited);
  const [imageError, setImageError] = useState(false);

  const handleFavoriteClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const nextState = !isFavorited;
    setIsFavorited(nextState);
    onToggleFavorite?.(vendor.id, nextState);
  };

  const handleViewClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onView?.(vendor);
  };

  return (
    <article className="vendor-card">
      {/* Top Image Section */}
      <div className="vendor-card-image-wrapper">
        <img
          src={
            imageError
              ? "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80"
              : vendor.imageUrl
          }
          alt={vendor.name}
          className="vendor-card-image"
          loading="lazy"
          onError={() => setImageError(true)}
        />

        {/* Favorite Wishlist Button */}
        <button
          type="button"
          className={`vendor-card-favorite-btn ${isFavorited ? "favorited" : ""}`}
          onClick={handleFavoriteClick}
          aria-label={isFavorited ? "Remove from wishlist" : "Add to wishlist"}
        >
          <svg
            className="vendor-heart-icon"
            viewBox="0 0 24 24"
            fill={isFavorited ? "#4a151e" : "none"}
            stroke="#4a151e"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {/* Verified Badge */}
        {vendor.isVerified && (
          <div className="vendor-card-verified-badge">
            <svg
              className="vendor-verified-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>Verified</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="vendor-card-body">
        {/* Category Pill / Subtitle */}
        <span className="vendor-card-category">{vendor.category}</span>

        {/* Vendor Title */}
        <h3 className="vendor-card-title" title={vendor.name}>
          {vendor.name}
        </h3>

        {/* Description */}
        <p className="vendor-card-desc">{vendor.description}</p>

        {/* Rating and Reviews */}
        <div className="vendor-card-rating-row">
          <svg
            className="vendor-star-icon"
            viewBox="0 0 24 24"
            fill="#4a151e"
            stroke="#4a151e"
            strokeWidth="1"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <span className="vendor-rating-val">{vendor.rating.toFixed(1)}</span>
          <span className="vendor-reviews-count">({vendor.reviewCount} reviews)</span>
        </div>

        {/* Highlight / Successful Orders Banner */}
        <div className="vendor-card-orders-highlight">
          <svg
            className="vendor-orders-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4a151e"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <span>{vendor.successfulOrders} successful orders</span>
        </div>

        {/* Divider */}
        <div className="vendor-card-divider" />

        {/* Footer with Starting Price & View Button */}
        <div className="vendor-card-footer">
          <div className="vendor-price-block">
            <span className="vendor-price-label">Starting from</span>
            <span className="vendor-price-amount">{vendor.startingPrice}</span>
          </div>

          <button
            type="button"
            className="vendor-card-view-btn"
            onClick={handleViewClick}
            aria-label={`View ${vendor.name}`}
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
}
