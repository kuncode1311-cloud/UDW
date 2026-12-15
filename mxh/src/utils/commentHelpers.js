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

// Tăng lượt thích / cảm xúc cho một bình luận bất kỳ (cập nhật bất biến)
export function reactInCommentTree(comments, targetId, reactionId = 'like') {
  return comments.map((comment) => {
    if (comment.id === targetId) {
      return {
        ...comment,
        liked: true,
        userReaction: reactionId,
        likes: comment.likes + 1,
      };
    }

    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: reactInCommentTree(comment.replies, targetId, reactionId),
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
