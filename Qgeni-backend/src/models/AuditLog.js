import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        // Auth actions
        'LOGIN',
        'LOGOUT',
        'REGISTER',
        'UPDATE_PROFILE',
        // Course actions
        'CREATE_COURSE',
        'UPDATE_COURSE',
        'DELETE_COURSE',
        'APPROVE_COURSE',
        'REJECT_COURSE',
        // Enrollment actions
        'ENROLL_COURSE',
        'UNENROLL_COURSE',
        'COMPLETE_COURSE',
        'REVIEW_COURSE',
  'REPLY_COURSE_REVIEW',
  'BLOCK_ENROLLMENT',
  'UNBLOCK_ENROLLMENT',
  // Contest actions
  'CREATE_CONTEST',
  'UPDATE_CONTEST',
  'DELETE_CONTEST',
  'PARTICIPATE_CONTEST',
  'SUBMIT_CONTEST',
  'REVIEW_CONTEST',
  'REPLY_CONTEST_REVIEW',
  // Contest question actions
  'CREATE_CONTEST_QUESTION',
  'UPDATE_CONTEST_QUESTION',
  'DELETE_CONTEST_QUESTION',
  'REORDER_CONTEST_QUESTIONS',
  // Skill/Test actions
  'CREATE_SKILL',
  'UPDATE_SKILL',
  'DELETE_SKILL',
  'CREATE_SKILL_QUESTION',
  'UPDATE_SKILL_QUESTION',
  'DELETE_SKILL_QUESTION',
  // Code submission actions
  'RUN_CODE',
  'SUBMIT_CODE',
  // Blog actions
  'CREATE_BLOG_POST',
  'UPDATE_BLOG_POST',
  'DELETE_BLOG_POST',
  'LIKE_BLOG_POST',
  'UNLIKE_BLOG_POST',
  'COMMENT_BLOG_POST',
  'DELETE_BLOG_COMMENT',
  'REPOST_BLOG_POST',
  'UNREPOST_BLOG_POST',
  'MARK_NOT_INTERESTED',
  'UNMARK_NOT_INTERESTED',
        // Category actions
        'CREATE_CATEGORY',
        'UPDATE_CATEGORY',
        'DELETE_CATEGORY',
        // User management actions
        'APPROVE_USER',
        'BLOCK_USER',
        'UNBLOCK_USER',
        // Module actions
        'CREATE_MODULE',
        'UPDATE_MODULE',
        'DELETE_MODULE',
        'REORDER_MODULES',
        // Content actions
        'ADD_COURSE_CONTENT',
        'CREATE_CONTENT',
        'UPDATE_CONTENT',
        'UPDATE_COURSE_CONTENT',
        'DELETE_CONTENT',
        'DELETE_COURSE_CONTENT',
        'REORDER_COURSE_CONTENT',
        'COMPLETE_CONTENT',
        // Other
        'OTHER',
      ],
    },
    resource: {
      type: String,
      default: null,
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
