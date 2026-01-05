import User from "../models/User.js";
import Course from "../models/Course.js";
import Contest from "../models/Contest.js";
import BlogPost from "../models/BlogPost.js";

class WishlistController {
  // Get user's wishlist
  async getWishlist(req, res, next) {
    try {
      const userId = req.user._id;

      const user = await User.findById(userId)
        .populate({
          path: "wishlist.courses",

          select: "title description price level category mentor createdAt thumbnail",
          populate: [
            {
              path: "mentor",
              select: "name profileImage bio skills experience role",
            },
            {
              path: "category",
              select: "name slug",
            },
          ],
        })
        .populate(
          "wishlist.contests",
          "title description startDate endDate creator status createdAt"
        )
        .populate({
          path: "wishlist.blogs",
          select:
            "title content excerpt author createdAt coverImage likeCount commentCount repostCount",
          populate: {
            path: "author",
            select: "name profileImage",
          },
        })
        .select("wishlist");

      const wishlist = user.wishlist || {};
      wishlist.courses = wishlist.courses || [];
      wishlist.contests = wishlist.contests || [];
      wishlist.blogs = wishlist.blogs || [];

      res.status(200).json({
        success: true,
        message: "Wishlist retrieved successfully",
        data: {
          wishlist,
          totalCourses: wishlist.courses.length,
          totalContests: wishlist.contests.length,
          totalBlogs: wishlist.blogs.length,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Add course to wishlist
  async addCourseToWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { courseId } = req.params;

      // Check if course exists
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: "Course not found",
        });
      }
      // console.log(course);
      // Check if already in wishlist
      const user = await User.findById(userId);
      console.log(user);
      if (user.wishlist?.courses?.some((id) => id.toString() === courseId)) {
        return res.status(400).json({
          success: false,
          message: "Course already in wishlist",
        });
      }

      // Add to wishlist
      await User.findByIdAndUpdate(
        userId,
        { $push: { "wishlist.courses": courseId } },
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: "Course added to wishlist successfully",
        data: { courseId },
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove course from wishlist
  async removeCourseFromWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { courseId } = req.params;

      // Remove from wishlist
      const result = await User.findByIdAndUpdate(
        userId,
        { $pull: { "wishlist.courses": courseId } },
        { new: true }
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Course removed from wishlist successfully",
        data: { courseId },
      });
    } catch (error) {
      next(error);
    }
  }

  // Add contest to wishlist
  async addContestToWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { contestId } = req.params;

      // Check if contest exists
      const contest = await Contest.findById(contestId);
      if (!contest) {
        return res.status(404).json({
          success: false,
          message: "Contest not found",
        });
      }

      // Check if already in wishlist
      const user = await User.findById(userId);
      if (user.wishlist.contests.some((id) => id.toString() === contestId)) {
        return res.status(400).json({
          success: false,
          message: "Contest already in wishlist",
        });
      }

      // Add to wishlist
      await User.findByIdAndUpdate(
        userId,
        { $push: { "wishlist.contests": contestId } },
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: "Contest added to wishlist successfully",
        data: { contestId },
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove contest from wishlist
  async removeContestFromWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { contestId } = req.params;

      // Remove from wishlist
      const result = await User.findByIdAndUpdate(
        userId,
        { $pull: { "wishlist.contests": contestId } },
        { new: true }
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Contest removed from wishlist successfully",
        data: { contestId },
      });
    } catch (error) {
      next(error);
    }
  }

  // Add blog to wishlist
  async addBlogToWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { blogId } = req.params;

      // Check if blog exists
      const blog = await BlogPost.findById(blogId);
      if (!blog) {
        return res.status(404).json({
          success: false,
          message: "Blog not found",
        });
      }

      // Check if already in wishlist
      const user = await User.findById(userId);
      if (user.wishlist?.blogs?.some((id) => id.toString() === blogId)) {
        return res.status(400).json({
          success: false,
          message: "Blog already in wishlist",
        });
      }

      await User.findByIdAndUpdate(
        userId,
        { $push: { "wishlist.blogs": blogId } },
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: "Blog added to wishlist successfully",
        data: { blogId },
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove blog from wishlist
  async removeBlogFromWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { blogId } = req.params;

      const result = await User.findByIdAndUpdate(
        userId,
        { $pull: { "wishlist.blogs": blogId } },
        { new: true }
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Blog removed from wishlist successfully",
        data: { blogId },
      });
    } catch (error) {
      next(error);
    }
  }

  // Check if item is in wishlist
  async checkWishlistStatus(req, res, next) {
    try {
      const userId = req.user._id;
      const { type, itemId } = req.params;

      // Accept both singular and plural forms
      const validTypes = [
        "course",
        "contest",
        "blog",
        "courses",
        "contests",
        "blogs",
      ];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message:
            'Invalid type. Must be "course", "contest", "blog", "courses", "contests", or "blogs"',
        });
      }

      const user = await User.findById(userId).select("wishlist");

      // Normalize type to handle both singular and plural
      let normalizedType;
      if (type === "courses" || type === "course") {
        normalizedType = "courses";
      } else if (type === "contests" || type === "contest") {
        normalizedType = "contests";
      } else {
        normalizedType = "blogs";
      }

      const wishlist = user.wishlist || {};
      wishlist[normalizedType] = wishlist[normalizedType] || [];
      const isInWishlist = wishlist[normalizedType].some(
        (id) => id.toString() === itemId
      );

      res.status(200).json({
        success: true,
        message: "Wishlist status retrieved successfully",
        data: {
          inWishlist: isInWishlist,
          type,
          itemId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Clear entire wishlist
  async clearWishlist(req, res, next) {
    try {
      const userId = req.user._id;
      const { type } = req.query; // 'courses', 'contests', or 'all'

      let updateQuery = {};
      if (type === "courses") {
        updateQuery = { "wishlist.courses": [] };
      } else if (type === "contests") {
        updateQuery = { "wishlist.contests": [] };
      } else if (type === "blogs") {
        updateQuery = { "wishlist.blogs": [] };
      } else {
        updateQuery = {
          "wishlist.courses": [],
          "wishlist.contests": [],
          "wishlist.blogs": [],
        };
      }

      await User.findByIdAndUpdate(userId, updateQuery);

      res.status(200).json({
        success: true,
        message: `Wishlist ${type || "all"} cleared successfully`,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const wishlistController = new WishlistController();
export default wishlistController;
