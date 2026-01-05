import { blogService } from '../services/blog.service.js';

export const blogController = {
  
  async createPost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const post = await blogService.createPost(req.body, req.user._id, ipAddress);
      // console.log(post);
      res.status(201).json({ success: true, message: 'Blog post created', data: { post } });
    } catch (err) {
      next(err);
    }
  },

  async listPosts(req, res, next) {
    try {
      // Pass optional user to service so it can filter out posts the user marked as not interested
      const result = await blogService.listPosts(req.query, req.user);
      res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
    } catch (err) {
      next(err);
    }
  },

  async listMyPosts(req, res, next) {
    try {
      const result = await blogService.listMyPosts(req.user, req.query);
      res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
    } catch (err) {
      next(err);
    }
  },

  async listMyReposts(req, res, next) {
    try {
      const result = await blogService.listMyReposts(req.user, req.query);
      res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
    } catch (err) {
      next(err);
    }
  },

  async getPost(req, res, next) {
    try {
      const post = await blogService.getPostById(req.params.id, req.user);
      res.status(200).json({ success: true, data: { post } });
    } catch (err) {
      next(err);
    }
  },

  async updatePost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const post = await blogService.updatePost(req.params.id, req.body, req.user, ipAddress);
      res.status(200).json({ success: true, message: 'Blog post updated', data: { post } });
    } catch (err) {
      next(err);
    }
  },

  async deletePost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await blogService.deletePost(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message });
    } catch (err) {
      next(err);
    }
  },

  async likePost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await blogService.likePost(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message, data: { likeCount: result.likeCount } });
    } catch (err) {
      next(err);
    }
  },
  async listLikes(req, res, next) {
    try {
      const likes = await blogService.listLikes(req.params.id);
      res.status(200).json({ success: true, data: { likes } });
    } catch (err) {
      next(err);
    }
  },

  async unlikePost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await blogService.unlikePost(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message, data: { likeCount: result.likeCount } });
    } catch (err) {
      next(err);
    }
  },

  async addComment(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const { content, parentCommentId } = req.body;
      const comment = await blogService.addComment(req.params.id, req.user, content, parentCommentId, ipAddress);
      res.status(201).json({ success: true, message: 'Comment added', data: { comment } });
    } catch (err) {
      next(err);
    }
  },

  async listComments(req, res, next) {
    try {
      const comments = await blogService.listComments(req.params.id);
      res.status(200).json({ success: true, data: { comments } });
    } catch (err) {
      next(err);
    }
  },

  async deleteComment(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await blogService.deleteComment(req.params.commentId, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message });
    } catch (err) {
      next(err);
    }
  },

  async repostPost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const { comment } = req.body;
      const result = await blogService.repostPost(req.params.id, req.user, comment, ipAddress);
      res.status(200).json({ success: true, message: result.message, data: { repostCount: result.repostCount } });
    } catch (err) {
      next(err);
    }
  },

  async unrepostPost(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await blogService.unrepostPost(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message, data: { repostCount: result.repostCount } });
    } catch (err) {
      next(err);
    }
  },

  async listReposts(req, res, next) {
    try {
      const reposts = await blogService.listReposts(req.params.id);
      res.status(200).json({ success: true, data: { reposts } });
    } catch (err) {
      next(err);
    }
  },
  async markNotInterested(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await blogService.markNotInterested(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message, data: { notInterestedCount: result.notInterestedCount, marked: result.marked } });
    } catch (err) {
      next(err);
    }
  },
};
