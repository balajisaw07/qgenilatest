import { contestQuestionService } from '../services/contestQuestion.service.js';

export const contestQuestionController = {
  async list(req, res, next) {
    try {
      const items = await contestQuestionService.list(req.params.id, req.user);
      res.status(200).json({ success: true, data: { questions: items } });
    } catch (e) { next(e); }
  },
  async create(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const doc = await contestQuestionService.create(req.params.id, req.body, req.user, ipAddress);
      res.status(201).json({ success: true, message: 'Question created', data: { question: doc } });
    } catch (e) { next(e); }
  },
  async update(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const doc = await contestQuestionService.update(req.params.id, req.params.questionId, req.body, req.user, ipAddress);
      res.status(200).json({ success: true, message: 'Question updated', data: { question: doc } });
    } catch (e) { next(e); }
  },
  async remove(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await contestQuestionService.remove(req.params.id, req.params.questionId, req.user, ipAddress);
      res.status(200).json({ success: true, message: 'Question deleted', data: result });
    } catch (e) { next(e); }
  },
  async reorder(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const { order } = req.body; // array of question ids
      const result = await contestQuestionService.reorder(req.params.id, order, req.user, ipAddress);
      res.status(200).json({ success: true, message: 'Questions reordered', data: result });
    } catch (e) { next(e); }
  },
};
