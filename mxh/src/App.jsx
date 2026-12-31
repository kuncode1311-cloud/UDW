import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ArrowUp, Compass } from 'lucide-react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import CreatePostForm from './components/CreatePostForm';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CreatePostPage from './pages/CreatePostPage';
import MapPage from './pages/MapPage';
import ProfilePage from './pages/ProfilePage';
import PostDetailPage from './pages/PostDetailPage';
import AboutPage from './pages/AboutPage';
import HelpPage from './pages/HelpPage';
import { initialPosts, POST_TOPICS } from './data/posts';
import { CURRENT_USER_ID, findUserById, USERS } from './data/users';
import { getPosts, sendPost } from './services/postService';
import { countAllComments, reactInCommentTree } from './utils/commentHelpers';
import { assetUrl } from './utils/assetUrl';
import {
  getPostCountByAuthor,
  getTopLikedPosts,
  getTopicStats,
  isApiPost,
  mergeApiPosts,
} from './utils/postHelpers';

const STORAGE_KEY = 'trikun_social_posts_v6';

// Chuẩn hóa đường dẫn ảnh của bài viết & bình luận để hiển thị đúng ở mọi Dynamic Route
function normalizeCommentAssets(comments = []) {
  return comments.map((cmt) => ({
    ...cmt,
    avatar: assetUrl(cmt.avatar),
    replies: normalizeCommentAssets(cmt.replies || []),
  }));
}

function normalizePostAssets(post) {
  return {
    ...post,
    avatar: assetUrl(post.avatar),
    images: Array.isArray(post.images) ? post.images.map(assetUrl) : [],
    comments: normalizeCommentAssets(post.comments || []),
  };
}

// Đọc danh sách bài viết cục bộ đã lưu trong localStorage (nếu chưa có thì dùng 5 bài mẫu)
function layBaiVietTuStorage() {
  try {
    const duLieuLuu = localStorage.getItem(STORAGE_KEY);
    if (!duLieuLuu) return initialPosts.map(normalizePostAssets);
    const danhSach = JSON.parse(duLieuLuu);
    if (!Array.isArray(danhSach)) return initialPosts.map(normalizePostAssets);
    const baiCucBo = danhSach.filter((post) => !isApiPost(post));
    const list = baiCucBo.length > 0 ? baiCucBo : initialPosts;
    return list.map(normalizePostAssets);
  } catch {
    return initialPosts.map(normalizePostAssets);
  }
}

function App() {
  const navigate = useNavigate();
  const routeLocation = useLocation();

  // State chính đặt tập trung ở App để chuyển trang SPA không bị mất dữ liệu
  const [posts, setPosts] = useState(layBaiVietTuStorage);
  const [showFeed, setShowFeed] = useState(true);
  const [tuKhoa, setTuKhoa] = useState('');

  // State lọc & popup sửa/tạo nhanh bài viết
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);

  // State Buổi 8 (REST API): Loading / Reloading / Error / Sending
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // State Buổi 9 & 10: Vị trí Mapbox dùng chung giữa /map & /create + Tài khoản đang chọn
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [activeUserId, setActiveUserId] = useState(CURRENT_USER_ID);
  const [highlightedPostId, setHighlightedPostId] = useState(null);

  // State hiệu ứng cuộn trang
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hienLenDau, setHienLenDau] = useState(false);

  const reloadControllerRef = useRef(null);
  const activeUser = findUserById(activeUserId) || USERS[0];

  // Xác định thành viên đang xem trên URL /profile/:userId (nếu có) để highlight ở Sidebar
  const profileMatch = routeLocation.pathname.match(/^\/profile\/([^/]+)$/);
  const activeProfileId = profileMatch
    ? profileMatch[1]
    : routeLocation.pathname === '/profile'
      ? activeUser.id
      : null;

  // Khôi phục đường dẫn con khi reload trên GitHub Pages (phối hợp với public/404.html)
  useEffect(() => {
    const savedRedirect = sessionStorage.getItem('trikun_redirect');
    if (savedRedirect) {
      sessionStorage.removeItem('trikun_redirect');
      const cleanPath = savedRedirect.replace(/^\/mxh/, '') || '/';
      if (cleanPath !== routeLocation.pathname) {
        navigate(cleanPath, { replace: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Buổi 8: Tải bài viết từ REST API bằng useEffect + AbortController
  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError('');
        const apiPosts = (await getPosts(controller.signal)).map(
          normalizePostAssets
        );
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

  // Hủy request tải lại API nếu unmount
  useEffect(() => {
    return () => {
      if (reloadControllerRef.current) {
        reloadControllerRef.current.abort();
      }
    };
  }, []);

  // Cập nhật tiêu đề tab trình duyệt theo trang đang mở
  useEffect(() => {
    const path = routeLocation.pathname;
    if (path === '/create') {
      document.title = 'Đăng bài mới · Trikun Social';
    } else if (path === '/map') {
      document.title = 'Bản đồ cộng đồng · Trikun Social';
    } else if (path === '/about') {
      document.title = 'Giới thiệu nhà phát triển · Trikun Social';
    } else if (path === '/help') {
      document.title = 'Trợ giúp · Trikun Social';
    } else if (path.startsWith('/profile')) {
      const targetUser = activeProfileId
        ? findUserById(activeProfileId)
        : activeUser;
      document.title = `${targetUser ? targetUser.name : 'Hồ sơ'} · Trikun Social`;
    } else if (path.startsWith('/post/')) {
      document.title = 'Chi tiết bài viết · Trikun Social';
    } else {
      document.title = `Trikun Social - ${posts.length} bài viết`;
    }
  }, [posts.length, routeLocation.pathname, activeProfileId, activeUser]);

  // Tự động lưu các bài viết cục bộ xuống localStorage
  useEffect(() => {
    try {
      const localOnly = posts.filter((post) => !isApiPost(post));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localOnly));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [posts]);

  // Theo dõi vị trí cuộn trang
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

  // Tự tắt hiệu ứng highlight bài viết sau 2.2 giây
  useEffect(() => {
    if (!highlightedPostId) return undefined;
    const timer = setTimeout(() => setHighlightedPostId(null), 2200);
    return () => clearTimeout(timer);
  }, [highlightedPostId]);

  // Tải lại bài viết từ REST API (tránh trùng id)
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

  // Đăng bài viết mới (POST API + lưu vị trí + tự động chuyển về trang chủ "/")
  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError('');
      await sendPost(newPost);

      const localPost = {
        ...newPost,
        id: `local-${Date.now()}`,
        location: newPost.location || selectedLocation || null,
        likes: 0,
        liked: false,
        userReaction: null,
        comments: [],
      };

      setPosts((current) => [localPost, ...current]);
      setShowFormModal(false);
      setEditingPost(null);
      setSelectedLocation(null);
      setShowFeed(true);
      setSelectedTopic('Tất cả');
      setLikedOnly(false);
      setTuKhoa('');
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    } catch (err) {
      setSendError(err.message || 'Gửi bài viết thất bại');
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleCloseModal() {
    if (sending) return;
    setShowFormModal(false);
    setEditingPost(null);
    setSendError('');
  }

  // Mở popup chỉnh sửa bài viết từ menu (...) trên PostCard
  function handleStartEditPost(post) {
    setEditingPost(post);
    setSendError('');
    setShowFormModal(true);
  }

  function handleUpdatePost(postId, updatedFields) {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? { ...post, ...updatedFields, edited: true }
          : post
      )
    );
    setEditingPost(null);
    setShowFormModal(false);
  }

  function handleDeletePost(postId) {
    setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
  }

  function handleTogglePin(postId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId ? { ...post, pinned: !post.pinned } : post
      )
    );
  }

  // Bấm vào địa điểm check-in trên PostCard -> lưu vị trí & chuyển sang trang /map
  function handleFocusLocation(location) {
    if (!location) return;
    setSelectedLocation(location);
    navigate('/map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Điều hướng về Bảng tin chung (/)
  function handleGoHome() {
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Điều hướng sang Dynamic Route /profile/:userId & đồng bộ tài khoản đang chọn
  function handleSelectProfile(userId) {
    setActiveUserId(userId);
    navigate(`/profile/${userId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Navigator cột trái: Bấm Top bài nhiều Like -> mở Dynamic Route chi tiết /post/:postId
  function handleSelectTopPost(post) {
    setHighlightedPostId(post.id);
    navigate(`/post/${post.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Navigator cột trái: Bấm Top chủ đề -> về "/" và lọc theo chủ đề đó
  function handleSelectTopicFromNav(topic) {
    setShowFeed(true);
    setSelectedTopic(topic);
    if (routeLocation.pathname !== '/') {
      navigate('/');
    }
  }

  // Bật / tắt trạng thái Like & đổi cảm xúc
  function handleLike(id, reactionId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== id) return post;

        if (!post.liked) {
          return {
            ...post,
            liked: true,
            likes: post.likes + 1,
            userReaction: reactionId || 'like',
          };
        }

        const camXucCu = post.userReaction || 'like';
        if (!reactionId || reactionId === camXucCu) {
          return {
            ...post,
            liked: false,
            likes: Math.max(0, post.likes - 1),
            userReaction: null,
          };
        }

        return { ...post, liked: true, userReaction: reactionId };
      })
    );
  }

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

  // Lọc bài viết theo chủ đề, trạng thái đã thích, từ khóa và đưa bài ghim lên đầu
  const filteredPosts = posts
    .filter((post) => {
      const matchTopic =
        selectedTopic === 'Tất cả' || post.topic === selectedTopic;
      const matchLiked = !likedOnly || post.liked;
      const kw = tuKhoa.trim().toLowerCase();
      const matchKeyword =
        !kw ||
        post.author.toLowerCase().includes(kw) ||
        post.content.toLowerCase().includes(kw) ||
        (post.topic && post.topic.toLowerCase().includes(kw)) ||
        (post.location?.placeName &&
          post.location.placeName.toLowerCase().includes(kw));

      return matchTopic && matchLiked && matchKeyword;
    })
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  const hasActiveFilter =
    selectedTopic !== 'Tất cả' || likedOnly || tuKhoa.trim() !== '';

  function handleResetFilters() {
    setSelectedTopic('Tất cả');
    setLikedOnly(false);
    setTuKhoa('');
  }

  // Dữ liệu tính toán động cho 2 Navigator ở cột trái và cột phải
  const topLikedPosts = useMemo(() => getTopLikedPosts(posts, 3), [posts]);
  const topicStats = useMemo(
    () => getTopicStats(posts, POST_TOPICS),
    [posts]
  );
  const postCountByAuthor = useMemo(
    () => getPostCountByAuthor(posts),
    [posts]
  );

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
        activeUser={activeUser}
        tuKhoa={tuKhoa}
        onDoiTuKhoa={(val) => {
          setTuKhoa(val);
          if (val.trim() && routeLocation.pathname !== '/') {
            navigate('/');
          }
        }}
        scrollProgress={scrollProgress}
        onGoHome={handleGoHome}
        onOpenMyProfile={() => handleSelectProfile(activeUser.id)}
      />

      {/* Thanh điều hướng SPA dùng NavLink (Buổi 10) */}
      <Navigation hasSelectedLocation={Boolean(selectedLocation)} />

      <div className="tk-layout">
        {/* Cột trái: Hồ sơ tài khoản đang chọn + Navigator Top Like + Top Chủ đề + Footer */}
        <LeftSidebar
          activeUser={activeUser}
          tongBaiViet={posts.length}
          tongLuotThich={tongLuotThich}
          tongBinhLuan={tongBinhLuan}
          topLikedPosts={topLikedPosts}
          topicStats={topicStats}
          selectedTopic={selectedTopic}
          activeProfileId={activeProfileId}
          onOpenMyProfile={() => handleSelectProfile(activeUser.id)}
          onSelectTopPost={handleSelectTopPost}
          onSelectTopic={handleSelectTopicFromNav}
        />

        <main className="tk-main">
          {/* Popup Modal dùng khi bấm Tạo nhanh ở Trang chủ hoặc Chỉnh sửa bài viết */}
          {showFormModal && (
            <CreatePostForm
              key={editingPost ? `edit-${editingPost.id}` : 'create-modal'}
              editingPost={editingPost}
              onAddPost={handleAddPost}
              onUpdatePost={handleUpdatePost}
              onClose={handleCloseModal}
              sending={sending}
              sendError={sendError}
              initialLocation={selectedLocation}
              defaultUser={activeUser}
            />
          )}

          {/* Hệ thống tuyến đường React Router (SPA + Dynamic Routes) */}
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  activeUser={activeUser}
                  posts={posts}
                  filteredPosts={filteredPosts}
                  localPostsCount={localPostsCount}
                  apiPostsCount={apiPostsCount}
                  showFeed={showFeed}
                  setShowFeed={setShowFeed}
                  loading={loading}
                  reloading={reloading}
                  error={error}
                  selectedTopic={selectedTopic}
                  setSelectedTopic={setSelectedTopic}
                  likedOnly={likedOnly}
                  setLikedOnly={setLikedOnly}
                  hasActiveFilter={hasActiveFilter}
                  onResetFilters={handleResetFilters}
                  onReloadApi={handleReloadApi}
                  onOpenCreateModal={() => {
                    setEditingPost(null);
                    setSendError('');
                    setShowFormModal(true);
                  }}
                  onLike={handleLike}
                  onLikeComment={handleLikeComment}
                  onSelectAuthor={handleSelectProfile}
                  onFocusLocation={handleFocusLocation}
                  onEditPost={handleStartEditPost}
                  onDeletePost={handleDeletePost}
                  onTogglePin={handleTogglePin}
                  highlightedPostId={highlightedPostId}
                />
              }
            />

            <Route
              path="/create"
              element={
                <CreatePostPage
                  activeUser={activeUser}
                  selectedLocation={selectedLocation}
                  onAddPost={handleAddPost}
                  sending={sending}
                  sendError={sendError}
                />
              }
            />

            <Route
              path="/map"
              element={
                <MapPage
                  selectedLocation={selectedLocation}
                  onChooseLocation={setSelectedLocation}
                  onClearLocation={() => setSelectedLocation(null)}
                />
              }
            />

            {/* Route tĩnh /profile và Dynamic Route /profile/:userId dùng chung ProfilePage */}
            <Route
              path="/profile"
              element={
                <ProfilePage
                  activeUser={activeUser}
                  posts={posts}
                  onUseLocationForPost={setSelectedLocation}
                  onLike={handleLike}
                  onLikeComment={handleLikeComment}
                  onSelectAuthor={handleSelectProfile}
                  onFocusLocation={handleFocusLocation}
                  onEditPost={handleStartEditPost}
                  onDeletePost={handleDeletePost}
                  onTogglePin={handleTogglePin}
                />
              }
            />

            <Route
              path="/profile/:userId"
              element={
                <ProfilePage
                  activeUser={activeUser}
                  posts={posts}
                  onUseLocationForPost={setSelectedLocation}
                  onLike={handleLike}
                  onLikeComment={handleLikeComment}
                  onSelectAuthor={handleSelectProfile}
                  onFocusLocation={handleFocusLocation}
                  onEditPost={handleStartEditPost}
                  onDeletePost={handleDeletePost}
                  onTogglePin={handleTogglePin}
                />
              }
            />

            {/* Dynamic Route /post/:postId xem chi tiết từng bài viết */}
            <Route
              path="/post/:postId"
              element={
                <PostDetailPage
                  posts={posts}
                  onLike={handleLike}
                  onLikeComment={handleLikeComment}
                  onSelectAuthor={handleSelectProfile}
                  onFocusLocation={handleFocusLocation}
                  onEditPost={handleStartEditPost}
                  onDeletePost={handleDeletePost}
                  onTogglePin={handleTogglePin}
                />
              }
            />

            <Route
              path="/about"
              element={<AboutPage postsCount={posts.length} />}
            />

            <Route path="/help" element={<HelpPage />} />

            {/* Route bắt mọi URL không tồn tại */}
            <Route
              path="*"
              element={
                <section className="fb-feed-empty tk-not-found-card">
                  <Compass
                    size={42}
                    color="#0d66d0"
                    style={{ margin: '0 auto 10px' }}
                  />
                  <h3>Không tìm thấy trang</h3>
                  <p>
                    Đường dẫn <code>{routeLocation.pathname}</code> không tồn
                    tại trên Trikun Social.
                  </p>
                  <Link
                    to="/"
                    className="tk-primary-btn"
                    style={{ marginTop: 12 }}
                  >
                    Quay về Trang chủ
                  </Link>
                </section>
              }
            />
          </Routes>

          <div className="tk-mobile-footer">
            <Footer />
          </div>
        </main>

        {/* Cột phải: Navigator chọn người đăng (điều hướng sang /profile/:userId) */}
        <RightSidebar
          users={USERS}
          postCounts={postCountByAuthor}
          activeUserId={activeUser.id}
          activeProfileId={activeProfileId}
          onSelectUser={handleSelectProfile}
          onBackToFeed={handleGoHome}
        />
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
