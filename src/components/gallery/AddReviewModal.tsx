import React, { useState, useRef, useEffect } from "react";
import type { WeddingStyle, WeddingGalleryItem } from "../../data/weddingGalleryData";
import {
  StarIcon,
  ImageIcon,
  UploadCloudIcon,
  CheckIcon,
  CloseIcon,
  PlusIcon,
  InfoIcon,
} from "./GalleryIcons";
import "./AddReviewModal.css";

export interface AddReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newReview: Omit<WeddingGalleryItem, "id">) => void;
  coupleNames?: string;
  location?: string;
}

const WEDDING_STYLES: WeddingStyle[] = [
  "Poruwa",
  "Beach",
  "Garden",
  "Ballroom",
  "Destination",
];

const WHAT_WENT_WELL_OPTIONS = [
  "Vendor marketplace",
  "Budget tracker",
  "AI planner",
  "Guest list",
  "Invitations & RSVP",
];

export const AddReviewModal: React.FC<AddReviewModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  coupleNames = "Amaya & Kavindu",
  location = "Negombo",
}) => {
  // Form State initialized to match the screenshot values
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<WeddingStyle>("Poruwa");
  const [whatWentWell, setWhatWentWell] = useState<string[]>([
    "Vendor marketplace",
    "Budget tracker",
    "Invitations & RSVP",
  ]);
  const [reviewTitle, setReviewTitle] = useState<string>(
    "Planned our Poruwa in Negombo without the stress"
  );
  const [reviewText, setReviewText] = useState<string>(
    "The budget tracker and vendor marketplace saved us weeks. Lagoon View confirmed within a day, and the AI planner suggested a florist we would never have found on our own."
  );
  const [showNamesPublicly, setShowNamesPublicly] = useState<boolean>(true);
  const [agreeGuidelines, setAgreeGuidelines] = useState<boolean>(true);
  const [photos, setPhotos] = useState<string[]>([
    "placeholder-1",
    "placeholder-2",
  ]);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Toggle "What went well" items
  const handleToggleFeature = (feature: string) => {
    if (whatWentWell.includes(feature)) {
      setWhatWentWell(whatWentWell.filter((f) => f !== feature));
    } else {
      setWhatWentWell([...whatWentWell, feature]);
    }
  };

  // Handle photo additions
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newUrls: string[] = [];
      const remainingSlots = 6 - photos.length;
      const count = Math.min(e.target.files.length, remainingSlots);

      for (let i = 0; i < count; i++) {
        const file = e.target.files[i];
        const url = URL.createObjectURL(file);
        newUrls.push(url);
      }
      setPhotos([...photos, ...newUrls]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newUrls: string[] = [];
      const remainingSlots = 6 - photos.length;
      const count = Math.min(e.dataTransfer.files.length, remainingSlots);

      for (let i = 0; i < count; i++) {
        const file = e.dataTransfer.files[i];
        const url = URL.createObjectURL(file);
        newUrls.push(url);
      }
      setPhotos([...photos, ...newUrls]);
    }
  };

  const getRatingLabel = (val: number) => {
    if (val === 5) return "Excellent · 5.0";
    if (val >= 4) return "Great · " + val.toFixed(1);
    if (val >= 3) return "Good · " + val.toFixed(1);
    if (val >= 2) return "Fair · " + val.toFixed(1);
    return "Poor · " + val.toFixed(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim()) {
      setErrorMsg("Please enter a review title.");
      return;
    }
    if (!reviewText.trim()) {
      setErrorMsg("Please write your review feedback.");
      return;
    }
    if (!agreeGuidelines) {
      setErrorMsg("Please confirm that you have permission and agree to the guidelines.");
      return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    onSubmit({
      coupleNames: showNamesPublicly ? coupleNames : "Anonymous Couple",
      location,
      date: formattedDate,
      rating,
      style: selectedStyle,
      reviewTitle: reviewTitle.trim(),
      reviewText: reviewText.trim(),
      whatWentWell,
      photos,
      cardHeight: "standard",
      isVerified: true,
      publicName: showNamesPublicly,
    });

    onClose();
  };

  return (
    <div
      className="review-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="review-modal-card"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
      >
        {/* Modal Header */}
        <div className="review-modal-header">
          <div className="review-modal-header-left">
            <div className="review-modal-star-badge" aria-hidden="true">
              <StarIcon size={24} filled={true} />
            </div>
            <div className="review-modal-header-text">
              <h2 id="review-modal-title" className="review-modal-title">
                Write a review
              </h2>
              <p className="review-modal-subtitle">
                Share photos and tell other couples what planning with Start My Wedding was like.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="review-modal-close-btn"
            onClick={onClose}
            aria-label="Close review dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Modal Body: 2 Columns */}
        <form onSubmit={handleSubmit} className="review-modal-form">
          <div className="review-modal-columns">
            {/* LEFT COLUMN: Photos, Names, Info */}
            <div className="review-modal-col-left">
              <div className="review-field-section">
                <label className="review-section-label">
                  YOUR PHOTOS (OPTIONAL)
                </label>

                {/* Upload Drag & Drop Area */}
                <div
                  className="review-dropzone"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  aria-label="Upload wedding photos"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      fileInputRef.current?.click();
                    }
                  }}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/png, image/jpeg, image/webp"
                    multiple
                    style={{ display: "none" }}
                  />

                  <div className="review-dropzone-icon-circle">
                    <UploadCloudIcon size={20} />
                  </div>

                  <p className="review-dropzone-text">
                    Drag photos here or browse
                  </p>
                  <span className="review-dropzone-subtext">
                    JPG or PNG · up to 6 photos · 10 MB each
                  </span>
                </div>

                {/* Thumbnail Preview Row */}
                <div className="review-thumbnails-row">
                  {photos.map((photoUrl, idx) => (
                    <div key={idx} className="review-thumb-box">
                      {photoUrl.startsWith("blob:") || photoUrl.startsWith("http") ? (
                        <img
                          src={photoUrl}
                          alt={`Uploaded preview ${idx + 1}`}
                          className="review-thumb-img"
                        />
                      ) : (
                        <div className="review-thumb-placeholder">
                          <ImageIcon size={22} className="review-thumb-placeholder-icon" />
                        </div>
                      )}
                      <button
                        type="button"
                        className="review-thumb-remove-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemovePhoto(idx);
                        }}
                        aria-label={`Remove photo ${idx + 1}`}
                        title="Remove photo"
                      >
                        <CloseIcon size={12} />
                      </button>
                    </div>
                  ))}

                  {photos.length < 6 && (
                    <button
                      type="button"
                      className="review-thumb-add-box"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Add more photos"
                      title="Add more photos"
                    >
                      <PlusIcon size={20} />
                    </button>
                  )}
                </div>

                <div className="review-photo-count-label">
                  {photos.length} of 6 photos added
                </div>
              </div>

              {/* Toggle: Show our names publicly */}
              <div className="review-toggle-row">
                <div className="review-toggle-text">
                  <h4 className="review-toggle-title">Show our names publicly</h4>
                  <p className="review-toggle-desc">
                    Appears as &ldquo;{coupleNames} · {location}&rdquo;.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={showNamesPublicly}
                  className={`review-switch ${showNamesPublicly ? "active" : ""}`}
                  onClick={() => setShowNamesPublicly(!showNamesPublicly)}
                >
                  <span className="review-switch-thumb" />
                </button>
              </div>

              {/* Info Banner */}
              <div className="review-info-box">
                <InfoIcon size={20} className="review-info-icon" />
                <p className="review-info-text">
                  Our team checks every review within 24 hours before it appears in the gallery.
                </p>
              </div>
            </div>

            {/* RIGHT COLUMN: Ratings, Style, What Went Well, Inputs */}
            <div className="review-modal-col-right">
              {/* Overall Rating */}
              <div className="review-field-section">
                <label className="review-section-label">OVERALL RATING</label>
                <div className="review-rating-interactive-row">
                  <div
                    className="review-stars-group"
                    role="radiogroup"
                    aria-label="Overall Rating out of 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const isHighlighted = (hoverRating ?? rating) >= starVal;
                      return (
                        <button
                          key={starVal}
                          type="button"
                          className="review-star-btn"
                          onMouseEnter={() => setHoverRating(starVal)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setRating(starVal)}
                          aria-label={`${starVal} stars`}
                        >
                          <StarIcon
                            size={26}
                            filled={isHighlighted}
                            className={`review-star-icon ${isHighlighted ? "filled" : ""}`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <span className="review-rating-badge">
                    {getRatingLabel(hoverRating ?? rating)}
                  </span>
                </div>
              </div>

              {/* Wedding Style */}
              <div className="review-field-section">
                <label className="review-section-label">WEDDING STYLE</label>
                <div className="review-style-pills-row" role="radiogroup" aria-label="Wedding Style">
                  {WEDDING_STYLES.map((style) => {
                    const isSelected = selectedStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`review-style-pill ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedStyle(style)}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* What Went Well */}
              <div className="review-field-section">
                <label className="review-section-label">WHAT WENT WELL</label>
                <div className="review-tags-wrap" role="group" aria-label="What went well">
                  {WHAT_WENT_WELL_OPTIONS.map((option) => {
                    const isChecked = whatWentWell.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={isChecked}
                        className={`review-tag-chip ${isChecked ? "checked" : ""}`}
                        onClick={() => handleToggleFeature(option)}
                      >
                        {isChecked && <CheckIcon size={14} className="review-chip-check" />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Review Title */}
              <div className="review-field-section">
                <label htmlFor="review-title-input" className="review-section-label">
                  REVIEW TITLE
                </label>
                <input
                  id="review-title-input"
                  type="text"
                  className="review-input-text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Give your review a title..."
                  maxLength={100}
                  required
                />
              </div>

              {/* Your Review */}
              <div className="review-field-section">
                <label htmlFor="review-content-textarea" className="review-section-label">
                  YOUR REVIEW
                </label>
                <div className="review-textarea-container">
                  <textarea
                    id="review-content-textarea"
                    className="review-textarea"
                    rows={4}
                    value={reviewText}
                    onChange={(e) => {
                      if (e.target.value.length <= 500) {
                        setReviewText(e.target.value);
                      }
                    }}
                    placeholder="Tell other couples about your experience..."
                    required
                  />
                  <div className="review-char-count">
                    {reviewText.length} / 500
                  </div>
                </div>
              </div>

              {errorMsg && <div className="review-error-banner">{errorMsg}</div>}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="review-modal-footer">
            <label className="review-checkbox-label">
              <input
                type="checkbox"
                className="review-checkbox"
                checked={agreeGuidelines}
                onChange={(e) => setAgreeGuidelines(e.target.checked)}
              />
              <span className="review-checkbox-custom" />
              <span className="review-checkbox-text">
                I have permission to share these photos and agree to the gallery guidelines.
              </span>
            </label>

            <div className="review-footer-buttons">
              <button
                type="button"
                className="review-cancel-btn"
                onClick={onClose}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="review-submit-btn"
              >
                Submit review
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
