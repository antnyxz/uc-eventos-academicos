import apiClient from './api';

const RESOURCE = '/events';

const eventService = {
  async getEvents(params = {}) {
    const response = await apiClient.get(RESOURCE, { params });
    return response.data;
  },

  async getEventById(id) {
    const response = await apiClient.get(`${RESOURCE}/${id}`);
    return response.data;
  },

  async createEvent(eventData) {
    const payload = {
      ...eventData,
      title: eventData.title.trim(),
      description: eventData.description.trim(),
      location: eventData.location.trim(),
      speaker: eventData.speaker.trim(),
      maxCapacity: Number(eventData.maxCapacity),
    };
    const response = await apiClient.post(RESOURCE, payload);
    return response.data;
  },

  async updateEvent(id, eventData) {
    const payload = {
      ...eventData,
      id: Number.isNaN(Number(id)) ? id : Number(id),
      title: eventData.title.trim(),
      description: eventData.description.trim(),
      location: eventData.location.trim(),
      speaker: eventData.speaker.trim(),
      maxCapacity: Number(eventData.maxCapacity),
    };
    const response = await apiClient.put(`${RESOURCE}/${id}`, payload);
    return response.data;
  },

  async deleteEvent(id) {
    await apiClient.delete(`${RESOURCE}/${id}`);
    return true;
  },
};

export default eventService;
