// Các hàm hỗ trợ xử lý danh sách bình luận lồng nhau

// Đếm tổng số bình luận (tính cả các phản hồi con bên trong)
export function countAllComments(comments = []) {
  return comments.reduce(
    (tong, item) => tong + 1 + countAllComments(item.replies || []),
    0
  );
}

// Thêm phản hồi mới vào đúng bình luận đang được trả lời
export function addReplyToCommentTree(comments, targetId, newReply) {
  return comments.map((comment) => {
    if (comment.id === targetId) {
      return {
        ...comment,
        replies: [...(comment.replies || []), newReply],
      };
    }

    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: addReplyToCommentTree(comment.replies, targetId, newReply),
      };
    }

    return comment;
  });
}

// Bật hoặc hủy thích cho một bình luận bất kỳ
export function toggleLikeInCommentTree(comments, targetId) {
  return comments.map((comment) => {
    if (comment.id === targetId) {
      const nextLiked = !comment.liked;
      return {
        ...comment,
        liked: nextLiked,
        likes: nextLiked ? comment.likes + 1 : Math.max(0, comment.likes - 1),
      };
    }

    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: toggleLikeInCommentTree(comment.replies, targetId),
      };
    }

    return comment;
  });
}

// Lấy giờ:phút hiện tại (vd: "08:35")
export function getCurrentTimeLabel() {
  const now = new Date();
  const gio = String(now.getHours()).padStart(2, '0');
  const phut = String(now.getMinutes()).padStart(2, '0');
  return `${gio}:${phut}`;
}
