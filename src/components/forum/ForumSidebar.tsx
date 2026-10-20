import "./ForumSidebar.css";

export interface QueryFilter {
  id: string;
  label: string;
}

const DEFAULT_FILTERS: QueryFilter[] = [
  { id: "couple", label: "Couple Query" },
  { id: "vendor", label: "Vendor Query" },
  { id: "common", label: "Common Query" },
];

export interface ForumSidebarProps {
  onCreatePost?: () => void;
  selectedFilter?: string;
  onFilterChange?: (filterId: string) => void;
  filters?: QueryFilter[];
  communityTitle?: string;
  communityDescription?: string;
  filterHeading?: string;
  className?: string;
}

export default function ForumSidebar({
  onCreatePost,
  selectedFilter,
  onFilterChange,
  filters = DEFAULT_FILTERS,
  communityTitle = "our loving community",
  communityDescription = "Join thousands to connect, share insights, and access valuable resources that can enhance your skills and drive your success.",
  filterHeading = "click the relevant queries that you want to filter it out",
  className = "",
}: ForumSidebarProps) {
  return (
    <aside className={`forum-sidebar ${className}`.trim()} aria-label="Forum sidebar">
      {/* Create New Post Button */}
      <button
        type="button"
        className="create-post-btn"
        onClick={onCreatePost}
        aria-label="Create new post"
      >
        <span>create new post</span>
        <svg
          className="create-post-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* External-style / open action icon */}
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      </button>

      {/* Community Info Box */}
      <div className="community-card">
        <span className="community-badge">{communityTitle}</span>
        <p className="community-description">{communityDescription}</p>
      </div>

      {/* Filter Queries Section */}
      <div className="forum-filters-section">
        <p className="forum-filters-title">{filterHeading}</p>
        <div className="filter-pills-list" role="group" aria-label="Query filters">
          {filters.map((filter) => {
            const isActive = selectedFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                className={`filter-pill-btn ${isActive ? "active" : ""}`}
                onClick={() => onFilterChange?.(filter.id)}
                aria-pressed={isActive}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
