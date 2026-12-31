import { NavLink } from 'react-router-dom';
import {
  HelpCircle,
  Home,
  Info,
  Map as MapIcon,
  PenSquare,
  User,
} from 'lucide-react';

// Danh sách các tuyến đường chính của Trikun Social (Buổi 10: React Router & SPA)
const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', icon: Home, end: true },
  { to: '/create', label: 'Đăng bài', icon: PenSquare },
  { to: '/map', label: 'Bản đồ', icon: MapIcon },
  { to: '/profile', label: 'Hồ sơ', icon: User },
  { to: '/about', label: 'Giới thiệu', icon: Info },
  { to: '/help', label: 'Trợ giúp', icon: HelpCircle },
];

// Thanh điều hướng SPA dùng NavLink — tự nhận biết trang đang mở (isActive)
// Thuộc tính end={true} ở "/" giúp Trang chủ không bị sáng nhầm khi mở /map hoặc /create
export default function Navigation({ hasSelectedLocation = false }) {
  return (
    <nav className="tk-spa-nav" aria-label="Điều hướng chính">
      <div className="tk-spa-nav-inner">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={Boolean(end)}
            className={({ isActive }) =>
              `tk-spa-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={16} />
            <span>{label}</span>
            {to === '/map' && hasSelectedLocation && (
              <span
                className="tk-nav-dot"
                title="Đang có vị trí được chọn trên bản đồ"
              />
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
