import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { getPaginationParams, getPaginationResponse } from '../utils/pagination.js';

export const userService = {
  /**
   * Get all users with filtering and pagination
   */
  async getUsers(query) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = {};

    // Filter by role
    if (query.role) {
      filter.role = query.role;
    }

    // Filter by approval status
    if (query.isApproved !== undefined) {
      filter.isApproved = query.isApproved === 'true';
    }

    // Filter by blocked status
    if (query.isBlocked !== undefined) {
      filter.isBlocked = query.isBlocked === 'true';
    }

    // Search by name or email
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    return getPaginationResponse(users, total, page, limit);
  },

  /**
   * Approve a user (MENTOR or HIRING_PARTNER)
   */
  async approveUser(userId, adminId, ipAddress) {
    const user = await User.findById(userId);

    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }

    if (user.role !== 'MENTOR' && user.role !== 'HIRING_PARTNER') {
      throw { statusCode: 400, message: 'Only mentors and hiring partners need approval' };
    }

    if (user.isApproved) {
      throw { statusCode: 400, message: 'User is already approved' };
    }

    user.isApproved = true;
    await user.save();

    // Log approval
    await AuditLog.create({
      user: adminId,
      action: 'APPROVE_USER',
      resource: 'User',
      resourceId: userId,
      ipAddress,
      details: {
        approvedUser: user.email,
        role: user.role,
      },
    });

    return user;
  },

  /**
   * Block a user
   */
  async blockUser(userId, reason, adminId, ipAddress) {
    const user = await User.findById(userId);

    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }

    if (user.isBlocked) {
      throw { statusCode: 400, message: 'User is already blocked' };
    }

    // Prevent blocking super admins
    if (user.role === 'SUPER_ADMIN') {
      throw { statusCode: 403, message: 'Cannot block super admin' };
    }

    user.isBlocked = true;
    user.blockedReason = reason || 'No reason provided';
    user.blockedAt = new Date();
    await user.save();

    // Log block action
    await AuditLog.create({
      user: adminId,
      action: 'BLOCK_USER',
      resource: 'User',
      resourceId: userId,
      ipAddress,
      details: {
        blockedUser: user.email,
        reason: user.blockedReason,
      },
    });

    return user;
  },

  /**
   * Unblock a user
   */
  async unblockUser(userId, adminId, ipAddress) {
    const user = await User.findById(userId);

    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }

    if (!user.isBlocked) {
      throw { statusCode: 400, message: 'User is not blocked' };
    }

    user.isBlocked = false;
    user.blockedReason = null;
    user.blockedAt = null;
    await user.save();

    // Log unblock action
    await AuditLog.create({
      user: adminId,
      action: 'UNBLOCK_USER',
      resource: 'User',
      resourceId: userId,
      ipAddress,
      details: {
        unblockedUser: user.email,
      },
    });

    return user;
  },

  /**
   * Delete a user (SUPER_ADMIN only)
   */
  async deleteUser(userId, adminId, adminRole, ipAddress) {
    // Only SUPER_ADMIN can delete users
    if (adminRole !== 'SUPER_ADMIN') {
      throw { statusCode: 403, message: 'Only Super Admins can delete users' };
    }

    const user = await User.findById(userId);

    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }

    // Prevent deleting SUPER_ADMIN
    if (user.role === 'SUPER_ADMIN') {
      throw { statusCode: 403, message: 'Cannot delete Super Admin accounts' };
    }

    await User.findByIdAndDelete(userId);

    // Log deletion
    await AuditLog.create({
      user: adminId,
      action: 'DELETE_USER',
      resource: 'User',
      resourceId: userId,
      ipAddress,
      details: {
        deletedUser: user.email,
        deletedUserRole: user.role,
      },
    });

    return { success: true };
  },

  /**
   * Get user activity logs
   */
  async getUserActivity(userId, query) {
    const { page, limit, skip } = getPaginationParams(query);

    const logs = await AuditLog.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name email');

    const total = await AuditLog.countDocuments({ user: userId });

    return getPaginationResponse(logs, total, page, limit);
  },

  /**
   * Update user heartbeat (activity tracking)
   */
  async updateHeartbeat(userId, ipAddress) {
    const user = await User.findById(userId);

    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }

    user.lastActiveAt = new Date();
    if (ipAddress) {
      user.lastLoginIP = ipAddress;
    }
    await user.save();

    return { success: true, lastActiveAt: user.lastActiveAt };
  },
  async editProfile(userId, body, ipAddress) {
    const user = await User.findOne({ _id: userId })
    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }
    const { name, username, email, role, profileImage, bio, mobile, location, dob, gender, qualification, college, course, year, achievements, company, experience, skills, links, interests } = body
    const updatedUser = await User.findByIdAndUpdate(userId, {
      name,
      username,
      email,
      role,
      profileImage,
      bio,
      mobile,
      location,
      dob,
      gender,
      qualification,
      college,
      course,
      year,
      achievements,
      company,
      experience,
      skills,
      links,
      interests
    });

    // console.log(updatedUser)
    return updatedUser




  },

  /**
   * Get admin metrics
   */
  async getMetrics() {
    const totalUsers = await User.countDocuments();
    const totalMentors = await User.countDocuments({ role: 'MENTOR' });
    const pendingApprovals = await User.countDocuments({
      $or: [
        { role: 'MENTOR', isApproved: false },
        { role: 'HIRING_PARTNER', isApproved: false },
      ],
    });
    const blockedUsers = await User.countDocuments({ isBlocked: true });
    const activeUsers = await User.countDocuments({
      lastActiveAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    return {
      totalUsers,
      totalMentors,
      pendingApprovals,
      blockedUsers,
      activeUsers,
    };
  },
};
