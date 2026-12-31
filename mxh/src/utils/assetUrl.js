// Tạo đường dẫn ảnh chuẩn theo gốc ứng dụng (/ trên máy local, /mxh/ trên GitHub Pages)
// Giúp ảnh luôn tải đúng kể cả khi đang đứng ở Dynamic Route 2 cấp như /profile/:userId hay /post/:postId
const APP_BASE =
  typeof window !== 'undefined' && window.location.pathname.startsWith('/mxh')
    ? '/mxh/'
    : '/';

export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const clean = path.replace(/^(\.\/|\/mxh\/|\/)+/, '');
  return `${APP_BASE}${clean}`;
}
