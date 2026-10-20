import "./PostCard.css";

export interface ForumPost {
  id: string;
  authorName: string;
  authorAvatar?: string;
  authorRole?: string;
  timestamp?: string;
  title: string;
  content: string;
  upvotes?: number;
  downvotes?: number;
  commentCount?: number | string;
  category?: string;
}

export interface PostCardProps {
  post: ForumPost;
  onUpvote?: (postId: string) => void;
  onDownvote?: (postId: string) => void;
  onCommentClick?: (postId: string) => void;
  className?: string;
}

export default function PostCard({
  post,
  onUpvote,
  onDownvote,
  onCommentClick,
  className = "",
}: PostCardProps) {
  const {
    id,
    authorName,
    authorAvatar,
    authorRole,
    timestamp,
    title,
    content,
    commentCount = 0,
  } = post;

  return (
    <article className={`forum-post-card ${className}`.trim()}>
      {/* Post Author Header */}
      <div className="post-author-header">
        <div className="post-avatar">
          {authorAvatar ? (
            <img src={authorAvatar} alt={authorName} />
          ) : (
            <div className="post-avatar-placeholder" aria-hidden="true">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M20 21a8 8 0 0 0-16 0" />
              </svg>
            </div>
          )}
        </div>

        <div className="post-author-meta">
          <div className="post-author-top-row">
            <span className="post-author-name">{authorName}</span>
            {timestamp && (
              <>
                <span className="post-author-divider">|</span>
                <span className="post-timestamp">{timestamp}</span>
              </>
            )}
          </div>
          {authorRole && <span className="post-author-role">{authorRole}</span>}
        </div>
      </div>

      {/* Post Title */}
      <h2 className="post-title">{title}</h2>

      {/* Post Content */}
      <p className="post-content">{content}</p>

      {/* Post Actions Footer */}
      <div className="post-actions-footer">
        {/* Vote Group (Upvote & Downvote) */}
        <div className="post-vote-group">
          <button
            type="button"
            className="post-vote-btn"
            onClick={() => onUpvote?.(id)}
            aria-label="Upvote post"
            title="Upvote"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          </button>

          <button
            type="button"
            className="post-vote-btn"
            onClick={() => onDownvote?.(id)}
            aria-label="Downvote post"
            title="Downvote"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <polyline points="19 12 12 19 5 12" />
            </svg>
          </button>
        </div>

        {/* Comment Count / Button */}
        <button
          type="button"
          className="post-comment-btn"
          onClick={() => onCommentClick?.(id)}
          aria-label={`View ${commentCount} comments`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7l-4 4V6a2 2 0 0 1 2-2z" />
          </svg>
          <span>{commentCount}</span>
        </button>
      </div>
    </article>
  );
}
