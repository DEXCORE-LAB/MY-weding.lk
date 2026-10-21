import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./CoupleNavigationBar.css";

export interface CoupleNavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
}

export interface CoupleNavigationBarProps {
  activeId?: string;
  onItemSelect?: (id: string) => void;
  brandName?: string;
  coupleName?: string;
  coupleInitials?: string;
  weddingDateText?: string;
  className?: string;
}

export default function CoupleNavigationBar({
  activeId = "tasks",
  onItemSelect,
  brandName = "START MY WEDDING",
  coupleName = "Amaya & Kavindu",
  coupleInitials = "A&K",
  weddingDateText = "Wedding · Dec 12, 2026",
  className = "",
}: CoupleNavigationBarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems: CoupleNavItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      path: "/dashboard",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: "tasks",
      label: "Wedding tasks",
      path: "/tasks",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3.5 6l1.8 1.8 3.2-3.2" />
          <path d="M12 6.5h8.5" />
          <path d="M3.5 12l1.8 1.8 3.2-3.2" />
          <path d="M12 12.5h8.5" />
          <path d="M3.5 18l1.8 1.8 3.2-3.2" />
          <path d="M12 18.5h8.5" />
        </svg>
      ),
    },
    {
      id: "marketplace",
      label: "Vendor marketplace",
      path: "/vendors",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8h12l-1 12H7L6 8z" />
          <path d="M9 8V5.8a3 3 0 0 1 6 0V8" />
        </svg>
      ),
    },
    {
      id: "guests",
      label: "Guest management",
      path: "/guests",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      id: "invitations",
      label: "Invitations",
      path: "/invitations",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
          <path d="M3 6.5l9 6.2 9-6.2" />
        </svg>
      ),
    },
    {
      id: "rsvp",
      label: "RSVP",
      path: "/rsvp",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4.5 12.5l5 5L19.5 6.5" />
        </svg>
      ),
    },
    {
      id: "payments",
      label: "Payments",
      path: "/payments",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
          <path d="M2.5 10h19" />
          <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
        </svg>
      ),
    },
    {
      id: "forum",
      label: "Community forum",
      path: "/forum",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      id: "gallery",
      label: "Wedding gallery",
      path: "/gallery",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2.5" />
          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      ),
    },
    {
      id: "profile",
      label: "Profile & settings",
      path: "/profile",
      icon: (
        <svg
          className="couple-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  const supportItem: CoupleNavItem = {
    id: "support",
    label: "Support",
    path: "/support",
    icon: (
      <svg
        className="couple-nav-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3.5" />
        <path d="M4.9 4.9l3.5 3.5M15.6 15.6l3.5 3.5M19.1 4.9l-3.5 3.5M8.4 15.6l-3.5 3.5" />
      </svg>
    ),
  };

  const handleItemClick = (item: CoupleNavItem, e: React.MouseEvent) => {
    e.preventDefault();
    if (onItemSelect) {
      onItemSelect(item.id);
    }
    if (item.path && location.pathname !== item.path) {
      navigate(item.path);
    }
  };

  return (
    <aside className={`couple-sidebar ${className}`.trim()} aria-label="Couple Navigation">
      {/* Brand Title */}
      <div className="couple-brand-title">
        {brandName}
      </div>

      {/* Couple Profile Card */}
      <div className="couple-profile-card">
        <div className="couple-avatar-initials">
          {coupleInitials}
        </div>
        <div className="couple-profile-info">
          <div className="couple-profile-name">{coupleName}</div>
          <div className="couple-wedding-date">{weddingDateText}</div>
        </div>
      </div>

      {/* Main Nav Items */}
      <nav className="couple-nav-menu" aria-label="Couple Navigation Links">
        {navItems.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.path}
              className={`couple-nav-link ${isActive ? "active" : ""}`}
              onClick={(e) => handleItemClick(item, e)}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="couple-nav-icon-box">{item.icon}</span>
              <span className="couple-nav-label">{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Support Link at the bottom */}
      <div className="couple-nav-footer">
        <a
          href={supportItem.path}
          className={`couple-nav-link ${activeId === supportItem.id ? "active" : ""}`}
          onClick={(e) => handleItemClick(supportItem, e)}
          aria-current={activeId === supportItem.id ? "page" : undefined}
        >
          <span className="couple-nav-icon-box">{supportItem.icon}</span>
          <span className="couple-nav-label">{supportItem.label}</span>
        </a>
      </div>
    </aside>
  );
}
