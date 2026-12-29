import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  BookOpen,
  CalendarDays,
  Cloud,
  Cpu,
  Eye,
  EyeOff,
  Filter,
  HardDrive,
  Heart,
  Layers,
  Loader2,
  Map as MapIcon,
  MapPin,
  MessageCircleHeart,
  RefreshCw,
  RotateCcw,
  Tag,
} from 'lucide-react';
import Header from './components/Header';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import StoryBar from './components/StoryBar';
import CreatePostBox from './components/CreatePostBox';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import MapView from './components/map/MapView';
import ProfileView from './components/profile/ProfileView';
import CustomSelect from './components/ui/CustomSelect';
import { initialPosts, POST_TOPICS } from './data/posts';
import { CURRENT_USER_ID, findUserById, USERS } from './data/users';
import { getPosts, sendPost } from './services/postService';
import { countAllComments, reactInCommentTree } from './utils/commentHelpers';
import {
  formatCoords,
  getPostCountByAuthor,
  getTopLikedPosts,
  getTopicStats,
  isApiPost,
  mergeApiPosts,
} from './utils/postHelpers';

const STORAGE_KEY = 'trikun_social_posts_v6';

// Biểu tượng & màu cho bộ lọc chủ đề CustomSelect ở thanh lọc bảng tin
const FILTER_TOPIC_VISUALS = {
  'Học tập': { icon: BookOpen, color: '#0d66d0', bg: '#e8f1ff' },
  'Công nghệ': { icon: Cpu, color: '#6366f1', bg: '#eef2ff' },
  'Chia sẻ': { icon: MessageCircleHeart, color: '#e11d48', bg: '#fff1f2' },
  'Sự kiện': { icon: CalendarDays, color: '#d97706', bg: '#fef3c7' },
};

const FILTER_TOPIC_OPTIONS = [
  { value: 'Tất cả', label: 'Tất cả', icon: Layers, color: '#0d66d0', bg: '#e8f1ff' },
  ...POST_TOPICS.map((topic) => ({
    value: topic,
    label: topic,
    ...(FILTER_TOPIC_VISUALS[topic] || { icon: Tag, color: '#0d66d0', bg: '#e8f1ff' }),
  })),
];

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

  // State Buổi 7: Form đăng bài, lọc chủ đề, lọc bài đã thích
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);

  // State Buổi 8 (REST API): Loading/Error khi GET, Loading riêng khi tải lại, Sending/Error khi POST
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // State Buổi 9 (Mapbox & Tài khoản đang sử dụng / Hồ sơ cá nhân / Chỉnh sửa bài viết)
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [draftLocation, setDraftLocation] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [activeUserId, setActiveUserId] = useState(CURRENT_USER_ID);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [highlightedPostId, setHighlightedPostId] = useState(null);

  const activeUser = findUserById(activeUserId) || USERS[0];

  // State hiệu ứng cuộn trang
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hienLenDau, setHienLenDau] = useState(false);

  const reloadControllerRef = useRef(null);
  const mapPanelRef = useRef(null);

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

  // Đồng bộ tiêu đề tab trình duyệt theo trang đang xem
  const activeProfile = activeProfileId ? findUserById(activeProfileId) : null;

  useEffect(() => {
    document.title = activeProfile
      ? `${activeProfile.name} · Trikun Social`
      : `Trikun Social - ${posts.length} bài viết`;
  }, [posts.length, activeProfile]);

  // Tự động lưu các bài viết cục bộ (kèm vị trí & lượt thích) xuống localStorage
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

  // Tự tắt hiệu ứng highlight bài viết sau 2.2 giây
  useEffect(() => {
    if (!highlightedPostId) return undefined;
    const timer = setTimeout(() => setHighlightedPostId(null), 2200);
    return () => clearTimeout(timer);
  }, [highlightedPostId]);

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

  // Buổi 8 & Buổi 9 Mở rộng: Gửi POST lên REST API và lưu kèm location vào bài viết mới
  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError('');
      await sendPost(newPost);

      const localPost = {
        ...newPost,
        id: `local-${Date.now()}`,
        location: newPost.location || draftLocation || null,
        likes: 0,
        liked: false,
        userReaction: null,
        comments: [],
      };

      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setDraftLocation(null);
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
    setEditingPost(null);
    setDraftLocation(null);
    setSendError('');
  }

  // Mở popup chỉnh sửa bài viết từ nút (...) trên PostCard
  function handleStartEditPost(post) {
    setEditingPost(post);
    setDraftLocation(null);
    setSendError('');
    setShowForm(true);
  }

  // Lưu nội dung sau khi chỉnh sửa bài viết
  function handleUpdatePost(postId, updatedFields) {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              ...updatedFields,
              edited: true,
            }
          : post
      )
    );
    setEditingPost(null);
    setShowForm(false);
  }

  // Xóa bài viết khỏi bảng tin
  function handleDeletePost(postId) {
    setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
  }

  // Ghim / bỏ ghim bài viết lên đầu bảng tin
  function handleTogglePin(postId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId ? { ...post, pinned: !post.pinned } : post
      )
    );
  }

  // Buổi 9 Mở rộng: Bấm "Sử dụng vị trí này cho bài đăng" trên bản đồ -> mở Form gắn sẵn tọa độ
  function handleUseMapLocationForPost() {
    if (!selectedLocation) return;
    setDraftLocation(selectedLocation);
    setSendError('');
    setShowForm(true);
  }

  // Bấm vào dòng "Có vị trí đính kèm" trên PostCard -> mở bản đồ và bay tới đúng tọa độ bài viết
  function handleFocusLocation(location) {
    if (!location) return;
    setActiveProfileId(null);
    setSelectedLocation(location);
    setShowMap(true);
    setTimeout(() => {
      mapPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  // Điều hướng về Bảng tin chung
  function handleGoHome() {
    setActiveProfileId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Điều hướng sang Trang Home riêng của một thành viên & đồng bộ tài khoản đang chọn
  function handleSelectProfile(userId) {
    setActiveUserId(userId);
    setActiveProfileId(userId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Navigator cột trái: Bấm Top bài nhiều Like -> quay về bảng tin và cuộn mượt tới bài viết
  function handleSelectTopPost(post) {
    setActiveProfileId(null);
    setShowFeed(true);
    setSelectedTopic('Tất cả');
    setLikedOnly(false);
    setTuKhoa('');
    setHighlightedPostId(post.id);

    setTimeout(() => {
      const el = document.getElementById(`post-${post.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }

  // Navigator cột trái: Bấm Top chủ đề -> lọc bảng tin theo chủ đề đó
  function handleSelectTopicFromNav(topic) {
    setActiveProfileId(null);
    setShowFeed(true);
    setSelectedTopic(topic);
  }

  // Buổi 7 Bài 5A: Bật / tắt trạng thái Like (và hỗ trợ đổi cảm xúc trong 7 loại)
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

  // Bài viết riêng của tài khoản đang mở trang Home (bài ghim lên đầu)
  const profilePosts = activeProfile
    ? posts
        .filter(
          (post) =>
            post.author.trim().toLowerCase() ===
            activeProfile.name.trim().toLowerCase()
        )
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
    : [];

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

  // Thống kê tổng quan & nguồn bài viết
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
          if (val.trim() && activeProfileId) {
            setActiveProfileId(null);
          }
        }}
        scrollProgress={scrollProgress}
        onGoHome={handleGoHome}
        onOpenMyProfile={() => handleSelectProfile(activeUser.id)}
      />

      <div className="tk-layout">
        {/* Cột trái: Hồ sơ tài khoản đang chọn + Navigator Top Like + Top Chủ đề + Footer Mapbox */}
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
          {/* Modal Form tạo / chỉnh sửa bài viết */}
          {showForm && (
            <CreatePostForm
              key={editingPost ? `edit-${editingPost.id}` : 'create'}
              editingPost={editingPost}
              onAddPost={handleAddPost}
              onUpdatePost={handleUpdatePost}
              onClose={handleCloseForm}
              sending={sending}
              sendError={sendError}
              initialLocation={draftLocation}
              defaultUser={activeProfile || activeUser}
            />
          )}

          {/* Nếu đang chọn 1 tài khoản -> hiển thị Trang Home riêng của tài khoản đó */}
          {activeProfile ? (
            <ProfileView
              key={activeProfile.id}
              user={activeProfile}
              isCurrentUser={activeProfile.id === activeUser.id}
              posts={profilePosts}
              onBackToFeed={handleGoHome}
              onOpenCreatePost={() => {
                setEditingPost(null);
                setDraftLocation(null);
                setSendError('');
                setShowForm(true);
              }}
              onUseLocationForPost={(loc) => {
                setEditingPost(null);
                setDraftLocation(loc);
                setSendError('');
                setShowForm(true);
              }}
              onLike={handleLike}
              onLikeComment={handleLikeComment}
              onSelectAuthor={handleSelectProfile}
              onFocusLocation={handleFocusLocation}
              onEditPost={handleStartEditPost}
              onDeletePost={handleDeletePost}
              onTogglePin={handleTogglePin}
            />
          ) : (
            <>
              {/* Dải khoảnh khắc nổi bật */}
              <StoryBar />

              {/* Hộp mở Form đăng bài */}
              <CreatePostBox
                activeUser={activeUser}
                showForm={showForm}
                onToggleForm={() => {
                  if (sending) return;
                  setDraftLocation(null);
                  setShowForm((v) => !v);
                  setSendError('');
                }}
              />

              {/* Khu vực điều khiển tinh gọn: Tiêu đề + Bản đồ + Tải lại API + Ẩn/Hiện bảng tin */}
              <div className="tk-feed-toolbar">
                <div className="tk-feed-title-wrap">
                  <span className={`tk-status-dot ${showFeed ? 'on' : 'off'}`} />
                  <div>
                    <strong>
                      Bảng tin Trikun ({filteredPosts.length}/{posts.length})
                    </strong>
                    <span className="tk-feed-substats">
                      <HardDrive size={12} /> Cục bộ: {localPostsCount} ·{' '}
                      <Cloud size={12} /> API: {apiPostsCount}
                    </span>
                  </div>
                </div>

                <div className="tk-toolbar-actions">
                  {/* Buổi 9 Bài 2: Nút Hiện bản đồ / Ẩn bản đồ */}
                  <button
                    type="button"
                    className={`tk-map-toggle-btn ${showMap ? 'is-active' : ''}`}
                    onClick={() => setShowMap((v) => !v)}
                  >
                    <MapIcon size={15} />
                    <span>{showMap ? 'Ẩn bản đồ' : 'Hiện bản đồ'}</span>
                  </button>

                  <button
                    type="button"
                    className="tk-reload-api-btn"
                    onClick={handleReloadApi}
                    disabled={loading || reloading}
                    title="Tải lại danh sách bài viết từ REST API"
                  >
                    <RefreshCw
                      size={14}
                      className={reloading ? 'tk-spin' : ''}
                    />
                    <span>{reloading ? 'Đang tải...' : 'Tải lại API'}</span>
                  </button>

                  <button
                    type="button"
                    className={`tk-toggle-feed-btn ${showFeed ? '' : 'is-hidden'}`}
                    onClick={() => setShowFeed((prev) => !prev)}
                  >
                    {showFeed ? <EyeOff size={15} /> : <Eye size={15} />}
                    <span>{showFeed ? 'Ẩn tin' : 'Hiện tin'}</span>
                  </button>
                </div>
              </div>

              {/* Buổi 9 Bài 2, Bài 4 & Mở rộng: Vùng hiển thị bản đồ Mapbox cộng đồng */}
              {showMap && (
                <section ref={mapPanelRef} className="map-panel">
                  <div className="tk-map-panel-head">
                    <div>
                      <h2>Bản đồ cộng đồng Trikun Social</h2>
                      <p>
                        Nhấn vào bản đồ hoặc dùng ô tìm kiếm để chọn vị trí tại TP.HCM.
                      </p>
                    </div>
                    {selectedLocation && (
                      <button
                        type="button"
                        className="tk-use-location-btn"
                        onClick={handleUseMapLocationForPost}
                      >
                        <MapPin size={15} />
                        <span>Sử dụng vị trí này cho bài đăng</span>
                      </button>
                    )}
                  </div>

                  <MapView
                    selectedLocation={selectedLocation}
                    onLocationChange={setSelectedLocation}
                  />

                  <div className="tk-map-status-bar">
                    {selectedLocation ? (
                      <p className="tk-map-coords">
                        <MapPin size={14} />
                        <span>
                          <strong>Đã chọn:</strong>{' '}
                          {selectedLocation.placeName
                            ? `${selectedLocation.placeName} · `
                            : ''}
                          {formatCoords(selectedLocation)}
                        </span>
                      </p>
                    ) : (
                      <p className="tk-map-hint">
                        Nhấn vào bản đồ để chọn vị trí.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Bộ lọc chủ đề (CustomSelect có icon), Chỉ xem bài đã thích, Nút Xóa bộ lọc */}
              <div className="tk-filter-bar">
                <div className="tk-filter-group">
                  <span className="tk-filter-label">
                    <Filter size={15} />
                    <span>Chủ đề:</span>
                  </span>
                  <div className="tk-filter-cselect-wrap">
                    <CustomSelect
                      options={FILTER_TOPIC_OPTIONS}
                      value={selectedTopic}
                      onChange={setSelectedTopic}
                      compact
                      ariaLabel="Lọc bài viết theo chủ đề"
                    />
                  </div>
                </div>

                <label
                  className={`tk-liked-filter ${likedOnly ? 'is-active' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={likedOnly}
                    onChange={(e) => setLikedOnly(e.target.checked)}
                  />
                  <Heart size={14} />
                  <span>Chỉ xem bài đã thích</span>
                </label>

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

              {/* Buổi 8: Trạng thái Loading / Reloading / Error khi gọi API */}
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
                  onSelectAuthor={handleSelectProfile}
                  onFocusLocation={handleFocusLocation}
                  onEditPost={handleStartEditPost}
                  onDeletePost={handleDeletePost}
                  onTogglePin={handleTogglePin}
                  highlightedPostId={highlightedPostId}
                  hasActiveFilter={hasActiveFilter}
                  onResetFilters={handleResetFilters}
                />
              ) : (
                <div className="fb-unmounted-card">
                  <EyeOff size={34} color="#0866ff" />
                  <h3>Bảng tin đang tạm ẩn</h3>
                  <p>
                    Nhấn nút bên dưới để mở lại và xem các bài viết mới nhất từ
                    bạn bè nhé.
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
            </>
          )}

          <div className="tk-mobile-footer">
            <Footer />
          </div>
        </main>

        {/* Cột phải: Navigator chọn người đăng để chuyển tài khoản & xem Home riêng */}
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
