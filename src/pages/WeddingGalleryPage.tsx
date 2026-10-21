import { useState, useMemo } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { WeddingGalleryHeader } from "../components/gallery/WeddingGalleryHeader";
import { GalleryFilterBar, type FilterCategory } from "../components/gallery/GalleryFilterBar";
import { WeddingCard } from "../components/gallery/WeddingCard";
import { AddReviewModal } from "../components/gallery/AddReviewModal";
import { WeddingDetailModal } from "../components/gallery/WeddingDetailModal";
import { ShareWeddingModal } from "../components/gallery/ShareWeddingModal";
import { INITIAL_WEDDING_GALLERY, type WeddingGalleryItem } from "../data/weddingGalleryData";
import "./WeddingGalleryPage.css";

export interface WeddingGalleryPageProps {
  initialFilter?: FilterCategory;
  initialAddReviewOpen?: boolean;
}

export default function WeddingGalleryPage({
  initialFilter = "All",
  initialAddReviewOpen = false,
}: WeddingGalleryPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // All wedding items in state
  const [galleryItems, setGalleryItems] = useState<WeddingGalleryItem[]>(INITIAL_WEDDING_GALLERY);

  // Selected Filter Category
  const urlFilter = searchParams.get("filter") as FilterCategory | null;
  const [selectedFilter, setSelectedFilter] = useState<FilterCategory>(
    urlFilter || initialFilter
  );

  // Modal states
  const shouldOpenReview =
    initialAddReviewOpen ||
    searchParams.get("addReview") === "true" ||
    searchParams.get("action") === "add-review" ||
    location.pathname.endsWith("/add-review");

  const [reviewModalOverride, setReviewModalOverride] = useState<boolean | null>(null);
  const isAddReviewOpen = reviewModalOverride !== null ? reviewModalOverride : shouldOpenReview;

  const [isShareWeddingOpen, setIsShareWeddingOpen] = useState<boolean>(false);
  const [selectedCard, setSelectedCard] = useState<WeddingGalleryItem | null>(null);

  // Success toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync filter with URL
  const handleSelectFilter = (category: FilterCategory) => {
    setSelectedFilter(category);
    if (category === "All") {
      searchParams.delete("filter");
    } else {
      searchParams.set("filter", category);
    }
    setSearchParams(searchParams);
  };

  // Calculate counts for categories
  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      All: galleryItems.length,
      Poruwa: 0,
      Beach: 0,
      Garden: 0,
      Ballroom: 0,
      Destination: 0,
    };

    galleryItems.forEach((item) => {
      if (counts[item.style] !== undefined) {
        counts[item.style]++;
      }
    });

    return counts;
  }, [galleryItems]);

  // Filtered gallery items
  const filteredItems = useMemo(() => {
    if (selectedFilter === "All") return galleryItems;
    return galleryItems.filter((item) => item.style === selectedFilter);
  }, [galleryItems, selectedFilter]);

  // Handle new review submission from AddReviewModal
  const handleReviewSubmit = (newReview: Omit<WeddingGalleryItem, "id">) => {
    const newItem: WeddingGalleryItem = {
      ...newReview,
      id: `wedding-${Date.now()}`,
    };

    setGalleryItems((prev) => [newItem, ...prev]);
    setReviewModalOverride(false);

    // Clean URL if it had addReview
    if (searchParams.has("addReview") || searchParams.has("action")) {
      searchParams.delete("addReview");
      searchParams.delete("action");
      setSearchParams(searchParams);
    }

    // Show confirmation toast
    setToastMessage("✨ Review submitted! Our team will verify and it is now active in your session.");
    setTimeout(() => {
      setToastMessage(null);
    }, 6000);
  };

  // Handle sharing a wedding
  const handleShareSubmit = (newItem: Omit<WeddingGalleryItem, "id">) => {
    const fullItem: WeddingGalleryItem = {
      ...newItem,
      id: `wedding-share-${Date.now()}`,
    };
    setGalleryItems((prev) => [fullItem, ...prev]);
    setIsShareWeddingOpen(false);
    setToastMessage("💍 Your wedding photos have been shared successfully!");
    setTimeout(() => {
      setToastMessage(null);
    }, 6000);
  };

  const handleOpenAddReview = () => {
    setReviewModalOverride(true);
  };

  const handleCloseAddReview = () => {
    setReviewModalOverride(false);
    if (searchParams.has("addReview") || searchParams.has("action")) {
      searchParams.delete("addReview");
      searchParams.delete("action");
      setSearchParams(searchParams);
    }
    if (location.pathname.endsWith("/add-review")) {
      navigate("/gallery");
    }
  };

  return (
    <div className="wedding-gallery-page">
      {/* Toast Notification */}
      {toastMessage && (
        <aside className="gallery-toast-banner" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <button
            type="button"
            className="gallery-toast-dismiss"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </aside>
      )}

      {/* Main Page Container */}
      <main className="wedding-gallery-content">
        {/* Banner Section matching Screenshot 1 */}
        <WeddingGalleryHeader
          totalCount={categoryCounts.All}
          onShareWedding={() => setIsShareWeddingOpen(true)}
          onWriteFeedback={handleOpenAddReview}
          coupleInitials="AK"
          coupleNames="Amaya & Kavindu"
        />

        {/* Filter Bar matching Screenshot 1 */}
        <GalleryFilterBar
          selectedFilter={selectedFilter}
          onSelectFilter={handleSelectFilter}
          counts={categoryCounts}
        />

        {/* Gallery Grid (3 columns matching screenshot) */}
        <section className="wedding-gallery-grid-wrapper" aria-label="Wedding gallery photos">
          {filteredItems.length > 0 ? (
            <div className="wedding-gallery-columns">
              {filteredItems.map((item) => (
                <WeddingCard
                  key={item.id}
                  item={item}
                  onClick={(card) => setSelectedCard(card)}
                />
              ))}
            </div>
          ) : (
            <div className="wedding-gallery-empty">
              <h3>No weddings found</h3>
              <p>No photos or feedback recorded for this category yet.</p>
              <button
                type="button"
                className="gallery-empty-reset-btn"
                onClick={() => handleSelectFilter("All")}
              >
                View all weddings
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Write a review Modal matching Screenshot 2 */}
      <AddReviewModal
        isOpen={isAddReviewOpen}
        onClose={handleCloseAddReview}
        onSubmit={handleReviewSubmit}
        coupleNames="Amaya & Kavindu"
        location="Negombo"
      />

      {/* Detail Modal when tapping on any card */}
      <WeddingDetailModal
        item={selectedCard}
        onClose={() => setSelectedCard(null)}
        onWriteFeedback={handleOpenAddReview}
      />

      {/* Share Wedding Modal */}
      <ShareWeddingModal
        isOpen={isShareWeddingOpen}
        onClose={() => setIsShareWeddingOpen(false)}
        onSubmit={handleShareSubmit}
      />
    </div>
  );
}
