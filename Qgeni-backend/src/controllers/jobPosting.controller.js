import jobPostingService from '../services/jobPosting.service.js';

class JobPostingController {
  // Create new job posting
  async createJobPosting(req, res, next) {
    try {
      const job = await jobPostingService.createJobPosting(req.body, req.user._id);

      res.status(201).json({
        success: true,
        message: 'Job posting created successfully',
        data: { job },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all job postings
  async getAllJobPostings(req, res, next) {
    try {
      const result = await jobPostingService.getAllJobPostings(req.query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get job posting by ID
  async getJobPostingById(req, res, next) {
    try {
      const job = await jobPostingService.getJobPostingById(req.params.id);

      // Increment view count (fire and forget)
      jobPostingService.incrementViews(req.params.id).catch(() => {});

      res.status(200).json({
        success: true,
        data: { job },
      });
    } catch (error) {
      next(error);
    }
  }

  // Update job posting
  async updateJobPosting(req, res, next) {
    try {
      const job = await jobPostingService.updateJobPosting(
        req.params.id,
        req.user._id,
        req.user.role,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Job posting updated successfully',
        data: { job },
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete job posting
  async deleteJobPosting(req, res, next) {
    try {
      const result = await jobPostingService.deleteJobPosting(
        req.params.id,
        req.user._id,
        req.user.role
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get jobs posted by user
  async getMyJobPostings(req, res, next) {
    try {
      const result = await jobPostingService.getJobsByUser(req.user._id, req.query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get job statistics
  async getJobStatistics(req, res, next) {
    try {
      const stats = await jobPostingService.getJobStatistics(
        req.params.id,
        req.user._id,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: { stats },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get featured jobs
  async getFeaturedJobs(req, res, next) {
    try {
      const jobs = await jobPostingService.getFeaturedJobs(
        parseInt(req.query.limit) || 10
      );

      res.status(200).json({
        success: true,
        data: { jobs },
      });
    } catch (error) {
      next(error);
    }
  }

  // Search jobs
  async searchJobs(req, res, next) {
    try {
      const result = await jobPostingService.searchJobs(req.query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new JobPostingController();
