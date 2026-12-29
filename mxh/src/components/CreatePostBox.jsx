import { PenLine, X } from 'lucide-react';
import { currentUser } from '../data/posts';

// Thanh mở / đóng Form đăng bài bằng toán tử ba ngôi (? :) — Buổi 7 Bài 2
function CreatePostBox({ activeUser = currentUser, showForm, onToggleForm }) {
  const tenGoi = activeUser.name.split(' ').slice(-1)[0];

  return (
    <div className="tk-composer-bar">
      <img
        src={activeUser.avatar}
        alt={activeUser.name}
        className="fb-post-avatar"
        decoding="async"
      />
      <button
        type="button"
        className="tk-composer-input-btn"
        onClick={onToggleForm}
      >
        {showForm
          ? 'Đang mở khung soạn bài viết mới...'
          : `${tenGoi} ơi, bạn đang nghĩ gì thế? Bấm để viết bài nhé!`}
      </button>
      <button
        type="button"
        className={`tk-composer-cta ${showForm ? 'is-open' : ''}`}
        onClick={onToggleForm}
      >
        {showForm ? <X size={15} /> : <PenLine size={15} />}
        <span>{showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}</span>
      </button>
    </div>
  );
}

export default CreatePostBox;
