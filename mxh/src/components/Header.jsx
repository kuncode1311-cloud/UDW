import { Search, X } from 'lucide-react';
import { currentUser } from '../data/posts';

// Biểu trưng SVG 3D thiết kế riêng cho thương hiệu Trikun
function TrikunEmblem() {
  return (
    <svg
      className="tk-logo-svg"
      viewBox="0 0 56 56"
      width="46"
      height="46"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tkShieldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="48%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="tkGoldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff38a" />
          <stop offset="55%" stopColor="#ffd43b" />
          <stop offset="100%" stopColor="#ff9f1c" />
        </linearGradient>
        <linearGradient id="tkShine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Khối khiên bo tròn viền trắng nổi 3D */}
      <rect
        x="3"
        y="3"
        width="50"
        height="50"
        rx="16"
        fill="url(#tkShieldGrad)"
        stroke="#ffffff"
        strokeWidth="3.2"
      />
      {/* Lớp bóng phản chiếu phía trên */}
      <rect x="6" y="5.5" width="44" height="22" rx="12" fill="url(#tkShine)" />

      {/* Chữ T cách điệu ánh vàng kim nổi khối */}
      <path
        d="M15.5 17.5h25c1.5 0 2.5 1.1 2.5 2.5v2.6c0 1.4-1 2.4-2.5 2.4h-8.5v16c0 1.5-1.1 2.6-2.6 2.6h-2.8c-1.5 0-2.6-1.1-2.6-2.6V25h-8.5c-1.5 0-2.5-1-2.5-2.4V20c0-1.4 1-2.5 2.5-2.5z"
        fill="#0b2e59"
        opacity="0.35"
        transform="translate(0 2.4)"
      />
      <path
        d="M15.5 17.5h25c1.5 0 2.5 1.1 2.5 2.5v2.6c0 1.4-1 2.4-2.5 2.4h-8.5v16c0 1.5-1.1 2.6-2.6 2.6h-2.8c-1.5 0-2.6-1.1-2.6-2.6V25h-8.5c-1.5 0-2.5-1-2.5-2.4V20c0-1.4 1-2.5 2.5-2.5z"
        fill="url(#tkGoldGrad)"
      />

      {/* Ngôi sao điểm nhấn góc trên phải */}
      <path
        d="M42.5 11.5l1.2 2.7 2.8 1.1-2.8 1.1-1.2 2.7-1.1-2.7-2.8-1.1 2.8-1.1 1.1-2.7z"
        fill="#ffffff"
      />
    </svg>
  );
}

// Thanh đầu trang phong cách xanh dương đậm nổi khối lấy cảm hứng từ MOS
function Header({ tuKhoa, onDoiTuKhoa, scrollProgress }) {
  return (
    <header className="tk-header">
      {/* Thanh tiến trình cuộn trang ánh vàng kim ở mép trên */}
      <div
        className="tk-scroll-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      <div className="tk-header-inner">
        {/* Logo thương hiệu Trikun nổi bật */}
        <a href="#top" className="tk-brand" title="Về đầu trang Trikun Social">
          <TrikunEmblem />
          <div className="tk-brand-copy">
            <span className="tk-brand-name">TRIKUN</span>
            <span className="tk-brand-sub">SOCIAL</span>
          </div>
        </a>

        {/* Ô tìm kiếm trực tiếp nổi bật trên nền thanh đầu trang */}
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

        {/* Thẻ hồ sơ sinh viên nổi khối viền trắng chuẩn MOS */}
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
