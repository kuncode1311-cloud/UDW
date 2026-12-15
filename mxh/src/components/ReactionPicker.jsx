import { useId, useRef, useState } from 'react';
import { ThumbsUp } from 'lucide-react';

// 7 cảm xúc chuẩn Facebook (Thích, Yêu thích, Thương thương, Haha, Wow, Buồn, Phẫn nộ)
const REACTIONS = [
  { id: 'like', label: 'Thích', color: '#0866ff', softBg: '#ebf3ff' },
  { id: 'love', label: 'Yêu thích', color: '#f33e58', softBg: '#fff0f3' },
  { id: 'care', label: 'Thương thương', color: '#f59e0b', softBg: '#fffbeb' },
  { id: 'haha', label: 'Haha', color: '#f59e0b', softBg: '#fffbeb' },
  { id: 'wow', label: 'Wow', color: '#f59e0b', softBg: '#fffbeb' },
  { id: 'sad', label: 'Buồn', color: '#f59e0b', softBg: '#fffbeb' },
  { id: 'angry', label: 'Phẫn nộ', color: '#e9710f', softBg: '#fff3eb' },
];

// Biểu tượng SVG bóng mượt chuẩn phong cách cảm xúc Facebook
export function ReactionIcon({ type, size = 38 }) {
  const uid = useId();

  switch (type) {
    case 'like':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-like`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38a1ff" />
              <stop offset="100%" stopColor="#0866ff" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-like)`} />
          <path
            d="M14.5 18.2V28h-3.2c-.7 0-1.3-.6-1.3-1.3v-7.2c0-.7.6-1.3 1.3-1.3h3.2zm2.2 0l3.7-6.3c.6-1 1.9-1.2 2.7-.4.5.5.7 1.3.5 2l-.9 3.5h5.2c1.4 0 2.4 1.2 2.1 2.6l-1.3 6.2c-.3 1.3-1.4 2.2-2.7 2.2h-8.1c-.7 0-1.2-.5-1.2-1.2v-8.6z"
            fill="#ffffff"
          />
        </svg>
      );

    case 'love':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-love`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b81" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-love)`} />
          <path
            d="M20 29.8c-.4 0-.8-.1-1.1-.4-4.7-3.8-8.9-7.2-8.9-11.5 0-3.1 2.4-5.5 5.4-5.5 1.8 0 3.5.9 4.6 2.3 1.1-1.4 2.8-2.3 4.6-2.3 3 0 5.4 2.4 5.4 5.5 0 4.3-4.2 7.7-8.9 11.5-.3.3-.7.4-1.1.4z"
            fill="#ffffff"
          />
        </svg>
      );

    case 'care':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-care`} cx="50%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffe57f" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-care)`} />
          {/* Lông mày & mắt dịu dàng */}
          <path d="M12 13.8c1.2-1 2.7-1.2 4-.7" stroke="#5c3317" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M28 13.8c-1.2-1-2.7-1.2-4-.7" stroke="#5c3317" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <circle cx="14.5" cy="17" r="2" fill="#3b2314" />
          <circle cx="25.5" cy="17" r="2" fill="#3b2314" />
          <path d="M16.5 21.3c2 1.3 5 1.3 7 0" stroke="#5c3317" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          {/* Trái tim ôm trước ngực */}
          <path
            d="M20 35c-.3 0-.6-.1-.8-.3-3.1-2.4-6-4.7-6-7.6 0-2.1 1.6-3.7 3.6-3.7 1.3 0 2.5.7 3.2 1.7.7-1 1.9-1.7 3.2-1.7 2 0 3.6 1.6 3.6 3.7 0 2.9-2.9 5.2-6 7.6-.2.2-.5.3-.8.3z"
            fill="#f43f5e"
          />
          {/* Hai tay ôm tim */}
          <ellipse cx="12.3" cy="27.2" rx="3.4" ry="2.2" transform="rotate(24 12.3 27.2)" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
          <ellipse cx="27.7" cy="27.2" rx="3.4" ry="2.2" transform="rotate(-24 27.7 27.2)" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
        </svg>
      );

    case 'haha':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-haha`} cx="50%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffe57f" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-haha)`} />
          {/* Mắt cười híp */}
          <path d="M11.5 14.5l4.8 2.2-4.8 2.2" stroke="#3b2314" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M28.5 14.5l-4.8 2.2 4.8 2.2" stroke="#3b2314" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Miệng cười tươi */}
          <path d="M11.5 22h17c0 5.5-3.8 9.2-8.5 9.2S11.5 27.5 11.5 22z" fill="#4a2511" />
          <path d="M15.2 28.4c1.3-1.4 3-2.1 4.8-2.1s3.5.7 4.8 2.1c-1.3 1.7-3 2.7-4.8 2.7s-3.5-1-4.8-2.7z" fill="#fb7185" />
        </svg>
      );

    case 'wow':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-wow`} cx="50%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffe57f" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-wow)`} />
          {/* Lông mày nhướng cao */}
          <path d="M11.5 11.8c1.4-1.5 3.4-1.8 5-1" stroke="#5c3317" strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M28.5 11.8c-1.4-1.5-3.4-1.8-5-1" stroke="#5c3317" strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <ellipse cx="14.5" cy="17.2" rx="2.1" ry="2.7" fill="#3b2314" />
          <ellipse cx="25.5" cy="17.2" rx="2.1" ry="2.7" fill="#3b2314" />
          {/* Miệng chữ O ngạc nhiên */}
          <ellipse cx="20" cy="27.2" rx="4.2" ry="5.6" fill="#4a2511" />
        </svg>
      );

    case 'sad':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-sad`} cx="50%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffe57f" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-sad)`} />
          <path d="M11.5 15.2c1.5-.3 3.2-1 4.5-2.2" stroke="#5c3317" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M28.5 15.2c-1.5-.3-3.2-1-4.5-2.2" stroke="#5c3317" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <circle cx="14.5" cy="19.5" r="2.1" fill="#3b2314" />
          <circle cx="25.5" cy="19.5" r="2.1" fill="#3b2314" />
          {/* Miệng buồn */}
          <path d="M15 28.5c1.6-2 3.3-2.8 5-2.8s3.4.8 5 2.8" stroke="#4a2511" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          {/* Giọt nước mắt xanh */}
          <path d="M28.2 22.2c0 0 2.6 3.1 2.6 4.9a2.6 2.6 0 0 1-5.2 0c0-1.8 2.6-4.9 2.6-4.9z" fill="#38bdf8" />
        </svg>
      );

    case 'angry':
      return (
        <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-angry`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#facc15" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="19" fill={`url(#${uid}-angry)`} />
          {/* Lông mày cau lại */}
          <path d="M11.2 15.2l6.2 2.8" stroke="#3b180b" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M28.8 15.2l-6.2 2.8" stroke="#3b180b" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="14.6" cy="20.4" r="2.1" fill="#2b1208" />
          <circle cx="25.4" cy="20.4" r="2.1" fill="#2b1208" />
          {/* Miệng giận dữ */}
          <path d="M14.5 28.5c2-1.4 9-1.4 11 0" stroke="#2b1208" strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </svg>
      );

    default:
      return null;
  }
}

// Nút Thích có khay 7 cảm xúc bay lên khi rê chuột + hiệu ứng nổ hạt khi bấm
function ReactionButton({ currentReaction, onReact }) {
  const [moKhay, setMoKhay] = useState(false);
  const [hieuUngNo, setHieuUngNo] = useState(false);
  const timerRef = useRef(null);

  const camXucHienTai = REACTIONS.find((item) => item.id === currentReaction);

  function khiReChuotVao() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMoKhay(true), 160);
  }

  function khiReChuotRa() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMoKhay(false), 260);
  }

  function kichHoatHieuUng() {
    setHieuUngNo(false);
    requestAnimationFrame(() => setHieuUngNo(true));
  }

  // Nhấn trực tiếp nút Thích: chưa thích -> Thích; đã có cảm xúc -> hủy cảm xúc
  function bamNutChinh() {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    if (!currentReaction) {
      kichHoatHieuUng();
      onReact('like');
    } else {
      onReact(null);
    }
  }

  // Chọn 1 trong 7 cảm xúc từ khay nổi
  function chonCamXuc(reactionId) {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    if (currentReaction === reactionId) {
      onReact(null);
    } else {
      kichHoatHieuUng();
      onReact(reactionId);
    }
  }

  return (
    <div
      className="fb-action-slot"
      onMouseEnter={khiReChuotVao}
      onMouseLeave={khiReChuotRa}
    >
      {/* Khay 7 cảm xúc nổi kiểu Facebook */}
      {moKhay && (
        <div className="fb-reaction-dock" role="menu" aria-label="Chọn cảm xúc">
          {REACTIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`fb-react-item anim-${item.id} ${
                currentReaction === item.id ? 'is-selected' : ''
              }`}
              style={{ '--delay': `${idx * 32}ms` }}
              onClick={() => chonCamXuc(item.id)}
              aria-label={item.label}
            >
              <span className="fb-react-tooltip">{item.label}</span>
              <span className="fb-react-icon-wrap">
                <ReactionIcon type={item.id} size={40} />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Nút tương tác chính */}
      <button
        type="button"
        className={`fb-action-btn ${camXucHienTai ? 'is-liked' : ''} ${
          hieuUngNo ? 'is-bursting' : ''
        }`}
        style={
          camXucHienTai
            ? {
                color: camXucHienTai.color,
                backgroundColor: camXucHienTai.softBg,
              }
            : undefined
        }
        onClick={bamNutChinh}
        onAnimationEnd={() => setHieuUngNo(false)}
      >
        <span className="fb-btn-icon-box">
          {camXucHienTai ? (
            <ReactionIcon type={camXucHienTai.id} size={20} />
          ) : (
            <ThumbsUp size={18} strokeWidth={1.9} />
          )}
          {hieuUngNo && <span className="fb-burst-ring" />}
        </span>
        <span>{camXucHienTai ? camXucHienTai.label : 'Thích'}</span>
      </button>
    </div>
  );
}

// Nút chọn 7 cảm xúc gọn nhẹ dùng ngay trong từng bình luận
export function CommentReactionButton({ currentReaction, onReact }) {
  const [moKhay, setMoKhay] = useState(false);
  const timerRef = useRef(null);

  const camXucHienTai = REACTIONS.find((item) => item.id === currentReaction);

  function khiReVao() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMoKhay(true), 160);
  }

  function khiReRa() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMoKhay(false), 240);
  }

  function bamNhanh() {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    onReact(currentReaction ? null : 'like');
  }

  function chonCamXuc(reactionId) {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    onReact(currentReaction === reactionId ? null : reactionId);
  }

  return (
    <span
      className="fb-cmt-react-slot"
      onMouseEnter={khiReVao}
      onMouseLeave={khiReRa}
    >
      {moKhay && (
        <div
          className="fb-reaction-dock is-compact"
          role="menu"
          aria-label="Chọn cảm xúc bình luận"
        >
          {REACTIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`fb-react-item anim-${item.id} ${
                currentReaction === item.id ? 'is-selected' : ''
              }`}
              style={{ '--delay': `${idx * 26}ms` }}
              onClick={() => chonCamXuc(item.id)}
              aria-label={item.label}
            >
              <span className="fb-react-tooltip">{item.label}</span>
              <span className="fb-react-icon-wrap">
                <ReactionIcon type={item.id} size={32} />
              </span>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        className={`fb-comment-act-btn ${camXucHienTai ? 'is-liked' : ''}`}
        style={camXucHienTai ? { color: camXucHienTai.color } : undefined}
        onClick={bamNhanh}
      >
        {camXucHienTai ? camXucHienTai.label : 'Thích'}
      </button>
    </span>
  );
}

export default ReactionButton;
