import React, { useState, useEffect } from "react";
import { SparklesIcon, CloseIcon, UploadCloudIcon } from "./GalleryIcons";
import type { WeddingStyle, WeddingGalleryItem } from "../../data/weddingGalleryData";
import "./ShareWeddingModal.css";

export interface ShareWeddingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newItem: Omit<WeddingGalleryItem, "id">) => void;
}

export const ShareWeddingModal: React.FC<ShareWeddingModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [partner1, setPartner1] = useState("Amaya");
  const [partner2, setPartner2] = useState("Kavindu");
  const [location, setLocation] = useState("Negombo");
  const [style, setStyle] = useState<WeddingStyle>("Poruwa");
  const [date, setDate] = useState("Nov 14, 2026");
  const [story, setStory] = useState(
    "We celebrated our dream wedding with our closest family and friends. Start My Wedding took all the guesswork out of booking vendors and managing invitations!"
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      coupleNames: `${partner1} & ${partner2}`,
      location,
      date,
      rating: 5.0,
      style,
      reviewTitle: `Our beautiful ${style} celebration in ${location}`,
      reviewText: story,
      whatWentWell: ["Vendor marketplace", "Invitations & RSVP", "Budget tracker"],
      photos: ["placeholder-new"],
      cardHeight: "standard",
      isVerified: true,
      publicName: true,
    });
    onClose();
  };

  return (
    <div
      className="share-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="share-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        <div className="share-modal-header">
          <div className="share-modal-header-left">
            <div className="share-modal-sparkle-badge">
              <SparklesIcon size={22} />
            </div>
            <div>
              <h2 id="share-modal-title" className="share-modal-title">
                Share your wedding
              </h2>
              <p className="share-modal-subtitle">
                Inspire other couples planning their wedding on Start My Wedding.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="share-modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="share-modal-form">
          <div className="share-form-row">
            <div className="share-form-group">
              <label className="share-form-label">PARTNER 1 NAME</label>
              <input
                type="text"
                className="share-form-input"
                value={partner1}
                onChange={(e) => setPartner1(e.target.value)}
                required
              />
            </div>
            <div className="share-form-group">
              <label className="share-form-label">PARTNER 2 NAME</label>
              <input
                type="text"
                className="share-form-input"
                value={partner2}
                onChange={(e) => setPartner2(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="share-form-row">
            <div className="share-form-group">
              <label className="share-form-label">LOCATION / VENUE</label>
              <input
                type="text"
                className="share-form-input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Negombo, Galle, Kandy"
                required
              />
            </div>
            <div className="share-form-group">
              <label className="share-form-label">WEDDING STYLE</label>
              <select
                className="share-form-select"
                value={style}
                onChange={(e) => setStyle(e.target.value as WeddingStyle)}
              >
                <option value="Poruwa">Poruwa</option>
                <option value="Beach">Beach</option>
                <option value="Garden">Garden</option>
                <option value="Ballroom">Ballroom</option>
                <option value="Destination">Destination</option>
              </select>
            </div>
          </div>

          <div className="share-form-group">
            <label className="share-form-label">WEDDING DATE</label>
            <input
              type="text"
              className="share-form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="e.g. Nov 14, 2026"
              required
            />
          </div>

          <div className="share-form-group">
            <label className="share-form-label">UPLOAD WEDDING PHOTOS</label>
            <div className="share-dropzone">
              <UploadCloudIcon size={24} className="share-dropzone-icon" />
              <p className="share-dropzone-title">Upload your ceremony and reception album</p>
              <span className="share-dropzone-sub">JPG, PNG up to 10MB per photo</span>
            </div>
          </div>

          <div className="share-form-group">
            <label className="share-form-label">A SHORT STORY ABOUT YOUR DAY</label>
            <textarea
              className="share-form-textarea"
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
            />
          </div>

          <div className="share-modal-footer">
            <button
              type="button"
              className="share-cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="share-submit-btn"
            >
              Publish wedding
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
