import mongoose from 'mongoose';

const contestParticipationSchema = new mongoose.Schema(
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
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    score: {
      type: Number,
      default: null,
      min: 0,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'SUBMITTED'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

// Unique participation per user per contest
contestParticipationSchema.index({ contest: 1, user: 1 }, { unique: true });

const ContestParticipation = mongoose.model('ContestParticipation', contestParticipationSchema);

export default ContestParticipation;
