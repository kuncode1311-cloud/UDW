// Thông tin sinh viên đang đăng nhập
export const currentUser = {
  id: 'u-tri',
  name: 'Lê Minh Trí',
  role: 'MSSV: 501240045',
  avatar: './images/chibi-avatar-tri.jpg',
};

// Danh sách 5 tin nổi bật (Story chibi môn Ứng dụng Web)
export const initialStories = [
  {
    id: 'st-1',
    author: 'Nguyễn Minh Anh',
    avatar: './images/chibi-avatar-minhanh.jpg',
    image: './images/chibi-web-desk.jpg',
    caption: 'Góc học Web sáng sớm ✨',
  },
  {
    id: 'st-2',
    author: 'Trần Quốc Bảo',
    avatar: './images/chibi-avatar-quocbao.jpg',
    image: './images/chibi-ui-design.jpg',
    caption: 'Lên ý tưởng UI cùng cà phê ☕',
  },
  {
    id: 'st-3',
    author: 'Phạm Thu Hà',
    avatar: './images/chibi-avatar-thuha.jpg',
    image: './images/chibi-components.jpg',
    caption: 'Ghép khối giao diện cực vui 🧩',
  },
  {
    id: 'st-4',
    author: 'Lê Hoài Nam',
    avatar: './images/chibi-avatar-hoainam.jpg',
    image: './images/chibi-team-project.jpg',
    caption: 'Làm bài nhóm cùng cả lớp 🚀',
  },
  {
    id: 'st-5',
    author: 'Võ Gia Huy',
    avatar: './images/chibi-avatar-giahuy.jpg',
    image: './images/chibi-community.jpg',
    caption: 'Chào mừng đến Trikun Social 🎉',
  },
];

// Danh sách bạn bè lớp học ở cột phải
export const onlineContacts = [
  {
    id: 'c-1',
    name: 'Nguyễn Minh Anh',
    status: 'Đang hoạt động',
    avatar: './images/chibi-avatar-minhanh.jpg',
    online: true,
  },
  {
    id: 'c-2',
    name: 'Trần Quốc Bảo',
    status: 'Đang hoạt động',
    avatar: './images/chibi-avatar-quocbao.jpg',
    online: true,
  },
  {
    id: 'c-3',
    name: 'Lê Hoài Nam',
    status: 'Đang hoạt động',
    avatar: './images/chibi-avatar-hoainam.jpg',
    online: true,
  },
  {
    id: 'c-4',
    name: 'Phạm Thu Hà',
    status: 'Đang hoạt động',
    avatar: './images/chibi-avatar-thuha.jpg',
    online: true,
  },
  {
    id: 'c-5',
    name: 'Võ Gia Huy',
    status: 'Hoạt động 6 phút trước',
    avatar: './images/chibi-avatar-giahuy.jpg',
    online: false,
  },
];

// Ảnh chibi gợi ý nhanh khi tạo bài viết mới
export const samplePhotoPresets = [
  { label: 'Góc học Web', url: './images/chibi-web-desk.jpg' },
  { label: 'Thiết kế UI', url: './images/chibi-ui-design.jpg' },
  { label: 'Làm việc nhóm', url: './images/chibi-team-project.jpg' },
  { label: 'Ghép giao diện', url: './images/chibi-components.jpg' },
];

// Danh sách chủ đề bài viết (dùng cho Form đăng bài và Bộ lọc chủ đề)
export const POST_TOPICS = ['Học tập', 'Công nghệ', 'Chia sẻ', 'Sự kiện'];

// 5 bài viết mẫu ban đầu với bộ ảnh chibi 3D chủ đề môn Ứng dụng Web
// (Có cả bài dài > 120 ký tự và bài ngắn <= 120 ký tự để kiểm tra Xem thêm / Thu gọn)
export const initialPosts = [
  {
    id: 1,
    author: 'Nguyễn Minh Anh',
    avatar: './images/chibi-avatar-minhanh.jpg',
    topic: 'Học tập',
    badge: 'Lớp Ứng dụng Web',
    time: '08:30',
    privacy: 'public',
    feeling: 'đang cảm thấy hào hứng 🚀',
    content:
      'Sáng nay trời mát mẻ quá, ngồi hoàn thiện xong giao diện mạng xã hội Trikun Social của môn Ứng dụng Web mà thấy ưng ý ghê! Chúc cả nhà một ngày học tập thật nhiều cảm hứng nhé. #TrikunSocial #UngDungWeb #SinhVien',
    images: ['./images/chibi-web-desk.jpg'],
    likes: 4,
    liked: false,
    userReaction: null,
    comments: [
      {
        id: 'cmt-101',
        author: 'Trần Quốc Bảo',
        avatar: './images/chibi-avatar-quocbao.jpg',
        content: 'Nhìn góc bàn học và giao diện tươi sáng dễ thương quá Minh Anh ơi!',
        time: '08:35',
        likes: 3,
        liked: false,
        replies: [
          {
            id: 'cmt-102',
            author: 'Nguyễn Minh Anh',
            avatar: './images/chibi-avatar-minhanh.jpg',
            content:
              '@Trần Quốc Bảo Cảm ơn Bảo nha, mới sắp xếp lại tối qua để hôm nay làm bài thực hành cho mượt đó!',
            time: '08:37',
            likes: 2,
            liked: false,
            replies: [
              {
                id: 'cmt-103',
                author: 'Lê Minh Trí',
                avatar: './images/chibi-avatar-tri.jpg',
                content:
                  '@Nguyễn Minh Anh Đỉnh quá, nhìn muốn mở máy lên thiết kế tiếp liền luôn 👏',
                time: '08:40',
                likes: 1,
                liked: false,
                replies: [],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    author: 'Trần Quốc Bảo',
    avatar: './images/chibi-avatar-quocbao.jpg',
    topic: 'Công nghệ',
    badge: 'Nhóm Thiết kế',
    time: '09:15',
    privacy: 'public',
    feeling: 'đang cảm thấy sáng tạo ✨',
    content:
      'Vừa làm ly cà phê sữa đá vừa cùng bạn phác thảo bố cục trang web bằng React và Vite. Phối màu đậm rõ, chia component gọn gàng nhìn hiện đại hơn hẳn luôn! #ThietKeUI #CongNghe #UngDungWeb',
    images: ['./images/chibi-ui-design.jpg', './images/chibi-web-desk.jpg'],
    likes: 7,
    liked: false,
    userReaction: null,
    comments: [
      {
        id: 'cmt-201',
        author: 'Phạm Thu Hà',
        avatar: './images/chibi-avatar-thuha.jpg',
        content: 'Hai bạn chăm chỉ quá, cuối tuần cho mình đi học nhóm chung với nhé!',
        time: '09:22',
        likes: 2,
        liked: false,
        replies: [
          {
            id: 'cmt-202',
            author: 'Trần Quốc Bảo',
            avatar: './images/chibi-avatar-quocbao.jpg',
            content:
              '@Phạm Thu Hà Nhất trí luôn Hà ơi, quán ngay gần trường mình cực yên tĩnh!',
            time: '09:25',
            likes: 1,
            liked: false,
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    author: 'Lê Hoài Nam',
    avatar: './images/chibi-avatar-hoainam.jpg',
    topic: 'Công nghệ',
    badge: 'Nhóm Đồ án',
    time: '10:00',
    privacy: 'friends',
    feeling: 'đang rất tâm đắc 💡',
    content:
      'Chia nhỏ từng component rồi ghép lại giúp code React dễ đọc và bảo trì nhanh hơn hẳn! #HocWeb #React',
    images: ['./images/chibi-components.jpg'],
    likes: 2,
    liked: false,
    userReaction: null,
    comments: [],
  },
  {
    id: 4,
    author: 'Phạm Thu Hà',
    avatar: './images/chibi-avatar-thuha.jpg',
    topic: 'Học tập',
    badge: 'Nhóm Học tập',
    time: '11:20',
    privacy: 'public',
    feeling: 'đang cảm thấy biết ơn 🥰',
    content:
      'Một buổi học nhóm môn Ứng dụng Web thật năng suất cùng các thành viên siêu dễ thương! Cảm ơn mọi người đã cùng nhau góp ý, kiểm thử từng chức năng và hoàn thành sản phẩm đúng hạn. #HocNhom #DongDoi #ThanhXuan',
    images: [
      './images/chibi-team-project.jpg',
      './images/chibi-components.jpg',
      './images/chibi-ui-design.jpg',
    ],
    likes: 9,
    liked: false,
    userReaction: null,
    comments: [
      {
        id: 'cmt-401',
        author: 'Võ Gia Huy',
        avatar: './images/chibi-avatar-giahuy.jpg',
        content:
          'Nhóm mình làm việc ăn ý quá, buổi sau đi ăn mừng nha mọi người 😂',
        time: '11:30',
        likes: 4,
        liked: false,
        replies: [],
      },
    ],
  },
  {
    id: 5,
    author: 'Võ Gia Huy',
    avatar: './images/chibi-avatar-giahuy.jpg',
    topic: 'Chia sẻ',
    badge: 'Lớp Ứng dụng Web',
    time: '13:45',
    privacy: 'public',
    feeling: 'đang hào hứng 🔥',
    content:
      'Chào mừng mọi người đến với Trikun Social! Cùng chia sẻ khoảnh khắc học tập vui vẻ mỗi ngày nhé. #TrikunSocial',
    images: ['./images/chibi-community.jpg'],
    likes: 3,
    liked: false,
    userReaction: null,
    comments: [],
  },
];
