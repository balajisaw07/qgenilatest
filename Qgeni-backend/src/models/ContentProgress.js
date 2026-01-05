import mongoose from 'mongoose';

const contentProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    content: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CourseContent',
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    // For quiz/question answers
    userAnswer: {
      type: String,
      default: null,
    },
    isCorrect: {
      type: Boolean,
      default: null,
    },
    // For video tracking
    watchedDuration: {
      type: Number, // in seconds
      default: 0,
    },
    // For assignments
    submissionText: {
      type: String,
      default: null,
    },
    submissionFiles: [{
      name: String,
      url: String,
    }],
    submittedAt: {
      type: Date,
      default: null,
    },
    grade: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    feedback: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique progress per user per content
contentProgressSchema.index({ user: 1, content: 1 }, { unique: true });
contentProgressSchema.index({ user: 1, course: 1 });

const ContentProgress = mongoose.model('ContentProgress', contentProgressSchema);

export default ContentProgress;
