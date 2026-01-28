import Follow from '../models/Follow.js';
import User from '../models/User.js';

// Follow a user
export const followUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    // Check if already following
    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    if (existingFollow) {
      return res.status(400).json({
        success: false,
        message: 'Already following this user',
      });
    }

    // Check if user exists
    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Create follow relationship
    const follow = new Follow({
      follower: followerId,
      following: userId,
    });

    await follow.save();

    res.status(201).json({
      success: true,
      message: 'User followed successfully',
      data: follow,
    });
  } catch (error) {
    console.error('Error following user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Unfollow a user
export const unfollowUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    const follow = await Follow.findOneAndDelete({
      follower: followerId,
      following: userId,
    });

    if (!follow) {
      return res.status(404).json({
        success: false,
        message: 'Follow relationship not found',
      });
    }

    res.json({
      success: true,
      message: 'User unfollowed successfully',
    });
  } catch (error) {
    console.error('Error unfollowing user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Check follow status
export const checkFollowStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    const follow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    res.json({
      success: true,
      isFollowing: !!follow,
    });
  } catch (error) {
    console.error('Error checking follow status:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get follow statistics
export const getFollowStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const followersCount = await Follow.countDocuments({ following: userId });
    const followingCount = await Follow.countDocuments({ follower: userId });

    res.json({
      success: true,
      followersCount,
      followingCount,
    });
  } catch (error) {
    console.error('Error getting follow stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get followers
export const getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const currentUserId = req.user?._id;

    // Privacy check: only the user themselves can view their own followers
    if (currentUserId && currentUserId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own followers list',
      });
    }

    const skip = (page - 1) * limit;

    const followers = await Follow.find({ following: userId })
      .populate('follower', 'name username profileImage bio')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalFollowers = await Follow.countDocuments({ following: userId });

    const followerData = followers.map(f => f.follower);

    res.json({
      success: true,
      data: followerData,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalFollowers,
        pages: Math.ceil(totalFollowers / limit),
      },
    });
  } catch (error) {
    console.error('Error getting followers:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get following
export const getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;

    const following = await Follow.find({ follower: userId })
      .populate('following', 'name username profileImage bio')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalFollowing = await Follow.countDocuments({ follower: userId });

    const followingData = following.map(f => f.following);

    res.json({
      success: true,
      data: followingData,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalFollowing,
        pages: Math.ceil(totalFollowing / limit),
      },
    });
  } catch (error) {
    console.error('Error getting following:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Toggle notifications for a followed user
export const toggleNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    const follow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    if (!follow) {
      return res.status(404).json({
        success: false,
        message: 'Follow relationship not found',
      });
    }

    follow.notifications = !follow.notifications;
    await follow.save();

    res.json({
      success: true,
      notifications: follow.notifications,
      message: `Notifications ${follow.notifications ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    console.error('Error toggling notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};