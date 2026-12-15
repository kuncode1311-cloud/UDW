// Các hàm hỗ trợ cho phần bình luận mẫu

// Đếm tổng số bình luận (tính cả các phản hồi con bên trong)
export function countAllComments(comments = []) {
  return comments.reduce(
    (tong, item) => tong + 1 + countAllComments(item.replies || []),
    0
  );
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
