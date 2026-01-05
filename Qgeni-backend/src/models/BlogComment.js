import mongoose from 'mongoose';

const blogCommentSchema = new mongoose.Schema(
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
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BlogComment',
      default: null,
    },
  },
  { timestamps: true }
);

blogCommentSchema.index({ post: 1, createdAt: -1 });
blogCommentSchema.index({ parentComment: 1 });

const BlogComment = mongoose.model('BlogComment', blogCommentSchema);

export default BlogComment;
