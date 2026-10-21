import { useState, useMemo } from "react";
import NavigationBar from "../components/NavigationBar/NavigationBar";
import MarketplaceHero from "../components/vendor/MarketplaceHero";
import CategoryPills, { type SortOption } from "../components/vendor/CategoryPills";
import VendorCard from "../components/vendor/VendorCard";
import {
  CATEGORY_GROUPS_DATA,
  ALL_MOCK_VENDORS,
} from "../data/mockVendors";
import type { Vendor, CategoryGroup } from "../types/vendor";
import "./MarketplacePage.css";

export default function MarketplacePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All Vendors");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSort, setSelectedSort] = useState<SortOption>("featured");
  const [favoritedVendorIds, setFavoritedVendorIds] = useState<Set<string>>(new Set());

  const handleToggleFavorite = (vendorId: string, isFav: boolean) => {
    setFavoritedVendorIds((prev) => {
      const next = new Set(prev);
      if (isFav) {
        next.add(vendorId);
      } else {
        next.delete(vendorId);
      }
      return next;
    });
  };

  // Sort helper
  const sortVendors = (vendorsList: Vendor[], sortOption: SortOption): Vendor[] => {
    const list = [...vendorsList];
    switch (sortOption) {
      case "rating":
        return list.sort((a, b) => b.rating - a.rating);
      case "price-low":
        return list.sort((a, b) => a.priceRaw - b.priceRaw);
      case "price-high":
        return list.sort((a, b) => b.priceRaw - a.priceRaw);
      case "reviews":
        return list.sort((a, b) => b.reviewCount - a.reviewCount);
      case "orders":
        return list.sort((a, b) => b.successfulOrders - a.successfulOrders);
      case "featured":
      default:
        return list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
  };

  // Filtered categories and vendors
  const filteredCategoryGroups = useMemo<CategoryGroup[]>(() => {
    const query = searchQuery.toLowerCase().trim();

    return CATEGORY_GROUPS_DATA.map((group) => {
      let groupVendors = group.vendors;

      // Filter by category if not 'All Vendors'
      if (
        selectedCategory !== "All Vendors" &&
        group.name.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return null;
      }

      // Filter by search query
      if (query) {
        groupVendors = groupVendors.filter(
          (v) =>
            v.name.toLowerCase().includes(query) ||
            v.description.toLowerCase().includes(query) ||
            v.category.toLowerCase().includes(query) ||
            v.location.toLowerCase().includes(query)
        );
      }

      // Sort
      const sorted = sortVendors(groupVendors, selectedSort);

      if (sorted.length === 0) return null;

      return {
        ...group,
        vendors: sorted,
      };
    }).filter(Boolean) as CategoryGroup[];
  }, [selectedCategory, searchQuery, selectedSort]);

  const totalFilteredVendors = useMemo(() => {
    return filteredCategoryGroups.reduce(
      (acc, group) => acc + group.vendors.length,
      0
    );
  }, [filteredCategoryGroups]);

  return (
    <div className="marketplace-page-root">
      {/* Existing Built NavigationBar without any edits or activeTab overrides */}
      <NavigationBar />

      <main className="marketplace-main">
        {/* Hero Section */}
        <MarketplaceHero
          initialSearch={searchQuery}
          onSearch={(val) => setSearchQuery(val)}
        />

        {/* Category Pills & Filters */}
        <CategoryPills
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          totalVendorsCount={
            searchQuery || selectedCategory !== "All Vendors"
              ? totalFilteredVendors
              : ALL_MOCK_VENDORS.length
          }
          totalCategoriesCount={filteredCategoryGroups.length}
          selectedSort={selectedSort}
          onSortChange={(sort) => setSelectedSort(sort)}
        />

        {/* Categorized Vendor Sections */}
        <div className="marketplace-sections-container">
          {filteredCategoryGroups.length > 0 ? (
            filteredCategoryGroups.map((group) => (
              <section key={group.id} className="category-section" id={group.slug}>
                {/* Section Header */}
                <div className="category-section-header">
                  <div className="header-left">
                    <h3 className="category-section-title">{group.name}</h3>
                    <span className="category-section-count">
                      {group.totalVendors} vendors
                    </span>
                  </div>

                  <button
                    type="button"
                    className="category-see-more-btn"
                    onClick={() => {
                      if (selectedCategory === group.name) {
                        setSelectedCategory("All Vendors");
                      } else {
                        setSelectedCategory(group.name);
                        window.scrollTo({ top: 400, behavior: "smooth" });
                      }
                    }}
                  >
                    <span>
                      {selectedCategory === group.name ? "Show all categories" : "See more"}
                    </span>
                    <svg
                      className="see-more-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>

                {/* 4-Card Responsive Grid */}
                <div className="vendor-cards-grid">
                  {group.vendors.map((vendor) => (
                    <VendorCard
                      key={vendor.id}
                      vendor={vendor}
                      onToggleFavorite={handleToggleFavorite}
                      isInitiallyFavorited={favoritedVendorIds.has(vendor.id)}
                    />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="no-vendors-found">
              <svg
                className="no-vendors-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <h3>No vendors found matching your criteria</h3>
              <p>Try clearing your search terms or selecting another category.</p>
              <button
                type="button"
                className="reset-filters-btn"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All Vendors");
                }}
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="marketplace-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <h4>START MY WEDDINGS</h4>
            <p>Sri Lanka's trusted wedding vendor marketplace and planning platform.</p>
          </div>
          <div className="footer-links">
            <span className="footer-copy">
              © {new Date().getFullYear()} Start My Wedding. All rights reserved.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
