import { useState } from "react";
import NavigationBar from "../components/NavigationBar/NavigationBar";
import PostCard, { type ForumPost } from "../components/forum/PostCard";
import ForumSidebar, { type QueryFilter } from "../components/forum/ForumSidebar";
import "./ForumPage.css";

export interface ForumPageProps {
  posts?: ForumPost[];
  filters?: QueryFilter[];
  onCreatePost?: () => void;
  onUpvote?: (postId: string) => void;
  onDownvote?: (postId: string) => void;
  onCommentClick?: (postId: string) => void;
  onFilterChange?: (filterId: string) => void;
}

export default function ForumPage({
  posts = [],
  filters,
  onCreatePost,
  onUpvote,
  onDownvote,
  onCommentClick,
  onFilterChange,
}: ForumPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<string | undefined>();

  const handleFilterSelect = (filterId: string) => {
    const newFilter = selectedFilter === filterId ? undefined : filterId;
    setSelectedFilter(newFilter);
    onFilterChange?.(filterId);
  };

  const handleCreatePost = () => {
    if (onCreatePost) {
      onCreatePost();
    } else {
      console.log("Create new post clicked");
    }
  };

  return (
    <div className="forum-page">
      {/* Navigation Bar with active variation set to 'FORUM' */}
      <NavigationBar activeTab="FORUM" />

      <main className="forum-page-content">
        {/* Forum Header */}
        <header className="forum-header">
          <h1 className="forum-main-title">Community Forum</h1>
          <p className="forum-subtitle">
            A collaborative space to browse discussion feeds, filter topics by
            category, create new discussion threads, comment on existing posts,
            and upvote helpful advice.
          </p>
        </header>

        {/* 2-Column Forum Layout */}
        <div className="forum-grid">
          {/* Main Feed Column */}
          <section className="forum-feed" aria-label="Discussion Feeds">
            {posts.length > 0 ? (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onUpvote={onUpvote}
                  onDownvote={onDownvote}
                  onCommentClick={onCommentClick}
                />
              ))
            ) : (
              <div className="forum-empty-state">
                <svg
                  className="forum-empty-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <h3 className="forum-empty-title">No Discussions Loaded Yet</h3>
                <p className="forum-empty-text">
                  The forum feed is set up and ready to display discussion posts.
                  Post details will be added in the next step.
                </p>
              </div>
            )}
          </section>

          {/* Sidebar Column */}
          <div className="forum-sidebar-wrapper">
            <ForumSidebar
              filters={filters}
              selectedFilter={selectedFilter}
              onFilterChange={handleFilterSelect}
              onCreatePost={handleCreatePost}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
