import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import AuditLog from '../models/AuditLog.js';
import { getPaginationParams, getPaginationResponse } from '../utils/pagination.js';

export const enrollmentService = {
  /**
   * Enroll user in a course
   */
  async enrollCourse(userId, courseId, ipAddress) {
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    // Check if course is published and approved
    if (!course.isPublished || !course.isApproved) {
      throw { statusCode: 400, message: 'This course is not available for enrollment' };
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      user: userId,
      course: courseId,
    });

    if (existingEnrollment) {
      throw { statusCode: 400, message: 'You are already enrolled in this course' };
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      user: userId,
      course: courseId,
    });

    // Update course enrollment count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: 1 },
    });

    // Log enrollment
    await AuditLog.create({
      user: userId,
      action: 'ENROLL_COURSE',
      resource: 'Enrollment',
      resourceId: enrollment._id,
      ipAddress,
      details: {
        courseId,
        courseTitle: course.title,
      },
    });

    return enrollment;
  },

  /**
   * Get user's enrollments
   */
  async getUserEnrollments(userId, query) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = { user: userId };

    // Filter by completion status
    if (query.completed !== undefined) {
      filter.completed = query.completed === 'true';
    }

    const enrollments = await Enrollment.find(filter)
      .populate('course', 'title description thumbnail type level duration isPaid price category')
      .populate({
        path: 'course',
        populate: {
          path: 'category',
          select: 'name slug',
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Enrollment.countDocuments(filter);

    return getPaginationResponse(enrollments, total, page, limit);
  },

  /**
   * Get specific enrollment
   */
  async getEnrollment(userId, courseId) {
    const enrollment = await Enrollment.findOne({
      user: userId,
      course: courseId,
    }).populate('course');

    return enrollment;
  },

  /**
   * Update enrollment progress
   */
  async updateProgress(userId, courseId, progress, ipAddress) {
    const enrollment = await Enrollment.findOne({
      user: userId,
      course: courseId,
    });

    if (!enrollment) {
      throw { statusCode: 404, message: 'Enrollment not found' };
    }

    if (enrollment.blocked) {
      throw { statusCode: 403, message: 'You are blocked from this course' };
    }

    enrollment.progress = progress;

    // Mark as completed if progress reaches 100%
    if (progress >= 100 && !enrollment.completed) {
      enrollment.completed = true;
      enrollment.completedAt = new Date();

      // Log completion
      await AuditLog.create({
        user: userId,
        action: 'COMPLETE_COURSE',
        resource: 'Enrollment',
        resourceId: enrollment._id,
        ipAddress,
        details: {
          courseId,
        },
      });
    }

    await enrollment.save();
    return enrollment;
  },

  /**
   * Add/update course review
   */
  async addReview(userId, courseId, rating, review, userRole, ipAddress) {
    // Only standard students (USER) can leave reviews per requirement
    if (userRole !== 'USER') {
      throw { statusCode: 403, message: 'Only enrolled students can review courses' };
    }

    // Basic rating validation
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      throw { statusCode: 400, message: 'Rating must be a number between 1 and 5' };
    }

    const enrollment = await Enrollment.findOne({
      user: userId,
      course: courseId,
    });

    if (!enrollment) {
      throw { statusCode: 404, message: 'You must be enrolled to review this course' };
    }

    // Prevent course mentor from reviewing (defensive – role check already excludes)
    const course = await Course.findById(courseId);
    if (course && course.mentor.toString() === userId.toString()) {
      throw { statusCode: 403, message: 'Instructors cannot review their own course' };
    }

    const previousRating = enrollment.rating;
    const previousReview = enrollment.review;

    enrollment.rating = rating;
    enrollment.review = review;
    await enrollment.save();

    // Update aggregate course rating
    await this.updateCourseRating(courseId);

    // Log review (create or update treated the same)
    await AuditLog.create({
      user: userId,
      action: 'REVIEW_COURSE',
      resource: 'Enrollment',
      resourceId: enrollment._id,
      ipAddress,
      details: {
        courseId,
        newRating: rating,
        previousRating,
        updated: previousRating !== undefined && previousRating !== null,
      },
    });

    return enrollment;
  },

  /**
   * Update course rating based on all reviews
   */
  async updateCourseRating(courseId) {
    const enrollments = await Enrollment.find({
      course: courseId,
      rating: { $ne: null },
    });

    if (enrollments.length === 0) {
      await Course.findByIdAndUpdate(courseId, {
        rating: 0,
        reviewCount: 0,
      });
      return;
    }

    const totalRating = enrollments.reduce((sum, e) => sum + e.rating, 0);
    const avgRating = totalRating / enrollments.length;

    await Course.findByIdAndUpdate(courseId, {
      rating: avgRating.toFixed(1),
      reviewCount: enrollments.length,
    });
  },

  /**
   * Unenroll from course
   */
  async unenrollCourse(userId, courseId, ipAddress) {
    const enrollment = await Enrollment.findOneAndDelete({
      user: userId,
      course: courseId,
    });

    if (!enrollment) {
      throw { statusCode: 404, message: 'Enrollment not found' };
    }

    // Update course enrollment count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: -1 },
    });

    // Log unenrollment
    await AuditLog.create({
      user: userId,
      action: 'UNENROLL_COURSE',
      resource: 'Enrollment',
      resourceId: enrollment._id,
      ipAddress,
      details: {
        courseId,
      },
    });

    return { success: true };
  },

  /**
   * Get course enrollments (for instructors/admins)
   */
  async getCourseEnrollments(courseId, query, requesterId, requesterRole) {
    // Permissions: Only course mentor or admins can view enrollments
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }
    
    // Extract mentor ID (handle both ObjectId and populated mentor)
    const mentorId = course.mentor?._id ? course.mentor._id.toString() : course.mentor.toString();
    const isMentor = mentorId === requesterId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(requesterRole);
    
    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You are not allowed to view enrollments for this course' };
    }
    const { page, limit, skip } = getPaginationParams(query);

    const enrollments = await Enrollment.find({ course: courseId })
      .populate('user', 'name email profileImage role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Enrollment.countDocuments({ course: courseId });

    return getPaginationResponse(enrollments, total, page, limit);
  },

  /**
   * Set enrollment block/unblock
   */
  async setEnrollmentBlock(courseId, studentId, blocked, reason, actorId, actorRole, ipAddress) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }
    
    // Extract mentor ID (handle both ObjectId and populated mentor)
    const mentorId = course.mentor?._id ? course.mentor._id.toString() : course.mentor.toString();
    const isMentor = mentorId === actorId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(actorRole);
    
    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You are not allowed to manage enrollments for this course' };
    }

    const enrollment = await Enrollment.findOne({ user: studentId, course: courseId });
    if (!enrollment) {
      throw { statusCode: 404, message: 'Enrollment not found for this user' };
    }

    enrollment.blocked = blocked;
    enrollment.blockedReason = blocked ? (reason || null) : null;
    enrollment.blockedBy = blocked ? actorId : null;
    enrollment.blockedAt = blocked ? new Date() : null;
    await enrollment.save();

    await AuditLog.create({
      user: actorId,
      action: blocked ? 'BLOCK_ENROLLMENT' : 'UNBLOCK_ENROLLMENT',
      resource: 'Enrollment',
      resourceId: enrollment._id,
      ipAddress,
      details: { courseId, studentId, reason: enrollment.blockedReason },
    });

    return enrollment;
  },

  /**
   * Reply to a student's review
   */
  async replyToReview(courseId, studentId, reply, actorId, actorRole, ipAddress) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }
    
    // Extract mentor ID (handle both ObjectId and populated mentor)
    const mentorId = course.mentor?._id ? course.mentor._id.toString() : course.mentor.toString();
    const isMentor = mentorId === actorId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(actorRole);
    
    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You are not allowed to reply to reviews for this course' };
    }

    const enrollment = await Enrollment.findOne({ user: studentId, course: courseId });
    if (!enrollment) {
      throw { statusCode: 404, message: 'Enrollment not found for this user' };
    }
    if (enrollment.rating == null && !enrollment.review) {
      throw { statusCode: 400, message: 'Cannot reply: the student has not left a review yet' };
    }

    enrollment.reviewReply = reply;
    enrollment.reviewReplyBy = actorId;
    enrollment.reviewReplyAt = new Date();
    await enrollment.save();

    await AuditLog.create({
      user: actorId,
      action: 'REPLY_COURSE_REVIEW',
      resource: 'Enrollment',
      resourceId: enrollment._id,
      ipAddress,
      details: { courseId, studentId },
    });

    return enrollment;
  },
};
