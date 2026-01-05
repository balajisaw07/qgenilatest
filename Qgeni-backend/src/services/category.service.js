import Category from '../models/Category.js';
import Course from '../models/Course.js';
import AuditLog from '../models/AuditLog.js';
import { getPaginationParams, getPaginationResponse } from '../utils/pagination.js';

export const categoryService = {
  /**
   * Create a new category
   */
  async createCategory(categoryData, userId, ipAddress) {
    const { name, description, image } = categoryData;

    const category = await Category.create({
      name,
      description,
      image,
      createdBy: userId,
    });

    // Log creation
    await AuditLog.create({
      user: userId,
      action: 'CREATE_CATEGORY',
      resource: 'Category',
      resourceId: category._id,
      ipAddress,
    });

    return category;
  },

  /**
   * Get all categories
   */
  async getCategories(query) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = { isActive: true };

    // Search by name
    if (query.search) {
      filter.name = { $regex: query.search, $options: 'i' };
    }

    const categories = await Category.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Category.countDocuments(filter);

    return getPaginationResponse(categories, total, page, limit);
  },

  /**
   * Get category by slug
   */
  async getCategoryBySlug(slug) {
    const category = await Category.findOne({ slug, isActive: true }).populate(
      'createdBy',
      'name email'
    );

    if (!category) {
      throw { statusCode: 404, message: 'Category not found' };
    }

    return category;
  },

  /**
   * Update category
   */
  async updateCategory(categoryId, updateData, userId, ipAddress) {
    const category = await Category.findById(categoryId);

    if (!category) {
      throw { statusCode: 404, message: 'Category not found' };
    }

    // Update fields
    if (updateData.name) category.name = updateData.name;
    if (updateData.description !== undefined) category.description = updateData.description;
    if (updateData.image !== undefined) category.image = updateData.image;
    if (updateData.isActive !== undefined) category.isActive = updateData.isActive;

    await category.save();

    // Log update
    await AuditLog.create({
      user: userId,
      action: 'UPDATE_CATEGORY',
      resource: 'Category',
      resourceId: category._id,
      ipAddress,
    });

    return category;
  },

  /**
   * Delete category
   */
  async deleteCategory(categoryId, userId, ipAddress) {
    const category = await Category.findById(categoryId);

    if (!category) {
      throw { statusCode: 404, message: 'Category not found' };
    }

    // Check if category has courses
    const courseCount = await Course.countDocuments({ category: categoryId });
    if (courseCount > 0) {
      throw {
        statusCode: 400,
        message: `Cannot delete category with ${courseCount} associated courses`,
      };
    }

    await category.deleteOne();

    // Log deletion
    await AuditLog.create({
      user: userId,
      action: 'DELETE_CATEGORY',
      resource: 'Category',
      resourceId: categoryId,
      ipAddress,
      details: { categoryName: category.name },
    });

    return { message: 'Category deleted successfully' };
  },
};
