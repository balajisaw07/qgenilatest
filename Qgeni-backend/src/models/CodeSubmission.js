import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema(
  {
    testCaseId: { type: mongoose.Schema.Types.ObjectId },
    passed: { type: Boolean, required: true },
    input: { type: String, default: '' },
    expectedOutput: { type: String, default: '' },
    actualOutput: { type: String, default: '' },
    executionTime: { type: Number, default: 0 }, // in milliseconds
    memoryUsed: { type: Number, default: 0 }, // in KB
    error: { type: String, default: '' },
  },
  { _id: false }
);

const codeSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest',
      required: true,
      index: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContestQuestion',
      required: true,
      index: true,
    },
    language: {
      type: String,
      required: true,
      enum: ['javascript', 'python', 'java', 'cpp', 'c', 'go', 'rust'],
    },
    code: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED', 'MEMORY_LIMIT_EXCEEDED', 'RUNTIME_ERROR', 'COMPILATION_ERROR'],
      default: 'PENDING',
      index: true,
    },
    testResults: [testResultSchema],
    totalTestCases: {
      type: Number,
      default: 0,
    },
    passedTestCases: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
    },
    executionTime: {
      type: Number,
      default: 0, // Total execution time in ms
    },
    memoryUsed: {
      type: Number,
      default: 0, // Peak memory in KB
    },
    errorMessage: {
      type: String,
      default: '',
    },
    isTestRun: {
      type: Boolean,
      default: false, // true for "Run" button, false for "Submit" button
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
codeSubmissionSchema.index({ user: 1, contest: 1, question: 1 });
codeSubmissionSchema.index({ contest: 1, status: 1, createdAt: -1 });

const CodeSubmission = mongoose.model('CodeSubmission', codeSubmissionSchema);

export default CodeSubmission;
