import Contest from '../models/Contest.js';
import ContestQuestion from '../models/ContestQuestion.js';
import AuditLog from '../models/AuditLog.js';
import mongoose from 'mongoose';

function ensureCreatorOrAdmin(contest, user) {
  const isCreator = contest.creator.toString() === user._id.toString();
  const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(user.role);
  if (!isCreator && !isAdmin) {
    throw { statusCode: 403, message: 'Not authorized to manage questions for this contest' };
  }
}

function validateByType(payload) {
  const { type } = payload;
  if (type === 'MCQ') {
    const options = payload.options || [];
    if (options.length < 2) throw { statusCode: 400, message: 'MCQ requires at least 2 options' };
    if (!options.some(o => o.isCorrect)) throw { statusCode: 400, message: 'MCQ requires at least one correct option' };
  } else if (type === 'CODING_MCQ') {
    const options = payload.options || [];
    if (options.length < 2) throw { statusCode: 400, message: 'Coding MCQ requires at least 2 options' };
    if (!options.some(o => o.isCorrect)) throw { statusCode: 400, message: 'Coding MCQ requires at least one correct option' };
  } else if (type === 'CODING') {
    const tests = payload.tests || [];
    if (tests.length === 0) throw { statusCode: 400, message: 'CODING question requires at least one test case' };
    tests.forEach((t, i) => {
      if (!t.expectedOutput || !t.expectedOutput.toString().trim().length) {
        throw { statusCode: 400, message: `Test case #${i + 1} missing expectedOutput` };
      }
    });
  }
}

function sanitizeByType(payload) {
  const type = payload.type;
  const base = {
    type,
    title: typeof payload.title === 'string' ? payload.title.trim() : payload.title,
    description: payload.description,
    difficulty: payload.difficulty,
    points: payload.points,
  };
  if (type === 'MCQ') {
    return {
      ...base,
      options: Array.isArray(payload.options) ? payload.options : [],
      // clear coding-specific fields
      problemStatement: '',
      inputFormat: '',
      outputFormat: '',
      constraints: '',
      examples: [],
      hints: [],
      starterCode: {},
      functionName: 'solve',
      tests: [],
      timeLimit: 2,
      memoryLimit: 256,
      codeSnippet: '',
      codeLanguage: 'javascript',
    };
  } else if (type === 'CODING_MCQ') {
    return {
      ...base,
      options: Array.isArray(payload.options) ? payload.options : [],
      codeSnippet: payload.codeSnippet || '',
      codeLanguage: payload.codeLanguage || 'javascript',
      // clear coding-specific fields
      problemStatement: '',
      inputFormat: '',
      outputFormat: '',
      constraints: '',
      examples: [],
      hints: [],
      starterCode: {},
      functionName: 'solve',
      tests: [],
      timeLimit: 2,
      memoryLimit: 256,
    };
  } else if (type === 'CODING') {
    return {
      ...base,
      problemStatement: payload.problemStatement || payload.description || '',
      inputFormat: payload.inputFormat || '',
      outputFormat: payload.outputFormat || '',
      constraints: payload.constraints || '',
      examples: Array.isArray(payload.examples) ? payload.examples : [],
      hints: Array.isArray(payload.hints) ? payload.hints : [],
      starterCode:
        payload.starterCode && typeof payload.starterCode === 'object'
          ? payload.starterCode
          : {},
      functionName: payload.functionName || 'solve',
      tests: Array.isArray(payload.tests) ? payload.tests : [],
      timeLimit: payload.timeLimit ?? 2,
      memoryLimit: payload.memoryLimit ?? 256,
      // clear MCQ fields
      options: [],
      codeSnippet: '',
      codeLanguage: 'javascript',
    };
  }
  return base;
}

export const contestQuestionService = {
  async list(contestId, user) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    ensureCreatorOrAdmin(contest, user);
    const items = await ContestQuestion.find({ contest: contestId }).sort({ order: 1, createdAt: 1 });
    return items;
  },

  async create(contestId, payload, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    ensureCreatorOrAdmin(contest, user);
  validateByType(payload);
  const clean = sanitizeByType(payload);
  const order = (await ContestQuestion.countDocuments({ contest: contestId })) || 0;
  const doc = await ContestQuestion.create({ ...clean, contest: contestId, order, createdBy: user._id });
    await AuditLog.create({ user: user._id, action: 'CREATE_CONTEST_QUESTION', resource: 'ContestQuestion', resourceId: doc._id, ipAddress, details: { contestId } });
    return doc;
  },

  async update(contestId, questionId, payload, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId) || !mongoose.Types.ObjectId.isValid(questionId)) {
      throw { statusCode: 400, message: 'Invalid id(s)' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    ensureCreatorOrAdmin(contest, user);
    const doc = await ContestQuestion.findById(questionId);
    if (!doc || doc.contest.toString() !== contestId) throw { statusCode: 404, message: 'Question not found for this contest' };
  if (payload.type) validateByType(payload);
  const clean = payload.type ? sanitizeByType(payload) : payload;
  Object.keys(clean).forEach(k => { if (clean[k] !== undefined) doc[k] = clean[k]; });
    await doc.save();
    await AuditLog.create({ user: user._id, action: 'UPDATE_CONTEST_QUESTION', resource: 'ContestQuestion', resourceId: doc._id, ipAddress, details: { contestId } });
    return doc;
  },

  async remove(contestId, questionId, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId) || !mongoose.Types.ObjectId.isValid(questionId)) {
      throw { statusCode: 400, message: 'Invalid id(s)' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    ensureCreatorOrAdmin(contest, user);
    const doc = await ContestQuestion.findById(questionId);
    if (!doc || doc.contest.toString() !== contestId) throw { statusCode: 404, message: 'Question not found for this contest' };
    await doc.deleteOne();
    await AuditLog.create({ user: user._id, action: 'DELETE_CONTEST_QUESTION', resource: 'ContestQuestion', resourceId: questionId, ipAddress, details: { contestId } });
    return { success: true };
  },

  async reorder(contestId, newOrderIds, user, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(contestId)) {
      throw { statusCode: 400, message: 'Invalid contest id' };
    }
    const contest = await Contest.findById(contestId);
    if (!contest) throw { statusCode: 404, message: 'Contest not found' };
    ensureCreatorOrAdmin(contest, user);
    if (!Array.isArray(newOrderIds)) throw { statusCode: 400, message: 'newOrder must be an array of ids' };
    const docs = await ContestQuestion.find({ contest: contestId });
    const map = new Map(docs.map(d => [d._id.toString(), d]));
    newOrderIds.forEach((id, idx) => {
      const d = map.get(id.toString());
      if (d) d.order = idx;
    });
    await Promise.all(Array.from(map.values()).map(d => d.save()));
    await AuditLog.create({ user: user._id, action: 'REORDER_CONTEST_QUESTIONS', resource: 'Contest', resourceId: contestId, ipAddress, details: { order: newOrderIds } });
    return { success: true };
  },
};
