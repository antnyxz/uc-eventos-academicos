import apiClient from './api';

const RESOURCE = '/enrollments';

const enrollmentService = {
  async getEnrollments(params = {}) {
    const response = await apiClient.get(RESOURCE, { params });
    return response.data;
  },

  async getEnrollmentsByEvent(eventId) {
    const response = await apiClient.get(RESOURCE, {
      params: { eventId },
    });
    return response.data;
  },

  async getEnrollmentsByParticipant(participantId) {
    const response = await apiClient.get(RESOURCE, {
      params: { participantId },
    });
    return response.data;
  },

  async createEnrollment({ eventId, participantId }) {
    const parsedEventId = Number.isNaN(Number(eventId)) ? eventId : Number(eventId);
    const parsedParticipantId = Number.isNaN(Number(participantId))
      ? participantId
      : Number(participantId);

    const payload = {
      eventId: parsedEventId,
      participantId: parsedParticipantId,
      enrolledAt: new Date().toISOString(),
    };

    const response = await apiClient.post(RESOURCE, payload);
    return response.data;
  },

  async deleteEnrollment(id) {
    await apiClient.delete(`${RESOURCE}/${id}`);
    return true;
  },

  async deleteEnrollmentsByEvent(eventId) {
    const enrollments = await this.getEnrollmentsByEvent(eventId);
    await Promise.all(enrollments.map((item) => this.deleteEnrollment(item.id)));
    return enrollments.length;
  },

  async deleteEnrollmentsByParticipant(participantId) {
    const enrollments = await this.getEnrollmentsByParticipant(participantId);
    await Promise.all(enrollments.map((item) => this.deleteEnrollment(item.id)));
    return enrollments.length;
  },
};

export default enrollmentService;
