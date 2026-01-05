import { contestService } from '../services/contest.service.js';

export const contestController = {
  async createContest(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const contest = await contestService.createContest(req.body, req.user._id, ipAddress);
      res.status(201).json({ success: true, message: 'Contest created', data: { contest } });
    } catch (err) { next(err); }
  },

  async listContests(req, res, next) {
    try {
      const result = await contestService.listContests(req.query);
      res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
    } catch (err) { next(err); }
  },
  async listMyContests(req, res, next) {
    try {
      const contests = await contestService.listMyContests(req.user);
      res.status(200).json({ success: true, data: { contests } });
    } catch (err) { next(err); }
  }, 

  async getContest(req, res, next) {
    try {
        const contest = await contestService.getContestById(req.params.id, req.user);
      res.status(200).json({ success: true, contest: contest });
    } catch (err) { next(err); }
  },

  async updateContest(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const contest = await contestService.updateContest(req.params.id, req.body, req.user, ipAddress);
      res.status(200).json({ success: true, message: 'Contest updated', data: { contest } });
    } catch (err) { next(err); }
  },

  async deleteContest(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await contestService.deleteContest(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: result.message });
    } catch (err) { next(err); }
  },

  async participate(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const participation = await contestService.participate(req.params.id, req.user, ipAddress);
      res.status(200).json({ success: true, message: 'Participation successful', data: { participation } });
    } catch (err) { next(err); }
  },

  async submit(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const participation = await contestService.submitContest(req.params.id, req.user, req.body, ipAddress);
      res.status(200).json({ success: true, message: 'Submission recorded', data: { participation } });
    } catch (err) { next(err); }
  },

  async addReview(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const { rating, review } = req.body;
      const contestReview = await contestService.addReview(req.params.id, req.user, rating, review, ipAddress);
      res.status(200).json({ success: true, message: 'Review saved', data: { review: contestReview } });
    } catch (err) { next(err); }
  },

  async replyReview(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const { reply } = req.body;
      const reviewDoc = await contestService.replyReview(req.params.id, req.params.reviewId, req.user, reply, ipAddress);
      res.status(200).json({ success: true, message: 'Reply saved', data: { review: reviewDoc } });
    } catch (err) { next(err); }
  },

  async listReviews(req, res, next) {
    try {
      const reviews = await contestService.listReviews(req.params.id);
      res.status(200).json({ success: true, data: { reviews } });
    } catch (err) { next(err); }
  },

  async listParticipants(req, res, next) {
    try {
      const participants = await contestService.listParticipants(req.params.id, req.user);
      res.status(200).json({ success: true, data: { participants } });
    } catch (err) { next(err); }
  },
  async leaderboard(req, res, next) {
    try {
      const list = await contestService.leaderboard(req.params.id, req.query.limit);
      res.status(200).json({ success: true, data: { leaderboard: list } });
    } catch (err) { next(err); }
  },
  async playableQuestions(req, res, next) {
    try {
      const questions = await contestService.playableQuestions(req.params.id, req.user);
      res.status(200).json({ success: true, data: { questions } });
    } catch (err) { next(err); }
  },

  async getMyScore(req, res, next) {
    try {
      const score = await contestService.getParticipantScore(req.params.id, req.user._id);
      res.status(200).json({ success: true, data: { score } });
    } catch (err) { next(err); }
  },

  async getMyParticipation(req, res, next) {
    try {
      const participation = await contestService.getMyParticipation(req.params.id, req.user);
      res.status(200).json({ success: true, data: { participation } });
    } catch (err) { next(err); }
  },
};
