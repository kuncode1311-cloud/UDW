import { useState } from 'react';
import { SendHorizontal, ThumbsUp } from 'lucide-react';
import { currentUser } from '../data/posts';

// Tách phần @Tên ở đầu bình luận để tô màu nổi bật (giống tag tên trên Facebook)
function hienThiNoiDungBinhLuan(text) {
  const match = text.match(/^(@[A-ZÀ-Ỹa-zà-ỹ0-9_]+(?:\s+[A-ZÀ-Ỹ][a-zà-ỹÀ-Ỹ]*){0,3})(\s+.*)?$/);
  if (!match) return text;

  const [, tagTen, phanConLai] = match;
  return (
    <>
      <span className="tk-mention-tag">{tagTen}</span>
      {phanConLai || ''}
    </>
  );
}

// Hiển thị 1 bình luận và các phản hồi con (chỉ thụt lề tối đa 1 cấp như Facebook để không bị lệch vào trong quá nhiều)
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
                <span className="fb-mini-thumb">
                  <ThumbsUp size={10} fill="#ffffff" strokeWidth={0} />
                </span>
                {comment.likes}
              </span>
            )}
          </div>

          <div className="fb-comment-actions">
            <span className="fb-comment-time">{comment.time}</span>
            <button
              type="button"
              className={`fb-comment-act-btn ${comment.liked ? 'is-liked' : ''}`}
              onClick={() => onLikeComment(postId, comment.id)}
            >
              Thích
            </button>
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

      {/* Các phản hồi con: chỉ thụt lề 1 lần ở cấp 0, từ cấp 1 trở đi xếp thẳng hàng gọn đẹp như Facebook */}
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
