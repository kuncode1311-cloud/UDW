import { useEffect } from 'react';
import PostCard from './PostCard';

// Component danh sách bài viết (News Feed) chuẩn Buổi 5
function NewsFeed({
  posts,
  onLike,
  onAddComment,
  onReplyComment,
  onLikeComment,
}) {
  // Log quan sát quá trình Render và Vòng đời (Mount / Unmount)
  console.log('Render NewsFeed');

  useEffect(() => {
    console.log('NewsFeed: effect setup');
    return () => {
      console.log('NewsFeed: effect cleanup');
    };
  }, []);

  if (posts.length === 0) {
    return (
      <section className="fb-feed-empty">
        <h3>Không tìm thấy bài viết phù hợp</h3>
        <p>Thử nhập từ khóa khác để tìm kiếm nhé.</p>
      </section>
    );
  }

  return (
    <section className="fb-newsfeed" aria-label="Bảng tin">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onAddComment={onAddComment}
          onReplyComment={onReplyComment}
          onLikeComment={onLikeComment}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
