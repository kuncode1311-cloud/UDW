import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin } from 'lucide-react';
import CreatePostForm from '../components/CreatePostForm';
import { formatCoords } from '../utils/postHelpers';

// Trang Đăng bài (/create) — Dùng trực tiếp CreatePostForm dạng inline, tự nhận vị trí từ /map (Nâng cao C)
export default function CreatePostPage({
  activeUser,
  selectedLocation,
  onAddPost,
  sending,
  sendError,
}) {
  return (
    <section className="tk-page-stack" aria-label="Trang đăng bài mới">
      {/* Thanh tiêu đề trang gọn gàng */}
      <div className="tk-page-hero-bar">
        <div>
          <h2>Đăng bài mới</h2>
          <p>Chia sẻ khoảnh khắc, chọn nhiều ảnh và gắn vị trí check-in trên Trikun Social.</p>
        </div>
        <Link to="/" className="tk-back-feed-btn">
          <ArrowLeft size={15} />
          <span>Về bảng tin</span>
        </Link>
      </div>

      {/* Bài tập nâng cao C: Thông báo rõ ràng nếu đã chọn sẵn vị trí từ trang /map */}
      {selectedLocation ? (
        <div className="tk-route-location-banner is-ready" role="status">
          <CheckCircle2 size={16} />
          <div>
            <strong>Đã tự động gắn vị trí bạn chọn từ trang Bản đồ (/map):</strong>
            <span>
              {selectedLocation.placeName
                ? `${selectedLocation.placeName} (${formatCoords(selectedLocation)})`
                : formatCoords(selectedLocation)}
            </span>
          </div>
          <Link to="/map" className="tk-inline-link-btn">
            Đổi trên /map
          </Link>
        </div>
      ) : (
        <div className="tk-route-location-banner">
          <MapPin size={16} />
          <span>
            Bạn có thể chọn vị trí ngay bên dưới hoặc sang trang{' '}
            <Link to="/map">Bản đồ (/map)</Link> để ghim vị trí trước.
          </span>
        </div>
      )}

      {/* Tái sử dụng CreatePostForm ở chế độ inline (không che màn hình bằng backdrop) */}
      <CreatePostForm
        key={
          selectedLocation
            ? `create-${selectedLocation.lat}-${selectedLocation.lng}-${activeUser.id}`
            : `create-${activeUser.id}`
        }
        inline
        defaultUser={activeUser}
        initialLocation={selectedLocation}
        onAddPost={onAddPost}
        sending={sending}
        sendError={sendError}
      />
    </section>
  );
}
