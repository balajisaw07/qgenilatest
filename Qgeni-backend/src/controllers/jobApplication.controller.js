import jobApplicationService from '../services/jobApplication.service.js';

class JobApplicationController {
  // Submit job application
  async submitApplication(req, res, next) {
    try {
      const application = await jobApplicationService.submitApplication(
        req.params.jobId,
        req.user._id,
        req.body
      );

      res.status(201).json({
        success: true,
        message: 'Application submitted successfully',
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get application by ID
  async getApplicationById(req, res, next) {
    try {
      const application = await jobApplicationService.getApplicationById(
        req.params.id,
        req.user._id,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get applications for a job
  async getApplicationsForJob(req, res, next) {
    try {
      const result = await jobApplicationService.getApplicationsForJob(
        req.params.jobId,
        req.user._id,
        req.user.role,
        req.query
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user's applications
  async getMyApplications(req, res, next) {
    try {
      const result = await jobApplicationService.getUserApplications(
        req.user._id,
        req.query
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update application status
  async updateApplicationStatus(req, res, next) {
    try {
      const application = await jobApplicationService.updateApplicationStatus(
        req.params.id,
        req.user._id,
        req.user.role,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Application status updated successfully',
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  // Bulk update application statuses
  async bulkUpdateStatus(req, res, next) {
    try {
      const { applicationIds, status, note } = req.body;

      const result = await jobApplicationService.bulkUpdateStatus(
        req.params.jobId,
        req.user._id,
        req.user.role,
        applicationIds,
        status,
        note
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  // Add note to application
  async addNote(req, res, next) {
    try {
      const application = await jobApplicationService.addNote(
        req.params.id,
        req.user._id,
        req.user.role,
        req.body.note
      );

      res.status(200).json({
        success: true,
        message: 'Note added successfully',
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  // Schedule interview
  async scheduleInterview(req, res, next) {
    try {
      const application = await jobApplicationService.scheduleInterview(
        req.params.id,
        req.user._id,
        req.user.role,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Interview scheduled successfully',
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  // Withdraw application
  async withdrawApplication(req, res, next) {
    try {
      const result = await jobApplicationService.withdrawApplication(
        req.params.id,
        req.user._id
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new JobApplicationController();
