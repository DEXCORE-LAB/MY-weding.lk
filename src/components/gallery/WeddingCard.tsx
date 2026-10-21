import React from "react";
import type { WeddingGalleryItem } from "../../data/weddingGalleryData";
import { ImageIcon, StarIcon } from "./GalleryIcons";
import "./WeddingCard.css";

export interface WeddingCardProps {
  item: WeddingGalleryItem;
  onClick: (item: WeddingGalleryItem) => void;
}

export const WeddingCard: React.FC<WeddingCardProps> = ({ item, onClick }) => {
  const heightClass =
    item.cardHeight === "tall"
      ? "tall"
      : item.cardHeight === "compact"
      ? "compact"
      : "standard";

  const hasPhoto = item.photos && item.photos.length > 0 && !item.photos[0].startsWith("/assets/images/gallery/");

  return (
    <article
      className="wedding-card"
      tabIndex={0}
      role="button"
      onClick={() => onClick(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(item);
        }
      }}
      aria-label={`View wedding of ${item.coupleNames} in ${item.location}`}
    >
      {/* Photo Container */}
      <div className={`wedding-card-photo-box ${heightClass}`}>
        {hasPhoto ? (
          <img
            src={item.photos[0]}
            alt={`Wedding of ${item.coupleNames}`}
            className="wedding-card-image"
            loading="lazy"
          />
        ) : (
          <div className="wedding-card-placeholder" aria-hidden="true">
            <ImageIcon size={32} className="wedding-placeholder-icon" />
          </div>
        )}

        {/* Subtle hover overlay hint */}
        <div className="wedding-card-hover-overlay">
          <span className="wedding-card-view-btn">Read Review</span>
        </div>
      </div>

      {/* Card Info Footer */}
      <div className="wedding-card-footer">
        <div className="wedding-card-meta">
          <h3 className="wedding-card-names">{item.coupleNames}</h3>
          <p className="wedding-card-location-date">
            {item.location} · {item.date}
          </p>
        </div>

        <div className="wedding-card-rating-badge" aria-label={`Rating: ${item.rating} out of 5 stars`}>
          <StarIcon size={13} filled={true} className="wedding-rating-star" />
          <span>{item.rating.toFixed(1)}</span>
        </div>
      </div>
    </article>
  );
};
