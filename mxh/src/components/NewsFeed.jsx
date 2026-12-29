import { useEffect } from 'react';
import { Inbox, RotateCcw } from 'lucide-react';
import PostCard from './PostCard';

// Component danh sách bài viết (News Feed) — Buổi 7 Bài 1: dùng if trước return
function NewsFeed({
  posts,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
  onEditPost,
  onDeletePost,
  onTogglePin,
  highlightedPostId = null,
  hasActiveFilter = false,
  onResetFilters,
  emptyTitle = '',
  emptyDesc = '',
}) {
  useEffect(() => {
    console.log('NewsFeed: effect setup');
    return () => {
      console.log('NewsFeed: effect cleanup');
    };
  }, []);

  // Bài 1 (Buổi 7): Thông báo khi bảng tin trống bằng câu lệnh if trước return
  if (posts.length === 0) {
    return (
      <section className="fb-feed-empty empty-feed">
        <Inbox size={36} color="#0d66d0" style={{ margin: '0 auto 10px' }} />
        <h3>
          {emptyTitle ||
            (hasActiveFilter
              ? 'Không tìm thấy bài viết phù hợp'
              : 'Chưa có bài viết nào. Hãy đăng bài đầu tiên!')}
        </h3>
        <p>
          {emptyDesc ||
            (hasActiveFilter
              ? 'Thử đổi chủ đề, bỏ lọc bài đã thích hoặc xóa từ khóa tìm kiếm nhé.'
              : 'Nhấn nút "Tạo bài viết" ở phía trên để chia sẻ bài viết đầu tiên.')}
        </p>
        {hasActiveFilter && onResetFilters && (
          <button
            type="button"
            className="tk-primary-btn"
            style={{ marginTop: 12 }}
            onClick={onResetFilters}
          >
            <RotateCcw size={15} />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="fb-newsfeed news-feed" aria-label="Bảng tin">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onLikeComment={onLikeComment}
          onSelectAuthor={onSelectAuthor}
          onFocusLocation={onFocusLocation}
          onEditPost={onEditPost}
          onDeletePost={onDeletePost}
          onTogglePin={onTogglePin}
          isHighlighted={highlightedPostId === post.id}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
