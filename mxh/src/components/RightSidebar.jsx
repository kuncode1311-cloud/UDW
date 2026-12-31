import { Compass, Sparkles, Users } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

// Cột bên phải: Navigator chọn người đăng để chuyển tài khoản & mở trang Home riêng
function RightSidebar({
  users = [],
  postCounts = {},
  activeUserId = '',
  activeProfileId = null,
  onSelectUser,
  onBackToFeed,
}) {
  const soNguoiOnline = users.filter((u) => u.online).length;

  return (
    <aside className="tk-sidebar-right">
      {/* Navigator chính: Chọn tài khoản người đăng để chuyển tài khoản & xem trang Home riêng */}
      <div className="tk-info-card tk-author-nav-card">
        <div className="tk-contacts-head">
          <h3 className="tk-card-heading">
            <Users size={15} className="tk-icon-accent-blue" />
            <span>Chọn người đăng</span>
          </h3>
          <span className="tk-online-pill">{soNguoiOnline} online</span>
        </div>

        {/* Nút quay nhanh về Bảng tin chung */}
        <button
          type="button"
          className={`tk-feed-home-pill ${!activeProfileId ? 'is-active' : ''}`}
          onClick={onBackToFeed}
        >
          <Compass size={15} />
          <span>Tất cả bảng tin</span>
        </button>

        {/* Danh sách các tài khoản có thể bấm chọn */}
        <div className="tk-contacts-list" role="navigation" aria-label="Chọn hồ sơ người đăng">
          {users.map((member) => {
            const isActive = activeProfileId === member.id;
            const isCurrentAccount = activeUserId === member.id;
            const count = postCounts[member.name.toLowerCase()] || 0;

            return (
              <button
                key={member.id}
                type="button"
                className={`tk-contact-row is-selectable ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectUser?.(member.id)}
              >
                <div className="tk-avatar-status">
                  <img src={member.avatar} alt={member.name} />
                  {member.online && <span className="tk-pulse-dot" />}
                </div>
                <div className="tk-contact-info">
                  <strong>
                    {member.name}
                    {isCurrentAccount && <em className="tk-you-tag">Đang dùng</em>}
                  </strong>
                  <span>{member.address}</span>
                </div>
                <span className="tk-author-count-badge">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Thẻ giới thiệu cộng đồng gọn nhẹ */}
      <div className="tk-info-card tk-community-card">
        <div className="tk-card-badge">
          <Sparkles size={13} />
          <span>Cộng đồng sinh viên</span>
        </div>

        <div className="tk-community-banner">
          <img
            src={assetUrl('./images/chibi-community.jpg')}
            alt="Cộng đồng Trikun Social"
          />
          <div className="tk-community-overlay">
            <strong>Trikun Social</strong>
            <span>Kết nối lớp học &amp; bản đồ địa điểm</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default RightSidebar;
