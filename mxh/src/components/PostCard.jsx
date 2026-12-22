import { useEffect, useRef, useState } from 'react';
import { Globe, MessageCircle, SendHorizontal, Tag, Users } from 'lucide-react';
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

// Component thẻ bài viết — Buổi 7: Xem thêm/Thu gọn (Bài 3) & Trạng thái Like (Bài 5B)
function PostCard({ post, onLike, onLikeComment }) {
  // Log quan sát Rendering
  console.log('Render PostCard:', post.id);

  const [moBinhLuan, setMoBinhLuan] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [daHienThi, setDaHienThi] = useState(false);
  const cardRef = useRef(null);

  // Bài 3: Kiểm tra bài viết dài (> 120 ký tự) để hiển thị nút Xem thêm / Thu gọn
  const isLongPost = post.content.length > 120;
  const noiDungHienThi =
    expanded || !isLongPost
      ? post.content
      : post.content.slice(0, 120) + '...';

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
  const camXucHienTai = post.liked ? post.userReaction || 'like' : null;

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
      className={`fb-post-card post-card tk-reveal ${daHienThi ? 'is-visible' : ''}`}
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

        <div className="tk-post-badges">
          {post.topic && (
            <span className="tk-topic-badge">
              <Tag size={11} />
              <span>{post.topic}</span>
            </span>
          )}
          {post.badge && <span className="fb-post-badge">{post.badge}</span>}
        </div>
      </div>

      {/* Nội dung chữ + nút Xem thêm / Thu gọn (Bài 3) */}
      <div className="fb-post-content">
        <p>{hienThiNoiDung(noiDungHienThi)}</p>
        {isLongPost && (
          <button
            type="button"
            className="tk-readmore-btn"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? 'Thu gọn' : 'Xem thêm'}
          </button>
        )}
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

      {/* Thanh 2 nút: Thích/Đã thích (có toggle + 7 cảm xúc) & Xem/ẩn bình luận */}
      <div className="fb-post-actions">
        <ReactionButton
          currentReaction={camXucHienTai}
          liked={post.liked}
          likesCount={post.likes}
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

      {/* Khu vực xem bình luận mẫu + ô nhập bình luận tạm khóa */}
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
            <p className="fb-comment-empty">
              Chưa có bình luận nào cho bài viết này.
            </p>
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
