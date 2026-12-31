import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Cloud,
  Cpu,
  Eye,
  EyeOff,
  Filter,
  HardDrive,
  Heart,
  Layers,
  Loader2,
  Map as MapIcon,
  MessageCircleHeart,
  RefreshCw,
  RotateCcw,
  Tag,
} from 'lucide-react';
import StoryBar from '../components/StoryBar';
import CreatePostBox from '../components/CreatePostBox';
import NewsFeed from '../components/NewsFeed';
import CustomSelect from '../components/ui/CustomSelect';
import { POST_TOPICS } from '../data/posts';

// Biểu tượng & màu cho bộ lọc chủ đề CustomSelect ở thanh lọc bảng tin
const FILTER_TOPIC_VISUALS = {
  'Học tập': { icon: BookOpen, color: '#0d66d0', bg: '#e8f1ff' },
  'Công nghệ': { icon: Cpu, color: '#6366f1', bg: '#eef2ff' },
  'Chia sẻ': { icon: MessageCircleHeart, color: '#e11d48', bg: '#fff1f2' },
  'Sự kiện': { icon: CalendarDays, color: '#d97706', bg: '#fef3c7' },
};

const FILTER_TOPIC_OPTIONS = [
  {
    value: 'Tất cả',
    label: 'Tất cả',
    icon: Layers,
    color: '#0d66d0',
    bg: '#e8f1ff',
  },
  ...POST_TOPICS.map((topic) => ({
    value: topic,
    label: topic,
    ...(FILTER_TOPIC_VISUALS[topic] || {
      icon: Tag,
      color: '#0d66d0',
      bg: '#e8f1ff',
    }),
  })),
];

// Trang Chủ (/) — Hiển thị Bảng tin Trikun, bộ lọc, trạng thái REST API và NewsFeed
export default function HomePage({
  activeUser,
  posts,
  filteredPosts,
  localPostsCount,
  apiPostsCount,
  showFeed,
  setShowFeed,
  loading,
  reloading,
  error,
  selectedTopic,
  setSelectedTopic,
  likedOnly,
  setLikedOnly,
  hasActiveFilter,
  onResetFilters,
  onReloadApi,
  onOpenCreateModal,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
  onEditPost,
  onDeletePost,
  onTogglePin,
  highlightedPostId,
}) {
  return (
    <div className="tk-page-stack">
      {/* Dải khoảnh khắc nổi bật */}
      <StoryBar />

      {/* Hộp mở nhanh Form đăng bài */}
      <CreatePostBox
        activeUser={activeUser}
        showForm={false}
        onToggleForm={onOpenCreateModal}
      />

      {/* Thanh tiêu đề bảng tin + nút mở trang Bản đồ (/map), Tải lại API, Ẩn/Hiện tin */}
      <div className="tk-feed-toolbar">
        <div className="tk-feed-title-wrap">
          <span className={`tk-status-dot ${showFeed ? 'on' : 'off'}`} />
          <div>
            <strong>
              Bảng tin Trikun ({filteredPosts.length}/{posts.length})
            </strong>
            <span className="tk-feed-substats">
              <HardDrive size={12} /> Cục bộ: {localPostsCount} ·{' '}
              <Cloud size={12} /> API: {apiPostsCount}
            </span>
          </div>
        </div>

        <div className="tk-toolbar-actions">
          <Link to="/map" className="tk-map-toggle-btn">
            <MapIcon size={15} />
            <span>Mở bản đồ</span>
          </Link>

          <button
            type="button"
            className="tk-reload-api-btn"
            onClick={onReloadApi}
            disabled={loading || reloading}
            title="Tải lại danh sách bài viết từ REST API"
          >
            <RefreshCw size={14} className={reloading ? 'tk-spin' : ''} />
            <span>{reloading ? 'Đang tải...' : 'Tải lại API'}</span>
          </button>

          <button
            type="button"
            className={`tk-toggle-feed-btn ${showFeed ? '' : 'is-hidden'}`}
            onClick={() => setShowFeed((prev) => !prev)}
          >
            {showFeed ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{showFeed ? 'Ẩn tin' : 'Hiện tin'}</span>
          </button>
        </div>
      </div>

      {/* Bộ lọc chủ đề (CustomSelect), Chỉ xem bài đã thích, Xóa bộ lọc */}
      <div className="tk-filter-bar">
        <div className="tk-filter-group">
          <span className="tk-filter-label">
            <Filter size={15} />
            <span>Chủ đề:</span>
          </span>
          <div className="tk-filter-cselect-wrap">
            <CustomSelect
              options={FILTER_TOPIC_OPTIONS}
              value={selectedTopic}
              onChange={setSelectedTopic}
              compact
              ariaLabel="Lọc bài viết theo chủ đề"
            />
          </div>
        </div>

        <label className={`tk-liked-filter ${likedOnly ? 'is-active' : ''}`}>
          <input
            type="checkbox"
            checked={likedOnly}
            onChange={(e) => setLikedOnly(e.target.checked)}
          />
          <Heart size={14} />
          <span>Chỉ xem bài đã thích</span>
        </label>

        {hasActiveFilter && (
          <button
            type="button"
            className="tk-reset-filter-btn"
            onClick={onResetFilters}
          >
            <RotateCcw size={14} />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>

      {/* Trạng thái Loading / Reloading / Error khi gọi API */}
      {loading && (
        <div className="tk-api-banner is-loading" role="status">
          <Loader2 size={16} className="tk-spin" />
          <span>Đang tải bài viết từ API...</span>
        </div>
      )}

      {reloading && !loading && (
        <div className="tk-api-banner is-loading" role="status">
          <Loader2 size={16} className="tk-spin" />
          <span>Đang tải lại bài viết từ API...</span>
        </div>
      )}

      {error && (
        <div className="tk-api-banner is-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}. Vẫn dùng dữ liệu mẫu.</span>
        </div>
      )}

      {/* Danh sách bài viết (NewsFeed) */}
      {showFeed ? (
        <NewsFeed
          posts={filteredPosts}
          onLike={onLike}
          onLikeComment={onLikeComment}
          onSelectAuthor={onSelectAuthor}
          onFocusLocation={onFocusLocation}
          onEditPost={onEditPost}
          onDeletePost={onDeletePost}
          onTogglePin={onTogglePin}
          highlightedPostId={highlightedPostId}
          hasActiveFilter={hasActiveFilter}
          onResetFilters={onResetFilters}
        />
      ) : (
        <div className="fb-unmounted-card">
          <EyeOff size={34} color="#0866ff" />
          <h3>Bảng tin đang tạm ẩn</h3>
          <p>
            Nhấn nút bên dưới để mở lại và xem các bài viết mới nhất từ bạn bè
            nhé.
          </p>
          <button
            type="button"
            className="tk-primary-btn"
            onClick={() => setShowFeed(true)}
          >
            Hiện bảng tin
          </button>
        </div>
      )}
    </div>
  );
}
