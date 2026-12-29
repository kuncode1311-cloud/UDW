// Các hàm xử lý dữ liệu bài viết thuần (pure functions) giúp App.jsx và Sidebar gọn gàng, dễ đọc

// Kiểm tra bài viết có nguồn từ REST API (Buổi 8) hay không
export function isApiPost(post) {
  return String(post.id).startsWith('api-');
}

// Gộp bài viết từ API vào danh sách hiện tại, tránh trùng id (Buổi 8 - Nâng cao A)
export function mergeApiPosts(currentPosts, apiPosts) {
  const existingIds = new Set(currentPosts.map((post) => post.id));
  const uniqueApiPosts = apiPosts.filter((post) => !existingIds.has(post.id));
  return [...currentPosts, ...uniqueApiPosts];
}

// Lấy Top N bài viết có nhiều lượt thích nhất (dùng cho Navigator cột trái)
export function getTopLikedPosts(posts, limit = 3) {
  return [...posts]
    .sort((a, b) => (b.likes || 0) - (a.likes || 0))
    .slice(0, limit);
}

// Thống kê số lượng bài theo từng chủ đề và sắp xếp từ cao đến thấp (dùng cho Top chủ đề)
export function getTopicStats(posts, topics) {
  const counts = {};
  topics.forEach((topic) => {
    counts[topic] = 0;
  });

  posts.forEach((post) => {
    const key = post.topic || 'Chia sẻ';
    counts[key] = (counts[key] || 0) + 1;
  });

  const maxCount = Math.max(1, ...Object.values(counts));

  return Object.entries(counts)
    .map(([topic, count]) => ({
      topic,
      count,
      percent: Math.round((count / maxCount) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}

// Đếm số lượng bài viết theo từng tên tác giả (dùng cho Navigator cột phải)
export function getPostCountByAuthor(posts) {
  return posts.reduce((acc, post) => {
    const key = (post.author || '').trim().toLowerCase();
    if (key) {
      acc[key] = (acc[key] || 0) + 1;
    }
    return acc;
  }, {});
}

// Định dạng tọa độ vĩ độ / kinh độ gọn 5 chữ số thập phân
export function formatCoords(location) {
  if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
    return '';
  }
  return `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`;
}

// Rút gọn tên địa điểm kiểu Check-in Facebook (lấy 2 cụm đầu, bỏ mã bưu chính rườm rà)
export function formatShortPlace(location) {
  if (!location) return '';
  if (!location.placeName) return formatCoords(location);

  const parts = location.placeName
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p && !/^\d{4,6}$/.test(p));

  if (parts.length <= 2) return parts.join(', ');
  return `${parts[0]}, ${parts[1]}`;
}
