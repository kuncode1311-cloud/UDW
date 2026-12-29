import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import { MapPin, MapPinOff, Maximize2, Minimize2, X } from 'lucide-react';
import { reverseGeocode } from '../../utils/mapHelpers';

// Tọa độ mặc định trung tâm TP.HCM theo chuẩn Mapbox: [longitude, latitude] (kinh độ trước, vĩ độ sau)
const HCM = [106.7009, 10.7769];

// Component bản đồ Mapbox dùng chung cho Bảng tin, Form đăng bài, Hồ sơ cá nhân và Footer
// Hỗ trợ: NavigationControl (+/-/la bàn), GeolocateControl (GPS), FullscreenControl và nút Phóng to dạng Popup rộng
function MapView({
  onLocationChange,
  selectedLocation = null,
  initialCenter = HCM,
  zoom = 11,
  showGeocoder = true,
  interactive = true,
  compact = false,
  ariaLabel = 'Bản đồ chọn vị trí',
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const geocodeAbortRef = useRef(null);

  const rawToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || '';
  const hasValidToken =
    rawToken.length > 0 && rawToken !== 'pk.DAN_TOKEN_PUBLIC_CUA_BAN';

  // Luôn giữ callback mới nhất mà không cần khởi tạo lại bản đồ
  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  // Khởi tạo bản đồ Mapbox 1 lần và dọn dẹp sạch khi component unmount
  useEffect(() => {
    if (!hasValidToken || !containerRef.current) return undefined;

    const startCenter =
      selectedLocation &&
      typeof selectedLocation.lng === 'number' &&
      typeof selectedLocation.lat === 'number'
        ? [selectedLocation.lng, selectedLocation.lat]
        : initialCenter;

    const map = new mapboxgl.Map({
      accessToken: rawToken,
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: startCenter,
      zoom,
    });
    mapRef.current = map;

    // Thêm cụm nút phóng to / thu nhỏ / la bàn và toàn màn hình
    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

    // Tạo Marker đánh dấu vị trí hiện tại
    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(startCenter)
      .addTo(map);
    markerRef.current = marker;

    // Hàm dùng chung: di chuyển Marker & tự tra tên địa điểm tiếng Việt bằng Reverse Geocoding
    async function updatePointWithAddress(lng, lat) {
      marker.setLngLat([lng, lat]);

      if (geocodeAbortRef.current) {
        geocodeAbortRef.current.abort();
      }
      const controller = new AbortController();
      geocodeAbortRef.current = controller;

      callbackRef.current?.({
        lng,
        lat,
        placeName: 'Đang xác định tên địa điểm...',
      });

      try {
        const placeName = await reverseGeocode(
          lng,
          lat,
          rawToken,
          controller.signal
        );
        if (!controller.signal.aborted) {
          callbackRef.current?.({
            lng,
            lat,
            placeName: placeName || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          });
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          callbackRef.current?.({
            lng,
            lat,
            placeName: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          });
        }
      }
    }

    // Nút GPS lấy vị trí hiện tại của người dùng ngay trên góc phải bản đồ
    let geolocate = null;
    function handleGeolocate(e) {
      const { longitude: lng, latitude: lat } = e.coords;
      updatePointWithAddress(lng, lat);
    }

    if (interactive) {
      geolocate = new mapboxgl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: false,
        showUserHeading: true,
      });
      map.addControl(geolocate, 'top-right');
      geolocate.on('geolocate', handleGeolocate);
    }

    // Bài 4: Gắn MapboxGeocoder SAU khi đã tạo biến marker để tránh lỗi tham chiếu
    let geocoder = null;
    function handleGeocoderResult(event) {
      if (geocodeAbortRef.current) {
        geocodeAbortRef.current.abort();
      }
      const [lng, lat] = event.result.center;
      const placeName = event.result.place_name || '';
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, placeName });
    }

    if (showGeocoder) {
      geocoder = new MapboxGeocoder({
        accessToken: rawToken,
        mapboxgl,
        marker: false,
        language: 'vi',
        countries: 'vn',
        proximity: { longitude: HCM[0], latitude: HCM[1] },
        limit: 5,
        placeholder: 'Tìm địa điểm tại Việt Nam...',
      });
      map.addControl(geocoder, 'top-left');
      geocoder.on('result', handleGeocoderResult);
    }

    // Bài 1 + Nâng cao: Click lên bản đồ -> di chuyển Marker & tự tra tên địa điểm
    function selectPoint(event) {
      if (!interactive) return;
      const { lng, lat } = event.lngLat;
      updatePointWithAddress(lng, lat);
    }

    if (interactive) {
      map.on('click', selectPoint);
    }

    // Cleanup bắt buộc: hủy request geocode, gỡ sự kiện, xóa marker và gọi map.remove()
    return () => {
      if (geocodeAbortRef.current) {
        geocodeAbortRef.current.abort();
      }
      if (interactive) {
        map.off('click', selectPoint);
      }
      if (geolocate) {
        geolocate.off('geolocate', handleGeolocate);
      }
      if (geocoder) {
        geocoder.off('result', handleGeocoderResult);
      }
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Chỉ khởi tạo lại khi cấu hình cốt lõi thay đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasValidToken, rawToken, showGeocoder, interactive]);

  // Đồng bộ vị trí Marker khi tọa độ thay đổi từ bên ngoài
  useEffect(() => {
    if (
      !mapRef.current ||
      !markerRef.current ||
      !selectedLocation ||
      typeof selectedLocation.lng !== 'number' ||
      typeof selectedLocation.lat !== 'number'
    ) {
      return;
    }

    const coords = [selectedLocation.lng, selectedLocation.lat];
    markerRef.current.setLngLat(coords);
    mapRef.current.flyTo({
      center: coords,
      zoom: Math.max(zoom, 13),
      essential: true,
    });
  }, [selectedLocation, zoom]);

  // Gọi map.resize() khi bật/tắt chế độ Popup mở rộng & hỗ trợ phím Esc để thu gọn
  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.resize();
    }, 60);

    if (!isExpanded) {
      return () => clearTimeout(timer);
    }

    function handleEsc(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsExpanded(false);
      }
    }

    window.addEventListener('keydown', handleEsc, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleEsc, true);
    };
  }, [isExpanded]);

  // Khi chưa cấu hình token -> thông báo rõ ràng, các phần khác của ứng dụng vẫn chạy bình thường
  if (!hasValidToken) {
    return (
      <div
        className={`tk-map-missing ${compact ? 'is-compact' : ''}`}
        role="alert"
      >
        <MapPinOff size={22} />
        <div>
          <strong>Chưa cấu hình VITE_MAPBOX_TOKEN.</strong>
          <p>
            Hãy mở file <code>.env.local</code>, dán Public Token (bắt đầu bằng{' '}
            <code>pk.</code>) rồi khởi động lại <code>npm run dev</code> để hiển
            thị bản đồ Mapbox.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`tk-map-shell ${isExpanded ? 'is-expanded' : ''}`}
      onClick={(e) => {
        if (isExpanded && e.target === e.currentTarget) {
          setIsExpanded(false);
        }
      }}
    >
      <div className="tk-map-frame">
        {/* Thanh đầu popup chỉ hiện khi đang phóng to bản đồ */}
        {isExpanded && (
          <div className="tk-map-expanded-head">
            <div className="tk-map-expanded-title">
              <MapPin size={16} />
              <div>
                <strong>{ariaLabel}</strong>
                {selectedLocation && (
                  <span>
                    {selectedLocation.placeName ||
                      `${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="tk-map-close-expand"
              onClick={() => setIsExpanded(false)}
              title="Thu gọn bản đồ (Esc)"
            >
              <X size={16} />
              <span>Đóng</span>
            </button>
          </div>
        )}

        <div className="tk-map-canvas-wrap">
          <div
            ref={containerRef}
            className={`map-container ${compact && !isExpanded ? 'is-compact' : ''}`}
            aria-label={ariaLabel}
          />

          {/* Nút Phóng to / Thu gọn popup bản đồ luôn dễ bấm */}
          <button
            type="button"
            className="tk-map-expand-btn"
            onClick={() => setIsExpanded((v) => !v)}
            title={isExpanded ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ to hơn'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{isExpanded ? 'Thu gọn' : 'Phóng to'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default MapView;
