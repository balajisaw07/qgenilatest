import { codeSubmissionService } from '../services/codeSubmission.service.js';

export const codeSubmissionController = {
  /**
   * POST /contests/:id/questions/:qid/run - Run code against public test cases
   */
  async runCode(req, res, next) {
    try {
      const { id: contestId, qid: questionId } = req.params;
      const { language, code } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      if (!language || !code) {
        return res.status(400).json({
          success: false,
          message: 'Language and code are required',
        });
      }

      const result = await codeSubmissionService.runCode(
        contestId,
        questionId,
        { language, code },
        req.user,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Code executed successfully',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /contests/:id/questions/:qid/submit - Submit code for evaluation
   */
  async submitCode(req, res, next) {
    try {
      const { id: contestId, qid: questionId } = req.params;
      const { language, code } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      console.log('Submit request received:', { contestId, questionId, language, codeLength: code?.length });

      if (!language || !code) {
        return res.status(400).json({
          success: false,
          message: 'Language and code are required',
        });
      }

      const result = await codeSubmissionService.submitCode(
        contestId,
        questionId,
        { language, code },
        req.user,
        ipAddress
      );

      console.log('Submit successful:', { status: result.status, score: result.score });

      res.status(201).json({
        success: true,
        message: 'Code submitted successfully',
        data: result,
      });
    } catch (err) {
      console.error('Submit error:', err);
      next(err);
    }
  },

  /**
   * GET /contests/:id/questions/:qid/submissions - Get user's submissions
   */
  async getSubmissions(req, res, next) {
    try {
      const { id: contestId, qid: questionId } = req.params;
      const result = await codeSubmissionService.getSubmissions(
        contestId,
        questionId,
        req.user,
        req.query
      );

      res.status(200).json({
        success: true,
        data: result.submissions,
        pagination: result.pagination,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /submissions/:id - Get submission details
   */
  async getSubmissionDetails(req, res, next) {
    try {
      const { id: submissionId } = req.params;
      const submission = await codeSubmissionService.getSubmissionDetails(submissionId, req.user);

      res.status(200).json({
        success: true,
        data: { submission },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /contests/:id/questions/:qid/leaderboard - Get question leaderboard
   */
  async getQuestionLeaderboard(req, res, next) {
    try {
      const { id: contestId, qid: questionId } = req.params;
      const leaderboard = await codeSubmissionService.getQuestionLeaderboard(contestId, questionId);

      res.status(200).json({
        success: true,
        data: { leaderboard },
      });
    } catch (err) {
      next(err);
    }
  },
};
