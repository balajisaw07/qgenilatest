import JobApplication from '../models/JobApplication.js';
import JobPosting from '../models/JobPosting.js';
import mongoose from 'mongoose';

class JobApplicationService {
  // Submit job application
  async submitApplication(jobId, userId, applicationData) {
    // Check if job exists and is active
    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    if (job.status !== 'ACTIVE') {
      throw { statusCode: 400, message: 'This job posting is no longer accepting applications' };
    }

    if (new Date(job.applicationDeadline) < new Date()) {
      throw { statusCode: 400, message: 'Application deadline has passed' };
    }

    // Check if user already applied
    const existingApplication = await JobApplication.findOne({
      job: jobId,
      applicant: userId,
    });

    if (existingApplication) {
      throw { statusCode: 400, message: 'You have already applied to this job' };
    }

    // Create application
    const application = await JobApplication.create({
      job: jobId,
      applicant: userId,
      ...applicationData,
    });

    // Increment applications count
    await JobPosting.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });

    return await application.populate([
      { path: 'applicant', select: 'name email profilePicture' },
      { path: 'job', select: 'title company type' },
    ]);
  }

  // Get application by ID
  async getApplicationById(applicationId, userId, userRole) {
    const application = await JobApplication.findById(applicationId)
      .populate('applicant', 'name email profilePicture phone')
      .populate('job')
      .populate('reviewedBy', 'name email')
      .lean();

    if (!application) {
      throw { statusCode: 404, message: 'Application not found' };
    }

    const job = await JobPosting.findById(application.job._id);

    // Check authorization
    const isApplicant = application.applicant._id.toString() === userId.toString();
    const isJobPoster = job.postedBy.toString() === userId.toString();
    const isAdmin = userRole === 'ADMIN';

    if (!isApplicant && !isJobPoster && !isAdmin) {
      throw { statusCode: 403, message: 'Not authorized to view this application' };
    }

    return application;
  }

  // Get applications for a job (for job poster)
  async getApplicationsForJob(jobId, userId, userRole, filters = {}) {
    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to view applications' };
    }

    const {
      status,
      minRating,
      maxRating,
      minExperience,
      maxExperience,
      search,
      page = 1,
      limit = 20,
      sortBy = '-createdAt',
    } = filters;

    const query = { job: jobId };

    if (status) {
      if (Array.isArray(status)) {
        query.status = { $in: status };
      } else {
        query.status = status;
      }
    }

    if (minRating || maxRating) {
      query.rating = {};
      if (minRating) query.rating.$gte = minRating;
      if (maxRating) query.rating.$lte = maxRating;
    }

    if (minExperience || maxExperience) {
      query.experience = {};
      if (minExperience) query.experience.$gte = minExperience;
      if (maxExperience) query.experience.$lte = maxExperience;
    }

    const skip = (page - 1) * limit;

    let applicationsQuery = JobApplication.find(query)
      .populate('applicant', 'name email profilePicture phone')
      .populate('reviewedBy', 'name email')
      .sort(sortBy)
      .skip(skip)
      .limit(limit);

    // If search is provided, we need to search in populated applicant fields
    if (search) {
      const allApplications = await JobApplication.find(query)
        .populate('applicant', 'name email')
        .lean();

      const filteredIds = allApplications
        .filter(app => {
          const name = app.applicant?.name?.toLowerCase() || '';
          const email = app.applicant?.email?.toLowerCase() || '';
          const searchLower = search.toLowerCase();
          return name.includes(searchLower) || email.includes(searchLower);
        })
        .map(app => app._id);

      query._id = { $in: filteredIds };
    }

    const [applications, total] = await Promise.all([
      applicationsQuery.lean(),
      JobApplication.countDocuments(query),
    ]);

    return {
      applications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get user's applications
  async getUserApplications(userId, filters = {}) {
    const { type, status, page = 1, limit = 20 } = filters;

    const query = { applicant: userId };

    if (status) {
      if (Array.isArray(status)) {
        query.status = { $in: status };
      } else {
        query.status = status;
      }
    }

    const skip = (page - 1) * limit;

    let applicationsQuery = JobApplication.find(query)
      .populate('job')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    const [applications, total] = await Promise.all([
      applicationsQuery.lean(),
      JobApplication.countDocuments(query),
    ]);

    // Filter by job type if specified
    let filteredApplications = applications;
    if (type) {
      filteredApplications = applications.filter(app => app.job?.type === type);
    }

    return {
      applications: filteredApplications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: type ? filteredApplications.length : total,
        pages: Math.ceil((type ? filteredApplications.length : total) / limit),
      },
    };
  }

  // Update application status
  async updateApplicationStatus(applicationId, userId, userRole, statusData) {
    const application = await JobApplication.findById(applicationId);

    if (!application) {
      throw { statusCode: 404, message: 'Application not found' };
    }

    const job = await JobPosting.findById(application.job);

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to update this application' };
    }

    application.status = statusData.status;
    application.reviewedBy = userId;
    application.reviewedAt = new Date();

    if (statusData.rating !== undefined) {
      application.rating = statusData.rating;
    }

    if (statusData.note) {
      application.notes.push({
        text: statusData.note,
        addedBy: userId,
      });
    }

    await application.save();

    return await application.populate([
      { path: 'applicant', select: 'name email profilePicture' },
      { path: 'reviewedBy', select: 'name email' },
    ]);
  }

  // Bulk update application statuses
  async bulkUpdateStatus(jobId, userId, userRole, applicationIds, status, note) {
    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to update applications' };
    }

    const updateData = {
      status,
      reviewedBy: userId,
      reviewedAt: new Date(),
    };

    if (note) {
      await JobApplication.updateMany(
        { _id: { $in: applicationIds }, job: jobId },
        {
          $set: updateData,
          $push: {
            notes: {
              text: note,
              addedBy: userId,
            },
          },
        }
      );
    } else {
      await JobApplication.updateMany(
        { _id: { $in: applicationIds }, job: jobId },
        { $set: updateData }
      );
    }

    return { message: `${applicationIds.length} applications updated successfully` };
  }

  // Add note to application
  async addNote(applicationId, userId, userRole, noteText) {
    const application = await JobApplication.findById(applicationId);

    if (!application) {
      throw { statusCode: 404, message: 'Application not found' };
    }

    const job = await JobPosting.findById(application.job);

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to add notes' };
    }

    application.notes.push({
      text: noteText,
      addedBy: userId,
    });

    await application.save();

    return await application.populate([
      { path: 'notes.addedBy', select: 'name email' },
    ]);
  }

  // Schedule interview
  async scheduleInterview(applicationId, userId, userRole, interviewData) {
    const application = await JobApplication.findById(applicationId);

    if (!application) {
      throw { statusCode: 404, message: 'Application not found' };
    }

    const job = await JobPosting.findById(application.job);

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to schedule interviews' };
    }

    application.interviewSchedule = interviewData;
    application.status = 'SHORTLISTED';
    await application.save();

    return await application.populate([
      { path: 'applicant', select: 'name email phone' },
      { path: 'job', select: 'title company' },
    ]);
  }

  // Withdraw application
  async withdrawApplication(applicationId, userId) {
    const application = await JobApplication.findById(applicationId);

    if (!application) {
      throw { statusCode: 404, message: 'Application not found' };
    }

    // Check if user is the applicant
    if (application.applicant.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to withdraw this application' };
    }

    if (['ACCEPTED', 'REJECTED'].includes(application.status)) {
      throw { statusCode: 400, message: 'Cannot withdraw application in current status' };
    }

    application.status = 'WITHDRAWN';
    await application.save();

    // Decrement applications count
    await JobPosting.findByIdAndUpdate(application.job, { $inc: { applicationsCount: -1 } });

    return { message: 'Application withdrawn successfully' };
  }
}

export default new JobApplicationService();
