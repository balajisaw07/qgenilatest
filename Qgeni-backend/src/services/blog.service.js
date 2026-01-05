import BlogPost from '../models/BlogPost.js';
import BlogLike from '../models/BlogLike.js';
import BlogComment from '../models/BlogComment.js';
import BlogRepost from '../models/BlogRepost.js';
import AuditLog from '../models/AuditLog.js';
import mongoose from 'mongoose';
import { getPaginationParams, getPaginationResponse } from '../utils/pagination.js';

export const blogService = {
  /** Create a blog post */
  async createPost(data, userId, ipAddress) {
    const {  content , coverImage } = data;
    
    const post = await BlogPost.create({
      // title,
      content,
      // excerpt: excerpt || content.substring(0, 300),
      // tags: tags || [],
      coverImage: coverImage || '',
      // status: status || 'PUBLISHED',
      author: userId,
    });

    await AuditLog.create({
      user: userId,
      action: 'CREATE_BLOG_POST',
      resource: 'BlogPost',
      resourceId: post._id,
      ipAddress,
    });

    return post;
  },

  /** List all published blog posts with pagination */
  async listPosts(query, user) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = { status: 'PUBLISHED' };
    
    if (query.tag) {
      filter.tags = query.tag;
    }
    if (query.author) {
      if (!mongoose.Types.ObjectId.isValid(query.author)) {
        throw { statusCode: 400, message: 'Invalid author id' };
      }
      filter.author = query.author;
    }

    // If we have an authenticated user, exclude posts they've marked as not interested
    if (user && user._id) {
      filter.notInterestedBy = { $ne: user._id };
    }

    const posts = await BlogPost.find(filter)
      .populate('author', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

      // console.log(posts);

    const total = await BlogPost.countDocuments(filter);
    return getPaginationResponse(posts, total, page, limit);
  },

  /** List current user's blog posts (including drafts) */
  async listMyPosts(user, query) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = { author: user._id };
    
    if (query.status) {
      filter.status = query.status.toUpperCase();
    }

    const posts = await BlogPost.find(filter)
      .populate('author', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await BlogPost.countDocuments(filter);
    return getPaginationResponse(posts, total, page, limit);
  },

  /** List current user's reposted blogs */
  async listMyReposts(user, query) {
    const { page, limit, skip } = getPaginationParams(query);
    
    // Fetch user's reposts with populated original post data
    const reposts = await BlogRepost.find({ user: user._id })
      .populate({
        path: 'originalPost',
        populate: { path: 'author', select: 'name email role' }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    // Map reposts to include original post data and repost info
    const repostedPosts = reposts
      .filter(r => r.originalPost && r.originalPost.status === 'PUBLISHED')
      .map(r => ({
        ...r.originalPost.toObject(),
        isRepostedByMe: true,
        repostComment: r.comment,
        repostedAt: r.createdAt,
        repostId: r._id,
      }));

    const total = await BlogRepost.countDocuments({ user: user._id });
    return getPaginationResponse(repostedPosts, total, page, limit);
  },

  /** Get single blog post by ID */
  async getPostById(postId, user) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId).populate('author', 'name email role');
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };

    // Only author or admin can view drafts
    if (post.status === 'DRAFT') {
      const isAuthor = user && post.author._id.toString() === user._id.toString();
      const isAdmin = user && ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
      if (!isAuthor && !isAdmin) {
        throw { statusCode: 403, message: 'Blog post not available' };
      }
    }

    // Increment view count
    post.viewCount += 1;
    await post.save();

    // Check if current user liked and reposted this post
    let isLiked = false;
    let isReposted = false;
    if (user) {
      const like = await BlogLike.findOne({ post: postId, user: user._id });
      isLiked = !!like;
      const repost = await BlogRepost.findOne({ originalPost: postId, user: user._id });
      isReposted = !!repost;
    }

    return { ...post.toObject(), isLiked, isReposted };
  },

  /** Update blog post (author only or admin) */
  async updatePost(postId, data, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId);
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };

    const isAuthor = post.author.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isAuthor && !isAdmin) {
      throw { statusCode: 403, message: 'Not authorized to update this post' };
    }

    const allowedFields = ['title', 'content', 'excerpt', 'tags', 'coverImage', 'status'];
    allowedFields.forEach(field => {
      if (data[field] !== undefined) post[field] = data[field];
    });

    await post.save();
    // console.log(post)

    await AuditLog.create({
      user: user._id,
      action: 'UPDATE_BLOG_POST',
      resource: 'BlogPost',
      resourceId: post._id,
      ipAddress,
    });

    return post;
  },

  /** Delete blog post (author only or admin) */
  async deletePost(postId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId);
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };

    const isAuthor = post.author.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isAuthor && !isAdmin) {
      throw { statusCode: 403, message: 'Not authorized to delete this post' };
    }

    // Delete associated likes, comments, and reposts
    await BlogLike.deleteMany({ post: postId });
    await BlogComment.deleteMany({ post: postId });
    await BlogRepost.deleteMany({ originalPost: postId });
    await post.deleteOne();

    await AuditLog.create({
      user: user._id,
      action: 'DELETE_BLOG_POST',
      resource: 'BlogPost',
      resourceId: postId,
      ipAddress,
      details: { title: post.title },
    });

    return { message: 'Blog post deleted successfully' };
  },

  /** Like a blog post */
  async likePost(postId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId);
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };
    if (post.status !== 'PUBLISHED') {
      throw { statusCode: 400, message: 'Cannot like unpublished posts' };
    }

    const existing = await BlogLike.findOne({ post: postId, user: user._id });
    if (existing) throw { statusCode: 400, message: 'Already liked this post' };

    await BlogLike.create({ post: postId, user: user._id });
    post.likeCount += 1;
    await post.save();

    await AuditLog.create({
      user: user._id,
      action: 'LIKE_BLOG_POST',
      resource: 'BlogLike',
      resourceId: post._id,
      ipAddress,
    });

    return { message: 'Post liked', likeCount: post.likeCount };
  },

  /** List likes for a blog post */

  async listLikes(postId) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const likes = await BlogLike.find({ post: postId })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    return likes;
  },  
  /** Unlike a blog post */
  async unlikePost(postId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const like = await BlogLike.findOne({ post: postId, user: user._id });
    if (!like) throw { statusCode: 404, message: 'Like not found' };

    await like.deleteOne();
    const post = await BlogPost.findById(postId);
    if (post) {
      post.likeCount = Math.max(0, post.likeCount - 1);
      await post.save();
    }

    await AuditLog.create({
      user: user._id,
      action: 'UNLIKE_BLOG_POST',
      resource: 'BlogLike',
      resourceId: postId,
      ipAddress,
    });

    return { message: 'Post unliked', likeCount: post?.likeCount || 0 };
  },

  /** Add comment to blog post */
  async addComment(postId, user, content, parentCommentId, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId);
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };
    if (post.status !== 'PUBLISHED') {
      throw { statusCode: 400, message: 'Cannot comment on unpublished posts' };
    }

    if (parentCommentId && !mongoose.Types.ObjectId.isValid(parentCommentId)) {
      throw { statusCode: 400, message: 'Invalid parent comment id' };
    }

    const comment = await BlogComment.create({
      post: postId,
      user: user._id,
      content,
      parentComment: parentCommentId || null,
    });

    post.commentCount += 1;
    await post.save();

    await AuditLog.create({
      user: user._id,
      action: 'COMMENT_BLOG_POST',
      resource: 'BlogComment',
      resourceId: comment._id,
      ipAddress,
    });

    const populated = await BlogComment.findById(comment._id).populate('user', 'name email role');
    return populated;
  },

  /** List comments for a blog post */
  async listComments(postId) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const comments = await BlogComment.find({ post: postId })
      .populate('user', 'name email role')
      .populate('parentComment')
      .sort({ createdAt: -1 });

    return comments;
  },

  /** Delete comment (author or admin only) */
  async deleteComment(commentId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      throw { statusCode: 400, message: 'Invalid comment id' };
    }

    const comment = await BlogComment.findById(commentId);
    if (!comment) throw { statusCode: 404, message: 'Comment not found' };

    const isAuthor = comment.user.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isAuthor && !isAdmin) {
      throw { statusCode: 403, message: 'Not authorized to delete this comment' };
    }

    const post = await BlogPost.findById(comment.post);
    if (post) {
      post.commentCount = Math.max(0, post.commentCount - 1);
      await post.save();
    }

    await comment.deleteOne();

    await AuditLog.create({
      user: user._id,
      action: 'DELETE_BLOG_COMMENT',
      resource: 'BlogComment',
      resourceId: commentId,
      ipAddress,
    });

    return { message: 'Comment deleted successfully' };
  },

  /** Repost a blog post */
  async repostPost(postId, user, comment, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId);
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };
    if (post.status !== 'PUBLISHED') {
      throw { statusCode: 400, message: 'Cannot repost unpublished posts' };
    }

    // Check if user is trying to repost their own post
    if (post.author.toString() === user._id.toString()) {
      throw { statusCode: 400, message: 'Cannot repost your own post' };
    }

    const existing = await BlogRepost.findOne({ originalPost: postId, user: user._id });
    if (existing) throw { statusCode: 400, message: 'Already reposted this post' };

    await BlogRepost.create({ 
      originalPost: postId, 
      user: user._id,
      comment: comment || '',
    });
    
    post.repostCount += 1;
    await post.save();

    await AuditLog.create({
      user: user._id,
      action: 'REPOST_BLOG_POST',
      resource: 'BlogRepost',
      resourceId: post._id,
      ipAddress,
    });

    return { message: 'Post reposted', repostCount: post.repostCount };
  },

  /** Unrepost a blog post */
  async unrepostPost(postId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const repost = await BlogRepost.findOne({ originalPost: postId, user: user._id });
    if (!repost) throw { statusCode: 404, message: 'Repost not found' };

    await repost.deleteOne();
    const post = await BlogPost.findById(postId);
    if (post) {
      post.repostCount = Math.max(0, post.repostCount - 1);
      await post.save();
    }

    await AuditLog.create({
      user: user._id,
      action: 'UNREPOST_BLOG_POST',
      resource: 'BlogRepost',
      resourceId: postId,
      ipAddress,
    });

    return { message: 'Post unreposted', repostCount: post?.repostCount || 0 };
  },

  /** Get reposts for a blog post */
  async listReposts(postId) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const reposts = await BlogRepost.find({ originalPost: postId })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    return reposts;
  },
  /** Toggle 'not interested' for a blog post for a user */
  async markNotInterested(postId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw { statusCode: 400, message: 'Invalid post id' };
    }

    const post = await BlogPost.findById(postId);
    if (!post) throw { statusCode: 404, message: 'Blog post not found' };

    const userIdStr = user._id.toString();
    const already = post.notInterestedBy && post.notInterestedBy.some(u => u.toString() === userIdStr);
    let marked;
    if (already) {
      post.notInterestedBy = post.notInterestedBy.filter(u => u.toString() !== userIdStr);
      marked = false;
    } else {
      post.notInterestedBy = post.notInterestedBy || [];
      post.notInterestedBy.push(user._id);
      marked = true;
    }

    await post.save();

    await AuditLog.create({
      user: user._id,
      action: marked ? 'MARK_NOT_INTERESTED' : 'UNMARK_NOT_INTERESTED',
      resource: 'BlogPost',
      resourceId: post._id,
      ipAddress,
    });

    return { message: marked ? 'Marked not interested' : 'Removed not interested', notInterestedCount: post.notInterestedBy.length, marked };
  },
};
