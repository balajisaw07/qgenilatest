import CodeSubmission from '../models/CodeSubmission.js';
import ContestQuestion from '../models/ContestQuestion.js';
import Contest from '../models/Contest.js';
import ContestParticipation from '../models/ContestParticipation.js';
import { runTestCases, getSubmissionStatus } from './codeExecutor.service.js';
import AuditLog from '../models/AuditLog.js';
import mongoose from 'mongoose';

export const codeSubmissionService = {
  /**
   * Run code against example test cases only (for testing)
   */
  async runCode(contestId, questionId, { language, code }, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId) || !mongoose.Types.ObjectId.isValid(questionId)) {
      throw { statusCode: 400, message: 'Invalid contest or question ID' };
    }

    const question = await ContestQuestion.findOne({ _id: questionId, contest: contestId });
    if (!question) {
      throw { statusCode: 404, message: 'Question not found' };
    }

    if (question.type !== 'CODING') {
      throw { statusCode: 400, message: 'This question is not a coding question' };
    }

    // Run against public examples only (LeetCode-style: RUN uses public examples only)
    // IMPORTANT: RUN button uses public examples from admin, NOT test cases
    if (!question.examples || !Array.isArray(question.examples) || question.examples.length === 0) {
      throw { statusCode: 400, message: 'No example test cases available for running code. Please add examples in the admin panel.' };
    }
    
    // Filter only public examples (isPublic: true or undefined defaults to true)
    const publicExamples = question.examples.filter(ex => ex.isPublic !== false);
    
    if (publicExamples.length === 0) {
      throw { statusCode: 400, message: 'No public example test cases available for running code. Please add at least one public example in the admin panel.' };
    }
    
    console.log(`[RunCode] Using ${publicExamples.length} public example(s) for RUN. Examples only, NOT test cases.`);
    
    // Convert public examples to test case format (examples use 'output', test cases use 'expectedOutput')
    // Examples don't have a real ObjectId, so we use null for _id
    const testCasesToRun = publicExamples.map((ex, idx) => ({
      _id: null, // Examples don't have a test case ID
      input: ex.input || '',
      expectedOutput: ex.output || '', // Map example.output to expectedOutput
      isPublic: true, // Public examples are always visible
      weight: 1,
    }));

    // Run code against examples only
    const { results, passedCount, totalCount, totalExecutionTime, maxMemoryUsed } = await runTestCases({
      language,
      code,
      testCases: testCasesToRun,
      timeLimit: question.timeLimit,
      memoryLimit: question.memoryLimit,
    });

    const status = getSubmissionStatus(results, totalCount);

    // Save as test run submission
    const submission = await CodeSubmission.create({
      user: user._id,
      contest: contestId,
      question: questionId,
      language,
      code,
      status,
      testResults: results,
      totalTestCases: totalCount,
      passedTestCases: passedCount,
      score: 0, // Test runs don't count for score
      executionTime: totalExecutionTime,
      memoryUsed: maxMemoryUsed,
      errorMessage: results.find(r => r.error)?.error || '',
      isTestRun: true,
    });

    await AuditLog.create({
      user: user._id,
      action: 'RUN_CODE',
      resource: 'CodeSubmission',
      resourceId: submission._id,
      ipAddress,
      details: { contestId, questionId, language, status },
    });

    return {
      submissionId: submission._id,
      status,
      testResults: results,
      passedCount,
      totalCount,
      executionTime: totalExecutionTime,
      memoryUsed: maxMemoryUsed,
    };
  },

  /**
   * Submit code against all test cases: examples + hidden tests (isPublic: false)
   */
  async submitCode(contestId, questionId, { language, code }, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId) || !mongoose.Types.ObjectId.isValid(questionId)) {
      throw { statusCode: 400, message: 'Invalid contest or question ID' };
    }

    const contest = await Contest.findById(contestId);
    if (!contest) {
      throw { statusCode: 404, message: 'Contest not found' };
    }

    // Check if contest is ongoing
    if (contest.status !== 'ONGOING') {
      throw { statusCode: 400, message: 'Contest is not currently ongoing' };
    }

    const question = await ContestQuestion.findOne({ _id: questionId, contest: contestId });
    if (!question) {
      throw { statusCode: 404, message: 'Question not found' };
    }

    if (question.type !== 'CODING') {
      throw { statusCode: 400, message: 'This question is not a coding question' };
    }

    // Get all test cases for submission: examples + hidden tests (isPublic: false)
    // Examples are always included in submission
    const allTestCases = [];
    
    // Add all examples (both public and private) for submission
    if (question.examples && Array.isArray(question.examples) && question.examples.length > 0) {
      const exampleTests = question.examples.map((ex, idx) => ({
        _id: null, // Examples don't have a test case ID
        input: ex.input || '',
        expectedOutput: ex.output || '',
        isPublic: ex.isPublic !== false, // Preserve isPublic flag (defaults to true)
        weight: 1,
      }));
      allTestCases.push(...exampleTests);
    }
    
    // Add hidden test cases (isPublic: false)
    if (question.tests && Array.isArray(question.tests)) {
      const hiddenTests = question.tests.filter(t => t.isPublic === false);
      allTestCases.push(...hiddenTests);
    }
    
    if (allTestCases.length === 0) {
      throw { statusCode: 400, message: 'No test cases (examples or hidden tests) configured for this question' };
    }
    
    const allTests = allTestCases;

    // Run code against all test cases
    let results, passedCount, totalCount, totalExecutionTime, maxMemoryUsed;
    try {
      const testResults = await runTestCases({
        language,
        code,
        testCases: allTests,
        timeLimit: question.timeLimit,
        memoryLimit: question.memoryLimit,
      });
      results = testResults.results;
      passedCount = testResults.passedCount;
      totalCount = testResults.totalCount;
      totalExecutionTime = testResults.totalExecutionTime;
      maxMemoryUsed = testResults.maxMemoryUsed;
    } catch (executeError) {
      console.error('Code execution error:', executeError);
      throw { 
        statusCode: 500, 
        message: `Code execution failed: ${executeError.message || 'Unknown error'}` 
      };
    }

    const status = getSubmissionStatus(results, totalCount);
    
    // Calculate score based on test cases passed
    const score = status === 'ACCEPTED' ? question.points : Math.floor((passedCount / totalCount) * question.points);

    // Save submission
    const submission = await CodeSubmission.create({
      user: user._id,
      contest: contestId,
      question: questionId,
      language,
      code,
      status,
      testResults: results,
      totalTestCases: totalCount,
      passedTestCases: passedCount,
      score,
      executionTime: totalExecutionTime,
      memoryUsed: maxMemoryUsed,
      errorMessage: results.find(r => r.error)?.error || '',
      isTestRun: false,
    });

    // Update participation score - get best score across all submissions
    let participation = await ContestParticipation.findOne({ contest: contestId, user: user._id });
    if (!participation) {
      // Auto-join user if not participated yet
      participation = await ContestParticipation.create({
        contest: contestId,
        user: user._id,
        status: 'ACTIVE',
        score: 0,
      });
    }

    // Calculate total score for this user across all questions in the contest
    // Get all submissions for this user in this contest (best score per question)
    const allSubmissions = await CodeSubmission.aggregate([
      {
        $match: {
          contest: new mongoose.Types.ObjectId(contestId),
          user: new mongoose.Types.ObjectId(user._id),
          isTestRun: false,
        },
      },
      {
        $sort: { score: -1, createdAt: 1 },
      },
      {
        $group: {
          _id: '$question',
          bestScore: { $first: '$score' },
        },
      },
    ]);

    // Sum up best scores from all questions
    const totalScore = allSubmissions.reduce((sum, sub) => sum + (sub.bestScore || 0), 0);
    
    // Update participation with new total score
    participation.score = totalScore;
    await participation.save();

    await AuditLog.create({
      user: user._id,
      action: 'SUBMIT_CODE',
      resource: 'CodeSubmission',
      resourceId: submission._id,
      ipAddress,
      details: { contestId, questionId, language, status, score },
    });

    return {
      submissionId: submission._id,
      status,
      testResults: results.map(r => ({
        ...r,
        // Hide private test case details if not passed
        input: r.input === '***' ? '***' : r.input,
        expectedOutput: r.expectedOutput === '***' ? '***' : r.expectedOutput,
      })),
      passedCount,
      totalCount,
      score,
      executionTime: totalExecutionTime,
      memoryUsed: maxMemoryUsed,
    };
  },

  /**
   * Get user's submissions for a specific question
   */
  async getSubmissions(contestId, questionId, user, query) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {
      contest: contestId,
      question: questionId,
      user: user._id,
      isTestRun: false, // Only show actual submissions, not test runs
    };

    const submissions = await CodeSubmission.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-code -testResults'); // Don't return code and detailed results in list

    const total = await CodeSubmission.countDocuments(filter);

    return {
      submissions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Get single submission details
   */
  async getSubmissionDetails(submissionId, user) {
    if (!mongoose.Types.ObjectId.isValid(submissionId)) {
      throw { statusCode: 400, message: 'Invalid submission ID' };
    }

    const submission = await CodeSubmission.findById(submissionId)
      .populate('question', 'title type points')
      .populate('user', 'name email');

    if (!submission) {
      throw { statusCode: 404, message: 'Submission not found' };
    }

    // Only the submission owner can view full details
    if (submission.user._id.toString() !== user._id.toString()) {
      throw { statusCode: 403, message: 'Not authorized to view this submission' };
    }

    return submission;
  },

  /**
   * Get leaderboard for a specific question (best submission per user)
   */
  async getQuestionLeaderboard(contestId, questionId) {
    if (!mongoose.Types.ObjectId.isValid(contestId) || !mongoose.Types.ObjectId.isValid(questionId)) {
      throw { statusCode: 400, message: 'Invalid contest or question ID' };
    }

    const leaderboard = await CodeSubmission.aggregate([
      {
        $match: {
          contest: new mongoose.Types.ObjectId(contestId),
          question: new mongoose.Types.ObjectId(questionId),
          isTestRun: false,
        },
      },
      {
        $sort: { score: -1, executionTime: 1, createdAt: 1 },
      },
      {
        $group: {
          _id: '$user',
          bestSubmission: { $first: '$$ROOT' },
        },
      },
      {
        $replaceRoot: { newRoot: '$bestSubmission' },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      {
        $unwind: '$userDetails',
      },
      {
        $project: {
          user: {
            _id: '$userDetails._id',
            name: '$userDetails.name',
            email: '$userDetails.email',
          },
          status: 1,
          score: 1,
          executionTime: 1,
          memoryUsed: 1,
          language: 1,
          createdAt: 1,
        },
      },
      {
        $sort: { score: -1, executionTime: 1, createdAt: 1 },
      },
    ]);

    return leaderboard;
  },
};
