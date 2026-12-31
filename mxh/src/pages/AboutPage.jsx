import { Link } from 'react-router-dom';
import {
  Code2,
  Compass,
  ExternalLink,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { currentUser } from '../data/users';

// Các mốc kiến thức đã tích hợp vào Trikun Social (Buổi 5 -> Buổi 10)
const MILESTONES = [
  {
    buoi: 'Buổi 5–6',
    title: 'Component, Props, State & Form Validation',
    desc: 'Chia nhỏ giao diện thành các component tái sử dụng, kiểm tra hợp lệ biểu mẫu đăng bài và góp ý.',
  },
  {
    buoi: 'Buổi 7',
    title: 'Conditional Rendering, Like & Bộ lọc',
    desc: 'Xem thêm / Thu gọn bài dài, 7 cảm xúc, lọc theo chủ đề, chỉ xem bài đã thích và ẩn/hiện bảng tin.',
  },
  {
    buoi: 'Buổi 8',
    title: 'useEffect & REST API (GET / POST)',
    desc: 'Tải dữ liệu từ JSONPlaceholder kèm AbortController, trạng thái Loading/Error và tải lại không trùng ID.',
  },
  {
    buoi: 'Buổi 9',
    title: 'Tích hợp Mapbox GL JS, Geocoder & GPS',
    desc: 'Bản đồ tương tác TP.HCM, tìm địa điểm tiếng Việt, định vị GPS, phóng to Popup và check-in vào bài đăng.',
  },
  {
    buoi: 'Buổi 10',
    title: 'React Router & SPA (Phiên bản 5.0)',
    desc: 'Điều hướng đa trang không reload (/, /create, /map, /profile, /about, /help) và giữ State tập trung ở App.',
  },
];

const TECH_STACK = [
  'React 19',
  'Vite 8',
  'React Router DOM',
  'Mapbox GL JS',
  'Mapbox Geocoder',
  'Lucide Icons',
  'GitHub Actions CI/CD',
];

// Trang Giới thiệu (/about) — Trang cá nhân về nhà phát triển & tổng quan đồ án Trikun Social
export default function AboutPage({ postsCount = 0 }) {
  return (
    <section className="tk-page-stack" aria-label="Giới thiệu nhà phát triển và ứng dụng">
      {/* Thẻ chân dung nhà phát triển */}
      <div className="tk-dev-card">
        <div className="tk-dev-banner">
          <span className="tk-dev-tag">
            <Sparkles size={13} />
            <span>Nhà phát triển · Trikun Social 5.0</span>
          </span>
        </div>

        <div className="tk-dev-body">
          <div className="tk-dev-header">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="tk-dev-avatar"
            />
            <div className="tk-dev-identity">
              <h2>{currentUser.name}</h2>
              <p className="tk-dev-role">
                {currentUser.role} · Sinh viên môn Ứng dụng Web
              </p>
              <div className="tk-dev-meta-row">
                <span>
                  <GraduationCap size={14} /> Chuyên ngành Công nghệ thông tin
                </span>
                <span>
                  <MapPin size={14} /> TP. Hồ Chí Minh
                </span>
              </div>
            </div>
          </div>

          <p className="tk-dev-bio">
            <strong>Trikun Social</strong> là dự án mạng xã hội mini được mình xây
            dựng xuyên suốt môn <strong>Ứng dụng Web</strong> bằng React theo
            hướng kiến trúc rõ ràng, giao diện thân thiện, hiện đại và dễ mở rộng
            qua từng buổi thực hành.
          </p>

          {/* Công nghệ sử dụng */}
          <div className="tk-dev-section">
            <h3>
              <Code2 size={15} />
              <span>Công nghệ sử dụng</span>
            </h3>
            <div className="tk-tech-pills">
              {TECH_STACK.map((tech) => (
                <span key={tech} className="tk-tech-pill">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Liên kết nhanh */}
          <div className="tk-dev-actions">
            <Link to="/" className="tk-primary-btn">
              <Compass size={15} />
              <span>Khám phá {postsCount} bài viết</span>
            </Link>
            <a
              href="https://github.com/kuncode1311-cloud/mxh"
              target="_blank"
              rel="noreferrer"
              className="tk-back-feed-btn"
            >
              <ExternalLink size={15} />
              <span>Mã nguồn GitHub</span>
            </a>
          </div>
        </div>
      </div>

      {/* Lộ trình nâng cấp đồ án */}
      <div className="tk-info-card tk-about-roadmap">
        <h3 className="tk-card-heading tk-section-title">
          <Layers size={16} className="tk-icon-accent-blue" />
          <span>Hành trình xây dựng Trikun Social (4.1 → 5.0)</span>
        </h3>

        <div className="tk-milestone-list">
          {MILESTONES.map((item) => (
            <div key={item.buoi} className="tk-milestone-item">
              <span className="tk-milestone-badge">{item.buoi}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
