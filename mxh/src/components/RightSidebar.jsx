import { Sparkles, Users } from 'lucide-react';
import { onlineContacts } from '../data/posts';

// Cột bên phải: Thẻ giới thiệu Trikun Social & danh sách bạn bè trực tuyến
function RightSidebar() {
  const soNguoiOnline = onlineContacts.filter((c) => c.online).length;

  return (
    <aside className="tk-sidebar-right">
      <div className="tk-info-card tk-community-card">
        <div className="tk-card-badge">
          <Sparkles size={14} />
          <span>Cộng đồng sinh viên</span>
        </div>

        <div className="tk-community-banner">
          <img src="./images/chibi-community.jpg" alt="Cộng đồng Trikun Social" />
          <div className="tk-community-overlay">
            <strong>Trikun Social</strong>
            <span>Chia sẻ khoảnh khắc &amp; kết nối lớp học</span>
          </div>
        </div>
      </div>

      <div className="tk-info-card">
        <div className="tk-contacts-head">
          <h3 className="tk-card-heading">
            <Users size={15} />
            <span>Bạn bè lớp học</span>
          </h3>
          <span className="tk-online-pill">{soNguoiOnline} online</span>
        </div>

        <div className="tk-contacts-list">
          {onlineContacts.map((banBe) => (
            <div key={banBe.id} className="tk-contact-row">
              <div className="tk-avatar-status">
                <img src={banBe.avatar} alt={banBe.name} />
                {banBe.online && <span className="tk-pulse-dot" />}
              </div>
              <div className="tk-contact-info">
                <strong>{banBe.name}</strong>
                <span>{banBe.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default RightSidebar;
