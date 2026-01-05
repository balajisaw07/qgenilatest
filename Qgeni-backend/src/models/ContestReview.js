import mongoose from 'mongoose';

const contestReviewSchema = new mongoose.Schema(
  {
    contest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    review: {
      type: String,
      default: '',
      trim: true,
    },
    reply: {
      type: String,
      default: null,
    },
    replyBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    replyAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Unique review per user per contest
contestReviewSchema.index({ contest: 1, user: 1 }, { unique: true });

const ContestReview = mongoose.model('ContestReview', contestReviewSchema);

export default ContestReview;
