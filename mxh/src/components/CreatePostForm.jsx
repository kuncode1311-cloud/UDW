import { useEffect, useState } from 'react';
import {
  Globe,
  ImagePlus,
  Loader2,
  Send,
  Smile,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { currentUser, POST_TOPICS, samplePhotoPresets } from '../data/posts';

// Danh sách cảm xúc gợi ý nhanh dạng thẻ bấm đẹp mắt
const CAM_XUC_GOI_Y = [
  { id: 'hao-hung', emoji: '🚀', label: 'Hào hứng', text: 'đang cảm thấy hào hứng 🚀' },
  { id: 'hoc-bai', emoji: '📚', label: 'Chăm chỉ', text: 'đang chăm chỉ học bài 📚' },
  { id: 'sang-tao', emoji: '✨', label: 'Sáng tạo', text: 'đang cảm thấy sáng tạo ✨' },
  { id: 'vui-ve', emoji: '😄', label: 'Vui vẻ', text: 'đang rất vui vẻ 😄' },
  { id: 'tam-dac', emoji: '💡', label: 'Tâm đắc', text: 'đang rất tâm đắc 💡' },
];

// Form tạo bài viết dạng Popup Modal kiểu Facebook (Buổi 6, 7 & 8: Validation + async POST)
function CreatePostForm({
  onAddPost,
  onClose,
  sending = false,
  sendError = '',
}) {
  const [author, setAuthor] = useState(currentUser.name);
  const [topic, setTopic] = useState(POST_TOPICS[0]);
  const [privacy, setPrivacy] = useState('public');
  const [feeling, setFeeling] = useState('');
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [error, setError] = useState('');

  // Đóng popup khi bấm phím Esc (không đóng khi đang gửi POST) và khóa cuộn nền phía sau
  useEffect(() => {
    function khiNhanPhim(e) {
      if (e.key === 'Escape' && onClose && !sending) {
        onClose();
      }
    }

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', khiNhanPhim);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', khiNhanPhim);
    };
  }, [onClose, sending]);

  // Xử lý gửi form đăng bài (async — Buổi 8 Bài 3 & Nâng cao B)
  async function handleSubmit(e) {
    e.preventDefault();
    if (sending) return;

    const cleanAuthor = author.trim();
    const cleanContent = content.trim();

    // Kiểm tra hợp lệ (Validation — Buổi 6)
    if (!cleanAuthor) {
      setError('Vui lòng nhập tên người đăng bài.');
      return;
    }

    if (!cleanContent) {
      setError('Nội dung bài viết không được để trống.');
      return;
    }

    if (cleanContent.length < 5) {
      setError('Nội dung bài viết cần ít nhất 5 ký tự.');
      return;
    }

    setError('');

    // Lấy giờ hiện tại dạng HH:MM
    const now = new Date();
    const gio = String(now.getHours()).padStart(2, '0');
    const phut = String(now.getMinutes()).padStart(2, '0');

    // Gọi callback async; nếu POST lỗi thì giữ nguyên nội dung Form để người dùng thử lại
    const isSuccess = await onAddPost({
      author: cleanAuthor,
      avatar: currentUser.avatar,
      topic,
      badge: 'Thành viên mới đăng',
      time: `${gio}:${phut}`,
      privacy,
      feeling,
      content: cleanContent,
      images: selectedImage ? [selectedImage] : [],
    });

    // Chỉ xóa trắng form và đóng popup sau khi gửi POST thành công (Bài nâng cao B)
    if (isSuccess !== false) {
      setContent('');
      setFeeling('');
      setSelectedImage('');
      setError('');
      if (onClose) onClose();
    }
  }

  const doDaiNoiDung = content.trim().length;

  return (
    <div
      className="tk-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tk-create-post-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose && !sending) onClose();
      }}
    >
      <form
        className="tk-modal-dialog"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* Tiêu đề popup chuẩn Facebook: căn giữa + nút đóng bên phải */}
        <div className="tk-modal-header">
          <h3 id="tk-create-post-title">Tạo bài viết</h3>
          {onClose && (
            <button
              type="button"
              className="tk-modal-close"
              onClick={onClose}
              disabled={sending}
              aria-label="Đóng biểu mẫu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nội dung cuộn gọn bên trong modal */}
        <div className="tk-modal-body">
          {/* Thông tin người đăng + quyền riêng tư + cảm xúc đang chọn */}
          <div className="tk-modal-user-row">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="tk-modal-avatar"
            />
            <div className="tk-modal-user-meta">
              <div className="tk-modal-author-line">
                <input
                  id="post-author"
                  type="text"
                  className="tk-modal-author-input"
                  value={author}
                  disabled={sending}
                  onChange={(e) => {
                    setAuthor(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Tên người đăng..."
                  aria-label="Người đăng"
                />
                {feeling && (
                  <span className="tk-modal-feeling-preview">— {feeling}</span>
                )}
              </div>

              <div className="tk-modal-meta-pills">
                <button
                  type="button"
                  className="tk-privacy-toggle"
                  disabled={sending}
                  onClick={() =>
                    setPrivacy((prev) =>
                      prev === 'public' ? 'friends' : 'public'
                    )
                  }
                  title="Bấm để đổi đối tượng xem bài"
                >
                  {privacy === 'public' ? (
                    <>
                      <Globe size={12} />
                      <span>Công khai</span>
                    </>
                  ) : (
                    <>
                      <Users size={12} />
                      <span>Bạn bè</span>
                    </>
                  )}
                </button>

                <span className="tk-topic-badge">
                  <Tag size={11} />
                  <span>{topic}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Khung soạn nội dung lớn kiểu Facebook */}
          <div className="tk-modal-editor">
            <textarea
              id="post-content"
              rows={4}
              value={content}
              disabled={sending}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError('');
              }}
              placeholder={`${author.trim() || 'Bạn'} ơi, bạn đang nghĩ gì thế?`}
              autoFocus
            />
            <div className="tk-editor-foot">
              <span className="tk-char-count">{doDaiNoiDung} ký tự</span>
              {doDaiNoiDung > 120 && (
                <span className="tk-long-post-hint">
                  Bài dài · Tự có nút Xem thêm
                </span>
              )}
            </div>
          </div>

          {/* Xem trước ảnh đã chọn (hiển thị có điều kiện bằng &&) */}
          {selectedImage && (
            <div className="tk-modal-photo-preview">
              <img src={selectedImage} alt="Ảnh đính kèm" />
              <button
                type="button"
                className="tk-remove-photo-btn"
                disabled={sending}
                onClick={() => setSelectedImage('')}
                aria-label="Gỡ ảnh"
                title="Gỡ ảnh"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Khối tùy chọn: Chủ đề, Cảm xúc, Ảnh minh họa */}
          <div className="tk-modal-options-box">
            <div className="tk-option-group">
              <span className="tk-photo-label">
                <Tag size={14} />
                Chủ đề
              </span>
              <div className="tk-pill-selector" role="group" aria-label="Chọn chủ đề">
                {POST_TOPICS.map((item) => {
                  const isActive = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={sending}
                      className={`tk-select-pill ${isActive ? 'is-active' : ''}`}
                      onClick={() => setTopic(item)}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="tk-option-group">
              <span className="tk-photo-label">
                <Smile size={14} />
                Cảm xúc
              </span>
              <div className="tk-pill-selector" role="group" aria-label="Chọn cảm xúc">
                {CAM_XUC_GOI_Y.map((item) => {
                  const isActive = feeling === item.text;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={sending}
                      className={`tk-mood-pill ${isActive ? 'is-active' : ''}`}
                      onClick={() => setFeeling(isActive ? '' : item.text)}
                    >
                      <span className="tk-mood-emoji">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="tk-option-group">
              <span className="tk-photo-label">
                <ImagePlus size={14} />
                Ảnh minh họa
              </span>
              <div className="tk-photo-presets">
                {samplePhotoPresets.map((preset) => {
                  const isActive = selectedImage === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      disabled={sending}
                      className={`tk-photo-chip ${isActive ? 'is-active' : ''}`}
                      onClick={() => setSelectedImage(isActive ? '' : preset.url)}
                    >
                      <img src={preset.url} alt={preset.label} />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Trạng thái đang gửi bài viết lên REST API */}
          {sending && (
            <p className="tk-form-status" role="status">
              <Loader2 size={15} className="tk-spin" />
              <span>Đang gửi bài viết...</span>
            </p>
          )}

          {/* Thông báo lỗi Validation hoặc lỗi POST API */}
          {(error || sendError) && (
            <p className="tk-form-error" role="alert">
              ⚠️ {error || sendError}
            </p>
          )}
        </div>

        {/* Chân popup với nút Đăng bài toàn chiều ngang kiểu Facebook */}
        <div className="tk-modal-footer">
          <button
            type="submit"
            className="tk-submit-post-btn is-full"
            disabled={sending}
          >
            {sending ? (
              <>
                <Loader2 size={16} className="tk-spin" />
                <span>Đang gửi bài viết...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Đăng bài viết</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreatePostForm;
