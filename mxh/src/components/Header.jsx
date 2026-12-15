import { Search, X } from 'lucide-react';
import { currentUser } from '../data/posts';
import trikunLogo from '../assets/trikun-logo.svg';

// Thanh đầu trang: Logo Trikun - Ô tìm kiếm trực tiếp - Thẻ sinh viên
function Header({ tuKhoa, onDoiTuKhoa, scrollProgress }) {
  return (
    <header className="tk-header">
      {/* Thanh tiến trình cuộn trang ở mép dưới Header */}
      <div
        className="tk-scroll-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      <div className="tk-header-inner">
        {/* Logo thương hiệu Trikun */}
        <a href="#top" className="tk-brand" title="Về đầu trang Trikun Social">
          <img
            src={trikunLogo}
            alt="Logo Trikun"
            className="tk-logo-svg"
            width="46"
            height="46"
          />
          <div className="tk-brand-copy">
            <span className="tk-brand-name">TRIKUN</span>
            <span className="tk-brand-sub">SOCIAL</span>
          </div>
        </a>

        {/* Ô tìm kiếm bài viết theo từ khóa */}
        <div className="tk-search-box">
          <Search size={18} className="tk-search-icon" />
          <input
            type="text"
            value={tuKhoa}
            onChange={(e) => onDoiTuKhoa(e.target.value)}
            placeholder="Tìm bài viết hoặc tên bạn bè trên Trikun..."
            aria-label="Tìm kiếm bài viết"
          />
          {tuKhoa && (
            <button
              type="button"
              className="tk-search-clear"
              onClick={() => onDoiTuKhoa('')}
              aria-label="Xóa từ khóa"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Thẻ hồ sơ sinh viên */}
        <div className="tk-header-user">
          <div className="tk-user-chip">
            <img src={currentUser.avatar} alt={currentUser.name} />
            <div className="tk-user-chip-text">
              <strong>{currentUser.name}</strong>
              <span>{currentUser.role}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
