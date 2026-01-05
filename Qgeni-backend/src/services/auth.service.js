import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { generateToken } from '../utils/jwt.js';

export const authService = {
  /**
   * Register a new user
   */
  async register(userData, ipAddress) {
    const { name, email, password, role } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw { statusCode: 400, message: 'Email already registered' };
    }

    // Auto-approve admins and super admins
    const isApproved = ['ADMIN', 'SUPER_ADMIN', 'USER', 'OTHER'].includes(role);

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'USER',
      isApproved,
    });

    // Log registration
    await AuditLog.create({
      user: user._id,
      action: 'REGISTER',
      resource: 'User',
      resourceId: user._id,
      ipAddress,
    });



    // Generate token
    const token = generateToken(user._id);

    return { user, token };
  },

  /**
   * Login user
   */
  async login(email, password, ipAddress) {
    // Find user with password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw { statusCode: 401, message: 'Invalid email or password' };
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw { statusCode: 401, message: 'Invalid email or password' };
    }

    // Check if user is blocked
    if (user.isBlocked) {
      throw {
        statusCode: 403,
        message: 'Your account has been blocked',
        reason: user.blockedReason,
      };
    }

    // Check if user needs approval
    if (!user.isApproved && (user.role === 'MENTOR' || user.role === 'HIRING_PARTNER')) {
      throw {
        statusCode: 403,
        message: 'Your account is pending approval from administrators',
      };
    }

    // Update last login
    user.lastLoginAt = new Date();
    user.lastActiveAt = new Date();
    user.lastLoginIP = ipAddress;
    await user.save();

    // Log login
    await AuditLog.create({
      user: user._id,
      action: 'LOGIN',
      ipAddress,
    });

    // Generate token
    const token = generateToken(user._id);

    // Remove password from response
    const userResponse = user.toJSON();

    return { user: userResponse, token };
  },

  /**
   * Get current user
   */
  async getCurrentUser(userId) {
    const user = await User.findById(userId).select('-password');

    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }

    return user;
  },
};
