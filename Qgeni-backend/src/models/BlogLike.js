import mongoose from 'mongoose';

const blogLikeSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BlogPost',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Ensure one like per user per post
blogLikeSchema.index({ post: 1, user: 1 }, { unique: true });

const BlogLike = mongoose.model('BlogLike', blogLikeSchema);

export default BlogLike;
