import Course from '../models/Course.js';
import Category from '../models/Category.js';
import AuditLog from '../models/AuditLog.js';
import { getPaginationParams, getPaginationResponse } from '../utils/pagination.js';

export const courseService = {
  /**
   * Create a new course
   */
  async createCourse(courseData, userId, userRole, ipAddress) {
    const { category, ...restData } = courseData;

    // Verify category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      throw { statusCode: 404, message: 'Category not found' };
    }

    // Generate slug from title
    const slug = courseData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Auto-approve for admins, require approval for mentors
    const isApproved = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    const course = await Course.create({
      ...restData,
      slug,
      category,
      mentor: userId,
      isApproved,
    });

    // Update category course count
    categoryExists.courseCount += 1;
    await categoryExists.save();

    // Log creation
    await AuditLog.create({
      user: userId,
      action: 'CREATE_COURSE',
      resource: 'Course',
      resourceId: course._id,
      ipAddress,
    });

    return course;
  },

  /**
   * Get all courses with filtering
   */
  async getCourses(query, userId, userRole) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = {};

    console.log('CourseService.getCourses - userId:', userId);
    console.log('CourseService.getCourses - userRole:', userRole);

    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    // Public users and all non-admin roles (USER, MENTOR, HIRING_PARTNER, etc.)
    // should only see published & approved courses. Admins can see everything.
    if (!isAdmin) {
      filter.isPublished = true;
      filter.isApproved = true;
    }

    // Filter by category
    if (query.category) {
      filter.category = query.category;
    }

    // Filter by type
    if (query.type) {
      filter.type = query.type;
    }

    // Filter by level
    if (query.level) {
      filter.level = query.level;
    }

    // Search by title or description
    if (query.q) {
      filter.$text = { $search: query.q };
    }

    // Sorting
    const sortOptions = {};
    if (query.sort) {
      const [field, order] = query.sort.split(':');
      sortOptions[field] = order === '-1' ? -1 : 1;
    } else {
      sortOptions.createdAt = -1;
    }

    const courses = await Course.find(filter)
      .populate('category', 'name slug')
      .populate('mentor', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const total = await Course.countDocuments(filter);

    return getPaginationResponse(courses, total, page, limit);
  },

  /**
   * Get course by ID
   */
  async getCourseById(courseId, userId, userRole) {
    const course = await Course.findById(courseId)
      .populate('category', 'name slug description')
      .populate('mentor', 'name email bio profileImage');

    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    // Check access permissions
    const isMentor = course.mentor._id.toString() === userId?.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);
    const isPublic = course.isPublished && course.isApproved;

    if (!isPublic && !isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'Access denied to this course' };
    }

    return course;
  },

  /**
   * Update course
   */
  async updateCourse(courseId, updateData, userId, userRole, ipAddress) {
    const course = await Course.findById(courseId);

    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    // Check permissions
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You can only update your own courses' };
    }

    // Update category course count if category changed
    if (updateData.category && updateData.category !== course.category.toString()) {
      const oldCategory = await Category.findById(course.category);
      const newCategory = await Category.findById(updateData.category);

      if (!newCategory) {
        throw { statusCode: 404, message: 'New category not found' };
      }

      if (oldCategory) {
        oldCategory.courseCount = Math.max(0, oldCategory.courseCount - 1);
        await oldCategory.save();
      }

      newCategory.courseCount += 1;
      await newCategory.save();
    }

    // Update fields
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined) {
        course[key] = updateData[key];
      }
    });

    await course.save();

    // Log update
    await AuditLog.create({
      user: userId,
      action: 'UPDATE_COURSE',
      resource: 'Course',
      resourceId: course._id,
      ipAddress,
    });

    return course;
  },

  /**
   * Delete course
   */
  async deleteCourse(courseId, userId, userRole, ipAddress) {
    const course = await Course.findById(courseId);

    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    // Check permissions
    const isMentor = course.mentor.toString() === userId.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);

    if (!isMentor && !isAdmin) {
      throw { statusCode: 403, message: 'You can only delete your own courses' };
    }

    // Update category course count
    const category = await Category.findById(course.category);
    if (category) {
      category.courseCount = Math.max(0, category.courseCount - 1);
      await category.save();
    }

    await course.deleteOne();

    // Log deletion
    await AuditLog.create({
      user: userId,
      action: 'DELETE_COURSE',
      resource: 'Course',
      resourceId: courseId,
      ipAddress,
      details: { courseTitle: course.title },
    });

    return { message: 'Course deleted successfully' };
  },

  /**
   * Approve/Reject course (Admin only)
   */
  async approveCourse(courseId, isApproved, userId, userRole, ipAddress) {
    // Only admins can approve courses
    if (!['SUPER_ADMIN', 'ADMIN'].includes(userRole)) {
      throw { statusCode: 403, message: 'Only administrators can approve courses' };
    }

    const course = await Course.findById(courseId);
    if (!course) {
      throw { statusCode: 404, message: 'Course not found' };
    }

    course.isApproved = isApproved;
    await course.save();

    // Log approval/rejection
    await AuditLog.create({
      user: userId,
      action: isApproved ? 'APPROVE_COURSE' : 'REJECT_COURSE',
      resource: 'Course',
      resourceId: course._id,
      ipAddress,
      details: { courseTitle: course.title },
    });

    return course;
  },

  /**
   * Find course by practice test name
   * Matches test name (e.g., "python test") with course title (e.g., "Learn Python Programming")
   * Works for all languages: Java, C++, C, Python, etc.
   */
  async getCourseByTestName(testName) {
    if (!testName) {
      throw { statusCode: 400, message: 'Test name is required' };
    }

    // Normalize test name: remove "test" and extra spaces, convert to lowercase
    let normalizedTestName = testName.toLowerCase().replace(/\s+test\s*$/, '').trim();
    
    // Handle special cases for language names
    const languageMappings = {
      'c++': ['c++', 'cpp', 'c plus plus'],
      'c': ['c', 'c programming'],
      'java': ['java'],
      'python': ['python'],
      'javascript': ['javascript', 'js'],
      'typescript': ['typescript', 'ts'],
      'go': ['go', 'golang'],
      'rust': ['rust'],
      'php': ['php'],
      'ruby': ['ruby'],
      'swift': ['swift'],
      'kotlin': ['kotlin'],
      'scala': ['scala'],
    };

    // Find matching language keywords
    const languageKeywords = [];
    for (const [lang, keywords] of Object.entries(languageMappings)) {
      if (keywords.some(kw => normalizedTestName.includes(kw) || kw.includes(normalizedTestName))) {
        languageKeywords.push(...keywords);
        languageKeywords.push(lang);
      }
    }
    
    // If no specific mapping found, use the normalized name as is
    if (languageKeywords.length === 0) {
      languageKeywords.push(normalizedTestName);
    }
    
    // Find courses that are published and approved
    const courses = await Course.find({
      isPublished: true,
      isApproved: true,
    })
      .populate('category', 'name slug')
      .populate('mentor', 'name email');

    // Match logic: check if course title contains any of the language keywords
    // Examples:
    // - "python test" -> matches "Learn Python Programming", "Python for Data Science"
    // - "java test" -> matches "Java Programming", "Learn Java"
    // - "c++ test" -> matches "Learn C++", "C++ Programming"
    // - "c test" -> matches "Learn C", "C Programming"
    const matchedCourse = courses.find(course => {
      const courseTitle = course.title.toLowerCase();
      // Check if course title contains any of the language keywords
      return languageKeywords.some(keyword => courseTitle.includes(keyword));
    });

    if (!matchedCourse) {
      throw { statusCode: 404, message: `No course found matching test name: ${testName}` };
    }

    return matchedCourse;
  },
};
