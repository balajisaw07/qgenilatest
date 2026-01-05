import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: false, // Can be duplicate across different contents
    },
    type: {
      type: String,
      enum: ['mcq', 'content', 'mcq-coding'],
      default: 'mcq',
    },
    question: {
      type: String,
      required: function() {
        // Required for MCQ and MCQ-Coding, optional for Content
        return this.type === 'mcq' || this.type === 'mcq-coding';
      },
      trim: true,
    },
    options: [
      {
        text: {
          type: String,
          required: true,
        },
        isCorrect: {
          type: Boolean,
          required: true,
        },
      },
    ],
    explanation: {
      type: String,
      default: null,
    },
    // For MCQ-Coding type
    codingContent: {
      type: String,
      default: '',
    },
    // For Content type
    content: [
      {
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        type: { type: String, enum: ['text', 'code', 'image', 'video'], default: 'text' },
      },
    ],
  },
  { _id: false }
);

const courseContentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseModule",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Content title is required"],
      trim: true,
    },

    type: {
      type: String,
      enum: ["text", "video", "link", "question", "quiz", "assignment"],
      required: true,
    },

    order: {
      type: Number,
      default: 0,
    },

    /* ================= TEXT ================= */
    textContent: {
      type: String,
      default: null,
    },

    /* ================= VIDEO ================= */
    videoUrl: {
      type: String,
      default: null,
    },
    videoProvider: {
      type: String,
      enum: ["youtube", "vimeo", "custom", null],
      default: null,
    },
    videoDuration: {
      type: Number,
      default: 0,
    },

    /* ================= LINK ================= */
    linkUrl: {
      type: String,
      default: null,
    },
    linkDescription: {
      type: String,
      default: null,
    },

    /* ================= QUESTIONS / QUIZ ================= */
    questions: {
      type: [questionSchema],
      default: [],
    },

    /* ================= ASSIGNMENT ================= */
    assignmentDescription: {
      type: String,
      default: null,
    },
    assignmentDeadline: {
      type: Date,
      default: null,
    },

    /* ================= COMMON ================= */
    description: {
      type: String,
      default: "",
    },

    welcomeContent: {
      type: String,
      default: null,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },

    isFree: {
      type: Boolean,
      default: false,
    },

    attachments: [
      {
        name: String,
        url: String,
        type: String,
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

/* ================= INDEXES ================= */
courseContentSchema.index({ course: 1, order: 1 });
courseContentSchema.index({ module: 1, order: 1 });
courseContentSchema.index({ course: 1, isPublished: 1 });

export default mongoose.model("CourseContent", courseContentSchema);
