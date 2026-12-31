import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Pin,
  SendHorizontal,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { currentUser, findUserByName } from '../data/users';
import { countAllComments } from '../utils/commentHelpers';
import { formatCoords, formatShortPlace } from '../utils/postHelpers';
import { assetUrl } from '../utils/assetUrl';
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

// Component thẻ bài viết — Check-in kiểu Facebook + Menu thao tác (...) Chỉnh sửa / Ghim / Sao chép / Xóa
function PostCard({
  post,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
  onEditPost,
  onDeletePost,
  onTogglePin,
  isHighlighted = false,
  defaultOpenComments = false,
}) {
  const [moBinhLuan, setMoBinhLuan] = useState(defaultOpenComments);
  const [expanded, setExpanded] = useState(false);
  const [daHienThi, setDaHienThi] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);

  const cardRef = useRef(null);
  const menuRef = useRef(null);

  // Bài 3 (Buổi 7): Kiểm tra bài viết dài (> 120 ký tự) để hiển thị nút Xem thêm / Thu gọn
  const isLongPost = post.content.length > 120;
  const noiDungHienThi =
    expanded || !isLongPost
      ? post.content
      : post.content.slice(0, 120) + '...';

  // Kiểm tra tác giả bài viết có trang Home hồ sơ riêng hay không
  const authorProfile = findUserByName(post.author);
  const canOpenProfile = Boolean(authorProfile && onSelectAuthor);

  // Đóng menu (...) khi bấm ra ngoài hoặc nhấn phím Esc
  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    }

    function handleEsc(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    }

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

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

  async function handleCopyContent() {
    try {
      await navigator.clipboard.writeText(post.content);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setMenuOpen(false);
      }, 900);
    } catch {
      setMenuOpen(false);
    }
  }

  const tongBinhLuan = countAllComments(post.comments);
  const camXucHienTai = post.liked ? post.userReaction || 'like' : null;
  const shortPlace = formatShortPlace(post.location);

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
      } ${isHighlighted ? 'is-highlighted' : ''} ${post.pinned ? 'is-pinned' : ''}`}
    >
      {/* Thanh báo bài viết đã ghim (chỉ hiện khi bài được ghim) */}
      {post.pinned && (
        <div className="tk-pinned-strip">
          <Pin size={12} />
          <span>Bài viết đã ghim</span>
        </div>
      )}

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
              src={assetUrl(post.avatar)}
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
                <span className="fb-post-feeling"> {post.feeling}</span>
              )}

              {/* Check-in vị trí gọn đẹp kiểu Facebook ngay cạnh tên tác giả */}
              {post.location && (
                <span className="tk-checkin-inline">
                  <span className="tk-checkin-pre"> đang ở </span>
                  <button
                    type="button"
                    className="tk-checkin-link"
                    onClick={() => onFocusLocation?.(post.location)}
                    title={
                      post.location.placeName
                        ? `${post.location.placeName} (${formatCoords(post.location)}) — Bấm để xem trên bản đồ`
                        : `${formatCoords(post.location)} — Bấm để xem trên bản đồ`
                    }
                  >
                    <MapPin size={12} />
                    <span>{shortPlace}</span>
                  </button>
                </span>
              )}
            </div>

            <div className="fb-post-submeta">
              <Link
                to={`/post/${post.id}`}
                className="tk-post-time-link"
                title="Mở trang chi tiết bài viết"
              >
                {post.time}
              </Link>
              {post.edited && (
                <>
                  <span>·</span>
                  <span className="tk-edited-tag">Đã chỉnh sửa</span>
                </>
              )}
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

        {/* Cụm nhãn chủ đề + Nút menu (...) kiểu Facebook */}
        <div className="tk-post-header-right">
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

          <div className="tk-post-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className={`tk-post-more-btn ${menuOpen ? 'is-open' : ''}`}
              onClick={() => {
                setMenuOpen((v) => !v);
                setConfirmDelete(false);
              }}
              aria-label="Tùy chọn bài viết"
              aria-expanded={menuOpen}
              title="Tùy chọn bài viết"
            >
              <MoreHorizontal size={18} />
            </button>

            {menuOpen && (
              <div className="tk-post-dropdown" role="menu">
                <Link
                  to={`/post/${post.id}`}
                  role="menuitem"
                  className="tk-post-dropdown-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <ExternalLink size={15} />
                  <span>Xem chi tiết bài viết</span>
                </Link>

                {onTogglePin && (
                  <button
                    type="button"
                    role="menuitem"
                    className="tk-post-dropdown-item"
                    onClick={() => {
                      onTogglePin(post.id);
                      setMenuOpen(false);
                    }}
                  >
                    <Pin size={15} />
                    <span>
                      {post.pinned ? 'Bỏ ghim bài viết' : 'Ghim lên đầu trang'}
                    </span>
                  </button>
                )}

                {onEditPost && (
                  <button
                    type="button"
                    role="menuitem"
                    className="tk-post-dropdown-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditPost(post);
                    }}
                  >
                    <Pencil size={15} />
                    <span>Chỉnh sửa bài viết</span>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  className="tk-post-dropdown-item"
                  onClick={handleCopyContent}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>
                    {copied ? 'Đã sao chép nội dung' : 'Sao chép nội dung'}
                  </span>
                </button>

                {onDeletePost && (
                  <>
                    <div className="tk-post-dropdown-sep" />
                    <button
                      type="button"
                      role="menuitem"
                      className={`tk-post-dropdown-item is-danger ${
                        confirmDelete ? 'is-confirming' : ''
                      }`}
                      onClick={() => {
                        if (!confirmDelete) {
                          setConfirmDelete(true);
                          return;
                        }
                        onDeletePost(post.id);
                        setMenuOpen(false);
                      }}
                    >
                      <Trash2 size={15} />
                      <span>
                        {confirmDelete
                          ? 'Bấm lần nữa để xác nhận xóa'
                          : 'Xóa bài viết'}
                      </span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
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
