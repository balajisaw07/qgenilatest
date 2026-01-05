import mongoose from 'mongoose';

const skillQuestionSchema = new mongoose.Schema(
  {
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const SkillQuestion = mongoose.model('SkillQuestion', skillQuestionSchema);

export default SkillQuestion;
// import mongoose from 'mongoose';

// const optionSchema = new mongoose.Schema({
//   text: { type: String, required: true },
//   // optional boolean flag — keep for compatibility with other question types
//   isCorrect: { type: Boolean, default: false },
// });

// const skillQuestionSchema = new mongoose.Schema(
//   {
//     skill: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Skill',
//       required: true,
//     },
//     questionText: {
//       type: String,
//       required: [true, 'Question text is required'],
//     },
//     options: [optionSchema],
//     // correctAnswer can be the option text or option index — frontend will supply text
//     correctAnswer: { type: String, required: true },
//     difficultyLevel: {
//       type: String,
//       enum: ['easy', 'medium', 'hard'],
//       default: 'easy',
//     },
//     createdBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//       required: false,
//     },
//   },
//   { timestamps: true }
// );

// const SkillQuestion = mongoose.model('SkillQuestion', skillQuestionSchema);

// export default SkillQuestion;
