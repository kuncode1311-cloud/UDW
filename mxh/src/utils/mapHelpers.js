// Gọi Mapbox Reverse Geocoding API để đổi tọa độ [lng, lat] thành tên địa điểm tiếng Việt
export async function reverseGeocode(lng, lat, token, signal) {
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${encodeURIComponent(token)}&language=vi&limit=1`;
  const response = await fetch(url, { signal });
  if (!response.ok) return '';
  const data = await response.json();
  return data.features?.[0]?.place_name || '';
}
