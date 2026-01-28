import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import JobApplication from '../models/JobApplication.js';
import Enrollment from '../models/Enrollment.js';

class UserProfileController {
  // Get user profile
  async getUserProfile(req, res, next) {
    try {
      const user = await User.findById(req.user._id)
        .populate('wishlist.courses', 'title description price level category mentor')
        .populate('wishlist.contests', 'title description startDate endDate creator status')
        .select('-password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  // Update user profile
  async updateUserProfile(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
    

       const user = await User.findOne({ _id : req.user._id })
    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }
    const { firstName, username, email, role, profileImage, bio, mobile, location, dob, gender, qualification, college, course, year, achievements, company, experience, skills, links, interests } = req.body
    
    const updatedUser = await User.findByIdAndUpdate(req.user._id, {
      name : firstName,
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
      res.status(200).json({
        success: true,
        user: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  // Upload profile image
  async uploadProfileImage(req, res, next) {
    try {
      const { profileImage } = req.body;

      if (!profileImage) {
        return res.status(400).json({
          success: false,
          message: 'Profile image URL is required',
        });
      }

      const user = await User.findByIdAndUpdate(
        req.user._id,
        { profileImage },
        { new: true }
      ).select('-password');

      res.status(200).json({
        success: true,
        message: 'Profile image updated successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user's enrolled courses
  async getUserCourses(req, res, next) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const skip = (page - 1) * limit;

      const query = { user: req.user._id };
      if (status) {
        query.completed = status === 'completed';
      }

      const [enrollments, total] = await Promise.all([
        Enrollment.find(query)
          .populate('course', 'title description thumbnail price isPaid mentor category')
          .populate('course.mentor', 'name')
          .populate('course.category', 'name')
          .sort('-createdAt')
          .skip(skip)
          .limit(parseInt(limit)),
        Enrollment.countDocuments(query),
      ]);

      res.status(200).json({
        success: true,
        data: {
          enrollments,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user's job applications
  async getUserJobApplications(req, res, next) {
    try {
      const { page = 1, limit = 10, status, type } = req.query;
      const skip = (page - 1) * limit;

      const query = { applicant: req.user._id };
      if (status) query.status = status;

      const [applications, total] = await Promise.all([
        JobApplication.find(query)
          .populate({
            path: 'job',
            select: 'title company type location locationType salary employmentType status applicationDeadline',
            match: type ? { type } : {}
          })
          .sort('-createdAt')
          .skip(skip)
          .limit(parseInt(limit)),
        JobApplication.countDocuments(query),
      ]);

      // Filter out applications where job is null (due to type filter)
      const filteredApplications = applications.filter(app => app.job);

      res.status(200).json({
        success: true,
        data: {
          applications: filteredApplications,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user's activity summary
  async getUserActivitySummary(req, res, next) {
    try {
      const userId = req.user._id;

      // Get course statistics
      const [
        totalEnrollments,
        completedCourses,
        totalApplications,
        acceptedApplications,
        jobApplications,
        internshipApplications,
        scholarshipApplications,
      ] = await Promise.all([
        Enrollment.countDocuments({ user: userId }),
        Enrollment.countDocuments({ user: userId, completed: true }),
        JobApplication.countDocuments({ applicant: userId }),
        JobApplication.countDocuments({ applicant: userId, status: 'ACCEPTED' }),
        JobApplication.aggregate([
          { $match: { applicant: new mongoose.Types.ObjectId(userId) } },
          { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'jobData' } },
          { $match: { 'jobData.type': 'JOB' } },
          { $count: 'total' }
        ]).then(result => result[0]?.total || 0),
        JobApplication.aggregate([
          { $match: { applicant: new mongoose.Types.ObjectId(userId) } },
          { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'jobData' } },
          { $match: { 'jobData.type': 'INTERNSHIP' } },
          { $count: 'total' }
        ]).then(result => result[0]?.total || 0),
        JobApplication.aggregate([
          { $match: { applicant: new mongoose.Types.ObjectId(userId) } },
          { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'jobData' } },
          { $match: { 'jobData.type': 'SCHOLARSHIP' } },
          { $count: 'total' }
        ]).then(result => result[0]?.total || 0),
      ]);

      const summary = {
        courses: {
          total: totalEnrollments,
          completed: completedCourses,
          inProgress: totalEnrollments - completedCourses,
        },
        applications: {
          total: totalApplications,
          accepted: acceptedApplications,
          jobs: await JobApplication.aggregate([
            {
              $match: { applicant: userId }
            },
            {
              $lookup: {
                from: 'jobpostings',
                localField: 'job',
                foreignField: '_id',
                as: 'jobDetails'
              }
            },
            {
              $unwind: '$jobDetails'
            },
            {
              $match: { 'jobDetails.type': 'JOB' }
            },
            {
              $count: 'total'
            }
          ]).then(result => result[0]?.total || 0),
          internships: await JobApplication.aggregate([
            {
              $match: { applicant: userId }
            },
            {
              $lookup: {
                from: 'jobpostings',
                localField: 'job',
                foreignField: '_id',
                as: 'jobDetails'
              }
            },
            {
              $unwind: '$jobDetails'
            },
            {
              $match: { 'jobDetails.type': 'INTERNSHIP' }
            },
            {
              $count: 'total'
            }
          ]).then(result => result[0]?.total || 0),
          scholarships: await JobApplication.aggregate([
            {
              $match: { applicant: userId }
            },
            {
              $lookup: {
                from: 'jobpostings',
                localField: 'job',
                foreignField: '_id',
                as: 'jobDetails'
              }
            },
            {
              $unwind: '$jobDetails'
            },
            {
              $match: { 'jobDetails.type': 'SCHOLARSHIP' }
            },
            {
              $count: 'total'
            }
          ]).then(result => result[0]?.total || 0),
        },
      };

      res.status(200).json({
        success: true,
        data: { summary },
      });
    } catch (error) {
      next(error);
    }
  }

  // Change password
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password and new password are required',
        });
      }

      // Get user with password
      const user = await User.findById(req.user._id).select('+password');
      
      // Check current password
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      if (!isCurrentPasswordValid) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect',
        });
      }

      // Update password
      user.password = newPassword;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Get privacy settings
  async getPrivacySettings(req, res, next) {
    try {
      const user = await User.findById(req.user._id).select('privacySettings');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: user.privacySettings,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update privacy settings
  async updatePrivacySettings(req, res, next) {
    try {
      const { profileVisibility, showEmail, showActivity, allowMessages } = req.body;

      const user = await User.findByIdAndUpdate(
        req.user._id,
        {
          'privacySettings.profileVisibility': profileVisibility,
          'privacySettings.showEmail': showEmail,
          'privacySettings.showActivity': showActivity,
          'privacySettings.allowMessages': allowMessages,
        },
        { new: true, runValidators: true }
      ).select('privacySettings');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: user.privacySettings,
        message: 'Privacy settings updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Get public profile (no auth required)
  async getPublicProfile(req, res, next) {
    try {
      const { identifier } = req.params;

      // Find user by ID or username
      const user = await User.findOne({
        $or: [
          { _id: mongoose.isValidObjectId(identifier) ? identifier : null },
          { username: identifier }
        ]
      }).select('-password -privacySettings');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Check if profile is private
      if (user.privacySettings?.profileVisibility === 'private') {
        // If private, only return basic info
        const publicData = {
          user: {
            _id: user._id,
            name: user.name,
            username: user.username,
            profileImage: user.profileImage,
            bio: user.bio,
            role: user.role,
          },
          isPrivate: true,
        };

        return res.status(200).json({
          success: true,
          data: publicData,
        });
      }

      const publicData = {
        user,
      };

      res.status(200).json({
        success: true,
        data: publicData,
      });
    } catch (error) {
      next(error);
    }
  }
}

const userProfileController = new UserProfileController()
export default userProfileController;