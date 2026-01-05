import mongoose from 'mongoose';

const contestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Contest title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Contest description is required'],
    },
    startTime: {
      type: Date,
      required: [true, 'Contest start time is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'Contest end time is required'],
    },
    status: {
      type: String,
      enum: ['UPCOMING', 'ONGOING', 'ENDED'],
      default: 'UPCOMING',
      index: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    maxParticipants: {
      type: Number,
      default: null,
      min: 1,
    },
    participantCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    isPublished: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    type: {
      type: String,
      enum: ['MIXED', 'CODING_ONLY', 'MCQ_ONLY'],
      default: 'MIXED',
    },
    supportedLanguages: {
      type: [String],
      default: ['javascript', 'python', 'java', 'cpp'],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure endTime is after startTime
contestSchema.pre('save', function (next) {
  if (this.endTime <= this.startTime) {
    return next({ statusCode: 400, message: 'End time must be after start time' });
  }

  // Compute status based on current time if dates changed
  const now = new Date();
  if (now < this.startTime) this.status = 'UPCOMING';
  else if (now >= this.startTime && now <= this.endTime) this.status = 'ONGOING';
  else this.status = 'ENDED';

  next();
});

// Secondary index for time-based queries
contestSchema.index({ startTime: 1, endTime: 1 });

const Contest = mongoose.model('Contest', contestSchema);

export default Contest;
