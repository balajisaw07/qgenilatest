import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    skillName: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    tags: [{ type: String }],
    questions: [
      {
        type: {
          type: String,
          enum: ['mcq', 'content', 'mcq-coding'],
          default: 'mcq',
        },
        questionText: {
          type: String,
          default: '',
        },
        options: [
          {
            text: String,
            isCorrect: { type: Boolean, default: false },
          },
        ],
        correctAnswer: { type: String },
        difficultyLevel: {
          type: String,
          enum: ['easy', 'medium', 'hard'],
          default: 'easy',
        },
        explanation: { type: String, default: '' },
        // For MCQ-Coding type
        codingContent: { type: String, default: '' },
        // For Content type
        content: [
          {
            title: { type: String, default: '' },
            description: { type: String, default: '' },
            type: { type: String, enum: ['text', 'code', 'image', 'video'], default: 'text' },
          },
        ],
        // Module reference (CourseModule ID)
        module: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'CourseModule',
          default: null,
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

skillSchema.index({ skillName: 'text', description: 'text' });

const Skill = mongoose.model('Skill', skillSchema);

export default Skill;
