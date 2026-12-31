import { useNavigate } from 'react-router-dom';
import { MapPin, PenSquare, RotateCcw } from 'lucide-react';
import MapView from '../components/map/MapView';
import { formatCoords } from '../utils/postHelpers';

// Trang Bản đồ cộng đồng (/map) — Giữ tọa độ chọn ở App để chuyển sang /create không mất vị trí
export default function MapPage({
  selectedLocation,
  onChooseLocation,
  onClearLocation,
}) {
  const navigate = useNavigate();

  function handleUseForCreate() {
    if (!selectedLocation) return;
    navigate('/create');
  }

  return (
    <section className="tk-page-stack" aria-label="Trang bản đồ cộng đồng">
      <div className="map-panel">
        <div className="tk-map-panel-head">
          <div>
            <h2>Bản đồ cộng đồng Trikun Social</h2>
            <p>
              Nhấn bản đồ, dùng ô tìm kiếm Việt Nam hoặc bấm nút GPS để chọn vị
              trí check-in.
            </p>
          </div>

          {selectedLocation && (
            <div className="tk-map-action-pills">
              <button
                type="button"
                className="tk-use-location-btn"
                onClick={handleUseForCreate}
              >
                <PenSquare size={14} />
                <span>Dùng vị trí này đăng bài</span>
              </button>
              <button
                type="button"
                className="tk-reset-filter-btn"
                onClick={onClearLocation}
                title="Xóa vị trí đã chọn"
              >
                <RotateCcw size={14} />
                <span>Bỏ chọn</span>
              </button>
            </div>
          )}
        </div>

        {/* Bản đồ Mapbox GL JS + Geocoder + GPS + Nút Phóng to Popup */}
        <MapView
          selectedLocation={selectedLocation}
          onLocationChange={onChooseLocation}
          ariaLabel="Bản đồ cộng đồng Trikun Social"
        />

        <div className="tk-map-status-bar">
          {selectedLocation ? (
            <p className="tk-map-coords">
              <MapPin size={14} />
              <span>
                <strong>Đã chọn:</strong>{' '}
                {selectedLocation.placeName
                  ? `${selectedLocation.placeName} · `
                  : ''}
                {formatCoords(selectedLocation)}
              </span>
            </p>
          ) : (
            <p className="tk-map-hint">
              Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí (chuyển sang
              /create vị trí vẫn được giữ nguyên).
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
