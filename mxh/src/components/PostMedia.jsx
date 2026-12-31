import { assetUrl } from '../utils/assetUrl';

// Hiển thị lưới ảnh bài viết đẹp kiểu Facebook (1, 2, 3, 4+ ảnh)
function PostMedia({ images, priority = false }) {
  if (!images || images.length === 0) return null;

  const soLuong = images.length;
  const anhHienThi = images.slice(0, 4);
  const soAnhConLai = soLuong - 4;

  const layoutClass =
    soLuong === 1
      ? 'grid-1'
      : soLuong === 2
        ? 'grid-2'
        : soLuong === 3
          ? 'grid-3'
          : 'grid-4';

  return (
    <div className={`fb-media-grid ${layoutClass}`}>
      {anhHienThi.map((src, index) => (
        <div key={`${src}-${index}`} className="fb-media-tile">
          <img
            src={assetUrl(src)}
            alt={`Ảnh bài viết ${index + 1}`}
            loading={priority && index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority && index === 0 ? 'high' : 'auto'}
          />
          {index === 3 && soAnhConLai > 0 && (
            <span className="fb-media-more">+{soAnhConLai}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default PostMedia;
