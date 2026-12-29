import { Flame, Heart, Hash, User } from 'lucide-react';
import { currentUser } from '../data/users';
import Footer from './Footer';

// Cột bên trái: Hồ sơ tài khoản đang chọn + Navigator Bài nhiều lượt thích + Top chủ đề + Footer Mapbox
function LeftSidebar({
  activeUser = currentUser,
  tongBaiViet,
  tongLuotThich,
  tongBinhLuan,
  topLikedPosts = [],
  topicStats = [],
  selectedTopic = 'Tất cả',
  activeProfileId = null,
  onOpenMyProfile,
  onSelectTopPost,
  onSelectTopic,
}) {
  const isViewingMe = activeProfileId === activeUser.id;

  return (
    <aside className="tk-sidebar-left">
      <div className="tk-sidebar-stack">
        {/* Thẻ hồ sơ tài khoản đang chọn: bấm vào để mở trang Home riêng */}
        <div className={`tk-profile-card ${isViewingMe ? 'is-active' : ''}`}>
          <div className="tk-profile-cover" />
          <div className="tk-profile-body">
            <button
              type="button"
              className="tk-profile-trigger"
              onClick={onOpenMyProfile}
              title={`Mở trang cá nhân của ${activeUser.name}`}
            >
              <img
                src={activeUser.avatar}
                alt={activeUser.name}
                className="tk-profile-avatar"
              />
              <strong className="tk-profile-name">{activeUser.name}</strong>
              <span className="tk-profile-role">{activeUser.role}</span>
            </button>

            <div className="tk-profile-metrics">
              <div>
                <strong>{tongBaiViet}</strong>
                <span>Bài viết</span>
              </div>
              <div>
                <strong>{tongLuotThich}</strong>
                <span>Cảm xúc</span>
              </div>
              <div>
                <strong>{tongBinhLuan}</strong>
                <span>Bình luận</span>
              </div>
            </div>

            <button
              type="button"
              className={`tk-profile-home-link ${isViewingMe ? 'is-active' : ''}`}
              onClick={onOpenMyProfile}
            >
              <User size={14} />
              <span>{isViewingMe ? 'Đang xem trang cá nhân' : 'Xem trang cá nhân'}</span>
            </button>
          </div>
        </div>

        {/* Navigator 1: Top bài viết nhiều lượt thích nhất */}
        <div className="tk-info-card tk-nav-card">
          <div className="tk-nav-card-head">
            <h3 className="tk-card-heading">
              <Flame size={15} className="tk-icon-accent-warm" />
              <span>Bài viết nổi bật</span>
            </h3>
            <span className="tk-nav-sub-badge">Top Like</span>
          </div>

          <div className="tk-top-posts-list">
            {topLikedPosts.map((post, index) => (
              <button
                key={post.id}
                type="button"
                className="tk-top-post-item"
                onClick={() => onSelectTopPost?.(post)}
                title="Bấm để xem bài viết này"
              >
                <span className={`tk-rank-badge rank-${index + 1}`}>
                  {index + 1}
                </span>
                <div className="tk-top-post-copy">
                  <strong>{post.author}</strong>
                  <p>{post.content.slice(0, 48)}...</p>
                </div>
                <span className="tk-top-post-likes">
                  <Heart size={12} fill="currentColor" />
                  <span>{post.likes}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigator 2: Top chủ đề được đăng nhiều nhất */}
        <div className="tk-info-card tk-nav-card">
          <div className="tk-nav-card-head">
            <h3 className="tk-card-heading">
              <Hash size={15} className="tk-icon-accent-blue" />
              <span>Top chủ đề</span>
            </h3>
            {selectedTopic !== 'Tất cả' && (
              <button
                type="button"
                className="tk-nav-clear-link"
                onClick={() => onSelectTopic?.('Tất cả')}
              >
                Tất cả
              </button>
            )}
          </div>

          <div className="tk-top-topics-list">
            {topicStats.map((item) => {
              const isActive = selectedTopic === item.topic;
              return (
                <button
                  key={item.topic}
                  type="button"
                  className={`tk-top-topic-item ${isActive ? 'is-active' : ''}`}
                  onClick={() =>
                    onSelectTopic?.(isActive ? 'Tất cả' : item.topic)
                  }
                >
                  <div className="tk-top-topic-row">
                    <strong>{item.topic}</strong>
                    <span>{item.count} bài</span>
                  </div>
                  <div className="tk-topic-bar-track">
                    <div
                      className="tk-topic-bar-fill"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Footer />
    </aside>
  );
}

export default LeftSidebar;
