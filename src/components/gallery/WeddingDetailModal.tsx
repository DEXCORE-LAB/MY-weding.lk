import React, { useEffect } from "react";
import type { WeddingGalleryItem } from "../../data/weddingGalleryData";
import { StarIcon, ImageIcon, CloseIcon, CheckIcon, MapPinIcon } from "./GalleryIcons";
import "./WeddingDetailModal.css";

export interface WeddingDetailModalProps {
  item: WeddingGalleryItem | null;
  onClose: () => void;
  onWriteFeedback?: () => void;
}

export const WeddingDetailModal: React.FC<WeddingDetailModalProps> = ({
  item,
  onClose,
  onWriteFeedback,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (item) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="detail-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="detail-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
      >
        <button
          type="button"
          className="detail-modal-close-btn"
          onClick={onClose}
          aria-label="Close details"
        >
          <CloseIcon size={18} />
        </button>

        <div className="detail-modal-content">
          {/* Photo banner */}
          <div className="detail-photo-hero">
            {item.photos && item.photos.length > 0 && !item.photos[0].startsWith("/assets/images/gallery/") ? (
              <img
                src={item.photos[0]}
                alt={`Wedding of ${item.coupleNames}`}
                className="detail-photo-img"
              />
            ) : (
              <div className="detail-photo-placeholder">
                <ImageIcon size={48} className="detail-placeholder-icon" />
              </div>
            )}

            <div className="detail-hero-badge-strip">
              <span className="detail-style-tag">{item.style}</span>
              <div className="detail-rating-pill">
                <StarIcon size={14} filled={true} />
                <span>{item.rating.toFixed(1)} / 5.0</span>
              </div>
            </div>
          </div>

          {/* Details header */}
          <div className="detail-body">
            <div className="detail-header-row">
              <div>
                <h2 id="detail-modal-title" className="detail-couple-name">
                  {item.coupleNames}
                </h2>
                <div className="detail-location-row">
                  <MapPinIcon size={14} />
                  <span>{item.location} · {item.date}</span>
                </div>
              </div>

              {item.isVerified && (
                <span className="detail-verified-badge">
                  ✓ Verified Couple
                </span>
              )}
            </div>

            <div className="detail-quote-box">
              <h3 className="detail-review-title">&ldquo;{item.reviewTitle}&rdquo;</h3>
              <p className="detail-review-text">{item.reviewText}</p>
            </div>

            {/* What went well */}
            {item.whatWentWell && item.whatWentWell.length > 0 && (
              <div className="detail-section">
                <h4 className="detail-section-title">WHAT WENT WELL ON START MY WEDDING</h4>
                <div className="detail-tags-row">
                  {item.whatWentWell.map((tag) => (
                    <span key={tag} className="detail-tag-pill">
                      <CheckIcon size={13} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-footer-actions">
              <button
                type="button"
                className="detail-close-pill-btn"
                onClick={onClose}
              >
                Back to gallery
              </button>
              {onWriteFeedback && (
                <button
                  type="button"
                  className="detail-feedback-pill-btn"
                  onClick={() => {
                    onClose();
                    onWriteFeedback();
                  }}
                >
                  Write your own review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
