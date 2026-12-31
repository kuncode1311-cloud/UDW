import { assetUrl } from '../utils/assetUrl';

// Dữ liệu hồ sơ cá nhân của từng thành viên trên Trikun Social
// Mỗi tài khoản có thông tin cơ bản, tiểu sử, địa chỉ và tọa độ [lng, lat] tại TP.HCM

export const CURRENT_USER_ID = 'u-tri';

export const USERS = [
  {
    id: 'u-tri',
    name: 'Lê Minh Trí',
    role: 'MSSV: 501240045',
    className: 'Lớp Ứng dụng Web · K24',
    avatar: assetUrl('images/chibi-avatar-tri.jpg'),
    cover: assetUrl('images/chibi-community.jpg'),
    bio: 'Sinh viên CNTT thích làm giao diện React sạch đẹp, tối giản và dễ dùng.',
    address: 'Quận 1, TP. Hồ Chí Minh',
    location: {
      lng: 106.7009,
      lat: 10.7769,
      placeName: 'Trung tâm Quận 1, TP. Hồ Chí Minh',
    },
    online: true,
    status: 'Đang hoạt động',
  },
  {
    id: 'u-minhanh',
    name: 'Nguyễn Minh Anh',
    role: 'Lớp Ứng dụng Web',
    className: 'Nhóm Front-end UI',
    avatar: assetUrl('images/chibi-avatar-minhanh.jpg'),
    cover: assetUrl('images/chibi-web-desk.jpg'),
    bio: 'Mê thiết kế giao diện thân thiện, màu sắc hài hòa và học React mỗi sáng.',
    address: 'Quận 3, TP. Hồ Chí Minh',
    location: {
      lng: 106.6889,
      lat: 10.7844,
      placeName: 'Hồ Con Rùa, Quận 3, TP.HCM',
    },
    online: true,
    status: 'Đang hoạt động',
  },
  {
    id: 'u-quocbao',
    name: 'Trần Quốc Bảo',
    role: 'Nhóm Thiết kế',
    className: 'Nhóm UI/UX & Vite',
    avatar: assetUrl('images/chibi-avatar-quocbao.jpg'),
    cover: assetUrl('images/chibi-ui-design.jpg'),
    bio: 'Cà phê sữa đá + Vite + React là combo hoàn hảo cho mọi buổi đồ án.',
    address: 'Quận 5, TP. Hồ Chí Minh',
    location: {
      lng: 106.6822,
      lat: 10.7626,
      placeName: 'Đường Nguyễn Văn Cừ, Quận 5, TP.HCM',
    },
    online: true,
    status: 'Đang hoạt động',
  },
  {
    id: 'u-hoainam',
    name: 'Lê Hoài Nam',
    role: 'Nhóm Đồ án',
    className: 'Nhóm Kiến trúc Component',
    avatar: assetUrl('images/chibi-avatar-hoainam.jpg'),
    cover: assetUrl('images/chibi-components.jpg'),
    bio: 'Thích chia nhỏ component rõ ràng, code ngắn gọn và dễ bảo trì.',
    address: 'TP. Thủ Đức, TP. Hồ Chí Minh',
    location: {
      lng: 106.7718,
      lat: 10.8506,
      placeName: 'Khu Công nghệ cao, TP. Thủ Đức',
    },
    online: true,
    status: 'Đang hoạt động',
  },
  {
    id: 'u-thuha',
    name: 'Phạm Thu Hà',
    role: 'Nhóm Học tập',
    className: 'Nhóm Kiểm thử & Nội dung',
    avatar: assetUrl('images/chibi-avatar-thuha.jpg'),
    cover: assetUrl('images/chibi-team-project.jpg'),
    bio: 'Luôn hào hứng với các buổi học nhóm, review giao diện và ghi chú bài giảng.',
    address: 'Quận 10, TP. Hồ Chí Minh',
    location: {
      lng: 106.6678,
      lat: 10.7731,
      placeName: 'Khu vực Đại học Bách Khoa, Quận 10, TP.HCM',
    },
    online: true,
    status: 'Đang hoạt động',
  },
  {
    id: 'u-giahuy',
    name: 'Võ Gia Huy',
    role: 'Lớp Ứng dụng Web',
    className: 'Nhóm Cộng đồng Trikun',
    avatar: assetUrl('images/chibi-avatar-giahuy.jpg'),
    cover: assetUrl('images/chibi-community.jpg'),
    bio: 'Chia sẻ năng lượng tích cực và lưu giữ kỷ niệm sinh viên trên Trikun Social.',
    address: 'Quận Bình Thạnh, TP. Hồ Chí Minh',
    location: {
      lng: 106.7218,
      lat: 10.7951,
      placeName: 'Landmark 81, Bình Thạnh, TP.HCM',
    },
    online: false,
    status: 'Hoạt động 6 phút trước',
  },
];

// Tài khoản sinh viên đang đăng nhập mặc định
export const currentUser = USERS.find((u) => u.id === CURRENT_USER_ID) || USERS[0];

// Danh sách bạn bè lớp học (loại trừ tài khoản hiện tại nếu cần)
export const onlineContacts = USERS.filter((u) => u.id !== CURRENT_USER_ID);

// Tìm hồ sơ thành viên theo id
export function findUserById(userId) {
  return USERS.find((u) => u.id === userId) || null;
}

// Tìm hồ sơ thành viên theo tên hiển thị (dùng khi bấm vào tên tác giả trên bài viết)
export function findUserByName(name) {
  if (!name) return null;
  const normalized = name.trim().toLowerCase();
  return USERS.find((u) => u.name.toLowerCase() === normalized) || null;
}
