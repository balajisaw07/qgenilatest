import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'ContestQuestion', required: true },
    type: { type: String, enum: ['MCQ', 'CODING', 'TEXT'], required: true },
    // For MCQ: array of selected option indexes
    selectedIndexes: { type: [Number], default: undefined },
    // For CODING: array of outputs corresponding to tests by index
    outputs: { type: [String], default: undefined },
    // For TEXT: submitted text
    text: { type: String, default: '' },
    // Per-question score
    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
  },
  { _id: false }
);

const contestSubmissionSchema = new mongoose.Schema(
  {
    contest: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    answers: [answerSchema],
    totalScore: { type: Number, default: 0 },
    autoScored: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

contestSubmissionSchema.index({ contest: 1, user: 1 }, { unique: true });

const ContestSubmission = mongoose.model('ContestSubmission', contestSubmissionSchema);

export default ContestSubmission;
