import api from './api';

export const enrollmentApi = {
  getCourseEnrollments: (courseId, params = {}) =>
    api.get(`/enrollments/course/${courseId}`, { params }),

  setEnrollmentBlock: (courseId, userId, blocked, reason) =>
    api.patch(`/enrollments/${courseId}/block/${userId}`, { blocked, reason }),

  replyToReview: (courseId, userId, reply) =>
    api.post(`/enrollments/course/${courseId}/review/${userId}/reply`, { reply }),
};

export default enrollmentApi;
