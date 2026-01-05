import { categoryService } from '../services/category.service.js';

export const categoryController = {
  /**
   * @route   POST /categories
   * @desc    Create a new category
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async createCategory(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const category = await categoryService.createCategory(
        req.body,
        req.user._id,
        ipAddress
      );

      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /categories
   * @desc    Get all categories
   * @access  Public
   */
  async getCategories(req, res, next) {
    try {
      const result = await categoryService.getCategories(req.query);

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /categories/:slug
   * @desc    Get category by slug
   * @access  Public
   */
  async getCategoryBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      const category = await categoryService.getCategoryBySlug(slug);

      res.status(200).json({
        success: true,
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /categories/:id
   * @desc    Update category
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async updateCategory(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const category = await categoryService.updateCategory(
        id,
        req.body,
        req.user._id,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   DELETE /categories/:id
   * @desc    Delete category
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async deleteCategory(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const result = await categoryService.deleteCategory(id, req.user._id, ipAddress);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },
};
