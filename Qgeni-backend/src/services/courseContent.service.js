import mongoose from "mongoose";
import CourseContent from "../models/CourseContent.js";
import CourseModule from "../models/CourseModule.js";
import Course from "../models/Course.js";
import ContentProgress from "../models/ContentProgress.js";
import Enrollment from "../models/Enrollment.js";
import AuditLog from "../models/AuditLog.js";
import {
  getPaginationParams,
  getPaginationResponse,
} from "../utils/pagination.js";

export const courseContentService = {
  /**
   * Add content to a course module
   */
  async addContent(moduleId, contentData, userId, userRole, ipAddress) {
    // 1️⃣ Check if module exists
    const module = await CourseModule.findById(moduleId).populate({
      path: "course",
      populate: { path: "mentor", select: "_id" },
    });

    if (!module) {
      throw { statusCode: 404, message: "Module not found" };
    }

    const course = module.course;

    // 2️⃣ Permission check
    const isMentor = course.mentor._id.toString() === userId.toString();
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw {
        statusCode: 403,
        message: "You do not have permission to add content to this course",
      };
    }

    // 3️⃣ Get next order
    const lastContent = await CourseContent.findOne({ module: moduleId })
      .sort({ order: -1 })
      .select("order");

    const nextOrder = lastContent ? lastContent.order + 1 : 1;

    // 4️⃣ CLEAN QUESTIONS DATA AND GENERATE IDs
    if (contentData.questions) {
      contentData.questions = contentData.questions.map((q, index) => {
        const questionType = q.type || 'mcq';
        const baseQuestion = {
          id: q.id || new mongoose.Types.ObjectId().toString(), // Generate ID if not provided
          type: questionType,
          question: q.question || '',
          explanation: q.explanation || null,
        };

        // Add fields based on question type
        if (questionType === 'mcq' || questionType === 'mcq-coding') {
          baseQuestion.options = (q.options || [])
            .filter((o) => o.text && o.text.trim())
            .map((o) => ({
              text: o.text,
              isCorrect: Boolean(o.isCorrect),
            }));
        }

        if (questionType === 'mcq-coding') {
          baseQuestion.codingContent = q.codingContent || '';
        }

        if (questionType === 'content') {
          baseQuestion.content = (q.content || []).map(item => ({
            title: item.title || '',
            description: item.description || '',
            type: item.type || 'text',
          }));
        }

        return baseQuestion;
      });
    }

    // 5️⃣ CREATE CONTENT ✅
    const content = await CourseContent.create({
      ...contentData,
      course: course._id,
      module: moduleId,
      order: contentData.order || nextOrder,
      createdBy: userId,
    });

    // 6️⃣ LOG ACTION (NOW content EXISTS) ✅
    await AuditLog.create({
      user: userId,
      action: "ADD_COURSE_CONTENT",
      resource: "CourseContent",
      resourceId: content._id,
      ipAddress,
      details: {
        courseId: course._id,
        moduleId,
        contentType: content.type,
        contentTitle: content.title,
      },
    });

    return content;
  },

  /**
   * Get all content for a course
   */
  async getCourseContent(courseId, userId, userRole) {
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: "Course not found" };
    }

    // Blocked students cannot view content lists
    if (userId && userRole === "USER") {
      const enrollment = await Enrollment.findOne({
        user: userId,
        course: courseId,
      }).select("blocked");
      if (enrollment && enrollment.blocked) {
        throw { statusCode: 403, message: "You are blocked from this course" };
      }
    }

    const filter = { course: courseId };

    // Check if user can see unpublished content
    const isMentor = course.mentor.toString() === userId?.toString();
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(userRole);

    // Only show published content to regular users
    if (!isMentor && !isAdmin) {
      filter.isPublished = true;

      // Check if user is enrolled (unless content is marked as free)
      if (userId) {
        const enrollment = await Enrollment.findOne({
          user: userId,
          course: courseId,
        });

        if (!enrollment) {
          // Only show free content to non-enrolled users
          filter.isFree = true;
        }
      } else {
        // Not logged in - only free content
        filter.isFree = true;
      }
    }

    const contents = await CourseContent.find(filter)
      .sort({ order: 1 })
      .populate("createdBy", "name email");

    // If user is logged in and enrolled, get their progress
    let progressMap = {};
    if (userId) {
      const progresses = await ContentProgress.find({
        user: userId,
        course: courseId,
      });

      progressMap = progresses.reduce((acc, p) => {
        acc[p.content.toString()] = p;
        return acc;
      }, {});
    }

    // Attach progress to each content
    const contentsWithProgress = contents.map((content) => {
      const contentObj = content.toObject();
      contentObj.userProgress = progressMap[content._id.toString()] || null;
      return contentObj;
    });

    return contentsWithProgress;
  },

  /**
   * Get specific content by ID
   */
  async getContentById(contentId, userId, userRole) {
    const content = await CourseContent.findById(contentId)
      .populate("course")
      .populate("createdBy", "name email");

    if (!content) {
      throw { statusCode: 404, message: "Content not found" };
    }

    const course = content.course;
    const isMentor = course.mentor.toString() === userId?.toString();
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(userRole);

    // Check access
    if (!content.isPublished && !isMentor && !isAdmin) {
      throw { statusCode: 403, message: "This content is not available" };
    }

    // Check enrollment for non-free content
    if (!content.isFree && !isMentor && !isAdmin) {
      if (!userId) {
        throw {
          statusCode: 401,
          message: "Please log in to access this content",
        };
      }

      const enrollment = await Enrollment.findOne({
        user: userId,
        course: course._id,
      });

      if (!enrollment) {
        throw {
          statusCode: 403,
          message: "You must be enrolled to access this content",
        };
      }

      if (enrollment.blocked) {
        throw { statusCode: 403, message: "You are blocked from this course" };
      }
    }

    // Get user progress if logged in
    if (userId) {
      const progress = await ContentProgress.findOne({
        user: userId,
        content: contentId,
      });
      content._doc.userProgress = progress;
    }

    return content;
  },

  /**
   * Update content
   */
  async updateContent(contentId, updateData, userId, userRole, ipAddress) {
    const content = await CourseContent.findById(contentId).populate("course");
    if (!content) {
      throw { statusCode: 404, message: "Content not found" };
    }

    const course = content.course;
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw {
        statusCode: 403,
        message: "You do not have permission to update this content",
      };
    }

    // Normalize questions if present (same as addContent)
    if (updateData.questions) {
      updateData.questions = updateData.questions.map((q) => ({
        id: q.id || new mongoose.Types.ObjectId().toString(),
        question: q.question,
        explanation: q.explanation || null,
        options: (q.options || [])
          .filter((o) => o.text && o.text.trim())
          .map((o) => ({
            text: o.text,
            isCorrect: Boolean(o.isCorrect),
          })),
      }));
    }

    // Update content
    Object.assign(content, updateData);
    await content.save();

    // Log action
    await AuditLog.create({
      user: userId,
      action: "UPDATE_COURSE_CONTENT",
      resource: "CourseContent",
      resourceId: content._id,
      ipAddress,
      details: {
        courseId: course._id,
        contentType: content.type,
      },
    });

    return content;
  },

  /**
   * Delete content
   */
  async deleteContent(contentId, userId, userRole, ipAddress) {
    const content = await CourseContent.findById(contentId).populate("course");
    if (!content) {
      throw { statusCode: 404, message: "Content not found" };
    }

    const course = content.course;
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw {
        statusCode: 403,
        message: "You do not have permission to delete this content",
      };
    }

    // Delete associated progress records
    await ContentProgress.deleteMany({ content: contentId });

    // Delete content
    await CourseContent.findByIdAndDelete(contentId);

    // Log action
    await AuditLog.create({
      user: userId,
      action: "DELETE_COURSE_CONTENT",
      resource: "CourseContent",
      resourceId: contentId,
      ipAddress,
      details: {
        courseId: course._id,
        contentType: content.type,
        contentTitle: content.title,
      },
    });

    return { success: true };
  },

  /**
   * Reorder content
   */
  async reorderContent(courseId, orderUpdates, userId, userRole, ipAddress) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: "Course not found" };
    }

    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw {
        statusCode: 403,
        message: "You do not have permission to reorder content",
      };
    }

    // Update order for each content
    const updatePromises = orderUpdates.map(({ contentId, order }) =>
      CourseContent.findByIdAndUpdate(contentId, { order })
    );

    await Promise.all(updatePromises);

    // Log action
    await AuditLog.create({
      user: userId,
      action: "REORDER_COURSE_CONTENT",
      resource: "Course",
      resourceId: courseId,
      ipAddress,
      details: {
        contentCount: orderUpdates.length,
      },
    });

    return { success: true };
  },

  /**
   * Mark content as completed
   */
  async markContentCompleted(contentId, userId, data, ipAddress) {
    const content = await CourseContent.findById(contentId);
    if (!content) {
      throw { statusCode: 404, message: "Content not found" };
    }

    // Check enrollment
    const enrollment = await Enrollment.findOne({
      user: userId,
      course: content.course,
    });

    if (!enrollment) {
      throw {
        statusCode: 403,
        message: "You must be enrolled to mark content as completed",
      };
    }

    if (enrollment.blocked) {
      throw { statusCode: 403, message: "You are blocked from this course" };
    }

    // Create or update progress
    let progress = await ContentProgress.findOne({
      user: userId,
      content: contentId,
    });

    if (!progress) {
      progress = new ContentProgress({
        user: userId,
        course: content.course,
        content: contentId,
      });
    }

    progress.completed = true;
    progress.completedAt = new Date();

    // Handle different content types
    if (content.type === "question" || content.type === "quiz") {
      progress.userAnswer = data.userAnswer;
      progress.isCorrect = data.isCorrect;
    } else if (content.type === "video") {
      progress.watchedDuration = data.watchedDuration || content.videoDuration;
    } else if (content.type === "assignment") {
      progress.submissionText = data.submissionText;
      progress.submissionFiles = data.submissionFiles || [];
      progress.submittedAt = new Date();
    }

    await progress.save();

    // Update overall course progress
    await this.updateCourseProgress(userId, content.course);

    // Log action
    await AuditLog.create({
      user: userId,
      action: "COMPLETE_CONTENT",
      resource: "ContentProgress",
      resourceId: progress._id,
      ipAddress,
      details: {
        courseId: content.course,
        contentId,
        contentType: content.type,
      },
    });

    return progress;
  },

  /**
   * Update overall course progress based on completed content
   */
  async updateCourseProgress(userId, courseId) {
    const totalContent = await CourseContent.countDocuments({
      course: courseId,
      isPublished: true,
    });

    const completedContent = await ContentProgress.countDocuments({
      user: userId,
      course: courseId,
      completed: true,
    });

    const progress =
      totalContent > 0
        ? Math.round((completedContent / totalContent) * 100)
        : 0;

    // Update enrollment progress
    const enrollment = await Enrollment.findOne({
      user: userId,
      course: courseId,
    });

    if (enrollment) {
      enrollment.progress = progress;
      if (progress >= 100 && !enrollment.completed) {
        enrollment.completed = true;
        enrollment.completedAt = new Date();
      }
      await enrollment.save();
    }

    return progress;
  },
};
