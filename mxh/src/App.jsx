import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Cloud,
  Eye,
  EyeOff,
  Filter,
  HardDrive,
  Heart,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import Header from './components/Header';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import StoryBar from './components/StoryBar';
import CreatePostBox from './components/CreatePostBox';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import { initialPosts, POST_TOPICS } from './data/posts';
import { getPosts, sendPost } from './services/postService';
import { countAllComments, reactInCommentTree } from './utils/commentHelpers';

const STORAGE_KEY = 'trikun_social_posts_v5';

// Kiểm tra bài viết có nguồn từ REST API hay không
function isApiPost(post) {
  return String(post.id).startsWith('api-');
}

// Gộp bài viết từ API vào danh sách hiện tại, tránh thêm trùng id (Bài nâng cao A)
function mergeApiPosts(currentPosts, apiPosts) {
  const existingIds = new Set(currentPosts.map((post) => post.id));
  const uniqueApiPosts = apiPosts.filter((post) => !existingIds.has(post.id));
  return [...currentPosts, ...uniqueApiPosts];
}

// Đọc danh sách bài viết cục bộ đã lưu trong localStorage (nếu chưa có thì dùng 5 bài mẫu)
function layBaiVietTuStorage() {
  try {
    const duLieuLuu = localStorage.getItem(STORAGE_KEY);
    if (!duLieuLuu) return initialPosts;
    const danhSach = JSON.parse(duLieuLuu);
    if (!Array.isArray(danhSach)) return initialPosts;
    const baiCucBo = danhSach.filter((post) => !isApiPost(post));
    return baiCucBo.length > 0 ? baiCucBo : initialPosts;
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

  // State Buổi 8 (REST API): Loading/Error khi GET, Loading riêng khi tải lại, Sending/Error khi POST
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // State hiệu ứng cuộn trang
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hienLenDau, setHienLenDau] = useState(false);

  const reloadControllerRef = useRef(null);

  // Log quan sát quá trình Render App
  console.log('Render App');

  // Buổi 8 Bài 2: Tải bài viết từ REST API bằng useEffect + AbortController
  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError('');
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeApiPosts(current, apiPosts));
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Không tải được bài viết');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => controller.abort();
  }, []);

  // Hủy request tải lại API nếu component unmount
  useEffect(() => {
    return () => {
      if (reloadControllerRef.current) {
        reloadControllerRef.current.abort();
      }
    };
  }, []);

  // Đồng bộ tiêu đề tab trình duyệt bằng useEffect theo số lượng bài viết
  useEffect(() => {
    document.title = `Trikun Social - ${posts.length} bài viết`;
  }, [posts.length]);

  // Tự động lưu các bài viết cục bộ & trạng thái Like xuống localStorage
  useEffect(() => {
    try {
      const localOnly = posts.filter((post) => !isApiPost(post));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localOnly));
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

  // Buổi 8 Nâng cao A: Nút "Tải lại từ API" có Loading riêng và tránh thêm trùng id
  async function handleReloadApi() {
    if (reloadControllerRef.current) {
      reloadControllerRef.current.abort();
    }

    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError('');
      const apiPosts = await getPosts(controller.signal);
      setPosts((current) => mergeApiPosts(current, apiPosts));
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Không tải được bài viết');
      }
    } finally {
      if (!controller.signal.aborted) {
        setReloading(false);
      }
    }
  }

  // Buổi 8 Bài 2 & Nâng cao B: Gửi POST lên REST API; chỉ thêm bài & đóng Form khi thành công
  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError('');
      await sendPost(newPost);

      const localPost = {
        ...newPost,
        id: `local-${Date.now()}`,
        likes: 0,
        liked: false,
        userReaction: null,
        comments: [],
      };

      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic('Tất cả');
      setLikedOnly(false);
      setTuKhoa('');
      return true;
    } catch (err) {
      setSendError(err.message || 'Gửi bài viết thất bại');
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleCloseForm() {
    if (sending) return;
    setShowForm(false);
    setSendError('');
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

  // Buổi 8 Nâng cao C: Thống kê số lượng bài từ API và bài cục bộ
  const apiPostsCount = posts.filter(isApiPost).length;
  const localPostsCount = posts.length - apiPostsCount;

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
            onToggleForm={() => {
              if (sending) return;
              setShowForm((v) => !v);
              setSendError('');
            }}
          />
          {showForm && (
            <CreatePostForm
              onAddPost={handleAddPost}
              onClose={handleCloseForm}
              sending={sending}
              sendError={sendError}
            />
          )}

          {/* Thanh tiêu đề bảng tin + nút Tải lại từ API (Nâng cao A) & Ẩn/Hiện bảng tin */}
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

            <div className="tk-toolbar-actions">
              <button
                type="button"
                className="tk-reload-api-btn"
                onClick={handleReloadApi}
                disabled={loading || reloading}
                title="Tải lại danh sách bài viết từ REST API"
              >
                <RefreshCw
                  size={15}
                  className={reloading ? 'tk-spin' : ''}
                />
                <span>{reloading ? 'Đang tải lại...' : 'Tải lại từ API'}</span>
              </button>

              <button
                type="button"
                className={`tk-toggle-feed-btn ${showFeed ? '' : 'is-hidden'}`}
                onClick={() => setShowFeed((prev) => !prev)}
              >
                {showFeed ? <EyeOff size={16} /> : <Eye size={16} />}
                <span>{showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}</span>
              </button>
            </div>
          </div>

          {/* Buổi 8 Nâng cao C: Số lượng bài cục bộ & bài từ API hiển thị theo Conditional Rendering */}
          {(localPostsCount > 0 || apiPostsCount > 0) && (
            <div className="tk-source-stats" aria-label="Thống kê nguồn bài viết">
              {localPostsCount > 0 && (
                <span className="tk-source-pill is-local">
                  <HardDrive size={13} />
                  <span>Bài cục bộ: {localPostsCount}</span>
                </span>
              )}
              {apiPostsCount > 0 && (
                <span className="tk-source-pill is-api">
                  <Cloud size={13} />
                  <span>Bài từ API: {apiPostsCount}</span>
                </span>
              )}
            </div>
          )}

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

          {/* Buổi 8 Bài 2 & Nâng cao A: Trạng thái Loading / Reloading / Error khi gọi API */}
          {loading && (
            <div className="tk-api-banner is-loading" role="status">
              <Loader2 size={16} className="tk-spin" />
              <span>Đang tải bài viết từ API...</span>
            </div>
          )}

          {reloading && !loading && (
            <div className="tk-api-banner is-loading" role="status">
              <Loader2 size={16} className="tk-spin" />
              <span>Đang tải lại bài viết từ API...</span>
            </div>
          )}

          {error && (
            <div className="tk-api-banner is-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}. Đang dùng dữ liệu mẫu.</span>
            </div>
          )}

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
