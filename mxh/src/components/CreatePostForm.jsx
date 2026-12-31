import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Cpu,
  Globe,
  ImagePlus,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircleHeart,
  Send,
  Smile,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { currentUser, POST_TOPICS, samplePhotoPresets } from '../data/posts';
import { findUserByName, USERS } from '../data/users';
import { formatCoords } from '../utils/postHelpers';
import { reverseGeocode } from '../utils/mapHelpers';
import MapView from './map/MapView';
import CustomSelect from './ui/CustomSelect';

// Cấu hình icon & màu cho từng chủ đề trong Select-Option
const TOPIC_VISUALS = {
  'Học tập': { icon: BookOpen, color: '#0d66d0', bg: '#e8f1ff' },
  'Công nghệ': { icon: Cpu, color: '#6366f1', bg: '#eef2ff' },
  'Chia sẻ': { icon: MessageCircleHeart, color: '#e11d48', bg: '#fff1f2' },
  'Sự kiện': { icon: CalendarDays, color: '#d97706', bg: '#fef3c7' },
};

// Danh sách cảm xúc cho Select-Option kèm emoji
const CAM_XUC_OPTIONS = [
  { value: '', label: 'Không chọn cảm xúc', icon: Smile, color: '#64748b', bg: '#f1f5f9' },
  { value: 'đang cảm thấy hào hứng 🚀', label: 'Hào hứng', emoji: '🚀' },
  { value: 'đang chăm chỉ học bài 📚', label: 'Chăm chỉ', emoji: '📚' },
  { value: 'đang cảm thấy sáng tạo ✨', label: 'Sáng tạo', emoji: '✨' },
  { value: 'đang rất vui vẻ 😄', label: 'Vui vẻ', emoji: '😄' },
  { value: 'đang rất tâm đắc 💡', label: 'Tâm đắc', emoji: '💡' },
];

// Form tạo / chỉnh sửa bài viết (hỗ trợ cả dạng Popup Modal lẫn dạng Inline trên trang /create)
function CreatePostForm({
  onAddPost,
  onUpdatePost,
  editingPost = null,
  onClose,
  inline = false,
  sending = false,
  sendError = '',
  initialLocation = null,
  defaultUser = null,
}) {
  const isEditing = Boolean(editingPost);
  const initialUser =
    (editingPost && findUserByName(editingPost.author)) ||
    defaultUser ||
    currentUser;

  const [selectedUser, setSelectedUser] = useState(initialUser);
  const [author, setAuthor] = useState(editingPost?.author || initialUser.name);
  const [topic, setTopic] = useState(editingPost?.topic || POST_TOPICS[0]);
  const [privacy, setPrivacy] = useState(editingPost?.privacy || 'public');
  const [feeling, setFeeling] = useState(editingPost?.feeling || '');
  const [content, setContent] = useState(editingPost?.content || '');
  const [selectedImages, setSelectedImages] = useState(
    editingPost?.images ? [...editingPost.images] : []
  );
  const [location, setLocation] = useState(
    editingPost ? editingPost.location || null : initialLocation
  );
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [locating, setLocating] = useState(false);
  const [isDraggingImg, setIsDraggingImg] = useState(false);
  const [error, setError] = useState('');

  // Lấy tọa độ GPS hiện tại của trình duyệt và đổi sang tên địa điểm tiếng Việt
  function handleGetCurrentLocation() {
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ định vị GPS.');
      return;
    }

    setLocating(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lng = pos.coords.longitude;
        const lat = pos.coords.latitude;
        const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || '';

        setLocation({ lng, lat, placeName: 'Đang xác định tên địa điểm...' });

        try {
          const placeName = token ? await reverseGeocode(lng, lat, token) : '';
          setLocation({
            lng,
            lat,
            placeName: placeName || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          });
        } catch {
          setLocation({
            lng,
            lat,
            placeName: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          });
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError('Không lấy được vị trí hiện tại. Hãy cho phép quyền vị trí trên trình duyệt.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // Xử lý thêm nhiều ảnh từ file (chọn file hoặc kéo-thả)
  function addImageFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    files.slice(0, 6).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelectedImages((prev) =>
            prev.includes(reader.result) ? prev : [...prev, reader.result]
          );
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function handleUploadFiles(e) {
    addImageFiles(e.target.files);
    e.target.value = '';
  }

  // Bật / tắt chọn nhanh 1 ảnh mẫu chỉ với 1 lần click
  function handleTogglePresetImage(url) {
    setSelectedImages((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]
    );
  }

  // Chuẩn bị dữ liệu cho 2 Custom Select (Người đăng, Chủ đề & Cảm xúc)
  const userOptions = USERS.map((member) => ({
    value: member.id,
    label: member.name,
    subLabel: member.role,
    avatar: member.avatar,
  }));

  const topicOptions = POST_TOPICS.map((item) => ({
    value: item,
    label: item,
    ...(TOPIC_VISUALS[item] || { icon: Tag, color: '#0d66d0', bg: '#e8f1ff' }),
  }));

  // Đóng popup khi bấm phím Esc & khóa cuộn nền (chỉ áp dụng khi mở dạng Popup Modal)
  useEffect(() => {
    if (inline) return undefined;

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
  }, [inline, onClose, sending]);

  // Xử lý gửi form đăng bài (async — Buổi 8 Bài 3 & Nâng cao B + Buổi 9 location)
  async function handleSubmit(e) {
    e.preventDefault();
    if (sending) return;

    const cleanAuthor = author.trim();
    const cleanContent = content.trim();

    // Kiểm tra hợp lệ (Validation — Buổi 6)
    if (!cleanAuthor) {
      setError('Vui lòng chọn người đăng bài.');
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

    const now = new Date();
    const gio = String(now.getHours()).padStart(2, '0');
    const phut = String(now.getMinutes()).padStart(2, '0');

    // Chế độ chỉnh sửa bài viết hiện có
    if (isEditing && onUpdatePost) {
      onUpdatePost(editingPost.id, {
        author: cleanAuthor,
        avatar: selectedUser.avatar,
        topic,
        privacy,
        feeling,
        location: location || null,
        content: cleanContent,
        images: selectedImages,
      });
      if (onClose) onClose();
      return;
    }

    const isSuccess = await onAddPost({
      author: cleanAuthor,
      avatar: selectedUser.avatar,
      topic,
      badge: selectedUser.role || 'Thành viên mới đăng',
      time: `${gio}:${phut}`,
      privacy,
      feeling,
      location: location || null,
      content: cleanContent,
      images: selectedImages,
    });

    if (isSuccess !== false) {
      setContent('');
      setFeeling('');
      setSelectedImages([]);
      setLocation(null);
      setShowMapPicker(false);
      setError('');
      if (onClose) onClose();
    }
  }

  const doDaiNoiDung = content.trim().length;

  const formContent = (
    <form
      className={inline ? 'tk-inline-post-form' : 'tk-modal-dialog'}
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Tiêu đề */}
      <div className="tk-modal-header">
        <h3 id="tk-create-post-title">
          {isEditing ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}
        </h3>
        {!inline && onClose && (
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

        {/* Nội dung form gọn gàng */}
        <div className="tk-modal-body">
          {/* Hàng chọn người đăng (Custom Select có Avatar + Vai trò) + Quyền riêng tư */}
          <div className="tk-modal-top-author">
            <div className="tk-author-select-col">
              <CustomSelect
                options={userOptions}
                value={selectedUser.id}
                disabled={sending}
                ariaLabel="Chọn tài khoản người đăng"
                onChange={(userId) => {
                  const found = USERS.find((u) => u.id === userId);
                  if (found) {
                    setSelectedUser(found);
                    setAuthor(found.name);
                    if (error) setError('');
                  }
                }}
              />
            </div>

            <button
              type="button"
              className="tk-privacy-toggle is-tall"
              disabled={sending}
              onClick={() =>
                setPrivacy((prev) => (prev === 'public' ? 'friends' : 'public'))
              }
              title="Bấm để đổi đối tượng xem bài"
            >
              {privacy === 'public' ? (
                <>
                  <Globe size={14} />
                  <span>Công khai</span>
                </>
              ) : (
                <>
                  <Users size={14} />
                  <span>Bạn bè</span>
                </>
              )}
            </button>
          </div>

          {/* Khung soạn nội dung bài viết */}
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
              placeholder={`${selectedUser.name} ơi, bạn đang nghĩ gì thế?`}
              autoFocus
            />
            <div className="tk-editor-foot">
              <span className="tk-char-count">{doDaiNoiDung} ký tự</span>
              {feeling && (
                <span className="tk-long-post-hint">{feeling}</span>
              )}
              {!feeling && doDaiNoiDung > 120 && (
                <span className="tk-long-post-hint">
                  Bài dài · Tự có nút Xem thêm
                </span>
              )}
            </div>
          </div>

          {/* Xem trước lưới nhiều ảnh đã chọn (gỡ từng ảnh hoặc xóa hết) */}
          {selectedImages.length > 0 && (
            <div className="tk-modal-multi-preview">
              <div className="tk-multi-preview-head">
                <span>Đã đính kèm {selectedImages.length} ảnh</span>
                <button
                  type="button"
                  className="tk-nav-clear-link"
                  disabled={sending}
                  onClick={() => setSelectedImages([])}
                >
                  Xóa tất cả
                </button>
              </div>
              <div
                className={`tk-multi-preview-grid count-${Math.min(selectedImages.length, 4)}`}
              >
                {selectedImages.map((imgUrl, idx) => (
                  <div key={`${imgUrl.slice(0, 32)}-${idx}`} className="tk-multi-preview-item">
                    <img src={imgUrl} alt={`Ảnh đính kèm ${idx + 1}`} />
                    <button
                      type="button"
                      className="tk-remove-photo-btn"
                      disabled={sending}
                      onClick={() =>
                        setSelectedImages((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label={`Gỡ ảnh ${idx + 1}`}
                      title="Gỡ ảnh này"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Xem trước vị trí đã gắn */}
          {location && (
            <div className="tk-form-location-preview">
              <div className="tk-form-location-info">
                <MapPin size={15} />
                <div>
                  <strong>Vị trí đính kèm bài viết</strong>
                  <span>
                    {location.placeName
                      ? `${location.placeName} (${formatCoords(location)})`
                      : formatCoords(location)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="tk-form-location-remove"
                disabled={sending}
                onClick={() => setLocation(null)}
                title="Gỡ vị trí"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}

          {/* Lưới 3 Custom Select gọn đẹp: Chủ đề, Cảm xúc, Ảnh minh họa + Vị trí Mapbox */}
          <div className="tk-modal-options-box">
            <div className="tk-select-grid">
              <div className="tk-select-field">
                <span className="tk-photo-label">
                  <Tag size={13} />
                  Chủ đề
                </span>
                <CustomSelect
                  options={topicOptions}
                  value={topic}
                  onChange={setTopic}
                  disabled={sending}
                  compact
                  ariaLabel="Chọn chủ đề bài viết"
                />
              </div>

              <div className="tk-select-field">
                <span className="tk-photo-label">
                  <Smile size={13} />
                  Cảm xúc
                </span>
                <CustomSelect
                  options={CAM_XUC_OPTIONS}
                  value={feeling}
                  onChange={setFeeling}
                  disabled={sending}
                  compact
                  ariaLabel="Chọn cảm xúc"
                />
              </div>

              {/* Bộ chọn ảnh trực quan 1-click (hỗ trợ chọn nhiều ảnh & kéo-thả từ máy) */}
              <div
                className={`tk-select-field is-full tk-photo-picker-zone ${
                  isDraggingImg ? 'is-dragging' : ''
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!sending) setIsDraggingImg(true);
                }}
                onDragLeave={() => setIsDraggingImg(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingImg(false);
                  if (!sending) addImageFiles(e.dataTransfer.files);
                }}
              >
                <div className="tk-option-row-between">
                  <span className="tk-photo-label">
                    <ImagePlus size={14} />
                    <span>
                      Chọn ảnh{' '}
                      {selectedImages.length > 0 && (
                        <strong className="tk-photo-count-pill">
                          {selectedImages.length}
                        </strong>
                      )}
                    </span>
                  </span>
                  <span className="tk-photo-hint-inline">
                    Bấm để chọn nhiều ảnh hoặc kéo thả từ máy
                  </span>
                </div>

                <div className="tk-visual-photo-grid">
                  {samplePhotoPresets.map((preset) => {
                    const orderIdx = selectedImages.indexOf(preset.url);
                    const isSelected = orderIdx !== -1;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        disabled={sending}
                        className={`tk-visual-photo-tile ${
                          isSelected ? 'is-selected' : ''
                        }`}
                        onClick={() => handleTogglePresetImage(preset.url)}
                        title={
                          isSelected
                            ? `Bỏ chọn "${preset.label}"`
                            : `Chọn "${preset.label}"`
                        }
                      >
                        <img src={preset.url} alt={preset.label} />
                        <span className="tk-visual-photo-caption">
                          {preset.label}
                        </span>
                        <span
                          className={`tk-visual-photo-badge ${
                            isSelected ? 'is-selected' : ''
                          }`}
                        >
                          {isSelected ? orderIdx + 1 : '+'}
                        </span>
                      </button>
                    );
                  })}

                  {/* Ô tải nhiều ảnh trực tiếp từ máy tính */}
                  <label
                    className="tk-visual-upload-tile"
                    title="Tải một hoặc nhiều ảnh từ máy tính"
                  >
                    <Upload size={18} />
                    <span>Tải ảnh</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={sending}
                      onChange={handleUploadFiles}
                      hidden
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Vị trí Mapbox + Nút lấy vị trí hiện tại GPS */}
            <div className="tk-option-group tk-option-divider">
              <div className="tk-option-row-between">
                <span className="tk-photo-label">
                  <MapPin size={14} />
                  Vị trí bài đăng (Mapbox)
                </span>
                <div className="tk-map-action-pills">
                  <button
                    type="button"
                    disabled={sending || locating}
                    className="tk-gps-pick-btn"
                    onClick={handleGetCurrentLocation}
                    title="Lấy tọa độ GPS hiện tại của bạn"
                  >
                    {locating ? (
                      <Loader2 size={13} className="tk-spin" />
                    ) : (
                      <LocateFixed size={13} />
                    )}
                    <span>{locating ? 'Đang định vị...' : 'Vị trí hiện tại'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={sending}
                    className={`tk-map-pick-toggle ${
                      showMapPicker ? 'is-active' : ''
                    }`}
                    onClick={() => setShowMapPicker((v) => !v)}
                  >
                    {showMapPicker
                      ? 'Thu gọn bản đồ'
                      : location
                        ? 'Đổi trên bản đồ'
                        : 'Chọn trên bản đồ'}
                  </button>
                </div>
              </div>

              {showMapPicker && (
                <div className="tk-form-map-picker">
                  <MapView
                    selectedLocation={location}
                    onLocationChange={(loc) => setLocation(loc)}
                    compact
                    ariaLabel="Bản đồ chọn vị trí cho bài đăng"
                  />
                  <p className="tk-form-map-hint">
                    Nhấn lên bản đồ hoặc tìm địa điểm để gắn vị trí cho bài đăng.
                  </p>
                </div>
              )}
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

        {/* Chân form */}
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
                <span>{isEditing ? 'Lưu thay đổi' : 'Đăng bài viết'}</span>
              </>
            )}
          </button>
        </div>
      </form>
  );

  if (inline) {
    return formContent;
  }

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
      {formContent}
    </div>
  );
}

export default CreatePostForm;
