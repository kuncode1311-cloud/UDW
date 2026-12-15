import { useState } from 'react';
import { SendHorizontal, ThumbsUp } from 'lucide-react';
import { currentUser } from '../data/posts';

// Hiển thị 1 bình luận và các bình luận con bên trong (đệ quy)
function CommentItem({ comment, postId, onReply, onLikeComment }) {
  const [dangTraLoi, setDangTraLoi] = useState(false);
  const [noiDungTraLoi, setNoiDungTraLoi] = useState('');

  const danhSachPhanHoi = comment.replies || [];

  function guiPhanHoi(e) {
    e.preventDefault();
    const text = noiDungTraLoi.trim();
    if (!text) return;

    onReply(postId, comment.id, `@${comment.author} ${text}`);
    setNoiDungTraLoi('');
    setDangTraLoi(false);
  }

  return (
    <div className="fb-comment-node">
      <div className="fb-comment-row">
        <img
          src={comment.avatar}
          alt={comment.author}
          className="fb-comment-avatar"
        />

        <div className="fb-comment-body">
          <div className="fb-comment-bubble-wrap">
            <div className="fb-comment-bubble">
              <strong className="fb-comment-author">{comment.author}</strong>
              <p className="fb-comment-text">{comment.content}</p>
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

          {/* Hiển thị các bình luận lồng bên trong (nếu có) */}
          {danhSachPhanHoi.length > 0 && (
            <div className="fb-replies-block">
              <div className="fb-replies-list">
                {danhSachPhanHoi.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    postId={postId}
                    onReply={onReply}
                    onLikeComment={onLikeComment}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommentItem;
