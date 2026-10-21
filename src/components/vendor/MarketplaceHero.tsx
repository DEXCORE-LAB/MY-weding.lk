import { useState, type FormEvent, type ChangeEvent } from "react";
import "./MarketplaceHero.css";

export interface MarketplaceHeroProps {
  onSearch?: (query: string) => void;
  initialSearch?: string;
}

const CHECKLIST_ITEMS = [
  "Direct access to top wedding professionals",
  "Real-time pricing, availability and packages",
  "Verified reviews & high-res portfolios",
  "Direct messaging with verified vendors",
  "Booking and secure payments made simple",
];

export default function MarketplaceHero({
  onSearch,
  initialSearch = "",
}: MarketplaceHeroProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.(searchTerm.trim());
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    onSearch?.(e.target.value.trim());
  };

  return (
    <section className="marketplace-hero-section">
      <div className="marketplace-hero-card">
        {/* Decorative curved organic circles in background */}
        <div className="hero-bg-shape hero-bg-shape-right" aria-hidden="true" />
        <div className="hero-bg-shape hero-bg-shape-bottom" aria-hidden="true" />

        <div className="marketplace-hero-grid">
          {/* Left Column: Heading, Subtitle & Search */}
          <div className="marketplace-hero-content">
            <div className="hero-category-pill">HOTELS / WEDDING VENUES</div>

            <h1 className="hero-title">Vendor Marketplace</h1>

            <p className="hero-subtitle">
              Discover top wedding professionals from Colombo and beyond. Compare
              packages, read verified reviews, and book with complete confidence.
            </p>

            {/* Search Input Container */}
            <form className="hero-search-form" onSubmit={handleSubmit}>
              <div className="hero-search-input-wrapper">
                <svg
                  className="hero-search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>

                <input
                  type="text"
                  className="hero-search-input"
                  placeholder="Search vendors, categories, locations..."
                  value={searchTerm}
                  onChange={handleInputChange}
                  aria-label="Search vendors, categories, locations"
                />

                {searchTerm && (
                  <button
                    type="button"
                    className="hero-search-clear"
                    onClick={() => {
                      setSearchTerm("");
                      onSearch?.("");
                    }}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <button type="submit" className="hero-search-button">
                Search
              </button>
            </form>
          </div>

          {/* Right Column: Feature Checklist */}
          <div className="marketplace-hero-features">
            <ul className="hero-checklist">
              {CHECKLIST_ITEMS.map((item, index) => (
                <li key={index} className="hero-checklist-item">
                  <div className="hero-check-icon-circle">
                    <svg
                      className="hero-check-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="hero-checklist-text">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
