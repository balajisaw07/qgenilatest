import skillService from '../services/skill.service.js';

export const skillController = {
  async createSkill(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const skill = await skillService.createSkill(req.body, req.user?._id, ipAddress);
      res.status(201).json({ success: true, message: 'Skill created', data: { skill } });
    } catch (error) {
      next(error);
    }
  },

  async getSkills(req, res, next) {
    try {
      const skills = await skillService.getSkills(req.query);
      res.status(200).json({ success: true, data: skills });
    } catch (error) {
      next(error);
    }
  },

  async getSkillById(req, res, next) {
    try {
      const { id } = req.params;
      const skill = await skillService.getSkillById(id);
      res.status(200).json({ success: true, data: { skill } });
    } catch (error) {
      next(error);
    }
  },

  async updateSkill(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const skill = await skillService.updateSkill(id, req.body, req.user?._id, req.user?.role, ipAddress);
      res.status(200).json({ success: true, message: 'Skill updated', data: { skill } });
    } catch (error) {
      next(error);
    }
  },

  async deleteSkill(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await skillService.deleteSkill(id, req.user?._id, req.user?.role, ipAddress);
      res.status(200).json({ success: true, message: result.message });
    } catch (error) {
      next(error);
    }
  },

  async getSkillQuestions(req, res, next) {
    try {
      const { skillId } = req.params;
      const questions = await skillService.getSkillQuestions(skillId);
      res.status(200).json({ success: true, data: questions });
    } catch (error) {
      next(error);
    }
  },

  async addSkillQuestion(req, res, next) {
    try {
      const { skillId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const question = await skillService.addSkillQuestion(skillId, req.body, req.user?._id, ipAddress);
      res.status(201).json({ success: true, message: 'Question added', data: { question } });
    } catch (error) {
      next(error);
    }
  },

  async updateQuestion(req, res, next) {
    try {
      const { skillId, questionId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const q = await skillService.updateQuestion(skillId, questionId, req.body, req.user?._id, req.user?.role, ipAddress);
      res.status(200).json({ success: true, message: 'Question updated', data: { question: q } });
    } catch (error) {
      next(error);
    }
  },

  async deleteQuestion(req, res, next) {
    try {
      const { skillId, questionId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await skillService.deleteQuestion(skillId, questionId, req.user?._id, req.user?.role, ipAddress);
      res.status(200).json({ success: true, message: result.message });
    } catch (error) {
      next(error);
    }
  },
};

export default skillController;
