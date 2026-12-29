import { Search, X } from 'lucide-react';
import { currentUser } from '../data/users';
import trikunLogo from '../assets/trikun-logo.svg';

// Thanh đầu trang: Logo Trikun (về Bảng tin) - Ô tìm kiếm trực tiếp - Thẻ tài khoản đang chọn
function Header({
  activeUser = currentUser,
  tuKhoa,
  onDoiTuKhoa,
  scrollProgress,
  onGoHome,
  onOpenMyProfile,
}) {
  return (
    <header className="tk-header">
      {/* Thanh tiến trình cuộn trang ở mép dưới Header */}
      <div
        className="tk-scroll-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      <div className="tk-header-inner">
        {/* Logo thương hiệu Trikun: bấm để về Bảng tin chung */}
        <button
          type="button"
          className="tk-brand"
          onClick={onGoHome}
          title="Về Bảng tin Trikun Social"
        >
          <img
            src={trikunLogo}
            alt="Logo Trikun"
            className="tk-logo-svg"
            width="44"
            height="44"
          />
          <div className="tk-brand-copy">
            <span className="tk-brand-name">TRIKUN</span>
            <span className="tk-brand-sub">SOCIAL</span>
          </div>
        </button>

        {/* Ô tìm kiếm bài viết theo từ khóa */}
        <div className="tk-search-box">
          <Search size={18} className="tk-search-icon" />
          <input
            type="text"
            value={tuKhoa}
            onChange={(e) => onDoiTuKhoa(e.target.value)}
            placeholder="Tìm bài viết, địa điểm hoặc tên bạn bè..."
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

        {/* Thẻ tài khoản đang chọn: bấm để mở trang cá nhân */}
        <div className="tk-header-user">
          <button
            type="button"
            className="tk-user-chip"
            onClick={onOpenMyProfile}
            title={`Mở trang cá nhân của ${activeUser.name}`}
          >
            <img src={activeUser.avatar} alt={activeUser.name} />
            <div className="tk-user-chip-text">
              <strong>{activeUser.name}</strong>
              <span>{activeUser.role}</span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
