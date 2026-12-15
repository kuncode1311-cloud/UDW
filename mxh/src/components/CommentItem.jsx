import { useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { currentUser, onlineContacts } from '../data/posts';
import { CommentReactionButton, ReactionIcon } from './ReactionPicker';

// Danh sách tên thành viên để nhận diện chính xác @Tag (không nuốt chữ viết hoa kế tiếp)
const KNOWN_NAMES = [
  currentUser.name,
  ...onlineContacts.map((item) => item.name),
].sort((a, b) => b.length - a.length);

// Tách phần @Tên ở đầu bình luận để tô màu nổi bật
function hienThiNoiDungBinhLuan(text) {
  if (!text.startsWith('@')) return text;

  const matchedName = KNOWN_NAMES.find(
    (name) =>
      text.startsWith(`@${name} `) || text === `@${name}`
  );

  if (matchedName) {
    const tagTen = `@${matchedName}`;
    return (
      <>
        <span className="tk-mention-tag">{tagTen}</span>
        {text.slice(tagTen.length)}
      </>
    );
  }

  // Fallback nếu người dùng tự gõ @tên khác
  const fallback = text.match(/^(@\S+(?:\s+[A-ZÀ-Ỹ][a-zà-ỹ]+){0,2})(\s+.*)?$/);
  if (!fallback) return text;

  return (
    <>
      <span className="tk-mention-tag">{fallback[1]}</span>
      {fallback[2] || ''}
    </>
  );
}

// Hiển thị 1 bình luận gọn đẹp + hỗ trợ đủ 7 cảm xúc động & phản hồi lồng nhau
function CommentItem({
  comment,
  postId,
  depth = 0,
  onReply,
  onLikeComment,
}) {
  const [dangTraLoi, setDangTraLoi] = useState(false);
  const [noiDungTraLoi, setNoiDungTraLoi] = useState('');

  const danhSachPhanHoi = comment.replies || [];
  const laPhanHoi = depth > 0;
  const camXucHienTai = comment.userReaction || (comment.liked ? 'like' : null);

  function guiPhanHoi(e) {
    e.preventDefault();
    const text = noiDungTraLoi.trim();
    if (!text) return;

    const noiDungGui = text.startsWith('@')
      ? text
      : `@${comment.author} ${text}`;

    onReply(postId, comment.id, noiDungGui);
    setNoiDungTraLoi('');
    setDangTraLoi(false);
  }

  return (
    <div className={`fb-comment-node ${laPhanHoi ? 'is-reply' : ''}`}>
      <div className="fb-comment-row">
        <img
          src={comment.avatar}
          alt={comment.author}
          className={`fb-comment-avatar ${laPhanHoi ? 'small' : ''}`}
        />

        <div className="fb-comment-body">
          <div className="fb-comment-bubble-wrap">
            <div className={`fb-comment-bubble ${laPhanHoi ? 'is-reply' : ''}`}>
              <strong className="fb-comment-author">{comment.author}</strong>
              <p className="fb-comment-text">
                {hienThiNoiDungBinhLuan(comment.content)}
              </p>
            </div>

            {comment.likes > 0 && (
              <span className="fb-comment-like-pill">
                <ReactionIcon type={camXucHienTai || 'like'} size={15} />
                <span>{comment.likes}</span>
              </span>
            )}
          </div>

          <div className="fb-comment-actions">
            <span className="fb-comment-time">{comment.time}</span>
            <CommentReactionButton
              currentReaction={camXucHienTai}
              onReact={(reactionId) =>
                onLikeComment(postId, comment.id, reactionId)
              }
            />
            <button
              type="button"
              className="fb-comment-act-btn"
              onClick={() => setDangTraLoi((prev) => !prev)}
            >
              Phản hồi
            </button>
          </div>

          {/* Ô nhập phản hồi cho bình luận này */}
          {dangTraLoi && (
            <form className="fb-reply-form" onSubmit={guiPhanHoi}>
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="fb-comment-avatar small"
              />
              <div className="fb-comment-input-box">
                <input
                  type="text"
                  value={noiDungTraLoi}
                  onChange={(e) => setNoiDungTraLoi(e.target.value)}
                  placeholder={`Phản hồi ${comment.author}...`}
                  autoFocus
                />
                <button
                  type="submit"
                  className="fb-send-btn"
                  disabled={!noiDungTraLoi.trim()}
                  aria-label="Gửi phản hồi"
                >
                  <SendHorizontal size={15} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Chỉ thụt lề 1 cấp ở cấp 0, từ cấp 1 trở đi xếp thẳng hàng gọn đẹp */}
      {danhSachPhanHoi.length > 0 && (
        <div
          className={`fb-replies-block ${depth === 0 ? 'is-indented' : 'is-flat'}`}
        >
          <div className="fb-replies-list">
            {danhSachPhanHoi.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                depth={depth + 1}
                onReply={onReply}
                onLikeComment={onLikeComment}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CommentItem;
