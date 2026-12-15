import { Lock } from 'lucide-react';
import { currentUser } from '../data/posts';

// Thanh đăng bài ở trạng thái tạm khóa (chưa triển khai chức năng đăng bài)
function CreatePostBox() {
  return (
    <div className="tk-composer-bar is-disabled" aria-disabled="true">
      <img
        src={currentUser.avatar}
        alt={currentUser.name}
        className="fb-post-avatar"
        decoding="async"
      />
      <button
        type="button"
        className="tk-composer-input-btn"
        disabled
        title="Chức năng đăng bài chưa được mở"
      >
        Trí ơi, bạn đang nghĩ gì thế? (Chưa mở đăng bài)
      </button>
      <button
        type="button"
        className="tk-composer-cta is-locked"
        disabled
        title="Chức năng đăng bài chưa được mở"
      >
        <Lock size={15} />
        <span>Viết bài</span>
      </button>
    </div>
  );
}

export default CreatePostBox;
