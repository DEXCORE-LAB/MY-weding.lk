import React from "react";
import type { WeddingStyle } from "../../data/weddingGalleryData";
import "./GalleryFilterBar.css";

export type FilterCategory = "All" | WeddingStyle;

export interface FilterItem {
  id: FilterCategory;
  label: string;
  count: number;
}

export interface GalleryFilterBarProps {
  selectedFilter: FilterCategory;
  onSelectFilter: (filter: FilterCategory) => void;
  counts: Record<FilterCategory, number>;
}

export const GalleryFilterBar: React.FC<GalleryFilterBarProps> = ({
  selectedFilter,
  onSelectFilter,
  counts,
}) => {
  const filterOptions: FilterItem[] = [
    { id: "All", label: "All", count: counts.All ?? 48 },
    { id: "Poruwa", label: "Poruwa", count: counts.Poruwa ?? 14 },
    { id: "Beach", label: "Beach", count: counts.Beach ?? 9 },
    { id: "Garden", label: "Garden", count: counts.Garden ?? 11 },
    { id: "Ballroom", label: "Ballroom", count: counts.Ballroom ?? 8 },
    { id: "Destination", label: "Destination", count: counts.Destination ?? 6 },
  ];

  return (
    <nav className="gallery-filter-nav" aria-label="Filter weddings by style">
      <div className="gallery-filter-track" role="tablist">
        {filterOptions.map((opt) => {
          const isActive = selectedFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`gallery-filter-pill ${isActive ? "active" : ""}`}
              onClick={() => onSelectFilter(opt.id)}
            >
              {opt.label} ({opt.count})
            </button>
          );
        })}
      </div>
    </nav>
  );
};
