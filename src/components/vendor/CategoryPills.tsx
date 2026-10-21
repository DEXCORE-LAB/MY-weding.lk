import { useState, useRef, useEffect } from "react";
import { CATEGORY_LIST } from "../../data/mockVendors";
import "./CategoryPills.css";

export type SortOption =
  | "featured"
  | "rating"
  | "price-low"
  | "price-high"
  | "reviews"
  | "orders";

export interface CategoryPillsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  totalVendorsCount: number;
  totalCategoriesCount: number;
  selectedSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  rating: "Highest Rated",
  "price-low": "Price: Low to High",
  "price-high": "Price: High to Low",
  reviews: "Most Reviews",
  orders: "Most Orders",
};

export default function CategoryPills({
  selectedCategory,
  onSelectCategory,
  totalVendorsCount,
  totalCategoriesCount,
  selectedSort,
  onSortChange,
}: CategoryPillsProps) {
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setSortDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="category-pills-container">
      {/* Category Header */}
      <h2 className="category-pills-title">Browse by category</h2>

      {/* Pill Buttons Track */}
      <div className="category-pills-track" role="tablist">
        {CATEGORY_LIST.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`category-pill-btn ${isActive ? "active" : ""}`}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Meta Bar: Counts & Sort Dropdown */}
      <div className="category-meta-row">
        <div className="category-meta-counts">
          Showing{" "}
          <strong className="counts-highlight">{totalVendorsCount}</strong>{" "}
          verified vendors across{" "}
          <strong className="counts-highlight">{totalCategoriesCount}</strong>{" "}
          categories
        </div>

        {/* Sort Dropdown */}
        <div className="category-sort-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="category-sort-btn"
            onClick={() => setSortDropdownOpen((prev) => !prev)}
            aria-expanded={sortDropdownOpen}
            aria-haspopup="listbox"
          >
            <span>Sort by: {SORT_LABELS[selectedSort]}</span>
            <svg
              className={`sort-chevron-icon ${sortDropdownOpen ? "open" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {sortDropdownOpen && (
            <div className="category-sort-menu" role="listbox">
              {(Object.keys(SORT_LABELS) as SortOption[]).map((sortKey) => (
                <button
                  key={sortKey}
                  type="button"
                  role="option"
                  aria-selected={selectedSort === sortKey}
                  className={`sort-menu-item ${
                    selectedSort === sortKey ? "selected" : ""
                  }`}
                  onClick={() => {
                    onSortChange(sortKey);
                    setSortDropdownOpen(false);
                  }}
                >
                  {SORT_LABELS[sortKey]}
                  {selectedSort === sortKey && (
                    <svg
                      className="sort-item-check"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
