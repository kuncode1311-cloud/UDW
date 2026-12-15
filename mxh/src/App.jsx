import { useEffect, useState } from 'react';
import { ArrowUp, Eye, EyeOff } from 'lucide-react';
import Header from './components/Header';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import StoryBar from './components/StoryBar';
import CreatePostBox from './components/CreatePostBox';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import { currentUser, initialPosts } from './data/posts';
import {
  addReplyToCommentTree,
  countAllComments,
  getCurrentTimeLabel,
  reactInCommentTree,
} from './utils/commentHelpers';

const STORAGE_KEY = 'trikun_social_posts_v2';

// Đọc danh sách bài viết từ localStorage (nếu chưa có thì lấy 5 bài mẫu)
function layBaiVietTuStorage() {
  try {
    const duLieuLuu = localStorage.getItem(STORAGE_KEY);
    if (!duLieuLuu) return initialPosts;
    const danhSach = JSON.parse(duLieuLuu);
    return Array.isArray(danhSach) && danhSach.length > 0
      ? danhSach
      : initialPosts;
  } catch {
    return initialPosts;
  }
}

function App() {
  // State chính: danh sách bài viết, ẩn/hiện bảng tin và từ khóa tìm kiếm
  const [posts, setPosts] = useState(layBaiVietTuStorage);
  const [showFeed, setShowFeed] = useState(true);
  const [tuKhoa, setTuKhoa] = useState('');

  // State hiệu ứng cuộn trang: thanh tiến trình trên cùng & nút lên đầu trang
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hienLenDau, setHienLenDau] = useState(false);

  // Log quan sát quá trình Render App
  console.log('Render App');

  // Đồng bộ tiêu đề tab trình duyệt khi số lượng bài viết thay đổi
  useEffect(() => {
    document.title = `Trikun Social - ${posts.length} bài viết`;
  }, [posts.length]);

  // Lưu bài viết vào localStorage mỗi khi có thay đổi
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Bỏ qua nếu dung lượng ảnh vượt giới hạn localStorage
    }
  }, [posts]);

  // Lắng nghe vị trí cuộn trang mượt mà để cập nhật thanh tiến trình
  useEffect(() => {
    function khiCuonTrang() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const tiLe = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;

      setScrollProgress(tiLe);
      setHienLenDau(scrollTop > 380);
    }

    window.addEventListener('scroll', khiCuonTrang, { passive: true });
    khiCuonTrang();
    return () => window.removeEventListener('scroll', khiCuonTrang);
  }, []);

  // Cập nhật cảm xúc (7 cảm xúc động hoặc nhấn lại lần 2 để hủy)
  function handleReact(id, reactionId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== id) return post;

        const camXucCu = post.userReaction || (post.liked ? 'like' : null);

        if (!reactionId) {
          return {
            ...post,
            liked: false,
            userReaction: null,
            likes: camXucCu ? Math.max(0, post.likes - 1) : post.likes,
          };
        }

        return {
          ...post,
          liked: true,
          userReaction: reactionId,
          likes: camXucCu ? post.likes : post.likes + 1,
        };
      })
    );
  }

  // Đăng bài viết mới lên đầu bảng tin
  function handleCreatePost({ content, images }) {
    const baiVietMoi = {
      id: Date.now(),
      author: currentUser.name,
      avatar: currentUser.avatar,
      badge: currentUser.role,
      time: getCurrentTimeLabel(),
      privacy: 'public',
      feeling: '',
      content,
      images,
      likes: 0,
      liked: false,
      userReaction: null,
      comments: [],
    };

    setPosts((prevPosts) => [baiVietMoi, ...prevPosts]);
    setShowFeed(true);
  }

  // Thêm bình luận mới vào bài viết
  function handleAddComment(postId, noiDung) {
    const binhLuanMoi = {
      id: `cmt-${Date.now()}`,
      author: currentUser.name,
      avatar: currentUser.avatar,
      content: noiDung,
      time: getCurrentTimeLabel(),
      likes: 0,
      liked: false,
      replies: [],
    };

    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? { ...post, comments: [...post.comments, binhLuanMoi] }
          : post
      )
    );
  }

  // Thêm phản hồi lồng bên trong một bình luận khác
  function handleReplyComment(postId, commentId, noiDung) {
    const phanHoiMoi = {
      id: `rep-${Date.now()}`,
      author: currentUser.name,
      avatar: currentUser.avatar,
      content: noiDung,
      time: getCurrentTimeLabel(),
      likes: 0,
      liked: false,
      replies: [],
    };

    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: addReplyToCommentTree(
                post.comments,
                commentId,
                phanHoiMoi
              ),
            }
          : post
      )
    );
  }

  // Thả hoặc hủy 1 trong 7 cảm xúc cho bình luận
  function handleLikeComment(postId, commentId, reactionId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: reactInCommentTree(
                post.comments,
                commentId,
                reactionId
              ),
            }
          : post
      )
    );
  }

  // Lọc bài viết trực tiếp theo từ khóa
  const danhSachHienThi = posts.filter((post) => {
    const kw = tuKhoa.trim().toLowerCase();
    if (!kw) return true;
    return (
      post.author.toLowerCase().includes(kw) ||
      post.content.toLowerCase().includes(kw)
    );
  });

  const tongLuotThich = posts.reduce((tong, post) => tong + post.likes, 0);
  const tongBinhLuan = posts.reduce(
    (tong, post) => tong + countAllComments(post.comments),
    0
  );

  return (
    <div id="top" className="tk-app">
      <Header
        tuKhoa={tuKhoa}
        onDoiTuKhoa={setTuKhoa}
        scrollProgress={scrollProgress}
      />

      <div className="tk-layout">
        <LeftSidebar
          tongBaiViet={posts.length}
          tongLuotThich={tongLuotThich}
          tongBinhLuan={tongBinhLuan}
        />

        <main className="tk-main">
          {/* Dải khoảnh khắc nổi bật */}
          <StoryBar />

          {/* Khung tạo bài viết mới */}
          <CreatePostBox onCreatePost={handleCreatePost} />

          {/* Thanh tiêu đề bảng tin + nút Ẩn / Hiện bảng tin */}
          <div className="tk-feed-toolbar">
            <div className="tk-feed-title-wrap">
              <span className={`tk-status-dot ${showFeed ? 'on' : 'off'}`} />
              <div>
                <strong>Bảng tin Trikun ({danhSachHienThi.length} bài viết)</strong>
                <span>
                  {showFeed
                    ? 'Đang hiển thị các bài viết mới nhất'
                    : 'Bảng tin hiện đang tạm ẩn'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className={`tk-toggle-feed-btn ${showFeed ? '' : 'is-hidden'}`}
              onClick={() => setShowFeed((prev) => !prev)}
            >
              {showFeed ? <EyeOff size={16} /> : <Eye size={16} />}
              <span>{showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}</span>
            </button>
          </div>

          {/* Ẩn / hiện NewsFeed theo state showFeed */}
          {showFeed ? (
            <NewsFeed
              posts={danhSachHienThi}
              onLike={handleReact}
              onAddComment={handleAddComment}
              onReplyComment={handleReplyComment}
              onLikeComment={handleLikeComment}
            />
          ) : (
            <div className="fb-unmounted-card">
              <EyeOff size={34} color="#0866ff" />
              <h3>Bảng tin đang tạm ẩn</h3>
              <p>
                Nhấn nút bên dưới để mở lại và xem các bài viết mới nhất từ bạn
                bè nhé.
              </p>
              <button
                type="button"
                className="tk-primary-btn"
                onClick={() => setShowFeed(true)}
              >
                Hiện bảng tin
              </button>
            </div>
          )}

          <div className="tk-mobile-footer">
            <Footer />
          </div>
        </main>

        <RightSidebar />
      </div>

      {/* Nút cuộn mượt lên đầu trang khi người dùng lướt xuống sâu */}
      <button
        type="button"
        className={`tk-back-to-top ${hienLenDau ? 'is-shown' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Cuộn lên đầu trang"
        title="Lên đầu trang"
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
}

export default App;
