import { useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Send } from 'lucide-react';

// Chân trang: thương hiệu Trikun, thông tin sinh viên và form Góp ý nhanh (Buổi 6)
function Footer() {
  const [moGopY, setMoGopY] = useState(false);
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

      {/* Nút ẩn/hiện hộp góp ý */}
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
        <span>{moGopY ? 'Đóng góp ý' : 'Gửi góp ý cho Trikun'}</span>
      </button>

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
