import Like from '../models/Like.js';
import Comment from '../models/Comment.js';

export async function serializePosts(posts, viewerId) {
  if (!posts.length) return [];

  const postIds = posts.map((p) => p._id);

  const [likeCounts, commentCounts, myLikes] = await Promise.all([
    Like.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: '$post', n: { $sum: 1 } } },
    ]),
    Comment.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: '$post', n: { $sum: 1 } } },
    ]),
    viewerId
      ? Like.find({ post: { $in: postIds }, user: viewerId }).select('post').lean()
      : Promise.resolve([]),
  ]);

  const likeMap = new Map(likeCounts.map((r) => [r._id.toString(), r.n]));
  const commentMap = new Map(commentCounts.map((r) => [r._id.toString(), r.n]));
  const liked = new Set(myLikes.map((l) => l.post.toString()));

  return posts.map((p) => {
    const id = p._id.toString();
    const author = p.user && typeof p.user === 'object' ? p.user : null;
    return {
      id,
      content: p.content,
      createdAt: p.createdAt,
      author: author
        ? {
            id: author._id,
            username: author.username,
            avatarUrl: author.avatarUrl || '',
          }
        : { id: p.user, username: '[deleted]', avatarUrl: '' },
      likeCount: likeMap.get(id) || 0,
      commentCount: commentMap.get(id) || 0,
      likedByMe: liked.has(id),
      isMine: viewerId ? author?._id?.toString() === viewerId : false,
    };
  });
}
