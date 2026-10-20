import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import NavigationBar from "../components/NavigationBar/NavigationBar";
import PostCard, { type ForumPost } from "../components/forum/PostCard";
import ForumSidebar, { type QueryFilter } from "../components/forum/ForumSidebar";
import "./ForumPage.css";

// Hardcoded mock posts data
const MOCK_FORUM_POSTS: ForumPost[] = [
  {
    id: "post-1",
    authorName: "Kavindu Laskhan",
    authorAvatar: "",
    authorRole: "@Couple",
    timestamp: "2026.10.20 13:00",
    title: "Error When Confirming Booking Calendar Slot",
    content:
      'When I Try To Select A Booking Slot For My Venue On October 12th, The System Freezes And Shows A "Date Unavailable" Error, Even Though The Vendor\'s Availability Calendar Shows It As Open. Additionally, As A Suggestion, It Would Be Great To Add A "Refresh Calendar" Button On The Booking Page So We Don\'t Have To Reload The Entire Site When Checking For New Slots.\n\nWe also noticed that this happens consistently across both mobile and desktop browsers after selecting the evening reception timeframe. Has anyone experienced a similar issue with calendar slot synchronization, or know if the vendor receives our tentative slot hold on their dashboard?',
    commentCount: "25+",
    category: "couple",
  },
  {
    id: "post-2",
    authorName: "Ravindu silva",
    authorAvatar: "",
    authorRole: "@vendor",
    timestamp: "2026.10.20 13:00",
    title: "Error When Confirming Booking Calendar Slot",
    content:
      'When I Try To Select A Booking Slot For My Venue On October 12th, The System Freezes And Shows A "Date Unavailable" Error, Even Though The Vendor\'s Availability Calendar Shows It As Open. Additionally, As A Suggestion, It Would Be Great To Add A "Refresh Calendar" Button On The Booking Page So We Don\'t Have To Reload The Entire Site When Checking For New Slots.\n\nWe also noticed that this happens consistently across both mobile and desktop browsers after selecting the evening reception timeframe. Has anyone experienced a similar issue with calendar slot synchronization, or know if the vendor receives our tentative slot hold on their dashboard?',
    commentCount: "25+",
    category: "vendor",
  },
  {
    id: "post-3",
    authorName: "akalanka perera",
    authorAvatar: "",
    authorRole: "@common",
    timestamp: "2026.10.20 13:00",
    title: "Error When Confirming Booking Calendar Slot",
    content:
      'When I Try To Select A Booking Slot For My Venue On October 12th, The System Freezes And Shows A "Date Unavailable" Error, Even Though The Vendor\'s Availability Calendar Shows It As Open. Additionally, As A Suggestion, It Would Be Great To Add A "Refresh Calendar" Button On The Booking Page So We Don\'t Have To Reload The Entire Site When Checking For New Slots.\n\nWe also noticed that this happens consistently across both mobile and desktop browsers after selecting the evening reception timeframe. Has anyone experienced a similar issue with calendar slot synchronization, or know if the vendor receives our tentative slot hold on their dashboard?',
    commentCount: "25+",
    category: "common",
  },
];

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
  posts,
  filters,
  onCreatePost,
  onUpvote,
  onDownvote,
  onCommentClick,
  onFilterChange,
}: ForumPageProps) {
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(
    posts && posts.length > 0 ? posts : MOCK_FORUM_POSTS
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedFilter = searchParams.get("query") || undefined;

  const handleFilterSelect = (filterId: string) => {
    if (selectedFilter === filterId) {
      searchParams.delete("query");
      setSearchParams(searchParams);
      onFilterChange?.("");
    } else {
      setSearchParams({ query: filterId });
      onFilterChange?.(filterId);
    }
  };

  const handleUpvote = (postId: string) => {
    setForumPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, upvotes: (p.upvotes ?? 0) + 1 } : p
      )
    );
    onUpvote?.(postId);
  };

  const handleDownvote = (postId: string) => {
    setForumPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, downvotes: (p.downvotes ?? 0) + 1 } : p
      )
    );
    onDownvote?.(postId);
  };

  const handleCreatePost = () => {
    if (onCreatePost) {
      onCreatePost();
    } else {
      console.log("Create new post clicked");
    }
  };

  const displayedPosts = selectedFilter
    ? forumPosts.filter(
        (post) =>
          post.category?.toLowerCase() === selectedFilter.toLowerCase()
      )
    : forumPosts;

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
            {displayedPosts.length > 0 ? (
              displayedPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onUpvote={handleUpvote}
                  onDownvote={handleDownvote}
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
                <h3 className="forum-empty-title">No Discussions Found</h3>
                <p className="forum-empty-text">
                  No posts match the selected filter. Try clicking the filter button again to clear it, or pick another category.
                </p>
              </div>
            )}
          </section>

          {/* Sticky / Fixed Sidebar Column */}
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
