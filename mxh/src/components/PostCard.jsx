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

// Component thẻ bài viết (tái sử dụng bằng map, hỗ trợ 7 cảm xúc & bình luận lồng nhau)
function PostCard({
  post,
  onLike,
  onAddComment,
  onReplyComment,
  onLikeComment,
}) {
  // Log quan sát Rendering theo yêu cầu Buổi 5
  console.log('Render PostCard:', post.id);

  const [moBinhLuan, setMoBinhLuan] = useState(post.comments.length > 0);
  const [noiDungBinhLuan, setNoiDungBinhLuan] = useState('');
  const [daHienThi, setDaHienThi] = useState(false);

  const cardRef = useRef(null);
  const inputRef = useRef(null);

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

  function bamNutBinhLuan() {
    setMoBinhLuan((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => inputRef.current?.focus(), 60);
      }
      return next;
    });
  }

  function guiBinhLuan(e) {
    e.preventDefault();
    const text = noiDungBinhLuan.trim();
    if (!text) return;

    onAddComment(post.id, text);
    setNoiDungBinhLuan('');
    setMoBinhLuan(true);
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

      {/* Thống kê cảm xúc & bình luận */}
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
          <span className="fb-likes-count">
            {camXucHienTai
              ? post.likes > 1
                ? `Bạn và ${post.likes - 1} người khác`
                : 'Bạn đã thả cảm xúc'
              : `${post.likes} cảm xúc`}
          </span>
        </div>

        <button
          type="button"
          className="fb-stat-link"
          onClick={() => setMoBinhLuan((prev) => !prev)}
        >
          {tongBinhLuan} bình luận
        </button>
      </div>

      {/* Thanh 2 nút: Cảm xúc (7 loại) & Bình luận */}
      <div className="fb-post-actions">
        <ReactionButton
          currentReaction={camXucHienTai}
          onReact={(reactionId) => onLike(post.id, reactionId)}
        />

        <button
          type="button"
          className={`fb-action-btn ${moBinhLuan ? 'is-comment-open' : ''}`}
          onClick={bamNutBinhLuan}
        >
          <MessageCircle size={18} />
          <span>Bình luận</span>
        </button>
      </div>

      {/* Khu vực bình luận (viết bình luận mới + phản hồi lồng nhau) */}
      {moBinhLuan && (
        <div className="fb-comment-section">
          {post.comments.length > 0 && (
            <div className="fb-comment-list">
              {post.comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  postId={post.id}
                  onReply={onReplyComment}
                  onLikeComment={onLikeComment}
                />
              ))}
            </div>
          )}

          <form className="fb-comment-composer" onSubmit={guiBinhLuan}>
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="fb-comment-avatar"
              decoding="async"
            />
            <div className="fb-comment-input-box">
              <input
                ref={inputRef}
                type="text"
                value={noiDungBinhLuan}
                onChange={(e) => setNoiDungBinhLuan(e.target.value)}
                placeholder="Viết bình luận của bạn..."
              />
              <button
                type="submit"
                className="fb-send-btn"
                disabled={!noiDungBinhLuan.trim()}
                aria-label="Gửi bình luận"
              >
                <SendHorizontal size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
