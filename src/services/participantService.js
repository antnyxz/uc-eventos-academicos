import apiClient from './api';

const RESOURCE = '/participants';

const participantService = {
  async getParticipants(params = {}) {
    const response = await apiClient.get(RESOURCE, { params });
    return response.data;
  },

  async getParticipantById(id) {
    const response = await apiClient.get(`${RESOURCE}/${id}`);
    return response.data;
  },

  async createParticipant(participantData) {
    const payload = {
      fullName: participantData.fullName.trim(),
      documentCode: participantData.documentCode.trim(),
      email: participantData.email.trim().toLowerCase(),
      role: participantData.role,
    };
    const response = await apiClient.post(RESOURCE, payload);
    return response.data;
  },

  async updateParticipant(id, participantData) {
    const payload = {
      id: Number.isNaN(Number(id)) ? id : Number(id),
      fullName: participantData.fullName.trim(),
      documentCode: participantData.documentCode.trim(),
      email: participantData.email.trim().toLowerCase(),
      role: participantData.role,
    };
    const response = await apiClient.put(`${RESOURCE}/${id}`, payload);
    return response.data;
  },

  async deleteParticipant(id) {
    await apiClient.delete(`${RESOURCE}/${id}`);
    return true;
  },
};

export default participantService;
