import { useRef, useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import likeIcon from '../assets/reactions/like.svg';
import loveIcon from '../assets/reactions/love.svg';
import careIcon from '../assets/reactions/care.svg';
import hahaIcon from '../assets/reactions/haha.svg';
import wowIcon from '../assets/reactions/wow.svg';
import sadIcon from '../assets/reactions/sad.svg';
import angryIcon from '../assets/reactions/angry.svg';

// Danh sách 7 cảm xúc chuẩn Facebook (ảnh SVG đã tách gọn vào src/assets/reactions/)
const REACTIONS = [
  { id: 'like', label: 'Thích', color: '#0866ff', softBg: '#ebf3ff', icon: likeIcon },
  { id: 'love', label: 'Yêu thích', color: '#f33e58', softBg: '#fff0f3', icon: loveIcon },
  { id: 'care', label: 'Thương thương', color: '#f59e0b', softBg: '#fffbeb', icon: careIcon },
  { id: 'haha', label: 'Haha', color: '#f59e0b', softBg: '#fffbeb', icon: hahaIcon },
  { id: 'wow', label: 'Wow', color: '#f59e0b', softBg: '#fffbeb', icon: wowIcon },
  { id: 'sad', label: 'Buồn', color: '#f59e0b', softBg: '#fffbeb', icon: sadIcon },
  { id: 'angry', label: 'Phẫn nộ', color: '#e9710f', softBg: '#fff3eb', icon: angryIcon },
];

// Hiển thị icon cảm xúc bằng thẻ <img> gọn gàng
export function ReactionIcon({ type, size = 38 }) {
  const camXuc = REACTIONS.find((item) => item.id === type);
  if (!camXuc) return null;

  return (
    <img
      src={camXuc.icon}
      alt={camXuc.label}
      width={size}
      height={size}
      className="fb-react-img"
      draggable="false"
    />
  );
}

// Nút Thích của bài viết: bấm lần 1 để thích, lần 2 để bỏ thích; rê chuột để chọn 7 cảm xúc
function ReactionButton({ currentReaction, liked, likesCount, onReact }) {
  const [moKhay, setMoKhay] = useState(false);
  const [hieuUngNo, setHieuUngNo] = useState(false);
  const timerRef = useRef(null);

  const camXucHienTai = liked
    ? REACTIONS.find((item) => item.id === (currentReaction || 'like'))
    : null;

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

  function bamNutChinh() {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    kichHoatHieuUng();
    // Nếu đang thích thì bỏ thích (toggle), chưa thích thì thích
    onReact(liked ? null : 'like');
  }

  function chonCamXuc(reactionId) {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    kichHoatHieuUng();
    onReact(reactionId);
  }

  return (
    <div
      className="fb-action-slot"
      onMouseEnter={khiReChuotVao}
      onMouseLeave={khiReChuotRa}
    >
      {moKhay && (
        <div className="fb-reaction-dock" role="menu" aria-label="Chọn cảm xúc">
          {REACTIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`fb-react-item anim-${item.id} ${
                camXucHienTai?.id === item.id ? 'is-selected' : ''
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

      <button
        type="button"
        className={`fb-action-btn ${camXucHienTai ? 'is-liked' : ''} ${
          hieuUngNo ? 'is-bursting' : ''
        }`}
        style={
          camXucHienTai
            ? { color: camXucHienTai.color, backgroundColor: camXucHienTai.softBg }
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
        <span>
          {camXucHienTai
            ? camXucHienTai.id === 'like'
              ? 'Đã thích'
              : camXucHienTai.label
            : 'Thích'}
          {typeof likesCount === 'number' ? ` (${likesCount})` : ''}
        </span>
      </button>
    </div>
  );
}

// Nút chọn 7 cảm xúc phiên bản gọn dùng trong từng bình luận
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
    onReact(currentReaction || 'like');
  }

  function chonCamXuc(reactionId) {
    clearTimeout(timerRef.current);
    setMoKhay(false);
    onReact(reactionId);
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
