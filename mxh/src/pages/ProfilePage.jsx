import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, UserX } from 'lucide-react';
import ProfileView from '../components/profile/ProfileView';
import { findUserById } from '../data/users';

// Trang Hồ sơ cá nhân — Hỗ trợ cả /profile và Dynamic Route /profile/:userId (dùng useParams)
export default function ProfilePage({
  activeUser,
  posts,
  onUseLocationForPost,
  onLike,
  onLikeComment,
  onSelectAuthor,
  onFocusLocation,
  onEditPost,
  onDeletePost,
  onTogglePin,
}) {
  // Đọc Route Parameter :userId từ URL (ví dụ /profile/u-thuha -> userId = "u-thuha")
  const { userId } = useParams();
  const navigate = useNavigate();

  // Nếu có :userId trên URL thì tìm đúng tài khoản đó; nếu ở /profile thì dùng activeUser
  const viewedUser = userId ? findUserById(userId) : activeUser;

  // Xử lý trường hợp người dùng gõ sai URL /profile/khong-ton-tai
  if (!viewedUser) {
    return (
      <section className="fb-feed-empty tk-not-found-card">
        <UserX size={40} color="#0d66d0" style={{ margin: '0 auto 10px' }} />
        <h3>Không tìm thấy hồ sơ thành viên</h3>
        <p>
          Đường dẫn <code>/profile/{userId}</code> không khớp với thành viên nào
          trên Trikun Social.
        </p>
        <Link to="/" className="tk-primary-btn" style={{ marginTop: 12 }}>
          <ArrowLeft size={15} />
          <span>Quay về trang chủ</span>
        </Link>
      </section>
    );
  }

  // Lọc danh sách bài viết của đúng tài khoản đang xem (bài ghim đưa lên đầu)
  const profilePosts = posts
    .filter(
      (post) =>
        post.author.trim().toLowerCase() ===
        viewedUser.name.trim().toLowerCase()
    )
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return (
    <ProfileView
      key={viewedUser.id}
      user={viewedUser}
      isCurrentUser={viewedUser.id === activeUser.id}
      posts={profilePosts}
      onBackToFeed={() => navigate('/')}
      onOpenCreatePost={() => navigate('/create')}
      onUseLocationForPost={(loc) => {
        onUseLocationForPost(loc);
        navigate('/create');
      }}
      onLike={onLike}
      onLikeComment={onLikeComment}
      onSelectAuthor={onSelectAuthor}
      onFocusLocation={onFocusLocation}
      onEditPost={onEditPost}
      onDeletePost={onDeletePost}
      onTogglePin={onTogglePin}
    />
  );
}
