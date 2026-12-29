import { useEffect, useRef, useState } from 'react';
import {
  Globe,
  MapPin,
  MessageCircle,
  SendHorizontal,
  Tag,
  Users,
} from 'lucide-react';
import { currentUser, findUserByName } from '../data/users';
import { countAllComments } from '../utils/commentHelpers';
import { formatCoords } from '../utils/postHelpers';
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

// Component thẻ bài viết — Buổi 7 (Xem thêm/Thu gọn, Like) & Buổi 9 (Hiển thị vị trí đính kèm + Mở hồ sơ tác giả)
function PostCard({
  post,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
  isHighlighted = false,
}) {
  const [moBinhLuan, setMoBinhLuan] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [daHienThi, setDaHienThi] = useState(false);
  const cardRef = useRef(null);

  // Bài 3 (Buổi 7): Kiểm tra bài viết dài (> 120 ký tự) để hiển thị nút Xem thêm / Thu gọn
  const isLongPost = post.content.length > 120;
  const noiDungHienThi =
    expanded || !isLongPost
      ? post.content
      : post.content.slice(0, 120) + '...';

  // Kiểm tra tác giả bài viết có trang Home hồ sơ riêng hay không
  const authorProfile = findUserByName(post.author);
  const canOpenProfile = Boolean(authorProfile && onSelectAuthor);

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
      id={`post-${post.id}`}
      ref={cardRef}
      className={`fb-post-card post-card tk-reveal ${
        daHienThi ? 'is-visible' : ''
      } ${isHighlighted ? 'is-highlighted' : ''}`}
    >
      {/* Đầu bài viết */}
      <div className="fb-post-header">
        <div className="fb-post-author-wrap">
          <button
            type="button"
            className={`tk-author-avatar-btn ${canOpenProfile ? 'is-clickable' : ''}`}
            disabled={!canOpenProfile}
            onClick={() => canOpenProfile && onSelectAuthor(authorProfile.id)}
            title={
              canOpenProfile
                ? `Mở trang cá nhân của ${post.author}`
                : undefined
            }
          >
            <img
              src={post.avatar}
              alt={post.author}
              className="fb-post-avatar"
              decoding="async"
            />
          </button>

          <div className="fb-post-meta">
            <div className="fb-post-author-line">
              {canOpenProfile ? (
                <button
                  type="button"
                  className="fb-post-author tk-author-name-btn"
                  onClick={() => onSelectAuthor(authorProfile.id)}
                  title={`Xem hồ sơ của ${post.author}`}
                >
                  {post.author}
                </button>
              ) : (
                <strong className="fb-post-author">{post.author}</strong>
              )}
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
          {String(post.id).startsWith('api-') && (
            <span className="fb-post-badge">Từ API</span>
          )}
        </div>
      </div>

      {/* Nội dung chữ + nút Xem thêm / Thu gọn (Buổi 7 - Bài 3) */}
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

      {/* Buổi 9 Mở rộng: Hiển thị dòng "Có vị trí đính kèm" khi bài viết có location */}
      {post.location && (
        <div className="tk-post-location-wrap">
          <button
            type="button"
            className="tk-post-location-badge"
            onClick={() => onFocusLocation?.(post.location)}
            title="Bấm để xem vị trí này trên bản đồ Mapbox"
          >
            <MapPin size={14} />
            <span className="tk-post-location-tag">Có vị trí đính kèm</span>
            <span className="tk-post-location-sep">·</span>
            <span className="tk-post-location-place">
              {post.location.placeName || formatCoords(post.location)}
            </span>
          </button>
        </div>
      )}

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
