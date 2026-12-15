import { useEffect, useRef, useState } from 'react';
import { Globe, MessageCircle, SendHorizontal, Users } from 'lucide-react';
import { currentUser } from '../data/posts';
import { countAllComments } from '../utils/commentHelpers';
import PostMedia from './PostMedia';
import CommentItem from './CommentItem';
import ReactionButton, { ReactionIcon } from './ReactionPicker';

// Tô nổi bật các thẻ #hashtag trong bài viết
function hienThiNoiDung(text) {
  const parts = text.split(/(#[\wÀ-ỹ]+)/g);
  return parts.map((part, idx) =>
    part.startsWith('#') ? (
      <span key={idx} className="tk-hashtag">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

// Component thẻ bài viết (tái sử dụng bằng map, bấm Bình luận để xem các bình luận mẫu)
function PostCard({ post, onLike, onLikeComment }) {
  // Log quan sát Rendering theo yêu cầu Buổi 5
  console.log('Render PostCard:', post.id);

  const [moBinhLuan, setMoBinhLuan] = useState(false);
  const [daHienThi, setDaHienThi] = useState(false);
  const cardRef = useRef(null);

  // Hiệu ứng trượt nhẹ khi cuộn bài viết vào khung nhìn
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDaHienThi(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const tongBinhLuan = countAllComments(post.comments);
  const camXucHienTai = post.userReaction || (post.liked ? 'like' : null);

  // Chọn tối đa 3 huy hiệu cảm xúc hiển thị trên thanh thống kê
  const danhSachIconThongKe = [];
  if (camXucHienTai) danhSachIconThongKe.push(camXucHienTai);
  if (!danhSachIconThongKe.includes('like') && post.likes > 0) {
    danhSachIconThongKe.push('like');
  }
  if (!danhSachIconThongKe.includes('love') && post.likes >= 4) {
    danhSachIconThongKe.push('love');
  }
  if (!danhSachIconThongKe.includes('haha') && post.likes >= 7) {
    danhSachIconThongKe.push('haha');
  }

  return (
    <article
      ref={cardRef}
      className={`fb-post-card tk-reveal ${daHienThi ? 'is-visible' : ''}`}
    >
      {/* Đầu bài viết */}
      <div className="fb-post-header">
        <div className="fb-post-author-wrap">
          <img
            src={post.avatar}
            alt={post.author}
            className="fb-post-avatar"
            decoding="async"
          />
          <div className="fb-post-meta">
            <div className="fb-post-author-line">
              <strong className="fb-post-author">{post.author}</strong>
              {post.feeling && (
                <span className="fb-post-feeling"> — {post.feeling}</span>
              )}
            </div>
            <div className="fb-post-submeta">
              <span>{post.time}</span>
              <span>·</span>
              <span className="fb-privacy-icon">
                {post.privacy === 'friends' ? (
                  <Users size={12} />
                ) : (
                  <Globe size={12} />
                )}
              </span>
            </div>
          </div>
        </div>

        {post.badge && <span className="fb-post-badge">{post.badge}</span>}
      </div>

      {/* Nội dung chữ */}
      <div className="fb-post-content">
        <p>{hienThiNoiDung(post.content)}</p>
      </div>

      {/* Lưới hình ảnh bài viết */}
      <PostMedia images={post.images} priority={post.id === 1} />

      {/* Thống kê lượt thích & bình luận */}
      <div className="fb-post-stats">
        <div className="fb-stats-left">
          {danhSachIconThongKe.length > 0 && (
            <span className="fb-reaction-stack">
              {danhSachIconThongKe.slice(0, 3).map((type) => (
                <span key={type} className="fb-react-badge-svg">
                  <ReactionIcon type={type} size={18} />
                </span>
              ))}
            </span>
          )}
          <span className="fb-likes-count">{post.likes} lượt thích</span>
        </div>

        <button
          type="button"
          className="fb-stat-link"
          onClick={() => setMoBinhLuan((prev) => !prev)}
        >
          {tongBinhLuan} bình luận
        </button>
      </div>

      {/* Thanh 2 nút: Cảm xúc (7 loại) & Xem/ẩn bình luận */}
      <div className="fb-post-actions">
        <ReactionButton
          currentReaction={camXucHienTai}
          onReact={(reactionId) => onLike(post.id, reactionId)}
        />

        <button
          type="button"
          className={`fb-action-btn ${moBinhLuan ? 'is-comment-open' : ''}`}
          onClick={() => setMoBinhLuan((prev) => !prev)}
        >
          <MessageCircle size={18} />
          <span>Bình luận</span>
        </button>
      </div>

      {/* Khu vực xem bình luận mẫu + ô nhập bình luận tạm khóa (disabled) */}
      {moBinhLuan && (
        <div className="fb-comment-section">
          {post.comments.length > 0 ? (
            <div className="fb-comment-list">
              {post.comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  postId={post.id}
                  onLikeComment={onLikeComment}
                />
              ))}
            </div>
          ) : (
            <p className="fb-comment-empty">Chưa có bình luận nào cho bài viết này.</p>
          )}

          <div
            className="fb-comment-composer is-disabled"
            style={{ marginTop: 12 }}
            aria-disabled="true"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="fb-comment-avatar"
              decoding="async"
            />
            <div className="fb-comment-input-box is-disabled">
              <input
                type="text"
                disabled
                placeholder="Viết bình luận... (Chức năng chưa mở)"
              />
              <button
                type="button"
                className="fb-send-btn"
                disabled
                aria-label="Gửi bình luận (chưa mở)"
              >
                <SendHorizontal size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export default PostCard;
