import { useState } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  MapPin,
  PenSquare,
  Sparkles,
} from 'lucide-react';
import { countAllComments } from '../../utils/commentHelpers';
import { formatCoords } from '../../utils/postHelpers';
import MapView from '../map/MapView';
import NewsFeed from '../NewsFeed';

// Trang Home riêng (Hồ sơ cá nhân) cho từng tài khoản trên Trikun Social
// Hiển thị gọn gàng: Ảnh bìa + Avatar + Tiểu sử + Địa chỉ Mapbox + Thống kê + Bài viết riêng
function ProfileView({
  user,
  isCurrentUser,
  posts,
  onBackToFeed,
  onOpenCreatePost,
  onUseLocationForPost,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
}) {
  const [showProfileMap, setShowProfileMap] = useState(false);
  const [pickedLocation, setPickedLocation] = useState(null);
  const activeMapLocation = pickedLocation || user.location;

  const tongLuotThich = posts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const tongBinhLuan = posts.reduce(
    (sum, p) => sum + countAllComments(p.comments),
    0
  );

  return (
    <section className="tk-profile-home" aria-label={`Hồ sơ của ${user.name}`}>
      {/* Thanh điều hướng quay lại Bảng tin chung */}
      <div className="tk-profile-topbar">
        <button
          type="button"
          className="tk-back-feed-btn"
          onClick={onBackToFeed}
        >
          <ArrowLeft size={16} />
          <span>Quay lại bảng tin</span>
        </button>

        {onOpenCreatePost && (
          <button
            type="button"
            className="tk-profile-compose-btn"
            onClick={onOpenCreatePost}
          >
            <PenSquare size={15} />
            <span>Đăng bài với tư cách {user.name.split(' ').slice(-1)[0]}</span>
          </button>
        )}
      </div>

      {/* Thẻ hồ sơ cá nhân: gọn gàng, phân cấp rõ điểm nhấn */}
      <div className="tk-profile-hero-card">
        <div className="tk-profile-hero-cover">
          <img src={user.cover} alt={`Ảnh bìa của ${user.name}`} />
          <div className="tk-profile-hero-cover-overlay" />
        </div>

        <div className="tk-profile-hero-body">
          <div className="tk-profile-hero-head">
            <div className="tk-profile-hero-avatar-wrap">
              <img
                src={user.avatar}
                alt={user.name}
                className="tk-profile-hero-avatar"
              />
              {user.online && (
                <span className="tk-profile-online-dot" title="Đang hoạt động" />
              )}
            </div>

            <div className="tk-profile-hero-identity">
              <div className="tk-profile-hero-name-row">
                <h2>{user.name}</h2>
                {isCurrentUser && (
                  <span className="tk-me-badge">
                    <Sparkles size={11} />
                    <span>Bạn</span>
                  </span>
                )}
              </div>
              <p className="tk-profile-hero-role">
                {user.role} · {user.className}
              </p>
            </div>
          </div>

          <p className="tk-profile-hero-bio">{user.bio}</p>

          {/* Thông tin cơ bản: Lớp học & Địa chỉ có nút mở bản đồ Mapbox */}
          <div className="tk-profile-info-pills">
            <span className="tk-profile-info-chip">
              <GraduationCap size={14} />
              <span>{user.className}</span>
            </span>

            <button
              type="button"
              className={`tk-profile-info-chip is-interactive ${
                showProfileMap ? 'is-active' : ''
              }`}
              onClick={() => setShowProfileMap((v) => !v)}
              title="Bấm để xem vị trí của thành viên trên Mapbox"
            >
              <MapPin size={14} />
              <span>{user.address}</span>
              <span className="tk-chip-action-hint">
                {showProfileMap ? 'Ẩn bản đồ' : 'Xem bản đồ'}
              </span>
            </button>
          </div>

          {/* Bản đồ Mapbox tương tác đầy đủ: tìm địa điểm, click di chuyển Marker & gắn vào bài đăng */}
          {showProfileMap && activeMapLocation && (
            <div className="tk-profile-map-box">
              <div className="tk-profile-map-caption">
                <span>
                  <MapPin size={13} />{' '}
                  {activeMapLocation.placeName || user.address}
                </span>
                <span className="tk-coords-text">
                  {formatCoords(activeMapLocation)}
                </span>
              </div>
              <MapView
                initialCenter={[activeMapLocation.lng, activeMapLocation.lat]}
                selectedLocation={activeMapLocation}
                onLocationChange={(loc) => setPickedLocation(loc)}
                zoom={13}
                showGeocoder
                interactive
                compact
                ariaLabel={`Bản đồ vị trí của ${user.name}`}
              />
              <div className="tk-profile-map-foot">
                <span className="tk-form-map-hint">
                  Nhấn bản đồ hoặc tìm địa điểm để đổi vị trí Marker.
                </span>
                {onUseLocationForPost && (
                  <button
                    type="button"
                    className="tk-map-pick-toggle is-active"
                    onClick={() => onUseLocationForPost(activeMapLocation)}
                  >
                    Dùng vị trí này đăng bài
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Thống kê cá nhân 3 chỉ số gọn gàng */}
          <div className="tk-profile-hero-stats">
            <div>
              <strong>{posts.length}</strong>
              <span>Bài viết</span>
            </div>
            <div>
              <strong>{tongLuotThich}</strong>
              <span>Lượt thích</span>
            </div>
            <div>
              <strong>{tongBinhLuan}</strong>
              <span>Bình luận</span>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách bài viết riêng của tài khoản đang xem */}
      <div className="tk-profile-posts-heading">
        <h3>Bài viết của {user.name}</h3>
        <span>{posts.length} bài viết</span>
      </div>

      <NewsFeed
        posts={posts}
        onLike={onLike}
        onLikeComment={onLikeComment}
        onSelectAuthor={onSelectAuthor}
        onFocusLocation={onFocusLocation}
        emptyTitle={`${user.name} chưa có bài viết nào`}
        emptyDesc={
          isCurrentUser
            ? 'Nhấn "Đăng bài mới" ở góc trên để chia sẻ khoảnh khắc đầu tiên của bạn nhé!'
            : 'Khi thành viên này đăng bài, bài viết sẽ xuất hiện tại đây.'
        }
      />
    </section>
  );
}

export default ProfileView;
