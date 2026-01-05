import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    expectedOutput: { type: String, required: true },
    isPublic: { type: Boolean, default: false }, // Public test cases are visible to users
    weight: { type: Number, default: 1 },
    explanation: { type: String, default: '' },
  },
  { _id: true }
);

const contestQuestionSchema = new mongoose.Schema(
  {
    contest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['MCQ', 'CODING', 'CODING_MCQ'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    order: { type: Number, default: 0 },
    points: { type: Number, default: 1, min: 0 },

    // MCQ & CODING_MCQ (MCQ with code snippet)
    options: [optionSchema],
    
    // CODING_MCQ specific - code snippet to display with the question
    codeSnippet: { type: String, default: '' },
    codeLanguage: { type: String, default: 'javascript' },

    // CODING
    problemStatement: { type: String, default: '' }, // Detailed problem description in markdown
    inputFormat: { type: String, default: '' }, // Input format description
    outputFormat: { type: String, default: '' }, // Output format description
    constraints: { type: String, default: '' }, // Constraints (e.g., 1 <= n <= 10^5)
    examples: [{ 
      input: String, 
      output: String, 
      explanation: String,
      isPublic: { type: Boolean, default: true } // Public examples are visible to users
    }], // Example test cases with explanations
    hints: [String], // Array of hints
    starterCode: { 
      type: Map, 
      of: String, 
      default: {} 
    }, // Language-specific starter code { javascript: '...', python: '...' }
    functionName: { type: String, default: 'solve' }, // Function name for code template
    tests: [testCaseSchema],
    timeLimit: { type: Number, default: 2 }, // in seconds
    memoryLimit: { type: Number, default: 256 }, // in MB

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

contestQuestionSchema.index({ contest: 1, order: 1 });

const ContestQuestion = mongoose.model('ContestQuestion', contestQuestionSchema);

export default ContestQuestion;
