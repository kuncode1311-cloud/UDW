import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileSearch, MapPin } from 'lucide-react';
import PostCard from '../components/PostCard';
import MapView from '../components/map/MapView';
import { formatCoords } from '../utils/postHelpers';

// Trang Chi tiết bài viết — Dynamic Route /post/:postId (đọc tham số :postId bằng useParams)
export default function PostDetailPage({
  posts,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
  onEditPost,
  onDeletePost,
  onTogglePin,
}) {
  // useParams() luôn trả về chuỗi (string), nên so sánh bằng String(p.id) === postId
  const { postId } = useParams();
  const navigate = useNavigate();

  const post = posts.find((item) => String(item.id) === String(postId));

  if (!post) {
    return (
      <section className="fb-feed-empty tk-not-found-card">
        <FileSearch size={40} color="#0d66d0" style={{ margin: '0 auto 10px' }} />
        <h3>Không tìm thấy bài viết</h3>
        <p>
          Bài viết với mã <code>{postId}</code> có thể đã bị xóa hoặc đường dẫn
          không hợp lệ.
        </p>
        <Link to="/" className="tk-primary-btn" style={{ marginTop: 12 }}>
          <ArrowLeft size={15} />
          <span>Quay về bảng tin</span>
        </Link>
      </section>
    );
  }

  return (
    <section className="tk-page-stack" aria-label="Chi tiết bài viết">
      {/* Thanh điều hướng dùng History API (navigate(-1)) + hiển thị URL Parameter hiện tại */}
      <div className="tk-profile-topbar">
        <button
          type="button"
          className="tk-back-feed-btn"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          <span>Quay lại</span>
        </button>

        <span className="tk-param-pill" title="Route Parameter đang đọc từ URL">
          /post/{postId}
        </span>
      </div>

      {/* Hiển thị đầy đủ nội dung bài viết */}
      <PostCard
        post={post}
        onLike={onLike}
        onLikeComment={onLikeComment}
        onSelectAuthor={onSelectAuthor}
        onFocusLocation={onFocusLocation}
        onEditPost={onEditPost}
        onDeletePost={(id) => {
          onDeletePost(id);
          navigate('/');
        }}
        onTogglePin={onTogglePin}
        defaultOpenComments
      />

      {/* Nếu bài viết có vị trí check-in -> hiển thị ngay bản đồ Mapbox vị trí đó */}
      {post.location && (
        <div className="map-panel">
          <div className="tk-profile-map-caption">
            <span>
              <MapPin size={14} />{' '}
              {post.location.placeName || 'Vị trí đính kèm của bài viết'}
            </span>
            <span className="tk-coords-text">{formatCoords(post.location)}</span>
          </div>
          <MapView
            initialCenter={[post.location.lng, post.location.lat]}
            selectedLocation={post.location}
            zoom={14}
            showGeocoder={false}
            interactive={false}
            compact
            ariaLabel={`Vị trí check-in của bài viết #${post.id}`}
          />
        </div>
      )}
    </section>
  );
}
