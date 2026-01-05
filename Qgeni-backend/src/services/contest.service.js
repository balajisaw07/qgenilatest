import Contest from '../models/Contest.js';
import ContestParticipation from '../models/ContestParticipation.js';
import ContestReview from '../models/ContestReview.js';
import ContestQuestion from '../models/ContestQuestion.js';
import ContestSubmission from '../models/ContestSubmission.js';
import AuditLog from '../models/AuditLog.js';
import mongoose from 'mongoose';
import { getPaginationParams, getPaginationResponse } from '../utils/pagination.js';

// Helper to derive status without storing (we also store for indexing)
function deriveStatus(contest) {
  const now = new Date();
  if (now < contest.startTime) return 'UPCOMING';
  if (now >= contest.startTime && now <= contest.endTime) return 'ONGOING';
  return 'ENDED';
}

export const contestService = {
  /** Create a contest */
  async createContest(data, userId, ipAddress) {
    const { title, description, startTime, endTime, difficulty, tags, maxParticipants, visibility } = data;

    if (new Date(endTime) <= new Date(startTime)) {
      throw { statusCode: 400, message: 'End time must be after start time' };
    }

    const contest = await Contest.create({
      title,
      description,
      startTime,
      endTime,
      difficulty: difficulty || 'beginner',
      tags: tags || [],
      maxParticipants: maxParticipants || null,
      visibility: visibility || 'public',
      creator: userId,
      isPublished: true,
      status: 'UPCOMING', // pre-save hook will adjust but we set initial
    });

    await AuditLog.create({
      user: userId,
      action: 'CREATE_CONTEST',
      resource: 'Contest',
      resourceId: contest._id,
      ipAddress,
    });

    return contest;
  },

  /** List contests with optional status filter */
  async listContests(query) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter = {};
    if (query.status) {
      const allowed = ['UPCOMING', 'ONGOING', 'ENDED'];
      if (!allowed.includes(query.status.toUpperCase())) {
        throw { statusCode: 400, message: 'Invalid status filter' };
      }
      filter.status = query.status.toUpperCase();
    }
    if (query.visibility) {
      filter.visibility = query.visibility;
    }
    // Only published contests for public browse
    filter.isPublished = true;

    const sortOptions = { startTime: 1 };
    const contests = await Contest.find(filter)
      .populate('creator', 'name email role')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    // Recompute status dynamically (in case of stale stored value) & update if changed
    for (const c of contests) {
      const newStatus = deriveStatus(c);
      if (newStatus !== c.status) {
        c.status = newStatus;
        await c.save();
      }
    }

    const total = await Contest.countDocuments(filter);
    return getPaginationResponse(contests, total, page, limit);
  },

  /** List contests created by current user (all visibility, published/unpublished) */
  async listMyContests(user) {
    const filter = { creator: user._id };
    const contests = await Contest.find(filter)
      .populate('creator', 'name email role')
      .sort({ startTime: 1 });
    // Refresh status if needed
    for (const c of contests) {
      const newStatus = deriveStatus(c);
      if (newStatus !== c.status) {
        c.status = newStatus;
        await c.save();
      }
    }
    return contests;
  },

  /** Get single contest (with permission for unpublished) */
  async getContestById(contestId, requester) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId).populate('creator', 'name email role');
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };

    // Access: if not published, only creator or admin can view
    const isCreator = requester && contest.creator && contest.creator._id.toString() === requester._id.toString();
    const isAdmin = requester && ['SUPER_ADMIN', 'ADMIN'].includes(requester.role);
    if (!contest.isPublished && !isCreator && !isAdmin) {
      throw { statusCode: 403, message: 'Contest not available' };
    }

    // Refresh status if needed
    const newStatus = deriveStatus(contest);
    if (newStatus !== contest.status) {
      contest.status = newStatus;
      await contest.save();
    }

    return contest;
  },

  /** Update contest (creator or admin) */
  async updateContest(contestId, data, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const isCreator = contest.creator && contest.creator.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isCreator && !isAdmin) throw { statusCode: 403, message: 'Not authorized to update contest' };

    if (data.startTime && data.endTime && new Date(data.endTime) <= new Date(data.startTime)) {
      throw { statusCode: 400, message: 'End time must be after start time' };
    }

    Object.keys(data).forEach((k) => {
      if (data[k] !== undefined) contest[k] = data[k];
    });
    await contest.save();

    await AuditLog.create({
      user: user._id,
      action: 'UPDATE_CONTEST',
      resource: 'Contest',
      resourceId: contest._id,
      ipAddress,
    });

    return contest;
  },

  /** Delete contest (creator or admin) */
  async deleteContest(contestId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const isCreator = contest.creator && contest.creator.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isCreator && !isAdmin) throw { statusCode: 403, message: 'Not authorized to delete contest' };

    await contest.deleteOne();
    await AuditLog.create({
      user: user._id,
      action: 'DELETE_CONTEST',
      resource: 'Contest',
      resourceId: contestId,
      ipAddress,
      details: { title: contest.title },
    });
    return { message: 'Contest deleted successfully' };
  },

  /** Participate in contest */
  async participate(contestId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };

    const status = deriveStatus(contest);
    if (status === 'ENDED') throw { statusCode: 400, message: 'Contest has already ended' };
    // Allow participation in UPCOMING contests (pre-registration) or ONGOING
    // if (status === 'UPCOMING') throw { statusCode: 400, message: 'Contest has not started yet' };

    if (contest.maxParticipants && contest.participantCount >= contest.maxParticipants) {
      throw { statusCode: 400, message: 'Contest is at full capacity' };
    }

    const existing = await ContestParticipation.findOne({ contest: contestId, user: user._id });
    if (existing) throw { statusCode: 400, message: 'Already participating in this contest' };

    const participation = await ContestParticipation.create({ contest: contestId, user: user._id });
    contest.participantCount += 1;
    await contest.save();

    await AuditLog.create({
      user: user._id,
      action: 'PARTICIPATE_CONTEST',
      resource: 'ContestParticipation',
      resourceId: participation._id,
      ipAddress,
      details: { contestId },
    });
    return participation;
  },

  /** Submit contest with answers and auto-scoring */
  async submitContest(contestId, user, payload, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const status = deriveStatus(contest);
    if (status !== 'ONGOING') throw { statusCode: 400, message: 'Contest is not currently ongoing' };

    const participation = await ContestParticipation.findOne({ contest: contestId, user: user._id });
    if (!participation) throw { statusCode: 404, message: 'Not participating in contest' };
    if (participation.status === 'SUBMITTED') throw { statusCode: 400, message: 'Already submitted' };

    // Expect payload: { answers: [{ questionId, type, selectedIndexes?, outputs?, text? }] }
    const answers = Array.isArray(payload?.answers) ? payload.answers : [];
    // Load questions for scoring
    const questions = await ContestQuestion.find({ contest: contestId }).sort({ order: 1 });
    const questionMap = new Map(questions.map(q => [q._id.toString(), q]));

    let totalScore = 0;
    const scoredAnswers = [];

    for (const a of answers) {
      const q = questionMap.get((a.questionId || a.question || '').toString());
      if (!q) continue;
      let qScore = 0;
      let maxScore = q.points || 0;
      if (q.type === 'MCQ') {
        const selected = Array.isArray(a.selectedIndexes) ? a.selectedIndexes : [];
        const correctIndexes = (q.options || []).map((opt, idx) => (opt.isCorrect ? idx : null)).filter(v => v !== null);
        const selectedSet = new Set(selected);
        const correctSet = new Set(correctIndexes);
        const isExactlyMatch = selectedSet.size === correctSet.size && [...selectedSet].every(i => correctSet.has(i));
        qScore = isExactlyMatch ? maxScore : 0;
        scoredAnswers.push({ question: q._id, type: 'MCQ', selectedIndexes: selected, score: qScore, maxScore });
      } else if (q.type === 'CODING') {
        const outputs = Array.isArray(a.outputs) ? a.outputs : [];
        const tests = q.tests || [];
        const totalWeight = tests.reduce((s, t) => s + (t.weight || 1), 0) || 1;
        let achieved = 0;
        tests.forEach((t, idx) => {
          const out = (outputs[idx] ?? '').toString().trim();
          const expected = (t.expectedOutput ?? '').toString().trim();
          if (out === expected) achieved += (t.weight || 1);
        });
        const fraction = achieved / totalWeight;
        qScore = Math.round(fraction * maxScore);
        scoredAnswers.push({ question: q._id, type: 'CODING', outputs, score: qScore, maxScore });
      } else if (q.type === 'TEXT') {
        const text = (a.text || '').toString();
        if ((q.expectedText || '').length > 0) {
          qScore = text.trim() === q.expectedText.trim() ? maxScore : 0;
        } else {
          qScore = 0; // unscored if no expectedText
        }
        scoredAnswers.push({ question: q._id, type: 'TEXT', text, score: qScore, maxScore });
      }
      totalScore += qScore;
    }

    // Upsert submission (one per user per contest)
    await ContestSubmission.findOneAndUpdate(
      { contest: contestId, user: user._id },
      { answers: scoredAnswers, totalScore, autoScored: true },
      { upsert: true, new: true }
    );

    participation.status = 'SUBMITTED';
    participation.submittedAt = new Date();
    participation.score = totalScore;
    await participation.save();

    await AuditLog.create({
      user: user._id,
      action: 'SUBMIT_CONTEST',
      resource: 'ContestParticipation',
      resourceId: participation._id,
      ipAddress,
      details: { contestId, totalScore },
    });
    return participation;
  },

  /** Leaderboard for a contest */
  async leaderboard(contestId, limit = 20) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const entries = await ContestParticipation.find({ contest: contestId, status: 'SUBMITTED' })
      .populate('user', 'name email')
      .sort({ score: -1, submittedAt: 1 })
      .limit(Number(limit) || 20)
      .lean();
    return entries;
  },

  /** Add review (after contest ended and user participated) */
  async addReview(contestId, user, rating, review, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const status = deriveStatus(contest);
    if (status !== 'ENDED') throw { statusCode: 400, message: 'Reviews allowed only after contest ends' };
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      throw { statusCode: 400, message: 'Rating must be between 1 and 5' };
    }
    const participation = await ContestParticipation.findOne({ contest: contestId, user: user._id });
    if (!participation) throw { statusCode: 403, message: 'You must have participated to review' };

    let contestReview = await ContestReview.findOne({ contest: contestId, user: user._id });
    const isUpdate = !!contestReview;
    if (!contestReview) {
      contestReview = await ContestReview.create({ contest: contestId, user: user._id, rating, review });
    } else {
      contestReview.rating = rating;
      contestReview.review = review;
      await contestReview.save();
    }

    // Update aggregate rating
    const reviews = await ContestReview.find({ contest: contestId });
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    contest.rating = Number(avg.toFixed(1));
    contest.reviewCount = reviews.length;
    await contest.save();

    await AuditLog.create({
      user: user._id,
      action: 'REVIEW_CONTEST',
      resource: 'ContestReview',
      resourceId: contestReview._id,
      ipAddress,
      details: { contestId, updated: isUpdate },
    });
    return contestReview;
  },

  /** Reply to a contest review (creator or admin) */
  async replyReview(contestId, reviewId, user, reply, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId) || !mongoose.Types.ObjectId.isValid(reviewId)) {
      throw { statusCode: 400, message: 'Invalid id(s)' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const isCreator = contest.creator && contest.creator.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isCreator && !isAdmin) throw { statusCode: 403, message: 'Not authorized to reply to reviews' };

    const reviewDoc = await ContestReview.findById(reviewId);
    if (!reviewDoc || reviewDoc.contest.toString() !== contestId) {
      throw { statusCode: 404, message: 'Review not found for this contest' };
    }

    reviewDoc.reply = reply;
    reviewDoc.replyBy = user._id;
    reviewDoc.replyAt = new Date();
    await reviewDoc.save();

    await AuditLog.create({
      user: user._id,
      action: 'REPLY_CONTEST_REVIEW',
      resource: 'ContestReview',
      resourceId: reviewDoc._id,
      ipAddress,
      details: { contestId },
    });
    return reviewDoc;
  },

  /** List reviews for a contest */
  async listReviews(contestId) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const reviews = await ContestReview.find({ contest: contestId })
      .populate('user', 'name email role')
      .populate('replyBy', 'name email role')
      .sort({ createdAt: -1 });
    return reviews;
  },

  /** List participants (creator/admin only) */
  async listParticipants(contestId, user) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const isCreator = contest.creator && contest.creator.toString() === user._id.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
    if (!isCreator && !isAdmin) {
      throw { statusCode: 403, message: 'Not authorized to view participants' };
    }
    const participants = await ContestParticipation.find({ contest: contestId })
      .populate('user', 'name email role')
      .sort({ joinedAt: -1 });
    return participants;
  },

  /** Get participant's current score in contest */
  async getParticipantScore(contestId, userId) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    
    const CodeSubmission = mongoose.model('CodeSubmission');
    
    // Get best score for each question
    const allSubmissions = await CodeSubmission.aggregate([
      { $match: { contest: new mongoose.Types.ObjectId(contestId), user: new mongoose.Types.ObjectId(userId), isTestRun: false }},
      { $sort: { score: -1, createdAt: 1 }},
      { $group: { _id: '$question', bestScore: { $first: '$score' }}},
    ]);
    
    const totalScore = allSubmissions.reduce((sum, sub) => sum + (sub.bestScore || 0), 0);
    return totalScore;
  },

  /** Get current user's participation status for a contest */
  async getMyParticipation(contestId, user) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }

    const participation = await ContestParticipation.findOne({ contest: contestId, user: user._id });

    if (!participation) {
      // Not joined / no participation yet
      return {
        participating: false,
        status: null,
        submitted: false,
        submittedAt: null,
        score: null,
      };
    }

    const submitted = participation.status === 'SUBMITTED';

    return {
      participating: true,
      status: participation.status,
      submitted,
      submittedAt: participation.submittedAt,
      score: participation.score,
    };
  },

  /** Participant-safe questions for attempting a contest */
  async playableQuestions(contestId, user) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    const status = deriveStatus(contest);
    if (status !== 'ONGOING') {
      throw { statusCode: 400, message: 'Contest is not ongoing' };
    }
    // Check participation - for CODING_ONLY contests, auto-create participation
    let participation = await ContestParticipation.findOne({ contest: contestId, user: user._id });
    if (!participation && contest.type === 'CODING_ONLY') {
      // Auto-join for coding contests
      participation = await ContestParticipation.create({
        contest: contestId,
        user: user._id,
        status: 'ACTIVE',
        score: 0,
      });
      contest.participantCount += 1;
      await contest.save();
    } else if (!participation) {
      throw { statusCode: 403, message: 'Join contest first to view questions' };
    }
    // Fetch questions
    const questions = await ContestQuestion.find({ contest: contestId }).sort({ order: 1 });
    
    // Debug: Log CODING_MCQ questions from database
    const codingMcqQuestions = questions.filter(q => q.type === 'CODING_MCQ');
    if (codingMcqQuestions.length > 0) {
      console.log('[playableQuestions] CODING_MCQ questions found:', codingMcqQuestions.length);
      codingMcqQuestions.forEach((q, idx) => {
        console.log(`[playableQuestions] CODING_MCQ ${idx + 1}:`, {
          _id: q._id,
          title: q.title,
          type: q.type,
          hasOptions: !!q.options,
          optionsLength: q.options?.length || 0,
          options: q.options,
          hasCodeSnippet: q.codeSnippet !== undefined && q.codeSnippet !== null,
          codeSnippet: q.codeSnippet,
          codeLanguage: q.codeLanguage,
        });
      });
    }
    
    // Sanitize
    const sanitized = questions.map(q => {
      const base = {
        _id: q._id,
        type: q.type,
        title: q.title,
        description: q.description || '',
        points: q.points,
        order: q.order,
      };
      if (q.type === 'MCQ') {
        return { ...base, options: (q.options || []).map(o => ({ text: o.text })) };
      }
      if (q.type === 'CODING_MCQ') {
        // Ensure options is always an array
        let options = [];
        if (Array.isArray(q.options) && q.options.length > 0) {
          options = q.options.map(o => {
            const text = (o && typeof o === 'object' && o.text) ? o.text : (typeof o === 'string' ? o : '');
            return { text: text || '' };
          });
        }
        
        // Ensure codeSnippet is always a string
        let codeSnippet = '';
        if (q.codeSnippet !== undefined && q.codeSnippet !== null && q.codeSnippet !== '') {
          codeSnippet = String(q.codeSnippet);
        }
        
        console.log(`[playableQuestions] Sanitizing CODING_MCQ ${q._id}:`, {
          rawOptions: q.options,
          rawCodeSnippet: q.codeSnippet,
          optionsCount: options.length,
          codeSnippetLength: codeSnippet.length,
          codeSnippetPreview: codeSnippet.substring(0, 50) + (codeSnippet.length > 50 ? '...' : ''),
        });
        
        const result = { 
          ...base, 
          options: options,
          codeSnippet: codeSnippet,
          codeLanguage: q.codeLanguage || 'javascript',
        };
        
        console.log(`[playableQuestions] Returning CODING_MCQ:`, {
          _id: result._id,
          title: result.title,
          type: result.type,
          optionsLength: result.options.length,
          codeSnippetLength: result.codeSnippet.length,
        });
        
        return result;
      }
      if (q.type === 'CODING') {
        return { 
          ...base,
          difficulty: q.difficulty,
          problemStatement: q.problemStatement,
          inputFormat: q.inputFormat,
          outputFormat: q.outputFormat,
          constraints: q.constraints,
          examples: q.examples,
          hints: q.hints,
          starterCode: q.starterCode,
          timeLimit: q.timeLimit,
          memoryLimit: q.memoryLimit,
          tests: (q.tests || []).map(t => ({
            input: t.input,
            isPublic: t.isPublic,
            weight: t.weight,
            expectedOutput: t.isPublic ? t.expectedOutput : undefined,
          }))
        };
      }
      if (q.type === 'TEXT') {
        return { ...base }; // expectedText removed
      }
      return base;
    });
    return sanitized;
  },
};
