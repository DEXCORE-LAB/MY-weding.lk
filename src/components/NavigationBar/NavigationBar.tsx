import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./NavigationBar.css";

export type NavTabId = "HOME" | "CONTACT US" | "ABOUT US" | "PRIVACY" | "FORUM" | string;

export interface NavItem {
  id: NavTabId;
  label: string;
  path?: string;
  href?: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { id: "HOME", label: "HOME", path: "/" },
  { id: "CONTACT US", label: "CONTACT US", path: "/contact" },
  { id: "ABOUT US", label: "ABOUT US", path: "/about" },
  { id: "PRIVACY", label: "PRIVACY", path: "/privacy" },
  { id: "FORUM", label: "FORUM", path: "/forum" },
];

export interface NavigationBarProps {
  activeTab?: NavTabId;
  onTabChange?: (tabId: NavTabId) => void;
  brandName?: string;
  onBrandClick?: () => void;
  onProfileClick?: () => void;
  items?: NavItem[];
  className?: string;
}

export default function NavigationBar({
  activeTab,
  onTabChange,
  brandName = "START MY WEDDNIG",
  onBrandClick,
  onProfileClick,
  items = DEFAULT_NAV_ITEMS,
  className = "",
}: NavigationBarProps) {
  const navigate = useNavigate();
  const location = useLocation();


  const resolveActiveTab = (): NavTabId | undefined => {
    if (activeTab !== undefined) return activeTab;
    const currentPath = location.pathname.toLowerCase();
    const matched = items.find((item) => {
      const p = (item.path || item.href || "").toLowerCase();
      return p && p !== "/" ? currentPath.startsWith(p) : false;
    });
    return matched ? matched.id : undefined;
  };

  const currentTab = resolveActiveTab();

  const handleTabClick = (item: NavItem, e: React.MouseEvent) => {
    e.preventDefault();
    if (item.path) {
      navigate(item.path);
    }
    onTabChange?.(item.id);
  };

  const handleBrandClick = () => {
    if (onBrandClick) {
      onBrandClick();
    } else {
      navigate("/");
    }
  };

  const handleProfileClick = () => {
    if (onProfileClick) {
      onProfileClick();
    } else {
      navigate("/login");
    }
  };

  const isTabActive = (item: NavItem) => {
    if (!currentTab) return false;
    const current = currentTab.trim().toUpperCase();
    return item.id.toUpperCase() === current || item.label.toUpperCase() === current;
  };

  return (
    <div className={`navbar-wrapper ${className}`.trim()}>
      <header className="navbar-container" role="banner">
        {/* Brand / Logo */}
        <div className="navbar-brand-section">
          <button
            type="button"
            className="navbar-brand"
            onClick={handleBrandClick}
            aria-label={brandName}
          >
            {brandName}
          </button>
        </div>

        {/* Navigation Pill Menu */}
        <nav className="navbar-menu-container" aria-label="Main navigation">
          <div className="navbar-pill-track" role="tablist">
            {items.map((item) => {
              const active = isTabActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-current={active ? "page" : undefined}
                  className={`navbar-nav-item ${active ? "active" : ""}`}
                  onClick={(e) => handleTabClick(item, e)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Profile Avatar Icon */}
        <div className="navbar-profile-section">
          <button
            type="button"
            className="navbar-profile-btn"
            onClick={handleProfileClick}
            aria-label="User Profile"
            title="User Profile"
          >
            <svg
              className="navbar-profile-icon"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <circle
                cx="12"
                cy="9.8"
                r="3.2"
                fill="currentColor"
              />
              <path
                d="M6.2 18.2C7.3 16.2 9.4 15 12 15C14.6 15 16.7 16.2 17.8 18.2C16.3 19.9 14.3 21 12 21C9.7 21 7.7 19.9 6.2 18.2Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
      </header>
    </div>
  );
}
