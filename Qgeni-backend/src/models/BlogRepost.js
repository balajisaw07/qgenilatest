import mongoose from 'mongoose';

const blogRepostSchema = new mongoose.Schema(
  {
    originalPost: {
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
    comment: {
      type: String,
      maxlength: 500,
      default: '',
    },
  },
  { timestamps: true }
);

// Ensure one repost per user per post
blogRepostSchema.index({ originalPost: 1, user: 1 }, { unique: true });

const BlogRepost = mongoose.model('BlogRepost', blogRepostSchema);

export default BlogRepost;
