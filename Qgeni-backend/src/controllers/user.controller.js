import { userService } from '../services/user.service.js';

export const userController = {
  /**
   * @route   POST /me/heartbeat
   * @desc    Update user activity
   * @access  Private
   */
  async heartbeat(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await userService.updateHeartbeat(req.user._id, ipAddress);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
  async editProfile(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const user = await userService.editProfile(req.user._id, req.body, ipAddress);

      res.status(200).json({
        success: true,
        user: user,
      });
    } catch (error) {
      next(error);
    }
  },
};
