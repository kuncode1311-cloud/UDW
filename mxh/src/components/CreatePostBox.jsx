import { useRef, useState } from 'react';
import { ImagePlus, PenSquare, Trash2, X } from 'lucide-react';
import { currentUser, samplePhotoPresets } from '../data/posts';

// Khung tạo bài viết mới (mọi nút đều có chức năng thật, không có nút giả)
function CreatePostBox({ onCreatePost }) {
  const [moKhung, setMoKhung] = useState(false);
  const [noiDung, setNoiDung] = useState('');
  const [danhSachAnh, setDanhSachAnh] = useState([]);
  const fileInputRef = useRef(null);

  // Đọc ảnh người dùng chọn từ máy tính
  function chonAnhTuMay(e) {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setDanhSachAnh((prev) => [...prev, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  }

  // Chọn nhanh ảnh mẫu có sẵn
  function themAnhMau(url) {
    if (danhSachAnh.includes(url)) return;
    setDanhSachAnh((prev) => [...prev, url]);
  }

  function xoaAnh(viTri) {
    setDanhSachAnh((prev) => prev.filter((_, idx) => idx !== viTri));
  }

  function guiBaiViet(e) {
    e.preventDefault();
    if (!noiDung.trim() && danhSachAnh.length === 0) return;

    onCreatePost({
      content: noiDung.trim() || 'Vừa chia sẻ một khoảnh khắc mới ✨',
      images: danhSachAnh,
    });

    setNoiDung('');
    setDanhSachAnh([]);
    setMoKhung(false);
  }

  return (
    <>
      {/* Thanh mở khung soạn bài viết trên bảng tin */}
      <div className="tk-composer-bar">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="fb-post-avatar"
        />
        <button
          type="button"
          className="tk-composer-input-btn"
          onClick={() => setMoKhung(true)}
        >
          Trí ơi, chia sẻ câu chuyện hoặc hình ảnh mới lên Trikun nhé...
        </button>
        <button
          type="button"
          className="tk-composer-cta"
          onClick={() => setMoKhung(true)}
        >
          <PenSquare size={16} />
          <span>Viết bài</span>
        </button>
      </div>

      {/* Hộp thoại soạn bài viết mới */}
      {moKhung && (
        <div className="fb-modal-backdrop" onClick={() => setMoKhung(false)}>
          <div
            className="fb-create-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fb-modal-header">
              <h2>Đăng bài viết mới</h2>
              <button
                type="button"
                className="tk-close-btn"
                onClick={() => setMoKhung(false)}
                aria-label="Đóng"
              >
                <X size={19} />
              </button>
            </div>

            <form className="fb-modal-body" onSubmit={guiBaiViet}>
              <div className="fb-modal-user">
                <img src={currentUser.avatar} alt={currentUser.name} />
                <div>
                  <strong>{currentUser.name}</strong>
                  <span className="tk-public-tag">Công khai • Trikun Social</span>
                </div>
              </div>

              <textarea
                rows={4}
                value={noiDung}
                onChange={(e) => setNoiDung(e.target.value)}
                placeholder="Bạn đang muốn chia sẻ điều gì? (Có thể kèm #hashtag)"
                autoFocus
              />

              {/* Xem trước ảnh đã chọn */}
              {danhSachAnh.length > 0 && (
                <div className="fb-preview-grid">
                  {danhSachAnh.map((src, idx) => (
                    <div key={`${src}-${idx}`} className="fb-preview-item">
                      <img src={src} alt={`Ảnh đã chọn ${idx + 1}`} />
                      <button
                        type="button"
                        onClick={() => xoaAnh(idx)}
                        aria-label="Xóa ảnh"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Chọn ảnh từ máy hoặc ảnh mẫu */}
              <div className="fb-add-media-box">
                <div className="fb-add-media-top">
                  <span>Đính kèm hình ảnh</span>
                  <button
                    type="button"
                    className="tk-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus size={16} />
                    <span>Chọn ảnh từ máy</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={chonAnhTuMay}
                  />
                </div>

                <div className="fb-preset-photos">
                  <span>Ảnh mẫu nhanh:</span>
                  {samplePhotoPresets.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => themAnhMau(item.url)}
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="fb-submit-post-btn"
                disabled={!noiDung.trim() && danhSachAnh.length === 0}
              >
                Đăng lên bảng tin
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default CreatePostBox;
