import JobPosting from '../models/JobPosting.js';
import JobApplication from '../models/JobApplication.js';
import mongoose from 'mongoose';

class JobPostingService {
  // Create new job posting
  async createJobPosting(data, userId) {
    const jobPosting = await JobPosting.create({
      ...data,
      postedBy: userId,
    });
    
    return await jobPosting.populate('postedBy', 'name email');
  }

  // Get all job postings with filters
  async getAllJobPostings(filters = {}) {
    const {
      type,
      category,
      location,
      locationType,
      experienceLevel,
      employmentType,
      status = 'ACTIVE',
      search,
      skills,
      minSalary,
      maxSalary,
      page = 1,
      limit = 20,
      sortBy = '-createdAt',
    } = filters;

    const query = { isPublished: true };

    if (type) query.type = type;
    if (category) query.category = category;
    if (location) query.location = new RegExp(location, 'i');
    if (locationType) query.locationType = locationType;
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (employmentType) query.employmentType = employmentType;
    if (status) query.status = status;

    if (skills && skills.length > 0) {
      query.skills = { $in: skills };
    }

    if (minSalary || maxSalary) {
      query.$and = query.$and || [];
      if (minSalary) query.$and.push({ 'salary.min': { $gte: minSalary } });
      if (maxSalary) query.$and.push({ 'salary.max': { $lte: maxSalary } });
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Filter out expired jobs
    query.applicationDeadline = { $gte: new Date() };

    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      JobPosting.find(query)
        .populate('postedBy', 'name email')
        .sort(sortBy)
        .skip(skip)
        .limit(limit)
        .lean(),
      JobPosting.countDocuments(query),
    ]);

    return {
      jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get job posting by ID
  async getJobPostingById(jobId) {
    const job = await JobPosting.findById(jobId)
      .populate('postedBy', 'name email profilePicture')
      .lean();

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    return job;
  }

  // Update job posting
  async updateJobPosting(jobId, userId, userRole, updateData) {
    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to update this job posting' };
    }

    Object.assign(job, updateData);
    await job.save();

    return await job.populate('postedBy', 'name email');
  }

  // Delete job posting
  async deleteJobPosting(jobId, userId, userRole) {
    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to delete this job posting' };
    }

    // Delete all applications for this job
    await JobApplication.deleteMany({ job: jobId });
    await job.deleteOne();

    return { message: 'Job posting deleted successfully' };
  }

  // Get jobs posted by user
  async getJobsByUser(userId, filters = {}) {
    const { type, status, page = 1, limit = 20 } = filters;

    const query = { postedBy: userId };
    if (type) query.type = type;
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      JobPosting.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      JobPosting.countDocuments(query),
    ]);

    return {
      jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Increment view count
  async incrementViews(jobId) {
    await JobPosting.findByIdAndUpdate(jobId, { $inc: { views: 1 } });
  }

  // Get job statistics for poster
  async getJobStatistics(jobId, userId, userRole) {
    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw { statusCode: 404, message: 'Job posting not found' };
    }

    // Check authorization
    if (userRole !== 'ADMIN' && job.postedBy.toString() !== userId.toString()) {
      throw { statusCode: 403, message: 'Not authorized to view statistics' };
    }

    const applications = await JobApplication.aggregate([
      { $match: { job: new mongoose.Types.ObjectId(jobId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      total: job.applicationsCount,
      views: job.views,
      byStatus: {},
    };

    applications.forEach(app => {
      stats.byStatus[app._id] = app.count;
    });

    return stats;
  }

  // Get featured/recommended jobs
  async getFeaturedJobs(limit = 10) {
    return await JobPosting.find({
      status: 'ACTIVE',
      isPublished: true,
      applicationDeadline: { $gte: new Date() },
    })
      .sort('-views -applicationsCount -createdAt')
      .limit(limit)
      .populate('postedBy', 'name email')
      .lean();
  }

  // Search jobs with advanced filters
  async searchJobs(searchParams) {
    const {
      query,
      type,
      location,
      skills,
      experienceLevel,
      page = 1,
      limit = 20,
    } = searchParams;

    const filter = {
      status: 'ACTIVE',
      isPublished: true,
      applicationDeadline: { $gte: new Date() },
    };

    if (query) {
      filter.$text = { $search: query };
    }

    if (type) filter.type = type;
    if (location) filter.location = new RegExp(location, 'i');
    if (experienceLevel) filter.experienceLevel = experienceLevel;
    
    if (skills && skills.length > 0) {
      filter.skills = { $in: skills };
    }

    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      JobPosting.find(filter)
        .populate('postedBy', 'name email')
        .sort(query ? { score: { $meta: 'textScore' } } : '-createdAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      JobPosting.countDocuments(filter),
    ]);

    return {
      jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

export default new JobPostingService();
