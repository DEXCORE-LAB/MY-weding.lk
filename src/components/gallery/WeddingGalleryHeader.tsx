import React, { useState } from "react";
import { BellIcon, SparklesIcon, EditPenIcon } from "./GalleryIcons";
import "./WeddingGalleryHeader.css";

export interface WeddingGalleryHeaderProps {
  totalCount: number;
  onShareWedding?: () => void;
  onWriteFeedback?: () => void;
  coupleInitials?: string;
  coupleNames?: string;
}

export const WeddingGalleryHeader: React.FC<WeddingGalleryHeaderProps> = ({
  totalCount,
  onShareWedding,
  onWriteFeedback,
  coupleInitials = "AK",
  coupleNames = "Amaya & Kavindu",
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="gallery-header-banner" role="banner">
      {/* Decorative background curve overlay */}
      <div className="gallery-header-curve" aria-hidden="true" />

      {/* Main Header Container */}
      <div className="gallery-header-content">
        {/* Left Section: Badge, Title, Subtitle */}
        <div className="gallery-header-left">
          <div className="gallery-header-badge">
            WEDDING GALLERY · {totalCount} REAL WEDDINGS
          </div>

          <h1 className="gallery-header-title">
            Real weddings, real feedback
          </h1>

          <p className="gallery-header-subtitle">
            Photos shared by couples planned on Start My Wedding. Tap a photo to
            read what they said about the platform.
          </p>
        </div>

        {/* Right Section: Top controls & Action Buttons */}
        <div className="gallery-header-right">
          {/* Top Row: Notifications & Profile Avatar */}
          <div className="gallery-header-top-actions">
            {/* Notification Bell */}
            <div className="gallery-header-popover-anchor">
              <button
                type="button"
                className="gallery-icon-circle-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfile(false);
                }}
                aria-label="View notifications"
                title="Notifications"
                aria-expanded={showNotifications}
              >
                <BellIcon hasNotification={true} size={19} />
              </button>

              {showNotifications && (
                <div className="gallery-header-dropdown" role="dialog" aria-label="Notifications">
                  <div className="gallery-dropdown-header">
                    <h4>Notifications</h4>
                    <span className="gallery-dropdown-pill">1 new</span>
                  </div>
                  <ul className="gallery-dropdown-list">
                    <li className="gallery-dropdown-item unread">
                      <div className="gallery-dropdown-dot" />
                      <div className="gallery-dropdown-info">
                        <p className="gallery-dropdown-text">
                          Your review for <strong>Poruwa in Negombo</strong> is now live in the gallery!
                        </p>
                        <span className="gallery-dropdown-time">10 mins ago</span>
                      </div>
                    </li>
                    <li className="gallery-dropdown-item">
                      <div className="gallery-dropdown-info">
                        <p className="gallery-dropdown-text">
                          Dilini & Chamara liked your photo submission.
                        </p>
                        <span className="gallery-dropdown-time">2 hours ago</span>
                      </div>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Profile Avatar "AK" */}
            <div className="gallery-header-popover-anchor">
              <button
                type="button"
                className="gallery-avatar-circle-btn"
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotifications(false);
                }}
                aria-label={`Logged in as ${coupleNames}`}
                title={`Profile: ${coupleNames}`}
                aria-expanded={showProfile}
              >
                {coupleInitials}
              </button>

              {showProfile && (
                <div className="gallery-header-dropdown profile-dropdown" role="dialog" aria-label="Profile">
                  <div className="gallery-profile-card">
                    <div className="gallery-profile-avatar">{coupleInitials}</div>
                    <div className="gallery-profile-details">
                      <h4>{coupleNames}</h4>
                      <p>Negombo · Wedding: Nov 2026</p>
                      <span className="gallery-role-badge">Verified Couple</span>
                    </div>
                  </div>
                  <div className="gallery-dropdown-divider" />
                  <div className="gallery-profile-links">
                    <button type="button" className="gallery-profile-link-btn" onClick={onWriteFeedback}>
                      <EditPenIcon size={15} /> Write new review
                    </button>
                    <button type="button" className="gallery-profile-link-btn" onClick={onShareWedding}>
                      <SparklesIcon size={15} /> Upload wedding photos
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: Action Pills */}
          <div className="gallery-header-bottom-actions">
            <button
              type="button"
              className="gallery-action-pill-btn share-btn"
              onClick={onShareWedding}
            >
              <SparklesIcon size={16} />
              <span>Share your wedding</span>
            </button>

            <button
              type="button"
              className="gallery-action-pill-btn feedback-btn"
              onClick={onWriteFeedback}
            >
              <EditPenIcon size={16} />
              <span>Write feedback</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
