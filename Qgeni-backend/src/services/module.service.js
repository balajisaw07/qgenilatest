import CourseModule from '../models/CourseModule.js';
import CourseContent from '../models/CourseContent.js';
import Course from '../models/Course.js';
import AuditLog from '../models/AuditLog.js';

export const moduleService = {
  /**
   * Create a new module
   */
  async createModule(courseId, moduleData, userId, userRole, ipAddress) {
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    // Check permissions
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    console.log('Module Creation Permission Check:', {
      courseMentor: course.mentor.toString(),
      userId: userId.toString(),
      userRole,
      isMentor,
      isAdmin
    });

    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You do not have permission to add modules to this course' };
    }

    // Get the next order number
    const lastModule = await CourseModule.findOne({ course: courseId })
      .sort({ order: -1 })
      .select('order');
    
    const nextOrder = lastModule ? lastModule.order + 1 : 1;

    // Create module
    const module = await CourseModule.create({
      course: courseId,
      title: moduleData.title,
      description: moduleData.description || '',
      order: moduleData.order || nextOrder,
      isPublished: moduleData.isPublished !== undefined ? moduleData.isPublished : true,
      createdBy: userId,
    });

    // Log action
    await AuditLog.create({
      user: userId,
      action: 'CREATE_MODULE',
      resource: 'CourseModule',
      resourceId: module._id,
      ipAddress,
      details: {
        courseId,
        moduleTitle: module.title,
      },
    });

    return module;
  },

  /**
   * Get all modules for a course with their content
   */
  async getCourseModules(courseId, userId, userRole) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    // If a logged-in student is blocked from this course, deny access
    if (userId && userRole === 'USER') {
      const Enrollment = (await import('../models/Enrollment.js')).default;
      const enrollment = await Enrollment.findOne({ user: userId, course: courseId }).select('blocked');
      if (enrollment && enrollment.blocked) {
        throw { statusCode: 403, message: 'You are blocked from this course' };
      }
    }

    const isMentor = course.mentor.toString() === userId?.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    const moduleFilter = { course: courseId };
    
    // Only show published modules to regular users
    if (!isMentor && !isAdmin) {
      moduleFilter.isPublished = true;
    }

    const modules = await CourseModule.find(moduleFilter)
      .sort({ order: 1 })
      .populate('createdBy', 'name email');

    // Get content for each module
    const modulesWithContent = await Promise.all(
      modules.map(async (module) => {
        const contentFilter = { module: module._id };
        
        // Only show published content to regular users
        if (!isMentor && !isAdmin) {
          contentFilter.isPublished = true;
        }

        const contents = await CourseContent.find(contentFilter)
          .sort({ order: 1 })
          .select('-__v');

        return {
          ...module.toObject(),
          contents,
          contentCount: contents.length,
        };
      })
    );

    return modulesWithContent;
  },

  /**
   * Update module
   */
  async updateModule(moduleId, updateData, userId, userRole, ipAddress) {
    const module = await CourseModule.findById(moduleId).populate({
      path: 'course',
      select: 'mentor',
    });

    if (!module) {
      throw { statusCode: 404, message: 'Module not found' };
    }

    const course = module.course;
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You do not have permission to update this module' };
    }

    // Update module
    Object.assign(module, updateData);
    await module.save();

    // Log action
    await AuditLog.create({
      user: userId,
      action: 'UPDATE_MODULE',
      resource: 'CourseModule',
      resourceId: module._id,
      ipAddress,
      details: {
        courseId: course._id,
        moduleTitle: module.title,
      },
    });

    return module;
  },

  /**
   * Delete module and its content
   */
  async deleteModule(moduleId, userId, userRole, ipAddress) {
    const module = await CourseModule.findById(moduleId).populate({
      path: 'course',
      select: 'mentor',
    });

    if (!module) {
      throw { statusCode: 404, message: 'Module not found' };
    }

    const course = module.course;
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You do not have permission to delete this module' };
    }

    // Delete all content in this module
    await CourseContent.deleteMany({ module: moduleId });

    // Delete module
    await CourseModule.findByIdAndDelete(moduleId);

    // Log action
    await AuditLog.create({
      user: userId,
      action: 'DELETE_MODULE',
      resource: 'CourseModule',
      resourceId: moduleId,
      ipAddress,
      details: {
        courseId: course._id,
        moduleTitle: module.title,
      },
    });

    return { success: true };
  },

  /**
   * Reorder modules
   */
  async reorderModules(courseId, orderUpdates, userId, userRole, ipAddress) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You do not have permission to reorder modules' };
    }

    // Update order for each module
    const updatePromises = orderUpdates.map(({ moduleId, order }) =>
      CourseModule.findByIdAndUpdate(moduleId, { order })
    );

    await Promise.all(updatePromises);

    // Log action
    await AuditLog.create({
      user: userId,
      action: 'REORDER_MODULES',
      resource: 'Course',
      resourceId: courseId,
      ipAddress,
      details: {
        moduleCount: orderUpdates.length,
      },
    });

    return { success: true };
  },
};
