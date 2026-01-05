import mongoose from 'mongoose';

const jobPostingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['JOB', 'INTERNSHIP', 'SCHOLARSHIP'],
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    companyLogo: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requirements: {
      type: [String],
      default: [],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    qualifications: {
      type: [String],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    location: {
      type: String,
      required: true,
    },
    locationType: {
      type: String,
      enum: ['ONSITE', 'REMOTE', 'HYBRID'],
      default: 'ONSITE',
    },
    experienceLevel: {
      type: String,
      enum: ['ENTRY', 'INTERMEDIATE', 'SENIOR', 'LEAD', 'NOT_APPLICABLE'],
      default: 'ENTRY',
    },
    experienceRequired: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: null },
    },
    employmentType: {
      type: String,
      enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY', 'INTERNSHIP', 'NOT_APPLICABLE'],
      default: 'FULL_TIME',
    },
    salary: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
      currency: { type: String, default: 'USD' },
      period: { type: String, enum: ['HOURLY', 'MONTHLY', 'YEARLY'], default: 'YEARLY' },
    },
    duration: {
      value: { type: Number, default: null },
      unit: { type: String, enum: ['DAYS', 'MONTHS', 'YEARS'], default: 'MONTHS' },
    },
    applicationDeadline: {
      type: Date,
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    numberOfPositions: {
      type: Number,
      default: 1,
      min: 1,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    benefits: {
      type: [String],
      default: [],
    },
    applicationUrl: {
      type: String,
      default: null,
    },
    contactEmail: {
      type: String,
      required: true,
    },
    contactPhone: {
      type: String,
      default: null,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'ACTIVE', 'CLOSED', 'FILLED'],
      default: 'ACTIVE',
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance
jobPostingSchema.index({ title: 'text', description: 'text', company: 'text' });
jobPostingSchema.index({ type: 1, status: 1, isPublished: 1 });
jobPostingSchema.index({ applicationDeadline: 1, status: 1 });
jobPostingSchema.index({ postedBy: 1, type: 1 });

// Virtual for applications
jobPostingSchema.virtual('applications', {
  ref: 'JobApplication',
  localField: '_id',
  foreignField: 'job',
});

const JobPosting = mongoose.model('JobPosting', jobPostingSchema);

export default JobPosting;
