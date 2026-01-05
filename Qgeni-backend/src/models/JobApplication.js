import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobPosting',
      required: true,
      index: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'WAITING', 'ACCEPTED', 'WITHDRAWN'],
      default: 'PENDING',
      index: true,
    },
    coverLetter: {
      type: String,
      default: null,
    },
    resume: {
      type: String,
      required: true,
    },
    answers: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    experience: {
      type: Number,
      default: 0,
    },
    education: {
      type: String,
      default: null,
    },
    portfolio: {
      type: String,
      default: null,
    },
    linkedIn: {
      type: String,
      default: null,
    },
    github: {
      type: String,
      default: null,
    },
    additionalInfo: {
      type: String,
      default: null,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: null,
    },
    notes: [
      {
        text: { type: String, required: true },
        addedBy: { 
          type: mongoose.Schema.Types.ObjectId, 
          ref: 'User',
          required: true,
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    interviewSchedule: {
      date: { type: Date, default: null },
      time: { type: String, default: null },
      location: { type: String, default: null },
      type: { 
        type: String, 
        enum: ['PHONE', 'VIDEO', 'ONSITE', 'TECHNICAL', 'HR'], 
        default: null,
      },
      notes: { type: String, default: null },
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound indexes
jobApplicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
jobApplicationSchema.index({ job: 1, status: 1 });
jobApplicationSchema.index({ applicant: 1, status: 1 });

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);

export default JobApplication;
