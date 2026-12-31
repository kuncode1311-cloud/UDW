import { Link } from 'react-router-dom';
import {
  Compass,
  Database,
  HelpCircle,
  MapPin,
  PenSquare,
  RefreshCw,
} from 'lucide-react';

// Trang Trợ giúp (/help — Bài tập nâng cao A & D của Buổi 10)
export default function HelpPage() {
  return (
    <section className="tk-page-stack" aria-label="Hướng dẫn sử dụng Trikun Social">
      <div className="tk-page-hero-bar">
        <div>
          <h2>Trung tâm trợ giúp</h2>
          <p>Hướng dẫn thao tác nhanh các tính năng chính trên Trikun Social 5.0.</p>
        </div>
        <Link to="/" className="tk-back-feed-btn">
          <Compass size={15} />
          <span>Về trang chủ</span>
        </Link>
      </div>

      <div className="tk-help-grid">
        <div className="tk-info-card tk-help-card">
          <span className="tk-help-icon is-blue">
            <PenSquare size={18} />
          </span>
          <h3>1. Đăng &amp; sửa bài viết</h3>
          <p>
            Vào <Link to="/create">Đăng bài (/create)</Link> để viết bài, chọn
            nhiều ảnh 1-click hoặc kéo-thả từ máy. Mỗi bài đều có menu{' '}
            <strong>...</strong> để Ghim, Chỉnh sửa, Sao chép hoặc Xóa.
          </p>
        </div>

        <div className="tk-info-card tk-help-card">
          <span className="tk-help-icon is-amber">
            <MapPin size={18} />
          </span>
          <h3>2. Chọn vị trí &amp; Check-in</h3>
          <p>
            Vào <Link to="/map">Bản đồ (/map)</Link> để tìm địa điểm Việt Nam,
            bấm nút GPS hoặc click trực tiếp. Khi bấm{' '}
            <strong>Dùng vị trí này đăng bài</strong>, tọa độ sẽ tự chuyển sang{' '}
            <code>/create</code>.
          </p>
        </div>

        <div className="tk-info-card tk-help-card">
          <span className="tk-help-icon is-green">
            <RefreshCw size={18} />
          </span>
          <h3>3. Chuyển trang không mất State</h3>
          <p>
            Nhờ kiến trúc <strong>SPA + React Router</strong>, toàn bộ dữ liệu
            bài viết và lượt thích nằm ở <code>App.jsx</code> nên khi chuyển qua
            lại giữa các trang, mọi thao tác Like/lọc đều được giữ nguyên.
          </p>
        </div>

        <div className="tk-info-card tk-help-card">
          <span className="tk-help-icon is-rose">
            <Database size={18} />
          </span>
          <h3>4. Vì sao F5 trang dễ mất bài nếu chưa có Database?</h3>
          <p>
            State React chỉ nằm trong <strong>RAM trình duyệt</strong> và API
            JSONPlaceholder chỉ giả lập POST (không lưu thật). Nếu nhấn F5, RAM
            sẽ xóa sạch — vì vậy Trikun Social đang lưu tạm bài cục bộ vào{' '}
            <code>localStorage</code> để tránh mất bài khi tải lại.
          </p>
        </div>
      </div>

      <div className="tk-info-card tk-help-footer-note">
        <HelpCircle size={16} className="tk-icon-accent-blue" />
        <span>
          Cần xem thông tin tác giả và lộ trình môn học? Ghé trang{' '}
          <Link to="/about">Giới thiệu nhà phát triển (/about)</Link>.
        </span>
      </div>
    </section>
  );
}
