import { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageSquarePlus,
  Send,
} from 'lucide-react';
import MapView from './map/MapView';

// Chân trang: thương hiệu Trikun, bản đồ Mapbox vị trí lớp học và form Góp ý nhanh (Buổi 6 & 9)
function Footer() {
  const [moGopY, setMoGopY] = useState(false);
  const [moBanDoFooter, setMoBanDoFooter] = useState(false);
  const [noiDungGopY, setNoiDungGopY] = useState('');
  const [loiGopY, setLoiGopY] = useState('');
  const [daGui, setDaGui] = useState(false);

  function handleSubmitFeedback(e) {
    e.preventDefault();
    if (!noiDungGopY.trim()) {
      setLoiGopY('Vui lòng nhập nội dung góp ý trước khi gửi.');
      return;
    }

    setLoiGopY('');
    setNoiDungGopY('');
    setDaGui(true);
  }

  return (
    <footer className="tk-footer">
      <p className="tk-footer-copy">
        © 2026 <strong>Trikun Social</strong> • <strong>Lê Minh Trí</strong> —
        MSSV: <strong>501240045</strong>
      </p>

      {/* Cụm nút hành động gọn gàng: Bản đồ Mapbox & Form Góp ý */}
      <div className="tk-footer-actions">
        <button
          type="button"
          className={`tk-footer-map-toggle ${moBanDoFooter ? 'is-active' : ''}`}
          onClick={() => setMoBanDoFooter((v) => !v)}
        >
          <MapPin size={14} />
          <span>{moBanDoFooter ? 'Ẩn bản đồ' : 'Vị trí Mapbox'}</span>
        </button>

        <button
          type="button"
          className="tk-footer-feedback-toggle"
          onClick={() => {
            setMoGopY((v) => !v);
            setDaGui(false);
            setLoiGopY('');
          }}
        >
          <MessageSquarePlus size={14} />
          <span>{moGopY ? 'Đóng góp ý' : 'Gửi góp ý'}</span>
        </button>
      </div>

      {/* Bản đồ Mapbox thu gọn ở Footer (render có điều kiện để tiết kiệm tải bản đồ) */}
      {moBanDoFooter && (
        <div className="tk-footer-map-wrap">
          <p className="tk-footer-map-label">
            <MapPin size={12} />
            <span>TP. Hồ Chí Minh · Mapbox GL JS</span>
          </p>
          <MapView
            zoom={12}
            showGeocoder={false}
            interactive={false}
            compact
            ariaLabel="Bản đồ vị trí Trikun Social ở chân trang"
          />
        </div>
      )}

      {/* Form góp ý hiển thị có điều kiện */}
      {moGopY && (
        <form className="tk-footer-form" onSubmit={handleSubmitFeedback}>
          <input
            type="text"
            value={noiDungGopY}
            onChange={(e) => {
              setNoiDungGopY(e.target.value);
              if (loiGopY) setLoiGopY('');
              if (daGui) setDaGui(false);
            }}
            placeholder="Nhập góp ý cải thiện giao diện..."
            aria-label="Nội dung góp ý"
          />
          <button type="submit" className="tk-footer-send-btn">
            <Send size={13} />
            <span>Gửi</span>
          </button>
        </form>
      )}

      {loiGopY && <p className="tk-footer-msg is-error">{loiGopY}</p>}
      {daGui && (
        <p className="tk-footer-msg is-success">
          <CheckCircle2 size={14} />
          <span>Cảm ơn bạn đã gửi góp ý cho Trikun Social!</span>
        </p>
      )}
    </footer>
  );
}

export default Footer;
