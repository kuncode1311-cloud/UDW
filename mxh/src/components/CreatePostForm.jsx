import { useState } from 'react';
import { ImagePlus, Send, Sparkles, X } from 'lucide-react';
import { currentUser, POST_TOPICS, samplePhotoPresets } from '../data/posts';

// Danh sách cảm xúc gợi ý nhanh khi viết bài
const CAM_XUC_GOI_Y = [
  '',
  'đang cảm thấy hào hứng 🚀',
  'đang chăm chỉ học bài 📚',
  'đang cảm thấy sáng tạo ✨',
  'đang rất vui vẻ 😄',
];

// Form tạo bài viết mới có kiểm tra hợp lệ (Validation) — Buổi 6 & 7
function CreatePostForm({ onAddPost, onClose }) {
  const [author, setAuthor] = useState(currentUser.name);
  const [topic, setTopic] = useState(POST_TOPICS[0]);
  const [feeling, setFeeling] = useState('');
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [error, setError] = useState('');

  // Xử lý gửi form đăng bài
  function handleSubmit(e) {
    e.preventDefault();

    const tenTacGia = author.trim();
    const noiDung = content.trim();

    // Kiểm tra hợp lệ (Validation)
    if (!tenTacGia) {
      setError('Vui lòng nhập tên người đăng bài.');
      return;
    }

    if (!noiDung) {
      setError('Nội dung bài viết không được để trống.');
      return;
    }

    if (noiDung.length < 5) {
      setError('Nội dung bài viết cần ít nhất 5 ký tự.');
      return;
    }

    // Lấy giờ hiện tại dạng HH:MM
    const now = new Date();
    const gio = String(now.getHours()).padStart(2, '0');
    const phut = String(now.getMinutes()).padStart(2, '0');

    // Tạo đối tượng bài viết mới
    const newPost = {
      id: Date.now(),
      author: tenTacGia,
      avatar: currentUser.avatar,
      topic,
      badge: 'Thành viên mới đăng',
      time: `${gio}:${phut}`,
      privacy: 'public',
      feeling,
      content: noiDung,
      images: selectedImage ? [selectedImage] : [],
      likes: 0,
      liked: false,
      userReaction: null,
      comments: [],
    };

    onAddPost(newPost);

    // Xóa trắng form sau khi đăng thành công
    setContent('');
    setFeeling('');
    setSelectedImage('');
    setError('');
    if (onClose) onClose();
  }

  return (
    <form className="tk-post-form" onSubmit={handleSubmit} noValidate>
      <div className="tk-post-form-head">
        <div className="tk-post-form-title">
          <Sparkles size={18} />
          <h3>Tạo bài viết mới</h3>
        </div>
        {onClose && (
          <button
            type="button"
            className="tk-icon-close-btn"
            onClick={onClose}
            aria-label="Đóng biểu mẫu"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Hàng 1: Tên tác giả + Chọn chủ đề */}
      <div className="tk-form-row">
        <div className="tk-form-field">
          <label htmlFor="post-author">Người đăng</label>
          <input
            id="post-author"
            type="text"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (error) setError('');
            }}
            placeholder="Nhập tên của bạn..."
          />
        </div>

        <div className="tk-form-field">
          <label htmlFor="post-topic">Chủ đề</label>
          <select
            id="post-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {POST_TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hàng 2: Chọn cảm xúc tùy chọn */}
      <div className="tk-form-field">
        <label htmlFor="post-feeling">Cảm xúc (tùy chọn)</label>
        <select
          id="post-feeling"
          value={feeling}
          onChange={(e) => setFeeling(e.target.value)}
        >
          <option value="">-- Không chọn cảm xúc --</option>
          {CAM_XUC_GOI_Y.filter(Boolean).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Hàng 3: Nội dung bài viết */}
      <div className="tk-form-field">
        <div className="tk-form-label-line">
          <label htmlFor="post-content">Nội dung bài viết</label>
          <span className="tk-char-count">{content.trim().length} ký tự</span>
        </div>
        <textarea
          id="post-content"
          rows={4}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError('');
          }}
          placeholder="Chia sẻ điều thú vị với lớp Ứng dụng Web... (gợi ý: viết hơn 120 ký tự để thử nút Xem thêm!)"
        />
      </div>

      {/* Chọn ảnh chibi gợi ý nhanh (tùy chọn) */}
      <div className="tk-form-field">
        <span className="tk-photo-label">
          <ImagePlus size={15} />
          Đính kèm ảnh minh họa (tùy chọn)
        </span>
        <div className="tk-photo-presets">
          {samplePhotoPresets.map((preset) => {
            const isActive = selectedImage === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                className={`tk-photo-chip ${isActive ? 'is-active' : ''}`}
                onClick={() =>
                  setSelectedImage(isActive ? '' : preset.url)
                }
              >
                <img src={preset.url} alt={preset.label} />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Thông báo lỗi Validation bằng toán tử && */}
      {error && (
        <p className="tk-form-error" role="alert">
          ⚠️ {error}
        </p>
      )}

      {/* Nút hành động */}
      <div className="tk-form-actions">
        {onClose && (
          <button
            type="button"
            className="tk-secondary-btn"
            onClick={onClose}
          >
            Hủy
          </button>
        )}
        <button type="submit" className="tk-primary-btn">
          <Send size={15} />
          <span>Đăng bài viết</span>
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
