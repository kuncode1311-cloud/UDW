const API_URL = 'https://jsonplaceholder.typicode.com/posts';

// Ảnh đại diện chibi có sẵn trong dự án để ánh xạ cho bài viết từ API
const API_AVATARS = [
  './images/chibi-avatar-minhanh.jpg',
  './images/chibi-avatar-quocbao.jpg',
  './images/chibi-avatar-hoainam.jpg',
  './images/chibi-avatar-thuha.jpg',
  './images/chibi-avatar-giahuy.jpg',
];

export async function getPosts(signal) {
  const response = await fetch(API_URL + '?_limit=5', { signal });
  if (!response.ok) {
    throw new Error('Không tải được bài viết');
  }

  const data = await response.json();

  // Ánh xạ dữ liệu API về đúng cấu trúc PostCard cũ
  return data.map((item, index) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    avatar: API_AVATARS[(item.userId + index) % API_AVATARS.length],
    topic: 'Công nghệ',
    badge: 'Bài viết từ API',
    time: 'Từ REST API',
    privacy: 'public',
    feeling: '',
    content: item.body,
    images: [],
    likes: 0,
    liked: false,
    userReaction: null,
    comments: [],
  }));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });

  if (!response.ok) {
    throw new Error('Gửi bài viết thất bại');
  }

  return response.json();
}
