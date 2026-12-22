import { useEffect, useState } from 'react';
import { ArrowUp, Eye, EyeOff, Filter, Heart, RotateCcw } from 'lucide-react';
import Header from './components/Header';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import StoryBar from './components/StoryBar';
import CreatePostBox from './components/CreatePostBox';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import { initialPosts, POST_TOPICS } from './data/posts';
import { countAllComments, reactInCommentTree } from './utils/commentHelpers';

const STORAGE_KEY = 'trikun_social_posts_v5';

// Đọc danh sách bài viết đã lưu trong localStorage (nếu chưa có thì dùng 5 bài mẫu)
function layBaiVietTuStorage() {
  try {
    const duLieuLuu = localStorage.getItem(STORAGE_KEY);
    if (!duLieuLuu) return initialPosts;
    const danhSach = JSON.parse(duLieuLuu);
    return Array.isArray(danhSach) ? danhSach : initialPosts;
  } catch {
    return initialPosts;
  }
}

function App() {
  // State chính: danh sách bài viết, ẩn/hiện bảng tin, từ khóa tìm kiếm
  const [posts, setPosts] = useState(layBaiVietTuStorage);
  const [showFeed, setShowFeed] = useState(true);
  const [tuKhoa, setTuKhoa] = useState('');

  // State Buổi 7 (Conditional Rendering): Form đăng bài, lọc chủ đề, lọc bài đã thích
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);

  // State hiệu ứng cuộn trang
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hienLenDau, setHienLenDau] = useState(false);

  // Log quan sát quá trình Render App
  console.log('Render App');

  // Đồng bộ tiêu đề tab trình duyệt bằng useEffect theo số lượng bài viết
  useEffect(() => {
    document.title = `Trikun Social - ${posts.length} bài viết`;
  }, [posts.length]);

  // Tự động lưu danh sách bài viết & trạng thái Like xuống localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [posts]);

  // Theo dõi vị trí cuộn trang để cập nhật thanh tiến trình mượt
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

  // Thêm bài viết mới lên đầu bảng tin (Buổi 6 & Bài 2 Buổi 7)
  function handleAddPost(newPost) {
    setPosts((prevPosts) => [newPost, ...prevPosts]);
    setShowFeed(true);
  }

  // Bài 5A: Bật / tắt trạng thái Like (và hỗ trợ đổi cảm xúc trong 7 loại)
  function handleLike(id, reactionId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== id) return post;

        // Nếu chưa thích -> thích mới (+1)
        if (!post.liked) {
          return {
            ...post,
            liked: true,
            likes: post.likes + 1,
            userReaction: reactionId || 'like',
          };
        }

        // Nếu đang thích và bấm lại nút chính (hoặc chọn lại đúng cảm xúc hiện tại) -> bỏ thích (-1)
        const camXucCu = post.userReaction || 'like';
        if (!reactionId || reactionId === camXucCu) {
          return {
            ...post,
            liked: false,
            likes: Math.max(0, post.likes - 1),
            userReaction: null,
          };
        }

        // Nếu đang thích và đổi sang cảm xúc khác -> giữ nguyên số lượt thích, chỉ đổi icon
        return {
          ...post,
          liked: true,
          userReaction: reactionId,
        };
      })
    );
  }

  // Tăng lượt thích / cảm xúc cho bình luận mẫu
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

  // Bài 4 & Bài 5C: Lọc bài viết theo chủ đề, trạng thái đã thích và từ khóa tìm kiếm
  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === 'Tất cả' || post.topic === selectedTopic;
    const matchLiked = !likedOnly || post.liked;
    const kw = tuKhoa.trim().toLowerCase();
    const matchKeyword =
      !kw ||
      post.author.toLowerCase().includes(kw) ||
      post.content.toLowerCase().includes(kw) ||
      (post.topic && post.topic.toLowerCase().includes(kw));

    return matchTopic && matchLiked && matchKeyword;
  });

  // Bài tập nâng cao: Kiểm tra có bộ lọc nào đang bật không & hàm Xóa bộ lọc
  const hasActiveFilter =
    selectedTopic !== 'Tất cả' || likedOnly || tuKhoa.trim() !== '';

  function handleResetFilters() {
    setSelectedTopic('Tất cả');
    setLikedOnly(false);
    setTuKhoa('');
  }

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

          {/* Bài 2: Thanh mở/đóng Form đăng bài (? :) và render có điều kiện (&&) */}
          <CreatePostBox
            showForm={showForm}
            onToggleForm={() => setShowForm((v) => !v)}
          />
          {showForm && (
            <CreatePostForm
              onAddPost={handleAddPost}
              onClose={() => setShowForm(false)}
            />
          )}

          {/* Thanh tiêu đề bảng tin + nút Ẩn / Hiện bảng tin */}
          <div className="tk-feed-toolbar">
            <div className="tk-feed-title-wrap">
              <span className={`tk-status-dot ${showFeed ? 'on' : 'off'}`} />
              <div>
                <strong>
                  Bảng tin Trikun — Đang hiển thị {filteredPosts.length}/
                  {posts.length} bài viết
                </strong>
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

          {/* Bài 4, Bài 5C & Nâng cao: Bộ lọc chủ đề, Chỉ xem bài đã thích, Nút Xóa bộ lọc */}
          <div className="tk-filter-bar">
            <div className="tk-filter-group">
              <label htmlFor="topic-filter" className="tk-filter-label">
                <Filter size={15} />
                <span>Chủ đề:</span>
              </label>
              <select
                id="topic-filter"
                className="tk-topic-select"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
              >
                <option value="Tất cả">Tất cả</option>
                {POST_TOPICS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            <label className={`tk-liked-filter ${likedOnly ? 'is-active' : ''}`}>
              <input
                type="checkbox"
                checked={likedOnly}
                onChange={(e) => setLikedOnly(e.target.checked)}
              />
              <Heart size={14} />
              <span>Chỉ xem bài đã thích</span>
            </label>

            {/* Chỉ hiển thị nút Xóa bộ lọc khi có ít nhất 1 bộ lọc đang bật */}
            {hasActiveFilter && (
              <button
                type="button"
                className="tk-reset-filter-btn"
                onClick={handleResetFilters}
              >
                <RotateCcw size={14} />
                <span>Xóa bộ lọc</span>
              </button>
            )}
          </div>

          {/* Ẩn / hiện NewsFeed theo state showFeed */}
          {showFeed ? (
            <NewsFeed
              posts={filteredPosts}
              onLike={handleLike}
              onLikeComment={handleLikeComment}
              hasActiveFilter={hasActiveFilter}
              onResetFilters={handleResetFilters}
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

      {/* Nút cuộn mượt lên đầu trang */}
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
