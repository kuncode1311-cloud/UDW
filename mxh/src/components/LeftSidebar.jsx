import { BookOpen, GraduationCap, Heart, Sparkles } from 'lucide-react';
import { currentUser } from '../data/posts';
import Footer from './Footer';

// Cột bên trái: Thẻ hồ sơ sinh viên & thông tin không gian lớp học (hiển thị tĩnh, không nút giả)
function LeftSidebar({ tongBaiViet, tongLuotThich, tongBinhLuan }) {
  const theThongTin = [
    {
      title: 'Lớp Ứng dụng Web',
      desc: 'Không gian chia sẻ học tập',
      icon: GraduationCap,
      color: '#0866ff',
      bg: '#e8f1ff',
    },
    {
      title: 'Góc Sáng Tạo UI/UX',
      desc: 'Thiết kế giao diện hiện đại',
      icon: Sparkles,
      color: '#6366f1',
      bg: '#eef2ff',
    },
    {
      title: 'Nhật ký Sinh viên',
      desc: 'Khoảnh khắc & kỷ niệm đẹp',
      icon: BookOpen,
      color: '#0891b2',
      bg: '#ecfeff',
    },
    {
      title: 'Kết nối Bạn bè',
      desc: 'Tương tác cảm xúc tích cực',
      icon: Heart,
      color: '#e11d48',
      bg: '#fff1f2',
    },
  ];

  return (
    <aside className="tk-sidebar-left">
      <div className="tk-sidebar-stack">
        {/* Thẻ hồ sơ cá nhân nổi bật */}
        <div className="tk-profile-card">
          <div className="tk-profile-cover" />
          <div className="tk-profile-body">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="tk-profile-avatar"
            />
            <strong className="tk-profile-name">{currentUser.name}</strong>
            <span className="tk-profile-role">{currentUser.role}</span>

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
          </div>
        </div>

        {/* Các chủ đề nổi bật của cộng đồng (thẻ thông tin tĩnh) */}
        <div className="tk-info-card">
          <h3 className="tk-card-heading">Không gian Trikun</h3>
          <div className="tk-topic-list">
            {theThongTin.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="tk-topic-row">
                  <span
                    className="tk-topic-icon"
                    style={{ color: item.color, backgroundColor: item.bg }}
                  >
                    <Icon size={18} />
                  </span>
                  <div className="tk-topic-text">
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </div>
                </div>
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
