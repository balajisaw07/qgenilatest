import { authService } from '../services/auth.service.js';

export const authController = {
  /**
   * @route   POST /auth/register
   * @desc    Register a new user
   * @access  Public
   */
  async register(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
        // console.log(req.body);
      const { user, token } = await authService.register(req.body, ipAddress);
      // console.log(user, token);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: { user, token },
      });
    } catch (error) {
      console.log(error);
      next(error);
    }
  },

  /**
   * @route   POST /auth/login
   * @desc    Login user
   * @access  Public
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const { user, token } = await authService.login(email, password, ipAddress);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: { user, token },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /auth/me
   * @desc    Get current user
   * @access  Private
   */
  async getMe(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user._id);

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },
};
